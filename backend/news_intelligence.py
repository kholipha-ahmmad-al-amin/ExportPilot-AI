"""Trade-news NLP intelligence agent (A3): GDELT DOC API + local disruption
lexicon scoring + dynamic inventory buffer recommender.

- GDELT Project DOC API is free and keyless:
  https://api.gdeltproject.org/api/v2/doc/doc?query=...&mode=artlist&format=json
- Responses are cached in SQLite (external_feed_cache) with a 15 minute TTL to
  respect rate limits; offline -> cached -> seeded fallback, always labelled.
- Signal snapshots persist to trade_signal_snapshots so history accumulates.
- The buffer recommender is a real formula (safety stock with severity-adjusted
  z and lead-time scaling), with a reasoning trace. Labelled modelled.

No em dash or en dash is used in this file.
"""

from __future__ import annotations

import json
import math
import re
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

import httpx

from backend.bn_strings import BN
from backend.database import SessionLocal
from backend.models import ExternalFeedCache, TradeSignalSnapshot

GDELT_URL = "https://api.gdeltproject.org/api/v2/doc/doc"
GDELT_TTL = 15 * 60
GDELT_TIMEOUT = 14.0

TOPICS: Dict[str, Dict[str, Any]] = {
    "supply_chain": {
        "query": '("supply chain disruption" OR "logistics bottleneck" OR "shipping delay" OR "port congestion" OR "container shortage")',
        "region_any": True,
    },
    "red_sea": {
        "query": '("Red Sea" OR "Suez Canal" OR "Houthi" OR " Bab el-Mandeb") AND (shipping OR vessels OR trade)',
        "region_any": True,
    },
    "cotton": {"query": '(cotton price OR "cotton market") AND (Bangladesh OR India OR Pakistan)', "region_any": True},
    "jute": {"query": '(jute OR "jute price" OR "raw jute") AND (Bangladesh OR market)', "region_any": True},
    "leather": {"query": '(leather OR tannery) AND (price OR export OR Bangladesh)', "region_any": True},
    "ceramics": {"query": '(ceramics OR porcelain OR tableware) AND (export OR Bangladesh OR price)', "region_any": True},
    "trade_policy": {"query": '(tariff OR sanctions OR embargo OR "trade policy") AND (Bangladesh OR exports OR garments)', "region_any": True},
    "weather_monsoon": {"query": '(monsoon OR flood OR cyclone) AND (Bangladesh OR Chittagong OR port)', "region_any": True},
}

# Local disruption lexicon: (regex, weight). Positive weights raise severity.
DISRUPTION_LEXICON = [
    (r"\b(strike|strikes|walkout)\b", 3.0),
    (r"\b(delay|delays|delayed|backlog|bottleneck|congestion|congested)\b", 3.0),
    (r"\b(closure|closed|shutdown|suspend|suspended|halt|halted)\b", 4.0),
    (r"\b(sanction|sanctions|embargo|ban|banned)\b", 4.0),
    (r"\b(war|attack|attacks|piracy|hijack|missile|drone|conflict)\b", 5.0),
    (r"\b(shortage|shortages|scarcity|scarce)\b", 3.0),
    (r"\b(spike|spikes|spiking|surge|surging|soar|soaring|jump|jumped)\b", 3.0),
    (r"\b(reroute|rerouting|divert|diversion|detour)\b", 3.0),
    (r"\b(tariff|tariffs|duty hike|levy)\b", 2.5),
    (r"\b(demurrage|penalt|penalty|fine|fines)\b", 2.0),
    (r"\b(crisis|crises|disrupt|disruption|disrupted)\b", 3.5),
    (r"\b(cylone|cyclone|flood|floods|storm|storms|monsoon)\b", 2.5),
    (r"\b(export ban|import ban|restriction|restrictions)\b", 3.5),
    (r"\b(reopen|reopened|resume|resumed|normalis|normalize|easing|ease|stabiliz|calm)\b", -2.5),
    (r"\b(record high|all-time high)\b", 2.0),
]

THEMES = {
    "port_congestion": [r"port", r"congestion", r"berth", r"container", r"terminal", r"chattogram", r"suez"],
    "red_sea_security": [r"red sea", r"houthi", r"bab el-mandeb", r"suez", r"piracy", r"attack"],
    "commodity_price": [r"price", r"spike", r"surge", r"cotton", r"jute", r"freight rate", r"bunker"],
    "trade_policy": [r"tariff", r"sanction", r"embargo", r"ban", r"policy", r"duty"],
    "weather_monsoon": [r"monsoon", r"flood", r"cyclone", r"storm"],
    "labor_strike": [r"strike", r"walkout", r"union", r"protest"],
}

SEEDED_FALLBACK_SIGNALS = [
    {"theme": "port_congestion", "severity": 35, "title_en": "Seeded fallback: regional transshipment hubs report intermittent berth waits",
     "source": "seeded_fallback", "url": None},
    {"theme": "red_sea_security", "severity": 55, "title_en": "Seeded fallback: Red Sea routing risk remains elevated in planning assumptions",
     "source": "seeded_fallback", "url": None},
    {"theme": "trade_policy", "severity": 25, "title_en": "Seeded fallback: destination-market tariff reviews continue for key sectors",
     "source": "seeded_fallback", "url": None},
]


