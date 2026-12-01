"""Multi-objective routing optimizer (A4): Pareto front + weighted-sum +
tabular Q-learning agent over discretized route-choice states.

Candidate routes are generated programmatically:
Chattogram -> hub transshipment {Singapore PSA, Port Klang, Colombo,
Jebel Ali, Busan} -> destination, plus direct Suez / Cape corridors from
DESTINATION_CORRIDOR_DATA. Objectives: transit_time, cost, co2, risk.

HONEST-DATA CONVENTION: all corridor values are modelled planning assumptions
(existing DESTINATION_CORRIDOR_DATA style), the Q-learning agent is trained on
the synthetic lane history (backend/data/supply_chain_history.json).
agent_type "tabular_q_learning_synthetic", evidence_status "modelled_not_live".
No em dash or en dash is used in this file.
"""

from __future__ import annotations

import json
import math
import random
from functools import lru_cache
from pathlib import Path
from typing import Any, Dict, List, Optional

from backend.bn_strings import BN

HUBS = {
    "Singapore PSA": {"leg_days_from_ctg": 9, "leg_cost_per_teu": 620, "hub_dwell_days": 2.0, "co2_factor": 0.126, "risk": 0.10},
    "Port Klang": {"leg_days_from_ctg": 8, "leg_cost_per_teu": 540, "hub_dwell_days": 2.5, "co2_factor": 0.130, "risk": 0.12},
    "Colombo": {"leg_days_from_ctg": 6, "leg_cost_per_teu": 480, "hub_dwell_days": 3.0, "co2_factor": 0.124, "risk": 0.22},
    "Jebel Ali": {"leg_days_from_ctg": 11, "leg_cost_per_teu": 700, "hub_dwell_days": 2.2, "co2_factor": 0.132, "risk": 0.18},
    "Busan": {"leg_days_from_ctg": 12, "leg_cost_per_teu": 760, "hub_dwell_days": 2.4, "co2_factor": 0.128, "risk": 0.10},
}

DATA_PATH = Path(__file__).resolve().parent / "data" / "supply_chain_history.json"


def _corridors() -> Dict[str, Any]:
    # lazy import: intelligence_router imports this module for the endpoint
    from backend.intelligence_router import DESTINATION_CORRIDOR_DATA
    return DESTINATION_CORRIDOR_DATA

RISK_SURCHARGE_RATE = 0.0045
INSURANCE_RATE = 0.0015


def _dest_leg_factor(dest: Dict[str, Any], hub: str) -> float:
    """Modelled second-leg factor from hub to destination vs direct distance."""
    base = dest["distance_nm"]
    hub_penalty = {"Singapore PSA": 0.62, "Port Klang": 0.66, "Colombo": 0.55, "Jebel Ali": 0.45, "Busan": 0.70}[hub]
    return max(0.3, hub_penalty)


def generate_candidate_routes(destination_port: str, containers_teu: int, cargo_value_usd: float,
                              month: int = 6) -> List[Dict[str, Any]]:
    dest = _corridors().get(destination_port)
    if dest is None:
        raise KeyError(destination_port)
    candidates: List[Dict[str, Any]] = []
    base_freight = dest["base_teu_usd"] * containers_teu
    insurance = round(cargo_value_usd * INSURANCE_RATE, 2)
    war = round(cargo_value_usd * RISK_SURCHARGE_RATE, 2)
    monsoon = 1.15 if month in (6, 7, 8, 9, 10) else 1.0

    # direct corridors
    candidates.append({
        "route_id": "direct_suez", "name_en": f"Chattogram -> Suez/Red Sea -> {destination_port} (direct)",
        "legs": ["Chattogram BDCGP", destination_port],
        "transit_days": dest["suez_days"], "freight_usd": round(base_freight * 1.0 * monsoon, 2),
        "insurance_usd": war, "co2_kg": round(containers_teu * dest["distance_nm"] * 0.118, 1),
        "risk_score": 0.72, "risk_level": "HIGH",
    })
    candidates.append({
        "route_id": "direct_cape", "name_en": f"Chattogram -> Cape of Good Hope -> {destination_port} (safe)",
        "legs": ["Chattogram BDCGP", destination_port],
        "transit_days": dest["cape_days"], "freight_usd": round(base_freight * 1.12 * monsoon, 2),
        "insurance_usd": insurance, "co2_kg": round(containers_teu * dest["distance_nm"] * 0.145, 1),
        "risk_score": 0.12, "risk_level": "LOW",
    })
    # hub transshipment routes
    for hub, h in HUBS.items():
        factor = _dest_leg_factor(dest, hub)
        transit = h["leg_days_from_ctg"] + h["hub_dwell_days"] + dest["suez_days"] * factor
        freight = (h["leg_cost_per_teu"] + dest["base_teu_usd"] * factor) * containers_teu * monsoon
        co2 = containers_teu * dest["distance_nm"] * h["co2_factor"]
        risk = min(0.9, h["risk"] + (0.25 if hub in ("Colombo", "Jebel Ali") and month in (6, 7, 8, 9, 10) else 0.0))
        candidates.append({
            "route_id": f"hub_{hub.split()[0].lower()}",
            "name_en": f"Chattogram -> {hub} -> {destination_port}",
            "legs": ["Chattogram BDCGP", hub, destination_port],
            "transit_days": round(transit, 1),
            "freight_usd": round(freight, 2),
            "insurance_usd": insurance if risk < 0.5 else war,
            "co2_kg": round(co2, 1),
            "risk_score": round(risk, 3),
            "risk_level": "LOW" if risk < 0.25 else ("MODERATE" if risk < 0.5 else "HIGH"),
        })
    return candidates


