"""Free external data feeds for the Supply Chain Nexus (A6).

- World Bank Open Data (free, no key): Bangladesh trade/logistics macro
  indicators for GET /api/v1/intelligence/macro-indicators.
- OpenStreetMap Overpass API (free, no key): real port geography nodes for
  GET /api/v1/ports/geo. Cached in SQLite (external_feed_cache) with a seeded
  fallback labelled source "seeded".

All responses are cached with TTL and degrade gracefully offline. Every
payload carries evidence_status and data_source labels.
No em dash or en dash is used in this file.
"""

from __future__ import annotations

import json
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from backend.bn_strings import BN
from backend.database import SessionLocal
from backend.models import ExternalFeedCache

WB_BASE = "https://api.worldbank.org/v2/country/BD/indicator"
WB_INDICATORS = {
    "trade_pct_gdp": ("NE.TRD.GNFS.ZS", "Trade (% of GDP)"),
    "exports_pct_gdp": ("NE.EXP.GNFS.ZS", "Exports of goods and services (% of GDP)"),
    "container_port_throughput_teu": ("IS.SHP.GOOD.MT", "Container port throughput (TEU)"),
    "gdp_current_usd": ("NY.GDP.MKTP.CD", "GDP (current US$)"),
}
WB_TTL = 6 * 3600

OVERPASS_URL = "https://overpass-api.de/api/interpreter"
OVERPASS_TTL = 24 * 3600

# Seeded fallback coordinates (approximate real locations), labelled seeded.
SEEDED_PORT_GEO = {
    "Chattogram BDCGP": {"lat": 22.3042, "lon": 91.8006, "country": "Bangladesh"},
    "Singapore PSA": {"lat": 1.2644, "lon": 103.8200, "country": "Singapore"},
    "Port Klang": {"lat": 3.0000, "lon": 101.4000, "country": "Malaysia"},
    "Colombo": {"lat": 6.9550, "lon": 79.8500, "country": "Sri Lanka"},
    "Jebel Ali": {"lat": 24.9850, "lon": 55.0600, "country": "UAE"},
    "Busan": {"lat": 35.1000, "lon": 129.0400, "country": "South Korea"},
    "Rotterdam": {"lat": 51.9550, "lon": 4.0300, "country": "Netherlands"},
    "Hamburg": {"lat": 53.5430, "lon": 9.9800, "country": "Germany"},
    "Felixstowe": {"lat": 51.9550, "lon": 1.3000, "country": "United Kingdom"},
    "Tokyo": {"lat": 35.6100, "lon": 139.7800, "country": "Japan"},
    "Los Angeles": {"lat": 33.7400, "lon": -118.2700, "country": "United States"},
    "Jeddah": {"lat": 21.4900, "lon": 39.1800, "country": "Saudi Arabia"},
}


def _cache_get(key: str, ttl: int) -> Optional[Dict[str, Any]]:
    with SessionLocal() as db:
        row = db.get(ExternalFeedCache, key)
        if row is None:
            return None
        age = (datetime.now(timezone.utc) - row.fetched_at.replace(tzinfo=timezone.utc)).total_seconds()
        if age > ttl:
            return None
        return json.loads(row.payload_json)


def _cache_put(key: str, source: str, payload: Dict[str, Any]) -> None:
    with SessionLocal() as db:
        row = db.get(ExternalFeedCache, key)
        if row is None:
            row = ExternalFeedCache(key=key, source=source, payload_json="", fetched_at=datetime.now(timezone.utc))
            db.add(row)
        row.source = source
        row.payload_json = json.dumps(payload, ensure_ascii=False)
        row.fetched_at = datetime.now(timezone.utc)
        db.commit()


