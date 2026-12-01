"""Supply Chain Nexus aggregator + resilience simulator (Genesis P0/P2).

- GET  /api/v1/nexus/summary   one-shot dashboard aggregation of A1-A5
                                (ports, SPOF, trade signals, recommended route,
                                defect forecast), 60s in-memory cache
- POST /api/v1/nexus/simulate  disruption simulation: remove a SPOF node,
                                re-optimize the route under higher risk weight,
                                recompute the inventory buffer at the given
                                severity, and report deltas
- GET  /api/v1/health/feeds    honesty layer: last status of every external
                                feed (live / cached / seeded) + snapshot counts

All payloads carry evidence_status labels. No em dash or en dash here.
"""

from __future__ import annotations

import time
from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field

from backend.auth import require_roles
from backend.rate_limit import rate_limit_public
from backend.bn_strings import BN

router = APIRouter(
    prefix="/nexus",
    tags=["Supply Chain Nexus - Aggregator"],
    dependencies=[Depends(require_roles("factory_owner", "admin"))],
)

health_router = APIRouter(prefix="/health", tags=["System"])

_summary_cache: Dict[str, Any] = {"ts": 0.0, "data": None}
SUMMARY_TTL = 60.0


def get_nexus_summary() -> Dict[str, Any]:
    now = time.time()
    if _summary_cache["data"] is not None and now - _summary_cache["ts"] < SUMMARY_TTL:
        data = dict(_summary_cache["data"])
        data["cache"] = "hit"
        return data
    from backend.port_intelligence import port_status_all
    from backend.supplier_graph import spof_report, graph_analysis
    from backend.news_intelligence import fetch_trade_signals
    from backend.route_optimizer import optimize_routes
    from backend.vision_quality import defect_forecast, inspections_for_sector

    ports = port_status_all()
    top_congested = sorted(ports["ports"], key=lambda p: p["recent_ratio_vs_baseline"], reverse=True)[:5]
    spof = spof_report()
    signals = fetch_trade_signals("supply_chain")
    routes = optimize_routes("Rotterdam", containers_teu=2, cargo_value_usd=48000.0)
    forecast = defect_forecast("jute", "", 5000, inspections=inspections_for_sector("jute"))
    ga = graph_analysis()["stats"]
    data = {
        "generated_at": ports["timestamp_utc"],
        "cache": "miss",
        "ports": {
            "evidence_status": ports["evidence_status"],
            "count": ports["count"],
            "top_congested": top_congested,
        },
        "supply_graph": {
            "evidence_status": "seeded_reference_graph",
            "stats": ga,
            "spof_count": spof["spof_count"],
            "top_betweenness": spof["top_betweenness"][:5],
            "concentration": spof["concentration"],
        },
        "trade_signals": {
            "source": signals["source"],
            "evidence_status": signals["evidence_status"],
            "severity_score": signals["severity_score"],
            "risk_delta": signals["risk_delta"],
            "top_themes": signals["themes"][:5],
            "articles_count": signals["articles_count"],
        },
        "route": {
            "evidence_status": routes["evidence_status"],
            "destination_port": routes["destination_port"],
            "recommended_route_id": routes["recommended_route"]["route_id"],
            "pareto_front_size": routes["pareto_front_size"],
            "recommended": {
                "transit_days": routes["recommended_route"]["transit_days"],
                "total_cost_usd": routes["recommended_route"]["total_cost_usd"],
                "co2_kg": routes["recommended_route"]["co2_kg"],
                "risk_level": routes["recommended_route"]["risk_level"],
            },
        },
        "defect_forecast": {
            "evidence_status": forecast["evidence_status"],
            "sector": "jute",
            "forecast_defect_rate_pct": forecast["forecast_defect_rate_pct"],
            "predicted_defective_units": forecast["predicted_defective_units"],
            "confidence_interval_pct": forecast["confidence_interval_pct"],
        },
        "kpis": {
            "dwell_model_holdout_mae_ratio": None,
            "defect_forecast_backtest_mape_pct": forecast.get("backtest_mape_pct"),
            "spof_count": spof["spof_count"],
            "supply_graph_nodes": ga["nodes"],
            "supply_graph_edges": ga["edges"],
            "signal_severity": signals["severity_score"],
            "signal_risk_delta": signals["risk_delta"],
            "pareto_front_size": routes["pareto_front_size"],
            "note_en": "Measurable model/system KPIs synced live; dwell MAE appears in /ports/dwell-forecast model card.",
        },
        "summary_bn": BN["nexus_title_bn"],
        "summary_en": "One-shot Nexus dashboard: ports, SPOF, signals, route, defect forecast.",
    }
    _summary_cache["ts"] = now
    _summary_cache["data"] = data
    return data