def _normalize(candidates: List[Dict[str, Any]]) -> List[Dict[str, float]]:
    keys = [("transit_days", "time"), ("freight_usd", "cost"), ("co2_kg", "co2"), ("risk_score", "risk")]
    mins = {k: min(c[k] for c in candidates) for k, _ in keys}
    maxs = {k: max(c[k] for c in candidates) for k, _ in keys}
    out = []
    for c in candidates:
        norm = {}
        for k, _name in keys:
            span = maxs[k] - mins[k]
            norm[k] = 0.0 if span == 0 else (c[k] - mins[k]) / span
        out.append(norm)
    return out


def pareto_front(candidates: List[Dict[str, Any]]) -> List[int]:
    """Indices of non-dominated candidates on (time, cost, co2, risk), all minimized."""
    norms = _normalize(candidates)
    front = []
    for i, ni in enumerate(norms):
        dominated = False
        for j, nj in enumerate(norms):
            if i == j:
                continue
            if all(nj[k] <= ni[k] for k in ni) and any(nj[k] < ni[k] for k in ni):
                dominated = True
                break
        if not dominated:
            front.append(i)
    return front


def weighted_scores(candidates: List[Dict[str, Any]], w_time: float, w_cost: float, w_co2: float, w_risk: float) -> List[float]:
    norms = _normalize(candidates)
    total = max(1e-9, w_time + w_cost + w_co2 + w_risk)
    return [
        (w_time * n["transit_days"] + w_cost * n["freight_usd"] + w_co2 * n["co2_kg"] + w_risk * n["risk_score"]) / total
        for n in norms
    ]


# ---------------------------------------------------------------------------
# Tabular Q-learning agent over discretized states, trained on synthetic lanes
# ---------------------------------------------------------------------------

