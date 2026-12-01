"""N-tier supplier dependency graph and single-point-of-failure detection (A2).

Builds a dedicated NetworkX graph: raw-material sources -> tier-2 processors ->
tier-1 suppliers -> factories (from the seeded EXPANDED_FACTORIES list) ->
logistics nodes (Chattogram port, freight corridors) -> markets.

HONEST-DATA CONVENTION: the graph is a SEEDED REFERENCE GRAPH. Factory nodes
come from the app's own seeded factory roster; tier-1/tier-2/raw-material nodes
are modelled from sector commodity chains. evidence_status
"seeded_reference_graph" unless live supplier data is connected (it is not).

SPOF detection uses articulation points and betweenness centrality (real
networkx algorithms over the seeded graph).
No em dash or en dash is used in this file.
"""

from __future__ import annotations

from functools import lru_cache
from typing import Any, Dict, List, Optional

import networkx as nx

from backend.bn_strings import BN
from backend.seed_expansion import EXPANDED_FACTORIES

# Sector (Bengali seed value) -> commodity chain used to build tiers.
SECTOR_CHAINS: Dict[str, Dict[str, List[Dict[str, Any]]]] = {
    "default": {
        "commodity": "mixed_inputs",
        "raw_materials": [
            {"id": "rm_fiber", "label": "Raw fibre / hides / clay / agro input", "lead_time_days": 21, "criticality": 0.9},
        ],
        "tier2": [
            {"id": "t2_processing", "label": "Dye, chemical, tanning or processing plant", "lead_time_days": 14, "criticality": 0.8},
            {"id": "t2_packaging", "label": "Packaging & carton supplier", "lead_time_days": 7, "criticality": 0.4},
        ],
        "tier1": [
            {"id": "t1_merchant", "label": "Tier-1 input merchant / indenting house", "lead_time_days": 10, "criticality": 0.7},
        ],
    },
    "jute": {
        "commodity": "jute",
        "raw_materials": [
            {"id": "rm_jute_fiber", "label": "Raw jute fibre (Mesta/White jute)", "lead_time_days": 30, "criticality": 0.95},
        ],
        "tier2": [
            {"id": "t2_jute_yarn", "label": "Jute yarn & twine mill", "lead_time_days": 14, "criticality": 0.85},
            {"id": "t2_dye", "label": "Azo-free dye & chemical supplier", "lead_time_days": 10, "criticality": 0.7},
        ],
        "tier1": [
            {"id": "t1_jute_merchant", "label": "Jute merchant (paat arat)", "lead_time_days": 12, "criticality": 0.9},
        ],
    },
    "garments": {
        "commodity": "garments",
        "raw_materials": [
            {"id": "rm_cotton", "label": "Raw cotton / cotton yarn import", "lead_time_days": 35, "criticality": 0.9},
            {"id": "rm_fabric", "label": "Woven/knit fabric (local mills + import)", "lead_time_days": 21, "criticality": 0.85},
        ],
        "tier2": [
            {"id": "t2_dyeing", "label": "Dyeing & finishing house", "lead_time_days": 10, "criticality": 0.8},
            {"id": "t2_trims", "label": "Trims, buttons, zippers, labels supplier", "lead_time_days": 14, "criticality": 0.6},
        ],
        "tier1": [
            {"id": "t1_bh", "label": "Buying house / local agent", "lead_time_days": 7, "criticality": 0.5},
        ],
    },
    "leather": {
        "commodity": "leather",
        "raw_materials": [
            {"id": "rm_hides", "label": "Raw hides & skins", "lead_time_days": 21, "criticality": 0.9},
        ],
        "tier2": [
            {"id": "t2_tannery", "label": "LWG tannery (Cr-free tanning chemicals)", "lead_time_days": 21, "criticality": 0.95},
        ],
        "tier1": [
            {"id": "t1_leather_merchant", "label": "Leather merchant / tannery liaison", "lead_time_days": 10, "criticality": 0.8},
        ],
    },
    "ceramics": {
        "commodity": "ceramics",
        "raw_materials": [
            {"id": "rm_clay", "label": "Ball clay, feldspar, china clay", "lead_time_days": 21, "criticality": 0.85},
        ],
        "tier2": [
            {"id": "t2_glaze", "label": "Glaze, frit & lead-free colour supplier", "lead_time_days": 14, "criticality": 0.8},
            {"id": "t2_carton", "label": "5-ply export carton printer", "lead_time_days": 7, "criticality": 0.5},
        ],
        "tier1": [
            {"id": "t1_ceramic_merchant", "label": "Ceramic raw-material importer", "lead_time_days": 12, "criticality": 0.75},
        ],
    },
    "agro": {
        "commodity": "agro",
        "raw_materials": [
            {"id": "rm_agro", "label": "Raw agro produce (spices, rice, fish)", "lead_time_days": 14, "criticality": 0.9},
        ],
        "tier2": [
            {"id": "t2_processing", "label": "HACCP processing / freezing / dehydration unit", "lead_time_days": 14, "criticality": 0.9},
            {"id": "t2_pack", "label": "Vacuum pouch & label supplier", "lead_time_days": 7, "criticality": 0.5},
        ],
        "tier1": [
            {"id": "t1_agro_supplier", "label": "Contract grower / aggregator", "lead_time_days": 10, "criticality": 0.85},
        ],
    },
}