def fetch_macro_indicators() -> Dict[str, Any]:
    """World Bank Open Data for Bangladesh, cached 6h, seeded fallback."""
    cache_key = "worldbank_bd_macro"
    cached = _cache_get(cache_key, WB_TTL)
    if cached is not None:
        cached["cache"] = "hit"
        return cached
    indicators: List[Dict[str, Any]] = []
    source = "worldbank_open_data_live"
    evidence = "live_open_data_cached"
    try:
        import httpx
        with httpx.Client(timeout=15.0, headers={"User-Agent": "ExportPilotAI/2026.10 (educational)"}) as client:
            for key, (code, label) in WB_INDICATORS.items():
                resp = client.get(
                    f"{WB_BASE}/{code}",
                    params={"format": "json", "date": "2019:2025", "per_page": 50, "MRNEV": 1},
                )
                resp.raise_for_status()
                payload = resp.json()
                series = []
                if isinstance(payload, list) and len(payload) > 1 and isinstance(payload[1], list):
                    for row in payload[1]:
                        if row.get("value") is not None:
                            series.append({"year": row.get("date"), "value": row.get("value")})
                series.sort(key=lambda r: r["year"] or "")
                indicators.append({"key": key, "indicator_code": code, "label_en": label,
                                   "latest": series[-1] if series else None, "series": series[-6:]})
    except Exception as exc:
        source = "seeded_fallback"
        evidence = "worldbank_unreachable_cached_or_seeded"
        indicators = [
            {"key": k, "indicator_code": code, "label_en": label,
             "latest": None, "series": [], "fallback_note": f"World Bank API unreachable ({str(exc)[:80]}); seeded reference placeholder, not live data."}
            for k, (code, label) in WB_INDICATORS.items()
        ]
    payload = {
        "country": "Bangladesh (BD)",
        "indicators": indicators,
        "source": source,
        "data_source": "https://api.worldbank.org/v2 (free, no key)" if source.startswith("worldbank") else "seeded fallback",
        "evidence_status": evidence,
        "cache": "miss",
        "note_bn": BN["macro_indicators_bn"] if source == "seeded_fallback" else BN["live_bn"],
        "note_en": "Live World Bank Open Data (free API), cached 6h." if source.startswith("worldbank") else "World Bank API unreachable; seeded placeholder shown. Not live data.",
        "fetched_at": datetime.now(timezone.utc).isoformat(),
    }
    _cache_put(cache_key, source, payload)
    return payload


def get_port_geo() -> Dict[str, Any]:
    """Real port geography from OSM Overpass (free), cached 24h, seeded fallback."""
    cache_key = "overpass_port_geo_v1"
    cached = _cache_get(cache_key, OVERPASS_TTL)
    if cached is not None:
        cached["cache"] = "hit"
        return cached
    nodes: List[Dict[str, Any]] = []
    source = "openstreetmap_overpass_live"
    evidence = "live_open_data_cached"
    try:
        import httpx
        query = (
            "[out:json][timeout:25];"
            "(" + "".join(
                f'node["harbour"="yes"]["name"~"{name}",i](around:40000,{lat},{lon});'
                for name, (lat, lon) in [("Chattogram", (22.3042, 91.8006)), ("Singapore", (1.2644, 103.8200)),
                                          ("Port Klang", (3.0, 101.4)), ("Colombo", (6.955, 79.85)),
                                          ("Jebel Ali", (24.985, 55.06)), ("Busan", (35.1, 129.04)),
                                          ("Rotterdam", (51.955, 4.03)), ("Hamburg", (53.543, 9.98)),
                                          ("Felixstowe", (51.955, 1.3)), ("Tokyo", (35.61, 139.78)),
                                          ("Los Angeles", (33.74, -118.27)), ("Jeddah", (21.49, 39.18))]
            ) + ");out tags center 60;"
        )
        with httpx.Client(timeout=30.0, headers={"User-Agent": "ExportPilotAI/2026.10 (educational)"}) as client:
            resp = client.post(OVERPASS_URL, data={"data": query})
        resp.raise_for_status()
        for el in resp.json().get("elements", []):
            tags = el.get("tags", {})
            lat = el.get("lat") or (el.get("center") or {}).get("lat")
            lon = el.get("lon") or (el.get("center") or {}).get("lon")
            if lat is None or lon is None:
                continue
            nodes.append({"name": tags.get("name", "unnamed"), "lat": lat, "lon": lon,
                          "harbour": tags.get("harbour"), "port": tags.get("port")})
    except Exception:
        source = "seeded"
        evidence = "seeded_reference_geo"
        nodes = [{"name": name, "lat": v["lat"], "lon": v["lon"], "country": v["country"]}
                 for name, v in SEEDED_PORT_GEO.items()]
    payload = {
        "nodes": nodes,
        "count": len(nodes),
        "source": source,
        "data_source": "https://overpass-api.de (OpenStreetMap, free, no key)" if source.startswith("openstreetmap") else "seeded coordinates",
        "evidence_status": evidence,
        "cache": "miss",
        "note_en": "Live OpenStreetMap Overpass fetch, cached 24h." if source.startswith("openstreetmap") else "Overpass unreachable; seeded coordinates shown (approximate real locations).",
        "note_bn": BN["seeded_reference_bn"] if source == "seeded" else BN["live_bn"],
        "fetched_at": datetime.now(timezone.utc).isoformat(),
    }
    _cache_put(cache_key, source, payload)
    return payload