def _score_text(text: str) -> float:
    score = 0.0
    hits = 0
    lowered = text.lower()
    for pattern, weight in DISRUPTION_LEXICON:
        if re.search(pattern, lowered):
            score += weight
            hits += 1
    words = max(1, len(lowered.split()))
    normalized = max(0.0, min(100.0, score * 8.0 + hits * 2.0))
    return round(normalized, 1)


def _theme_of(title: str) -> str:
    lowered = title.lower()
    best, best_n = "general", 0
    for theme, pats in THEMES.items():
        n = sum(1 for p in pats if re.search(p, lowered))
        if n > best_n:
            best, best_n = theme, n
    return best


def _cache_get(key: str) -> Optional[Dict[str, Any]]:
    with SessionLocal() as db:
        row = db.get(ExternalFeedCache, key)
        if row is None:
            return None
        age = (datetime.now(timezone.utc) - row.fetched_at.replace(tzinfo=timezone.utc)).total_seconds()
        if age > GDELT_TTL:
            return None
        return json.loads(row.payload_json)


def _cache_put(key: str, payload: Dict[str, Any]) -> None:
    with SessionLocal() as db:
        row = db.get(ExternalFeedCache, key)
        if row is None:
            row = ExternalFeedCache(key=key, source="gdelt_doc_api", payload_json="", fetched_at=datetime.now(timezone.utc))
            db.add(row)
        row.payload_json = json.dumps(payload, ensure_ascii=False)
        row.fetched_at = datetime.now(timezone.utc)
        db.commit()


def fetch_trade_signals(topic: str, region: str = "global", max_records: int = 25) -> Dict[str, Any]:
    topic = topic if topic in TOPICS else "supply_chain"
    region = (region or "global").strip()[:64]
    cache_key = f"gdelt:{topic}:{region}:{max_records}"
    cached = _cache_get(cache_key)
    if cached is not None:
        cached["cache"] = "hit"
        cached["note_bn"] = BN["cached_bn"]
        return cached

    query = TOPICS[topic]["query"]
    if region and region.lower() not in {"global", "all"}:
        query = f"({query}) AND ({region})"
    params = {
        "query": query,
        "mode": "artlist",
        "maxrecords": str(max_records),
        "format": "json",
        "startdatetime": (datetime.now(timezone.utc) - timedelta(days=7)).strftime("%Y%m%d%H%M%S"),
    }
    source = "gdelt_live"
    evidence = "gdelt_articles_scored_locally"
    articles: List[Dict[str, Any]] = []
    try:
        with httpx.Client(timeout=GDELT_TIMEOUT, headers={"User-Agent": "ExportPilotAI/2026.10 (research)"}) as client:
            resp = client.get(GDELT_URL, params=params)
        resp.raise_for_status()
        data = resp.json()
        for art in (data.get("articles") or [])[:max_records]:
            title = art.get("title") or ""
            articles.append({
                "title": title[:300],
                "url": art.get("url"),
                "domain": art.get("domain"),
                "date": art.get("seendate"),
                "language": art.get("language"),
                "severity": _score_text(title),
                "theme": _theme_of(title),
            })
    except Exception as exc:
        source = "seeded_fallback"
        evidence = "gdelt_unreachable_seeded_signals"
        articles = [dict(s, severity=s["severity"], theme=s["theme"]) for s in SEEDED_FALLBACK_SIGNALS]
        articles = [{**a, "title": a["title_en"], "url": None, "domain": "seeded", "date": None,
                     "language": "en", "error": str(exc)[:120]} for a in articles]

    articles.sort(key=lambda a: a["severity"], reverse=True)
    themes: Dict[str, Dict[str, Any]] = {}
    for a in articles:
        t = themes.setdefault(a["theme"], {"theme": a["theme"], "count": 0, "max_severity": 0.0, "mean_severity": 0.0, "_sum": 0.0})
        t["count"] += 1
        t["_sum"] += a["severity"]
        t["max_severity"] = max(t["max_severity"], a["severity"])
    for t in themes.values():
        t["mean_severity"] = round(t.pop("_sum") / max(1, t["count"]), 1)
    theme_list = sorted(themes.values(), key=lambda t: t["max_severity"], reverse=True)
    severity = round(sum(a["severity"] for a in articles) / max(1, len(articles)), 1) if articles else 0.0

    # risk delta vs previous persisted snapshot of the same topic
    with SessionLocal() as db:
        prev = (db.query(TradeSignalSnapshot)
                .filter(TradeSignalSnapshot.topic == topic)
                .order_by(TradeSignalSnapshot.fetched_at.desc())
                .first())
        prev_severity = prev.severity_score if prev else None
        risk_delta = round(severity - prev_severity, 1) if prev_severity is not None else 0.0
        snap = TradeSignalSnapshot(
            topic=topic, region=region, source=source, evidence_status=evidence,
            severity_score=severity, risk_delta=risk_delta, articles_count=len(articles),
            signals_json={"themes": theme_list, "articles": articles[:50]},
        )
        db.add(snap)
        db.commit()

    payload = {
        "topic": topic,
        "region": region,
        "source": source,
        "data_source": "https://api.gdeltproject.org/api/v2/doc/doc (free, no key)" if source == "gdelt_live" else "seeded fallback signals",
        "evidence_status": evidence,
        "cache": "miss",
        "severity_score": severity,
        "previous_severity": prev_severity,
        "risk_delta": risk_delta,
        "risk_delta_bn": BN["risk_delta_bn"],
        "themes": theme_list,
        "articles": articles[:50],
        "articles_count": len(articles),
        "scoring": {
            "method": "local disruption lexicon over GDELT article titles (regex weights, normalized 0-100)",
            "lexicon_size": len(DISRUPTION_LEXICON),
            "note_en": "Severity is a local keyword score of news titles, not a measured probability of disruption.",
            "note_bn": BN["modelled_not_live_bn"],
        },
        "summary_en": f"{len(articles)} GDELT articles scored for topic '{topic}'; mean severity {severity} (delta {risk_delta:+.1f} vs previous snapshot).",
        "summary_bn": BN["signals_summary_bn"] + f" ({topic}).",
        "fetched_at": datetime.now(timezone.utc).isoformat(),
    }
    _cache_put(cache_key, payload)
    return payload


