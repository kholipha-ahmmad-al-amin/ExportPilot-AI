"""Supply graph router (A2): N-tier dependency graph, SPOF detection, risk score.

Endpoints (registered under /api/v1):
- GET  /api/v1/supply-graph                 graph payload (nodes/edges/stats)
- GET  /api/v1/supply-graph/spof?factory_id= articulation-point report
- POST /api/v1/supply-graph/score           graph-risk score per factory/sector

Graph is a seeded reference graph: evidence_status "seeded_reference_graph".
No em dash or en dash is used in this file.
"""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from backend.auth import require_roles
from backend.supplier_graph import graph_payload, graph_risk_score, spof_report

router = APIRouter(
    prefix="/supply-graph",
    tags=["Supply Chain Nexus - Supplier Graph"],
    dependencies=[Depends(require_roles("factory_owner", "admin", "compliance_auditor"))],
)


class ScoreRequest(BaseModel):
    factory_id: Optional[str] = Field(default=None, max_length=100)
    sector: Optional[str] = Field(default=None, max_length=200)
    commodity: Optional[str] = Field(default=None, max_length=100)


@router.get("")
def get_supply_graph(limit: int = Query(default=400, ge=10, le=5000)):
    return graph_payload(limit=limit)


@router.get("/spof")
def get_spof(factory_id: Optional[str] = Query(default=None, max_length=100)):
    result = spof_report(factory_id=factory_id)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@router.post("/score")
def post_score(req: ScoreRequest):
    result = graph_risk_score(factory_id=req.factory_id, sector=req.sector, commodity=req.commodity)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result