@router.get("/summary")
def nexus_summary():
    return get_nexus_summary()


class SimulateRequest(BaseModel):
    spof_node: str = Field(default="CHATTOGRAM_PORT", max_length=120)
    duration_days: int = Field(default=14, ge=1, le=365)
    severity: float = Field(default=70.0, ge=0.0, le=100.0)
    destination_port: str = Field(default="Rotterdam", pattern="^(Rotterdam|Hamburg|Felixstowe|Tokyo|LosAngeles|Jeddah)$")
    containers_teu: int = Field(default=2, ge=1, le=200)
    cargo_value_usd: float = Field(default=48000.0, ge=1000.0, le=50_000_000.0)
    current_stock_units: float = Field(default=8000.0, ge=0.0, le=100_000_000.0)
    avg_daily_demand_units: float = Field(default=420.0, ge=0.0, le=10_000_000.0)
    lead_time_days: float = Field(default=30.0, ge=1.0, le=365.0)


@router.post("/simulate")
def nexus_simulate(req: SimulateRequest) -> Dict[str, Any]:
    """Resilience simulation: what happens if a SPOF node goes down?"""
    import networkx as nx
    from backend.supplier_graph import build_supplier_graph, graph_analysis
    from backend.route_optimizer import optimize_routes
    from backend.news_intelligence import recommend_buffer

    g = build_supplier_graph()
    node_exists = g.has_node(req.spof_node)
    node_data = dict(g.nodes[req.spof_node]) if node_exists else {}
    h = g.copy()
    cut_off: list = []
    if node_exists:
        h.remove_node(req.spof_node)
        for n, d in g.nodes(data=True):
            if d.get("type") == "factory" and h.has_node(n) and h.in_degree(n) == 0:
                cut_off.append(n)

    # route re-optimization with risk weight scaled by severity
    base = optimize_routes(req.destination_port, req.containers_teu, req.cargo_value_usd,
                           w_time=0.3, w_cost=0.3, w_co2=0.2, w_risk=0.2)
    risk_boost = 0.2 + (req.severity / 100.0) * 0.6
    total = 0.3 + 0.3 + 0.2 + risk_boost
    stressed = optimize_routes(req.destination_port, req.containers_teu, req.cargo_value_usd,
                               w_time=0.3 / total, w_cost=0.3 / total, w_co2=0.2 / total, w_risk=risk_boost / total)
    rec_base = base["recommended_route"]
    rec_stress = stressed["recommended_route"]

    # buffer under simulated severity (override the live signal severity)
    buffer = recommend_buffer(
        topic="supply_chain",
        current_stock_units=req.current_stock_units,
        avg_daily_demand_units=req.avg_daily_demand_units,
        lead_time_days=req.lead_time_days,
        severity_override=req.severity,
    )

    return {
        "simulation": {
            "spof_node": req.spof_node,
            "node_exists": node_exists,
            "node_label": node_data.get("label", req.spof_node),
            "node_type": node_data.get("type"),
            "duration_days": req.duration_days,
            "severity": req.severity,
        },
        "impact": {
            "factories_cut_off": len(cut_off),
            "cut_off_factories": cut_off[:25],
            "graph_evidence_status": "seeded_reference_graph",
        },
        "route_delta": {
            "evidence_status": "modelled_not_live",
            "baseline_recommended": rec_base["route_id"],
            "stressed_recommended": rec_stress["route_id"],
            "changed": rec_base["route_id"] != rec_stress["route_id"],
            "transit_days_delta": round(rec_stress["transit_days"] - rec_base["transit_days"], 1),
            "cost_usd_delta": round(rec_stress["total_cost_usd"] - rec_base["total_cost_usd"], 2),
            "co2_kg_delta": round(rec_stress["co2_kg"] - rec_base["co2_kg"], 1),
        },
        "buffer": {
            "evidence_status": buffer["evidence_status"],
            "recommended_buffer_units": buffer["recommended_buffer_units"],
            "recommended_buffer_days": buffer["recommended_buffer_days"],
            "severity_used": req.severity,
        },
        "summary_en": (
            f"Simulating {req.spof_node} outage for {req.duration_days}d at severity {req.severity}: "
            f"{len(cut_off)} factories cut off; route "
            f"{'switches from ' + rec_base['route_id'] + ' to ' + rec_stress['route_id'] if rec_base['route_id'] != rec_stress['route_id'] else 'stays ' + rec_base['route_id']}; "
            f"buffer {buffer['recommended_buffer_units']} units."
        ),
        "summary_bn": BN["modelled_not_live_bn"],
        "note_en": "Modelled simulation on the seeded graph and modelled corridors; not a live disruption forecast.",
        "note_bn": BN["modelled_not_live_bn"],
    }