def _chain_for(sector_bn: str) -> Dict[str, Any]:
    s = (sector_bn or "").lower()
    jute_kw = ['পাট']
    garment_kw = ['পোশাক', 'গার্মেন্ট']
    leather_kw = ['চামড়া']
    ceramic_kw = ['সিরামিক', 'টেরাকোটা']
    agro_kw = ['খাদ্য', 'চা', 'রাইস']
    if any(k in s for k in jute_kw):
        return SECTOR_CHAINS["jute"]
    if any(k in s for k in garment_kw) or "denim" in s or "knit" in s or "sport" in s:
        return SECTOR_CHAINS["garments"]
    if any(k in s for k in leather_kw) or "footwear" in s:
        return SECTOR_CHAINS["leather"]
    if any(k in s for k in ceramic_kw) or "ceramic" in s or "terracotta" in s:
        return SECTOR_CHAINS["ceramics"]
    if any(k in s for k in agro_kw) or any(w in s for w in ("food", "spice", "fish", "tea", "seafood", "agro", "organic")):
        return SECTOR_CHAINS["agro"]
    return SECTOR_CHAINS["default"]


@lru_cache(maxsize=1)
def build_supplier_graph() -> nx.DiGraph:
    g = nx.DiGraph()
    g.add_node("CHATTOGRAM_PORT", label="Chattogram Port (BDCGP)", type="logistics", tier=0,
               lat=22.3042, lon=91.8006)
    g.add_node("FREIGHT_CORRIDOR", label="Ocean freight corridor", type="logistics", tier=0)
    g.add_edge("CHATTOGRAM_PORT", "FREIGHT_CORRIDOR", relation="ships_via", lead_time_days=26, criticality=0.9)

    for fac in EXPANDED_FACTORIES:
        fid = fac["id"]
        sector = fac.get("sector", "")
        chain = _chain_for(sector)
        commodity = chain["commodity"]
        g.add_node(fid, label=fac.get("factory_name", fid), type="factory", tier=0,
                   sector=sector, commodity=commodity, district=fac.get("district", ""),
                   capacity_monthly=fac.get("capacity_monthly", 0))
        # factory -> logistics
        g.add_edge(fid, "CHATTOGRAM_PORT", relation="ships_from", lead_time_days=3,
                   capacity_units=fac.get("capacity_monthly", 0), criticality=0.8)
        # tier-1 -> factory
        for t1 in chain["tier1"]:
            t1_id = f"{t1['id']}__{commodity}"
            g.add_node(t1_id, label=t1["label"], type="tier1", tier=1, commodity=commodity)
            g.add_edge(t1_id, fid, relation="supplies", lead_time_days=t1["lead_time_days"],
                       capacity_units=fac.get("capacity_monthly", 0) // 2 + 100, criticality=t1["criticality"])
            # tier-2 -> tier-1
            for t2 in chain["tier2"]:
                t2_id = f"{t2['id']}__{commodity}"
                if not g.has_node(t2_id):
                    g.add_node(t2_id, label=t2["label"], type="tier2", tier=2, commodity=commodity)
                g.add_edge(t2_id, t1_id, relation="supplies", lead_time_days=t2["lead_time_days"],
                           capacity_units=20000, criticality=t2["criticality"])
                # raw materials -> tier-2
                for rm in chain["raw_materials"]:
                    rm_id = f"{rm['id']}__{commodity}"
                    if not g.has_node(rm_id):
                        g.add_node(rm_id, label=rm["label"], type="raw_material", tier=3, commodity=commodity)
                    g.add_edge(rm_id, t2_id, relation="supplies", lead_time_days=rm["lead_time_days"],
                               capacity_units=50000, criticality=rm["criticality"])
    return g


def _articulation_points(g: nx.DiGraph) -> List[str]:
    undirected = g.to_undirected()
    return sorted(nx.articulation_points(undirected))


@lru_cache(maxsize=1)
def graph_analysis() -> Dict[str, Any]:
    g = build_supplier_graph()
    aps = _articulation_points(g)
    bet = nx.betweenness_centrality(g.to_undirected(), normalized=True)
    top_bet = sorted(bet.items(), key=lambda kv: kv[1], reverse=True)[:10]
    # concentration risk per commodity: share of factory edges through a single tier-1 node
    concentration: Dict[str, Any] = {}
    commodities = sorted({d.get("commodity", "mixed") for _, d in g.nodes(data=True) if d.get("type") == "factory"})
    for c in commodities:
        t1_nodes = [n for n, d in g.nodes(data=True) if d.get("type") == "tier1" and d.get("commodity") == c]
        factories = [n for n, d in g.nodes(data=True) if d.get("type") == "factory" and d.get("commodity") == c]
        total_edges = sum(1 for t1 in t1_nodes for _ in g.out_edges(t1))
        max_single = max((sum(1 for _ in g.out_edges(t1)) for t1 in t1_nodes), default=0)
        concentration[c] = {
            "commodity": c,
            "tier1_suppliers": len(t1_nodes),
            "factories_served": len(factories),
            "max_share_single_supplier": round(max_single / total_edges, 3) if total_edges else 0.0,
            "concentration_risk": "HIGH" if total_edges and max_single / total_edges > 0.7 else ("MODERATE" if total_edges and max_single / total_edges > 0.4 else "LOW"),
        }
    return {
        "graph": g,
        "articulation_points": aps,
        "top_betweenness": [{"node": n, "score": round(s, 4)} for n, s in top_bet],
        "concentration": concentration,
        "stats": {
            "nodes": g.number_of_nodes(),
            "edges": g.number_of_edges(),
            "factories": sum(1 for _, d in g.nodes(data=True) if d.get("type") == "factory"),
        },
    }


def spof_report(factory_id: Optional[str] = None) -> Dict[str, Any]:
    analysis = graph_analysis()
    g: nx.DiGraph = analysis["graph"]
    aps = analysis["articulation_points"]
    aps_detail = []
    for node in aps:
        data = g.nodes[node]
        # which factories lose all inbound supply paths if this node is removed
        affected = []
        h = g.copy()
        h.remove_node(node)
        for n, d in g.nodes(data=True):
            if d.get("type") == "factory" and h.has_node(n) and h.in_degree(n) == 0:
                affected.append(n)
        aps_detail.append({
            "node": node,
            "label": data.get("label", node),
            "type": data.get("type"),
            "commodity": data.get("commodity"),
            "factories_cut_off": len(affected),
            "affected_factories": affected[:20],
        })
    if factory_id:
        if not g.has_node(factory_id):
            return {"error": "unknown factory_id", "factory_id": factory_id}
        # paths from every raw material to this factory
        raw_nodes = [n for n, d in g.nodes(data=True) if d.get("type") == "raw_material"]
        paths = []
        for rm in raw_nodes:
            if nx.has_path(g, rm, factory_id):
                try:
                    paths.append(nx.shortest_path(g, rm, factory_id))
                except nx.NetworkXNoPath:
                    pass
        spof_on_paths = [n for n in aps if any(n in p for p in paths)]
        h = g.copy()
        alt = 0
        for n in spof_on_paths:
            h2 = g.copy()
            h2.remove_node(n)
            if nx.has_path(h2, raw_nodes[0] if raw_nodes else "", factory_id) if raw_nodes else False:
                alt += 1
        data = g.nodes[factory_id]
        return {
            "factory_id": factory_id,
            "label": data.get("label"),
            "sector": data.get("sector"),
            "commodity": data.get("commodity"),
            "dependency_depth": max((len(p) for p in paths), default=0),
            "raw_material_paths": len(paths),
            "spof_on_paths": spof_on_paths,
            "spof_count": len(spof_on_paths),
            "alternate_path_available": bool(alt) or len(paths) > len(spof_on_paths),
            "evidence_status": "seeded_reference_graph",
            "note_bn": BN["seeded_reference_bn"],
        }
    return {
        "articulation_points": aps_detail,
        "spof_count": len(aps),
        "top_betweenness": analysis["top_betweenness"],
        "concentration": analysis["concentration"],
        "stats": analysis["stats"],
        "evidence_status": "seeded_reference_graph",
        "data_source": "seeded EXPANDED_FACTORIES roster + modelled sector commodity chains",
        "note_bn": BN["spof_found_bn"] if aps else BN["no_spof_bn"],
        "summary_en": f"{len(aps)} articulation points found in the seeded N-tier graph; concentration risk per commodity computed.",
    }


def graph_risk_score(factory_id: Optional[str] = None, sector: Optional[str] = None,
                     commodity: Optional[str] = None) -> Dict[str, Any]:
    analysis = graph_analysis()
    g: nx.DiGraph = analysis["graph"]
    aps = set(analysis["articulation_points"])

    def score_node(fid: str) -> Dict[str, Any]:
        data = g.nodes[fid]
        raw_nodes = [n for n, d in g.nodes(data=True) if d.get("type") == "raw_material" and d.get("commodity") == data.get("commodity")]
        paths = []
        for rm in raw_nodes:
            if nx.has_path(g, rm, fid):
                paths.append(nx.shortest_path(g, rm, fid))
        depth = max((len(p) for p in paths), default=0)
        spof_on = [n for n in aps if any(n in p for p in paths)]
        # alternate path availability: remove each spof, check remaining raw->factory paths
        alternates = 0
        for n in spof_on:
            h = g.copy()
            h.remove_node(n)
            if any(nx.has_path(h, rm, fid) for rm in raw_nodes):
                alternates += 1
        conc = analysis["concentration"].get(data.get("commodity", ""), {})
        conc_risk = {"LOW": 0.1, "MODERATE": 0.35, "HIGH": 0.7}.get(conc.get("concentration_risk", "LOW"), 0.1)
        risk = 0.15 * min(1.0, depth / 6.0) + 0.55 * min(1.0, len(spof_on) / 3.0) + 0.3 * conc_risk
        if alternates > 0:
            risk *= 0.6
        risk = round(min(1.0, risk), 3)
        level = "HIGH" if risk >= 0.66 else ("MODERATE" if risk >= 0.33 else "LOW")
        return {
            "factory_id": fid,
            "label": data.get("label"),
            "sector": data.get("sector"),
            "commodity": data.get("commodity"),
            "dependency_depth": depth,
            "spof_count": len(spof_on),
            "spof_nodes": spof_on,
            "alternate_paths": alternates,
            "concentration_risk": conc.get("concentration_risk", "LOW"),
            "graph_risk_score": risk,
            "risk_level": level,
            "risk_level_bn": BN[{"HIGH": "risk_high_bn", "MODERATE": "risk_medium_bn", "LOW": "risk_low_bn"}[level]],
            "evidence_status": "seeded_reference_graph",
            "note_bn": BN["seeded_reference_bn"],
        }

    if factory_id:
        if not g.has_node(factory_id):
            return {"error": "unknown factory_id", "factory_id": factory_id}
        result = score_node(factory_id)
        result["summary_en"] = f"Graph risk for {result['label']}: {result['risk_level']} ({result['graph_risk_score']:.2f}) with {result['spof_count']} SPOFs on its supply paths."
        return result
    targets = [n for n, d in g.nodes(data=True) if d.get("type") == "factory"]
    if sector:
        targets = [n for n in targets if sector.lower() in (g.nodes[n].get("sector") or "").lower()]
    if commodity:
        targets = [n for n in targets if g.nodes[n].get("commodity") == commodity]
    scores = [score_node(n) for n in targets[:60]]
    scores.sort(key=lambda s: s["graph_risk_score"], reverse=True)
    return {
        "count": len(scores),
        "scores": scores,
        "evidence_status": "seeded_reference_graph",
        "summary_en": f"Graph-risk scores computed for {len(scores)} factories from the seeded N-tier graph.",
        "summary_bn": BN["graph_risk_score_bn"],
    }


def graph_payload(limit: int = 400) -> Dict[str, Any]:
    analysis = graph_analysis()
    g: nx.DiGraph = analysis["graph"]
    nodes = []
    for n, d in g.nodes(data=True):
        nodes.append({"id": n, "label": d.get("label", n), "type": d.get("type", "node"),
                      "tier": d.get("tier"), "commodity": d.get("commodity"), "sector": d.get("sector")})
    edges = []
    for u, v, d in g.edges(data=True):
        edges.append({"source": u, "target": v, "relation": d.get("relation"),
                      "lead_time_days": d.get("lead_time_days"), "criticality": d.get("criticality")})
    return {
        "nodes": nodes[:limit],
        "edges": edges[: limit * 2],
        "truncated": len(nodes) > limit,
        "stats": analysis["stats"],
        "articulation_points": analysis["articulation_points"],
        "evidence_status": "seeded_reference_graph",
        "data_source": "seeded EXPANDED_FACTORIES + modelled tier chains (backend/supplier_graph.py)",
        "note_bn": BN["seeded_reference_bn"],
    }