def recommend_buffer(topic: str, current_stock_units: float, avg_daily_demand_units: float,
                     lead_time_days: float, demand_std_units: Optional[float] = None,
                     batch_size_units: int = 5000, severity_override: Optional[float] = None) -> Dict[str, Any]:
    """Dynamic inventory buffer recommendation driven by signal severity.

    safety_stock = z(severity) * sigma_d * sqrt(L) * (1 + risk_delta/100)
    recommended_buffer = max(safety_stock, lead-time demand) - current_stock
    All inputs are user-declared or modelled; output is a planning estimate.
    """
    signals = fetch_trade_signals(topic)
    severity = severity_override if severity_override is not None else signals["severity_score"]
    risk_delta = 0.0 if severity_override is not None else signals["risk_delta"]
    sigma_d = demand_std_units if demand_std_units and demand_std_units > 0 else max(1.0, avg_daily_demand_units * 0.25)
    lead = max(1.0, lead_time_days)
    z = 1.65 if severity >= 66 else (1.28 if severity >= 33 else 0.84)
    z_adj = z * (1.0 + max(-50.0, min(50.0, risk_delta)) / 100.0)
    safety_stock = z_adj * sigma_d * math.sqrt(lead)
    lead_time_demand = avg_daily_demand_units * lead
    target_cover = max(safety_stock, lead_time_demand)
    recommended = max(0.0, target_cover - current_stock_units)
    recommended_days = round(recommended / max(0.01, avg_daily_demand_units), 1) if avg_daily_demand_units > 0 else None

    trace = [
        {"step": "signal_severity", "value": severity, "note_en": f"Mean lexicon severity for topic '{topic}' (GDELT or fallback)"},
        {"step": "risk_delta", "value": risk_delta, "note_en": "Change vs previous persisted snapshot"},
        {"step": "z_factor", "value": round(z_adj, 3), "note_en": f"Base z={z} adjusted by risk delta"},
        {"step": "demand_std_est", "value": round(sigma_d, 2), "note_en": "User supplied or 25% of daily demand"},
        {"step": "safety_stock", "value": round(safety_stock, 1), "note_en": "z * sigma_d * sqrt(lead_time)"},
        {"step": "lead_time_demand", "value": round(lead_time_demand, 1), "note_en": "avg daily demand * lead time days"},
        {"step": "recommended_buffer_units", "value": round(recommended, 1), "note_en": "target cover minus current stock"},
    ]
    return {
        "topic": topic,
        "signal_source": signals["source"] + ("+severity_override" if severity_override is not None else ""),
        "evidence_status": signals["evidence_status"],
        "severity_score": severity,
        "risk_delta": risk_delta,
        "current_stock_units": current_stock_units,
        "avg_daily_demand_units": avg_daily_demand_units,
        "lead_time_days": lead_time_days,
        "recommended_buffer_units": round(recommended, 1),
        "recommended_buffer_units_bn": BN["recommended_buffer_units_bn"],
        "recommended_buffer_days": recommended_days,
        "projected_stockout_risk_note": "Planning estimate only; not a measured stockout probability.",
        "reasoning_trace": trace,
        "reasoning_bn": BN["reasoning_bn"],
        "summary_en": f"Recommended buffer: {recommended:.0f} units ({recommended_days} days of demand) given severity {severity}. Modelled estimate.",
        "summary_bn": BN["buffer_summary_bn"],
        "batch_size_units": batch_size_units,
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
    }