@health_router.get("/feeds")
def health_feeds(_rl: None = Depends(rate_limit_public)):
    """Honesty layer: last known status of every external feed."""
    from datetime import datetime, timezone
    from backend.database import SessionLocal
    from backend.models import ExternalFeedCache, TradeSignalSnapshot
    now = datetime.now(timezone.utc)
    with SessionLocal() as db:
        rows = db.query(ExternalFeedCache).all()
        feeds = []
        for r in rows:
            age = (now - r.fetched_at.replace(tzinfo=timezone.utc)).total_seconds()
            feeds.append({"key": r.key, "source": r.source, "age_seconds": int(age),
                          "status": "cached" if age < 86400 else "stale_cache"})
        snaps = db.query(TradeSignalSnapshot).order_by(TradeSignalSnapshot.fetched_at.desc()).limit(10).all()
        snap_list = [{"topic": s.topic, "source": s.source, "evidence_status": s.evidence_status,
                      "severity_score": s.severity_score, "fetched_at": s.fetched_at.isoformat()} for s in snaps]
        snap_count = db.query(TradeSignalSnapshot).count()
    return {
        "generated_at": now.isoformat(),
        "feeds": {
            "gdelt_doc_api": {"url": "https://api.gdeltproject.org/api/v2/doc/doc", "key_required": False,
                              "cache_rows": [f for f in feeds if f["key"].startswith("gdelt")]},
            "worldbank_open_data": {"url": "https://api.worldbank.org/v2", "key_required": False,
                                    "cache_rows": [f for f in feeds if f["key"].startswith("worldbank")]},
            "openstreetmap_overpass": {"url": "https://overpass-api.de/api/interpreter", "key_required": False,
                                       "cache_rows": [f for f in feeds if f["key"].startswith("overpass")]},
            "marinetraffic_ais": {"url": "https://services.marinetraffic.com", "key_required": True,
                                  "status": "not_connected_no_keyless_feed_exists",
                                  "hook": "set MARINETRAFFIC_API_KEY + PORT_LIVE_FEED=1"},
        },
        "trade_signal_snapshots": {"count": snap_count, "latest": snap_list},
        "note_en": "cached = fresh cache row; stale_cache = old; feeds unreachable fall back to labelled seeded data.",
        "note_bn": BN["offline_fallback_bn"],
    }