@lru_cache(maxsize=1)
def _load_lanes() -> Dict[str, Any]:
    with DATA_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def _state(destination_port: str, month: int, congestion_bucket: int) -> tuple:
    region = _corridors()[destination_port]["region"]
    return (region, month // 3, congestion_bucket)


@lru_cache(maxsize=1)
def train_q_agent(episodes: int = 400) -> Dict[str, Any]:
    """Tabular Q-learning: state=(region, season, congestion), action=route.
    Reward = negative normalized weighted cost using lane-history statistics.
    Trained on the synthetic lane dataset. Deterministic seed."""
    rng = random.Random(20261117)
    lanes = _load_lanes()["lanes"]
    # per-lane stats from synthetic history give the reward shaping
    lane_stats = {}
    for lane in lanes:
        recs = lane["records"]
        transits = [r["transit_days_actual"] for r in recs]
        freights = [r["freight_per_teu_usd"] for r in recs]
        lane_stats[lane["destination"]] = {
            "mean_transit": sum(transits) / len(transits),
            "std_transit": math.sqrt(sum((t - sum(transits) / len(transits)) ** 2 for t in transits) / len(transits)) or 1.0,
            "mean_freight": sum(freights) / len(freights),
            "disruption_rate": sum(1 for r in recs if r["disruption_event"]) / len(recs),
        }
    dests = list(_corridors().keys())
    q: Dict[tuple, List[float]] = {}
    alpha, gamma, eps = 0.2, 0.9, 0.15
    for _ in range(episodes):
        dest = rng.choice(dests)
        month = rng.randint(1, 12)
        bucket = rng.randint(0, 2)
        state = _state(dest, month, bucket)
        candidates = generate_candidate_routes(dest, containers_teu=2, cargo_value_usd=48000, month=month)
        if state not in q:
            q[state] = [0.0] * len(candidates)
        if rng.random() < eps:
            action = rng.randrange(len(candidates))
        else:
            action = max(range(len(candidates)), key=lambda a: q[state][a])
        c = candidates[action]
        stats = lane_stats.get(dest, {"mean_transit": c["transit_days"], "std_transit": 3.0, "mean_freight": c["freight_usd"] / 2, "disruption_rate": 0.1})
        delay = max(0.0, c["transit_days"] - stats["mean_transit"]) / max(1.0, stats["std_transit"])
        overpay = max(0.0, c["freight_usd"] / 2 - stats["mean_freight"]) / max(1.0, stats["mean_freight"])
        risk = c["risk_score"] + stats["disruption_rate"]
        reward = -(0.45 * delay + 0.30 * overpay + 0.25 * risk)
        next_state = _state(dest, (month % 12) + 1, bucket)
        candidates_next = generate_candidate_routes(dest, 2, 48000, month=(month % 12) + 1)
        if next_state not in q:
            q[next_state] = [0.0] * len(candidates_next)
        q[state][action] += alpha * (reward + gamma * max(q[next_state]) - q[state][action])
    return {"q": q, "lane_stats": lane_stats, "episodes": episodes}


def q_learning_recommend(destination_port: str, containers_teu: int, cargo_value_usd: float,
                         month: int = 6, congestion_bucket: int = 1) -> Dict[str, Any]:
    agent = train_q_agent()
    candidates = generate_candidate_routes(destination_port, containers_teu, cargo_value_usd, month)
    state = _state(destination_port, month, congestion_bucket)
    q_values = agent["q"].get(state)
    if not q_values or len(q_values) != len(candidates):
        return {"available": False, "reason": "no trained Q values for this state; use weighted_sum or pareto"}
    action = max(range(len(candidates)), key=lambda a: q_values[a])
    return {
        "available": True,
        "state": {"destination": destination_port, "month": month, "congestion_bucket": congestion_bucket},
        "recommended_route_id": candidates[action]["route_id"],
        "q_values": [round(v, 4) for v in q_values],
        "agent_type": "tabular_q_learning_synthetic",
        "evidence_status": "modelled_not_live",
        "training": {"episodes": agent["episodes"], "data_source": "backend/data/supply_chain_history.json (synthetic)"},
    }


def optimize_routes(destination_port: str, containers_teu: int, cargo_value_usd: float,
                    w_time: float = 0.3, w_cost: float = 0.3, w_co2: float = 0.2, w_risk: float = 0.2,
                    method: str = "weighted_sum", month: int = 6) -> Dict[str, Any]:
    candidates = generate_candidate_routes(destination_port, containers_teu, cargo_value_usd, month)
    front_idx = pareto_front(candidates)
    scores = weighted_scores(candidates, w_time, w_cost, w_co2, w_risk)
    best_idx = min(range(len(candidates)), key=lambda i: scores[i])
    front_routes = []
    for i in front_idx:
        c = dict(candidates[i])
        c["weighted_score"] = round(scores[i], 4)
        c["pareto_optimal"] = True
        c["total_cost_usd"] = round(c["freight_usd"] + c["insurance_usd"], 2)
        front_routes.append(c)
    front_routes.sort(key=lambda c: c["weighted_score"])
    all_routes = []
    for i, c in enumerate(candidates):
        cc = dict(c)
        cc["weighted_score"] = round(scores[i], 4)
        cc["pareto_optimal"] = i in front_idx
        cc["total_cost_usd"] = round(c["freight_usd"] + c["insurance_usd"], 2)
        all_routes.append(cc)
    recommended = dict(all_routes[best_idx])
    recommended["recommended"] = True

    ql = q_learning_recommend(destination_port, containers_teu, cargo_value_usd, month) if method == "q_learning" else None

    rationale = [
        {"objective": "transit_time", "weight": w_time, "best_route": min(candidates, key=lambda c: c["transit_days"])["route_id"]},
        {"objective": "cost", "weight": w_cost, "best_route": min(candidates, key=lambda c: c["freight_usd"])["route_id"]},
        {"objective": "co2", "weight": w_co2, "best_route": min(candidates, key=lambda c: c["co2_kg"])["route_id"]},
        {"objective": "risk", "weight": w_risk, "best_route": min(candidates, key=lambda c: c["risk_score"])["route_id"]},
    ]
    return {
        "destination_port": destination_port,
        "containers_teu": containers_teu,
        "cargo_value_usd": cargo_value_usd,
        "month": month,
        "method": method,
        "weights": {"w_time": w_time, "w_cost": w_cost, "w_co2": w_co2, "w_risk": w_risk},
        "candidate_count": len(candidates),
        "pareto_front_size": len(front_idx),
        "pareto_routes": front_routes,
        "all_routes": all_routes,
        "recommended_route": recommended,
        "q_learning": ql,
        "objective_rationale": rationale,
        "evidence_status": "modelled_not_live",
        "data_source": "DESTINATION_CORRIDOR_DATA modelled corridors + synthetic lane history (supply_chain_history.json)",
        "note_en": "Route costs, times, CO2 and risk are modelled planning assumptions, not live carrier quotes.",
        "note_bn": BN["modelled_not_live_bn"],
        "summary_en": f"{len(front_idx)} Pareto-optimal routes for {destination_port}; recommended {recommended['route_id']} at weighted score {recommended['weighted_score']}.",
        "summary_bn": BN["pareto_summary_bn"],
    }