@router.get("/explain")
def nexus_explain(
    destination_port: str = Query(default="Rotterdam", pattern="^(Rotterdam|Hamburg|Felixstowe|Tokyo|LosAngeles|Jeddah)$"),
    containers_teu: int = Query(default=2, ge=1, le=200),
    cargo_value_usd: float = Query(default=48000.0, ge=1000.0, le=50_000_000.0),
):
    """Composed, bilingual explainability trace for a routing decision:
    why this route (objective rationale + weights), what the dwell model
    says (factors), what the news signals say (severity), what buffer is
    recommended. All modelled parts labelled."""
    from backend.route_optimizer import optimize_routes
    from backend.port_intelligence import forecast_dwell
    from backend.news_intelligence import fetch_trade_signals, recommend_buffer
    from backend.vision_quality import defect_forecast, inspections_for_sector

    routes = optimize_routes(destination_port, containers_teu, cargo_value_usd)
    rec = routes["recommended_route"]
    dwell = forecast_dwell("Chattogram BDCGP", teu=containers_teu * 2100, cargo_type="container")
    signals = fetch_trade_signals("supply_chain")
    buffer = recommend_buffer("supply_chain", 8000, 420, 30)
    forecast = defect_forecast("jute", "", 5000, inspections=inspections_for_sector("jute"))

    steps = [
        {"step": 1, "component": "route_optimizer", "evidence_status": routes["evidence_status"],
         "en": f"{routes['candidate_count']} candidate routes scored on time/cost/CO2/risk; {routes['pareto_front_size']} are Pareto-optimal. Recommended {rec['route_id']} at weighted score {rec['weighted_score']}: {rec['transit_days']}d, ${rec['total_cost_usd']}, {rec['co2_kg']} kg CO2, risk {rec['risk_level']}.",
         "bn": BN["route_summary_bn"]},
        {"step": 2, "component": "port_dwell_model", "evidence_status": dwell["model"]["evidence_status"],
         "en": f"Origin dwell forecast {dwell['expected_dwell_hours']}h (band {dwell['confidence_band_hours']['lower']}-{dwell['confidence_band_hours']['upper']}h, {dwell['congestion_level']}); top factors: " + ", ".join(f"{f['factor']}" for f in dwell["contributing_factors"][:4]) + f"; holdout MAE {dwell['model'].get('holdout_mae_ratio')}.",
         "bn": BN["forecast_summary_bn"]},
        {"step": 3, "component": "trade_signals", "evidence_status": signals["evidence_status"],
         "en": f"News severity {signals['severity_score']} (delta {signals['risk_delta']:+.1f} vs previous snapshot, {signals['source']}, {signals['articles_count']} articles); top themes: " + ", ".join(t["theme"] for t in signals["themes"][:3]) + ".",
         "bn": BN["signals_summary_bn"]},
        {"step": 4, "component": "buffer_recommender", "evidence_status": buffer["evidence_status"],
         "en": f"Safety stock z*sigma*sqrt(L) gives buffer {buffer['recommended_buffer_units']} units (~{buffer['recommended_buffer_days']} days); trace steps: " + ", ".join(t["step"] for t in buffer["reasoning_trace"]) + ".",
         "bn": BN["buffer_summary_bn"]},
        {"step": 5, "component": "defect_forecast", "evidence_status": forecast["evidence_status"],
         "en": f"Holt-trend forecast: {forecast['forecast_defect_rate_pct']}% defect rate -> {forecast['predicted_defective_units']} units in a 5000-unit batch (backtest MAPE {forecast.get('backtest_mape_pct')}%).",
         "bn": BN["defect_summary_bn"]},
    ]
    return {
        "destination_port": destination_port,
        "recommended_route_id": rec["route_id"],
        "explanation_steps": steps,
        "evidence_summary": {
            "route_optimizer": routes["evidence_status"],
            "port_dwell_model": dwell["model"]["evidence_status"],
            "trade_signals": signals["evidence_status"],
            "buffer_recommender": buffer["evidence_status"],
            "defect_forecast": forecast["evidence_status"],
        },
        "summary_en": f"Why {rec['route_id']}: best weighted score among {routes['pareto_front_size']} Pareto routes; dwell {dwell['congestion_level']}; signal severity {signals['severity_score']}; buffer {buffer['recommended_buffer_units']} units. All modelled, labelled.",
        "summary_bn": BN["modelled_not_live_bn"],
    }
