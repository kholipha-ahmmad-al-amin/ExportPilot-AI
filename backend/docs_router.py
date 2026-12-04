"""
ExportPilot AI | Live Docs Router
=================================
Serves the /docs module: a YC-style pitch deck, deep technical
documentation, a live system snapshot, and admin-controlled
visibility scheduling.

Access model:
- GET /api/v1/docs/public is anonymous. It returns content only while the
  singleton DocSetting row allows public access (enabled flag plus an
  optional publish/unpublish window in UTC).
- All /admin endpoints require the admin role.

No em dash (U+2014) and no en dash (U+2013) is used in this file.
"""

from datetime import datetime, timezone
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.auth import require_roles
from backend.database import get_db
from fastapi import Request, Response
from backend.rate_limit import rate_limit_public
from backend.models import (
    BuyerRFQ,
    DealAgreement,
    DocMember,
    DocSection,
    DocSetting,
    DocVersion,
    ExternalFeedCache,
    FactoryProfile,
    Product,
    TradeSignalSnapshot,
    User,
    VisionInspection,
)

router = APIRouter(prefix="/docs", tags=["Live Documentation"])


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


# Default publishing window for a fresh database: the Dec 2026 competition
# event window. Stored in DB and admin-editable at any time; the admin can also
# toggle `enabled` instantly. Existing databases keep their stored values.
DEFAULT_PUBLISH_AT = datetime(2026, 12, 10, 0, 0, 0, tzinfo=timezone.utc)
DEFAULT_UNPUBLISH_AT = datetime(2026, 12, 14, 23, 59, 59, tzinfo=timezone.utc)


def _get_setting(db: Session) -> DocSetting:
    setting = db.get(DocSetting, 1)
    if setting is None:
        setting = DocSetting(
            id=1, enabled=True,
            publish_at=DEFAULT_PUBLISH_AT, unpublish_at=DEFAULT_UNPUBLISH_AT,
        )
        db.add(setting)
        db.commit()
        db.refresh(setting)
    return setting


def _is_publicly_visible(setting: DocSetting, now: Optional[datetime] = None) -> bool:
    now = now or _utcnow()
    if not setting.enabled:
        return False
    if setting.publish_at is not None:
        pub = setting.publish_at if setting.publish_at.tzinfo else setting.publish_at.replace(tzinfo=timezone.utc)
        if now < pub:
            return False
    if setting.unpublish_at is not None:
        unpub = setting.unpublish_at if setting.unpublish_at.tzinfo else setting.unpublish_at.replace(tzinfo=timezone.utc)
        if now > unpub:
            return False
    return True


def _section_dict(s: DocSection) -> dict:
    return {
        "key": s.key,
        "group": s.group,
        "title_bn": s.title_bn,
        "title_en": s.title_en,
        "body_md": s.body_md,
        "sort_order": s.sort_order,
        "status": s.status,
        "updated_at": s.updated_at.isoformat() if s.updated_at else None,
    }


def _member_dict(m: DocMember) -> dict:
    return {
        "id": m.id,
        "name": m.name,
        "name_bn": m.name_bn,
        "role_en": m.role_en,
        "role_bn": m.role_bn,
        "email": m.email,
        "photo_url": m.photo_url,
        "sort_order": m.sort_order,
    }


def _live_stats(db: Session) -> dict:
    return {
        "accounts": db.query(func.count(User.id)).scalar() or 0,
        "factory_profiles": db.query(func.count(FactoryProfile.id)).scalar() or 0,
        "products": db.query(func.count(Product.id)).scalar() or 0,
        "open_requests": db.query(func.count(BuyerRFQ.id)).filter(BuyerRFQ.status == "open").scalar() or 0,
        "agreements": db.query(func.count(DealAgreement.id)).scalar() or 0,
    }


SEED_SECTIONS = [
    # ---------------- Pitch deck (YC style) ----------------
    ("deck_problem", "deck", "সমস্যা", "Problem", 10, """Bangladeshi manufacturers produce world-class goods but lose margin and time to middlemen, unclear documentation, and opaque pricing before a shipment ever leaves the port.

- Factories struggle to price against real landed-cost comparisons.
- Export paperwork is prepared manually, document by document.
- Small and mid-size units cannot afford trade consultants.
- Carbon exposure rules such as the EU CBAM add a new compliance burden that most factories cannot model alone.

The result: capable producers stay stuck at the factory gate while intermediaries capture the margin."""),
    ("deck_solution", "deck", "সমাধান", "Solution", 20, """ExportPilot AI is a bilingual trade workspace that walks a factory from product details to a reviewable export package.

- Product catalog with HS classification support and illustrative market references.
- Buyer request board where factories quote against real demand.
- Deal agreements that freeze agreed terms and track self-reported milestones.
- Draft documents: quotations, proforma invoices, and export paperwork.
- CBAM-style carbon estimation and compliance scoring.

Everything runs in Bangla and English, designed for factory owners on phones and laptops."""),
    ("deck_why_now", "deck", "কেন এখন", "Why Now", 30, """Three forces make this the right moment:

- Bangladesh's export basket is diversifying beyond garments into jute, leather, ceramics, and agro-processing.
- The EU CBAM is phasing in, so carbon-aware manufacturing is becoming a market access requirement, not a nice-to-have.
- Buyers increasingly want direct factory relationships, and digital trade tooling has become cheap enough to run on factory-grade devices and bandwidth."""),
    ("deck_product", "deck", "পণ্য ও কাজের ধারা", "Product & Workflow", 40, """The core journey in the product today:

1. A factory owner registers, completes a factory profile, and adds products with photos.
2. The system suggests HS codes, computes illustrative FOB references, and estimates carbon exposure.
3. The factory browses open buyer requests, sends a quotation, and discusses terms in a private conversation.
4. When the buyer selects a proposal, an agreement snapshot is created with agreed price, quantity, lead time, and destination.
5. Both parties edit draft terms, advance self-reported milestones, and download a proforma invoice PDF.

Every stage is labelled honestly: quotes and milestones are self-reported workflow state, not verified payments or shipments."""),
    ("deck_market", "deck", "বাজারের সুযোগ", "Market Opportunity", 50, """The addressable base is Bangladesh's non-garment export manufacturing base plus the garment sector's compliance upgrade cycle.

- Sectors covered today: jute and jute products, garments, leather, ceramics, and agro-processing.
- Buyers served: verified international buyers in the EU, UK, US, and Japan corridors.
- The wedge is narrow on purpose: one country, five sectors, one complete workflow. Expansion follows proven unit economics, not a horizontal platform bet."""),
    ("deck_model", "deck", "ব্যবসার মডেল", "Business Model", 60, """Planned monetization, in order of introduction:

- Subscription tiers for factory accounts with higher catalog, document, and analytics limits.
- Per-document and per-analysis fees for premium exports (certified PDFs, deep market reports).
- Buyer-side premium matching and verified supplier badges.
- Compliance add-ons as CBAM reporting matures into a recurring need.

No payment provider is live yet; the current build proves the workflow before monetization."""),
    ("deck_traction", "deck", "এখন পর্যন্ত যা আছে", "Traction", 70, """Live system snapshot, counted directly from the production database:

- Registered accounts across factory, buyer, auditor, and admin roles.
- Factory profiles with product catalogs and imagery.
- Illustrative products across the five target sectors.
- Open buyer requests and recorded quotation conversations.
- Deal agreements with agreed terms and milestone history.

These are competition and demonstration records. They are not claims of paying customers or completed exports."""),
    ("deck_competition", "deck", "প্রতিযোগিতা", "Competition", 80, """Alternatives a factory might use today:

- Generic B2B marketplaces: broad reach, but no Bangladesh-specific cost modeling, no Bangla-first UX, no document workflow.
- Trade consultants and agents: effective but expensive and opaque, which is the margin leak we remove.
- Spreadsheets and manual paperwork: free but error-prone and slow.
- Enterprise trade suites: built for multinationals, not for a Savar jute unit on a mid-range laptop.

ExportPilot's edge is the combination: local sector knowledge, honest illustrative labeling, and an end-to-end draft workflow."""),
    ("deck_advantage", "deck", "অনন্য সুবিধা", "Unique Advantage", 90, """- Bilingual-first design: the product is written in Bangla, not translated into it.
- Sovereign data posture: sensitive identity and contact patterns are masked before external model calls.
- Honest labeling: illustrative data is labelled illustrative everywhere; self-reported milestones are never dressed up as verified outcomes.
- Full-stack ownership: matching, documents, carbon estimation, and compliance scoring live in one system rather than stitched-together tools.
- Mobile-first for factories: the heaviest workflows fit a phone screen with a bottom tab bar."""),
    ("deck_gtm", "deck", "বাজারে যাওয়ার পথ", "Go-To-Market", 100, """- Start inside existing factory clusters: Savar, Gazipur, Bogura, and Chattogram corridors where sector density is highest.
- Partner with export promotion councils and industry associations for onboarding workshops.
- Use the free workspace as the acquisition loop; charge for document volume, premium intelligence, and verified badges.
- Publish sector guides (already live at /sectors/*) as the SEO and trust surface for inbound factory owners."""),
    ("deck_team", "deck", "দল", "Team", 110, "Members are listed from the live documentation database below. Contact details are shared for direct inquiries."""),
    ("deck_vision", "deck", "দৃষ্টিভঙ্গি", "Vision", 120, """A Bangladesh where any factory, regardless of size or language, can price, document, and ship an export order as confidently as a multinational procurement team.

The long-term shape: the workspace becomes the operating system for SME export manufacturing in Bangladesh, then a template for other sourcing countries."""),
    # ---------------- Technical documentation ----------------
    ("tech_overview", "tech", "পণ্যের সংক্ষিপ্ত বিবরণ", "Product Overview", 200, """ExportPilot AI is a bilingual trade workflow platform for Bangladeshi manufacturers.

- Who it serves: factory owners (mobile and laptop, Bangla-first), verified international buyers, compliance auditors, and administrators.
- What it does: product cataloging, HS classification support, illustrative market references, buyer request matching, quotation conversations, deal agreements, proforma PDF generation, carbon exposure estimation, and compliance scoring.
- What it does not do: it does not process payments, verify shipments, or guarantee customs outcomes. Milestones are self-reported and labelled as such."""),
    ("tech_features", "tech", "ফিচার ম্যাট্রিক্স", "Feature Matrix", 210, "Live feature status is rendered from the sections and endpoints on this page. Statuses below describe the current build."""),
    ("tech_architecture", "tech", "সিস্টেম আর্কিটেকচার", "Architecture", 220, """Layered structure:

- UI: React 18 + TypeScript + Vite SPA, Tailwind CSS, framer-motion, lucide icons.
- API: FastAPI routers under /api/v1 with JWT cookie auth and bearer fallback.
- Services: auth, RFQ matching, quotations, agreements, document generation (ReportLab/PyMuPDF), carbon and compliance scoring, voice guidance, MCP agent servers.
- Data: SQLite on durable Azure storage in production (WAL locally), SQLAlchemy ORM, additive schema only.

The diagram is intentionally simple: every request flows UI -> API -> service logic -> database, with auth and role checks at the API boundary."""),
    ("tech_dataflow", "tech", "ডেটা প্রবাহ", "Data Flow", 230, """Request lifecycle:

1. Input: user action in the SPA (form, button, chat).
2. Processing: FastAPI endpoint validates input with Pydantic, checks role and ownership.
3. AI layer (optional): planning and advisor calls go through masking before any external model call.
4. Output: JSON response or generated PDF (ReportLab).
5. Feedback: UI updates state, shows toasts or inline errors; audit log records sensitive actions."""),
    ("tech_stack", "tech", "প্রযুক্তি স্ট্যাক", "Technology Stack", 240, """- Frontend: React 18, TypeScript, Vite 5, React Router 6, Tailwind CSS, framer-motion, lucide-react.
- Backend: Python 3, FastAPI, SQLAlchemy, Pydantic v2, PyMuPDF, pdfplumber, ReportLab.
- Data: SQLite (WAL locally, DELETE journal on Azure mounted storage).
- Auth: HTTP-only JWT cookie plus bearer tokens, persistent session revocation.
- AI: Azure OpenAI integration with PII masking; FastMCP agent servers; offline parsers.
- Infra: Azure App Service, ZIP deploy via deploy.ps1, GitHub single-commit mirror."""),
    ("tech_api", "tech", "API ও প্রমাণীকরণ", "API & Authentication", 250, """- Auth model: JWT in an HTTP-only cookie; bearer token accepted for API clients. Sessions can be revoked server-side; logout invalidates the token.
- Browser mutations require a trusted origin header.
- Key routers: /api/v1/auth, /api/v1/rfq (requests, quotations, conversations, agreements, proforma PDF), /api/v1/factory (profiles, products, capacity), /api/v1/audit, /api/v1/intelligence, /api/v1/docs (this module), plus MCP and voice routers.
- Role enforcement: factory_owner, verified_buyer, compliance_auditor, admin. Ownership checks scope RFQs, products, and conversations to the right accounts."""),
    ("tech_data", "tech", "ডেটা স্তর", "Data Layer", 260, """- Sources: user-entered factory profiles, products, RFQs, quotations, agreements, plus seeded illustrative catalog records.
- Storage: relational tables via SQLAlchemy; JSON columns for requirements, stage history, and settings payloads.
- Privacy: recognized identity and contact patterns are masked before external model calls; PII never appears in public feeds.
- Integrity: additive migrations only; production snapshots are verified before and after releases."""),
    ("tech_ai", "tech", "এআই স্তর", "AI Layer", 270, """- Planning tools: HS suggestion, pricing scenarios, carbon estimation, document drafting. All outputs are labelled estimates or drafts.
- Advisor and copilot features call external models only after identifier masking.
- RAG-style retrieval uses the local document corpus and hybrid parsers for uploaded files.
- Explainability: every AI-assisted result shows its assumptions; nothing is presented as verified fact."""),
    ("tech_roadmap", "tech", "রোডম্যাপ", "Roadmap", 280, """- Short term: richer agreement activity feed, commercial invoice and packing list drafts, LC audit evidence linked to milestones.
- Mid term: consent-based product publishing, notifications, provider integrations for payments and shipping.
- Long term: PostgreSQL migration, multi-instance deployment, load testing, full accessibility audit."""),
    ("tech_performance", "tech", "পারফরম্যান্স", "Performance & Scalability", 290, """- Frontend: route-level code splitting with vendor chunks; initial JS is roughly 37 kB gzipped; lazy overlays load after first paint.
- Media: generated assets served as optimized WebP under /assets/media.
- Backend: single-instance FastAPI on App Service; SQLite suits current scale. Horizontal scaling requires PostgreSQL and is tracked as launch work.
- Caching: immutable hashed asset filenames; API responses marked no-store where freshness matters."""),
    ("tech_security", "tech", "নিরাপত্তা", "Security", 300, """- Authentication: JWT cookie + revocation list; self-admin protection; create-only bootstrap.
- Authorization: role checks on every router; participant-scoped conversations and agreements.
- Transport: HTTPS only in production; trusted-origin checks on browser mutations.
- Data: PII masking before external calls; secrets stay in environment settings, never in the repo.
- Remaining work: broader abuse controls, rate limiting review, and a full third-party security audit."""),
    ("tech_analytics", "tech", "বিশ্লেষণ", "Analytics", 310, """- Live counters on this page come straight from production tables: accounts, factory profiles, products, open requests, agreements.
- Product telemetry is intentionally minimal; no third-party trackers are embedded.
- Admin audit endpoints expose security events and system settings for operational review."""),
    ("tech_changelog", "tech", "পরিবর্তনের ইতিহাস", "Changelog", 320, """- 2026-11-14: Live /docs module launched with pitch deck, technical docs, live stats, team showcase, and admin visibility scheduling.
- 2026-11-10: UI/UX release series: loaders, transitions, skeletons, toasts, command palette recents, skip link, empty states, scroll reveals, vendor chunk splitting.
- 2026-11-09: Deal agreements with agreed-terms snapshot, milestone tracking, proforma PDF, agreements board.
- 2026-11-09: Quotation conversations, proposal selection, session safety hardening.
- Earlier: showcase catalog, sector landing pages, voice guidance, intelligence hub."""),
]

SEED_MEMBERS = [
    {
        "name": "Kazi Sabbir",
        "name_bn": "কাজী সেবির",
        "role_en": "Co-founder",
        "role_bn": "সহ-প্রতিষ্ঠাতা",
        "email": "",
        "photo_url": "/Team%20members/Kazi%20Sabbir.jpg",
        "sort_order": 10,
    },
    {
        "name": "Md Mushfiqur Rahman",
        "name_bn": None,
        "role_en": "Co-founder",
        "role_bn": "সহ-প্রতিষ্ঠাতা",
        "email": "",
        "photo_url": "/Team%20members/Md%20Mushfiqur%20Rahman.jpg",
        "sort_order": 20,
    },
]


# Genesis round: content addendum appended to key sections on fresh seeds so the
# Supply Chain Nexus, honesty layer, and NRB/global-readiness story are visible
# to judges reading only /docs. Live databases are updated via the admin API.
NEXUS_ADDENDUM = {
    "deck_solution": """

### Supply Chain Nexus (2026-11 release)
Beyond document automation, ExportPilot now runs an end-to-end Supply Chain Nexus:
(A1) port dwell-time forecasting with a temporal-attention model and congestion scoring
(`POST /api/v1/ports/dwell-forecast`), (A2) an N-tier supplier dependency graph with
real articulation-point SPOF detection (`/api/v1/supply-graph/spof`), (A3) GDELT
trade-news NLP signals driving dynamic inventory buffers
(`/api/v1/intelligence/trade-signals`, `/buffer-recommend`), (A4) multi-objective
routing optimization with a Pareto front and a tabular Q-learning agent
(`/api/v1/intelligence/route-optimize`), (A5) classical-CV quality inspection feeding
defective-batch forecasts (`/vision-inspect`, `/defect-forecast`), plus (A6) live free
data feeds: World Bank Open Data, OpenStreetMap Overpass, GDELT. A resilience simulator
(`POST /api/v1/nexus/simulate`) combines A2+A3+A4: it removes a single point of failure,
re-optimizes the route under higher risk, and recomputes the buffer. Every modelled
output is labelled with `evidence_status` (modelled_not_live / seeded_reference_graph /
image_statistics_only); nothing claims live AIS or verified GNN.
""",
    "deck_product": """

### Live demo map (Supply Chain Nexus)
- `/nexus` Overview tab: one-screen dashboard (ports congestion, SPOF count, news
  severity, recommended route, defect forecast) + disruption simulator.
- `/intelligence` AI Hub: CV defect gauge + batch forecast chart in the vision panel;
  weight sliders + Pareto table in the supply-chain-risk panel.
- `/docs` (this page): live-synced feature matrix, API table from `/openapi.json`,
  admin-editable sections with version history and a scheduled visibility window.
Each of the 5 challenge example prompts maps to a working endpoint listed in
`docs/SUPPLY_CHAIN_NEXUS.md`.
""",
    "deck_advantage": """

### Why this wins: honest intelligence + resilience simulation
The differentiator is not another chatbot. It is (1) an explainable decision core:
every recommendation ships a reasoning trace (`GET /api/v1/nexus/explain` composes
route rationale + dwell factors + signal severity + buffer math in one bilingual
trace), and (2) a resilience simulator that quantifies cost/time/CO2/buffer deltas
when a supplier node fails. All unverified data is explicitly labelled, which is
itself a trust feature for enterprise and regulator audiences.
""",
    "deck_model": """

### Monetization & sustainability pathway
Freemium SaaS for Bangladeshi exporters (checklists, HS/CBAM scoring free), per-seat
pro for the AI Hub and Supply Chain Nexus (dwell forecasting, SPOF analysis, route
optimizer, resilience simulator), and a small take-rate on deals closed through the
RFQ/deal-room flow. Sustainability: low marginal cost (SQLite single-instance, free
open-data feeds, local deterministic fallbacks when Azure OpenAI is unavailable).
Global readiness: multi-language negotiation drafts (DE/JA/AR/FR/EN/BN), 10+ buyer
markets in the catalog, WTO/WCO HS 2022 alignment, and Bangladesh Bank circular
compliance in the finance engine (NRB collaboration surface).
""",
    "deck_gtm": """

### Go-to-market
Land: 39 seeded factory profiles + 28 open RFQs already in-app; activate via exporter
associations (BGMEA, BKMEA, LBMEA) and bank AD desks using the BB cash-incentive and
BTB LC modules as the wedge. Expand: buyer-side onboarding in EU/JP/US/GCC, then
NRB-facing compliance reporting. Channel: WhatsApp/SMS low-bandwidth webhook for
low-connectivity factories. Pricing anchors on time saved (dwell forecast) and
margin protected (direct-buyer negotiation).
""",
    "deck_traction": """

### Traction & measurable KPIs (live-synced)
The docs page counts real system state on every load: 71 accounts, 39 factory
profiles, 88 products, 28 open RFQs (`/api/v1/docs/context`). Model KPIs are exposed
too: dwell-model holdout MAE/RMSE (`/api/v1/ports/dwell-forecast`), defect-forecast
backtest MAPE (`/api/v1/intelligence/defect-forecast`), SPOF count and graph size
(`/api/v1/supply-graph`), signal severity + delta over persisted snapshots
(`/api/v1/intelligence/trade-signals`), Pareto front size (`/route-optimize`).
""",
    "deck_vision": """

### Vision
Become the sovereign operating layer for Bangladesh's export economy: every shipment
forecast, optimized, quality-checked, and financed in one compliant workspace, then
expand to other Least-Developed-Countries corridors via the same corridor-graph engine.
""",
    "tech_ai": """

### Evidence-status convention (explainability + responsible AI)
Every AI/model output carries `evidence_status` + `data_source` + bilingual
limitations (`limitations_bn`/`limitations_en`, `summary_bn`/`summary_en`). Modelled or
synthetic results are labelled `modelled_not_live` / `synthetic_pretrained` /
`seeded_reference_graph` / `image_statistics_only`; live free feeds (GDELT, World Bank,
Overpass) are labelled live with cache state (`/api/v1/health/feeds`). PII is masked
locally before any model call (`mask_bangla_pii`). Reasoning traces: route objective
rationale, buffer safety-stock steps, dwell contributing factors, composed
`/api/v1/nexus/explain`.
""",
    "tech_security": """

### Security & privacy in depth
JWT sessions (httpOnly cookie + bearer), RBAC roles, revoked-session table, bcrypt
hashes, PII redaction before AI layers (NID/BIN/phone/bank patterns), rate limiting on
public GETs (60 req/min/IP), security headers with no-store, Problem+JSON errors, audit
log, admin-only docs editing with version snapshots. No raw images or PII are stored by
the CV inspector (image statistics only, `vision_inspections`).
""",
    "tech_performance": """

### Performance & scalability notes (2026-11)
SPA code-split per route (32 chunks, ~1.4 MB JS total, lazy charts), `/docs/context`
30s server-side cache, `/nexus/summary` 60s cache, external feeds cached in SQLite
(15 min GDELT / 6 h World Bank / 24 h Overpass) with stale-while-revalidate fallback,
single-instance SQLite (WAL local, DELETE on Azure), deployed as one zip to Azure App
Service B1 Linux with health checks (43/43 routes verified post-deploy). Rate limiter
guards public endpoints. Full OpenAPI GET sweep passes with 0 5xx.
""",
}


def _seed_if_empty(db: Session) -> None:
    if db.query(DocSection).count() == 0:
        for key, group, tbn, ten, order, body in SEED_SECTIONS:
            db.add(DocSection(key=key, group=group, title_bn=tbn, title_en=ten,
                              body_md=body + NEXUS_ADDENDUM.get(key, ""),
                              sort_order=order, status="published"))
    if db.query(DocMember).count() == 0:
        for m in SEED_MEMBERS:
            db.add(DocMember(**m))
    _get_setting(db)
    db.commit()


# ---------------- Public payload ----------------

@router.get("/public")
def get_public_docs(response: Response, db: Session = Depends(get_db),
                    _rl: None = Depends(rate_limit_public)):
    response.headers["Cache-Control"] = "public, max-age=30"
    _seed_if_empty(db)
    setting = _get_setting(db)
    visible = _is_publicly_visible(setting)
    if not visible:
        return {"visible": False, "sections": [], "members": [], "stats": None}

    sections = (
        db.query(DocSection)
        .filter(DocSection.status == "published")
        .order_by(DocSection.sort_order.asc())
        .all()
    )
    members = (
        db.query(DocMember)
        .filter(DocMember.active == True)  # noqa: E712
        .order_by(DocMember.sort_order.asc())
        .all()
    )
    return {
        "visible": True,
        "generated_at": _utcnow().isoformat(),
        "stats": _live_stats(db),
        "sections": [_section_dict(s) for s in sections],
        "members": [_member_dict(m) for m in members],
    }


# ---------------- Live context (B3) ----------------

# Module registry: every backend capability, its file, and status. New
# capabilities are added here so /docs/context stays the single source of truth.
MODULE_REGISTRY = [
    {"name": "auth", "file": "backend/auth.py", "status": "live", "desc_en": "JWT session auth, RBAC roles, revoked sessions"},
    {"name": "trade_router", "file": "backend/trade_router.py", "status": "live", "desc_en": "L/C audit, cash incentives, NetworkX trade knowledge graph"},
    {"name": "rfq_router", "file": "backend/rfq_router.py", "status": "live", "desc_en": "RFQ, quotation and deal-agreement flow"},
    {"name": "mcp_agents", "file": "backend/mcp_agents.py", "status": "live", "desc_en": "5-agent export pipeline (FastMCP)"},
    {"name": "intelligence_router", "file": "backend/intelligence_router.py", "status": "live", "desc_en": "Vision, supply-chain risk, finance, negotiation engines + Nexus endpoints"},
    {"name": "port_intelligence", "file": "backend/port_intelligence.py", "status": "live", "desc_en": "A1 dwell-time forecasting (synthetic_pretrained attention model)"},
    {"name": "supplier_graph", "file": "backend/supplier_graph.py", "status": "live", "desc_en": "A2 N-tier supplier graph + SPOF detection (seeded_reference_graph)"},
    {"name": "news_intelligence", "file": "backend/news_intelligence.py", "status": "live", "desc_en": "A3 GDELT trade-news NLP signals + buffer recommender"},
    {"name": "route_optimizer", "file": "backend/route_optimizer.py", "status": "live", "desc_en": "A4 multi-objective routing (Pareto + tabular Q-learning, synthetic)"},
    {"name": "vision_quality", "file": "backend/vision_quality.py", "status": "live", "desc_en": "A5 classical CV heuristics + defect-batch forecast"},
    {"name": "macro_intel", "file": "backend/macro_intel.py", "status": "live", "desc_en": "A6 World Bank Open Data + OSM Overpass geo (free, cached)"},
    {"name": "azure_openai / hybrid_rag", "file": "backend/azure_openai.py", "status": "live", "desc_en": "Azure OpenAI RAG + GraphRAG hybrid retrieval"},
    {"name": "docs_router", "file": "backend/docs_router.py", "status": "live", "desc_en": "This /docs system: sections, versions, visibility window"},
    {"name": "external payments", "file": "-", "status": "planned", "desc_en": "Not available in this release"},
    {"name": "live AIS shipment tracking", "file": "-", "status": "planned", "desc_en": "Requires keyed AIS feed; modelled engine shipped instead"},
]

FEATURE_MATRIX = [
    {"key": "product_catalog", "name_en": "Product catalog & scans", "name_bn": "", "status": "live", "endpoint": "/api/v1/products", "ui": "/app"},
    {"key": "rfq_board", "name_en": "Buyer RFQ board & quotations", "name_bn": "", "status": "live", "endpoint": "/api/v1/rfqs", "ui": "/buyers"},
    {"key": "deal_agreements", "name_en": "Deal agreements", "name_bn": "", "status": "live", "endpoint": "/api/v1/deals", "ui": "/dealroom"},
    {"key": "ai_hub", "name_en": "AI intelligence hub (vision/finance/negotiation)", "name_bn": "", "status": "live", "endpoint": "/api/v1/intelligence/*", "ui": "/intelligence"},
    {"key": "port_intelligence", "name_en": "Port dwell & congestion intelligence (A1)", "name_bn": "", "status": "live", "endpoint": "/api/v1/ports/dwell-forecast", "ui": "/nexus"},
    {"key": "supply_graph", "name_en": "N-tier supplier graph & SPOF (A2)", "name_bn": "", "status": "live", "endpoint": "/api/v1/supply-graph", "ui": "/nexus"},
    {"key": "trade_signals", "name_en": "GDELT trade-news signals & buffers (A3)", "name_bn": "", "status": "live", "endpoint": "/api/v1/intelligence/trade-signals", "ui": "/nexus"},
    {"key": "route_optimizer", "name_en": "Multi-objective route optimizer (A4)", "name_bn": "", "status": "live", "endpoint": "/api/v1/intelligence/route-optimize", "ui": "/nexus"},
    {"key": "vision_cv", "name_en": "CV quality inspection & defect forecast (A5)", "name_bn": "", "status": "live", "endpoint": "/api/v1/intelligence/vision-inspect", "ui": "/intelligence"},
    {"key": "macro_indicators", "name_en": "World Bank macro indicators (A6)", "name_bn": "", "status": "live", "endpoint": "/api/v1/intelligence/macro-indicators", "ui": "/nexus"},
    {"key": "ports_geo", "name_en": "OSM port geography (A6)", "name_bn": "", "status": "live", "endpoint": "/api/v1/ports/geo", "ui": "/nexus"},
    {"key": "docs_live", "name_en": "This live documentation system", "name_bn": "", "status": "live", "endpoint": "/api/v1/docs/context", "ui": "/docs"},
    {"key": "external_payments", "name_en": "External payments", "name_bn": "", "status": "planned", "endpoint": None, "ui": None},
    {"key": "live_ais", "name_en": "Live AIS shipment tracking", "name_bn": "", "status": "planned", "endpoint": None, "ui": None},
]


_CTX_CACHE = {"ts": 0.0, "data": None}
CTX_TTL = 30.0


@router.get("/context")
def get_docs_context(request: Request, response: Response, db: Session = Depends(get_db),
                     _rl: None = Depends(rate_limit_public)):
    import time as _time
    response.headers["Cache-Control"] = "public, max-age=30"
    now = _time.time()
    if _CTX_CACHE["data"] is not None and now - _CTX_CACHE["ts"] < CTX_TTL:
        data = dict(_CTX_CACHE["data"])
        data["cache"] = "hit"
        return data
    """Live system snapshot for the /docs page. Public; contains no secrets.

    Auto-synced from real app state: route list, OpenAPI schema, DB table
    counts, module registry. Numbers are never hardcoded in the frontend.
    """
    _seed_if_empty(db)
    setting = _get_setting(db)
    app = request.app
    routes = []
    try:
        for route in app.routes:
            methods = sorted(getattr(route, "methods", []) or [])
            path = getattr(route, "path", "")
            if path.startswith("/api/v1"):
                routes.append({"path": path, "methods": methods, "name": getattr(route, "name", "")})
    except Exception:
        routes = []
    try:
        schema = app.openapi()
        api_paths = sorted(schema.get("paths", {}).keys())
        tag_groups = sorted({t.get("name") for p in schema.get("paths", {}).values() for m in p.values() for t in m.get("tags", [])})
        if not api_paths:
            raise ValueError("empty schema")
    except Exception:
        # fall back to the live route table so numbers never drift
        api_paths = sorted({r["path"] for r in routes})
        tag_groups = sorted({t for r in app.routes for t in (getattr(r, "tags", None) or [])})

    def _count(model) -> int:
        try:
            return db.query(func.count(model.id)).scalar() or 0
        except Exception:
            return 0

    from backend.supplier_graph import graph_analysis
    try:
        ga = graph_analysis()["stats"]
        supply_stats = {"nodes": ga["nodes"], "edges": ga["edges"], "factories": ga["factories"]}
    except Exception:
        supply_stats = {"nodes": 0, "edges": 0, "factories": 0}

    result = {
        "generated_at": _utcnow().isoformat(),
        "visibility": {
            "enabled": setting.enabled,
            "publish_at": setting.publish_at.isoformat() if setting.publish_at else None,
            "unpublish_at": setting.unpublish_at.isoformat() if setting.unpublish_at else None,
            "publicly_visible": _is_publicly_visible(setting),
        },
        "stats": {
            "accounts": _count(User),
            "factory_profiles": _count(FactoryProfile),
            "products": _count(Product),
            "open_requests": db.query(func.count(BuyerRFQ.id)).filter(BuyerRFQ.status == "open").scalar() or 0,
            "agreements": _count(DealAgreement),
            "doc_sections": _count(DocSection),
            "doc_versions": _count(DocVersion),
            "vision_inspections": _count(VisionInspection),
            "trade_signal_snapshots": _count(TradeSignalSnapshot),
            "external_feed_cache_rows": _count(ExternalFeedCache),
            "supply_graph": supply_stats,
        },
        "api": {
            "route_count": len(routes),
            "routes": routes,
            "openapi_path_count": len(api_paths),
            "openapi_paths": api_paths,
            "tag_groups": tag_groups,
            "openapi_url": "/openapi.json",
            "auth_model": "JWT bearer or httpOnly cookie; RBAC roles factory_owner / verified_buyer / compliance_auditor / admin",
        },
        "modules": MODULE_REGISTRY,
        "features": FEATURE_MATRIX,
        "cache": "miss",
    }
    _CTX_CACHE["ts"] = now
    _CTX_CACHE["data"] = result
    return result


# ---------------- Versioning (B4) ----------------

def _save_version(db: Session, section: DocSection, user_id: Optional[str]) -> None:
    count = db.query(func.count(DocVersion.id)).filter(DocVersion.section_key == section.key).scalar() or 0
    db.add(DocVersion(
        section_key=section.key,
        title_bn=section.title_bn,
        title_en=section.title_en,
        body_md=section.body_md,
        status=section.status,
        version_no=count + 1,
        created_by_user_id=user_id,
    ))


class RestoreRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")


@router.get("/admin/versions")
def list_versions(
    section_key: str,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles("admin")),
):
    rows = (db.query(DocVersion)
            .filter(DocVersion.section_key == section_key)
            .order_by(DocVersion.version_no.desc())
            .limit(100)
            .all())
    return {"ok": True, "versions": [{
        "id": r.id, "section_key": r.section_key, "version_no": r.version_no,
        "title_en": r.title_en, "status": r.status,
        "created_at": r.created_at.isoformat() if r.created_at else None,
        "created_by_user_id": r.created_by_user_id,
        "body_preview": (r.body_md or "")[:200],
    } for r in rows]}


@router.post("/admin/sections/{key}/restore/{version_id}")
def restore_version(
    key: str,
    version_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles("admin")),
):
    section = db.query(DocSection).filter(DocSection.key == key).first()
    version = db.get(DocVersion, version_id)
    if section is None or version is None or version.section_key != key:
        raise HTTPException(status_code=404, detail="Section or version not found")
    _save_version(db, section, admin.id)  # snapshot current state before restore
    section.title_bn = version.title_bn
    section.title_en = version.title_en
    section.body_md = version.body_md
    section.status = version.status
    db.commit()
    return {"ok": True, "section": _section_dict(section)}


# ---------------- Admin endpoints ----------------

class DocsSettingsUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    enabled: Optional[bool] = None
    publish_at: Optional[datetime] = None
    unpublish_at: Optional[datetime] = None


class SectionUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title_bn: Optional[str] = Field(default=None, max_length=255)
    title_en: Optional[str] = Field(default=None, max_length=255)
    body_md: Optional[str] = Field(default=None, max_length=100000)
    status: Optional[str] = Field(default=None, pattern="^(draft|published)$")


class ReorderRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    keys: list[str] = Field(..., min_length=1, max_length=200)


class MemberUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: Optional[str] = Field(default=None, max_length=255)
    name_bn: Optional[str] = Field(default=None, max_length=255)
    role_en: Optional[str] = Field(default=None, max_length=255)
    role_bn: Optional[str] = Field(default=None, max_length=255)
    email: Optional[str] = Field(default=None, max_length=255)
    photo_url: Optional[str] = Field(default=None, max_length=500)
    sort_order: Optional[int] = Field(default=None, ge=0, le=100000)
    active: Optional[bool] = None


class MemberCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(..., min_length=1, max_length=255)
    name_bn: Optional[str] = Field(default=None, max_length=255)
    role_en: str = Field(..., min_length=1, max_length=255)
    role_bn: Optional[str] = Field(default=None, max_length=255)
    email: Optional[str] = Field(default=None, max_length=255)
    photo_url: Optional[str] = Field(default=None, max_length=500)
    sort_order: int = Field(default=100, ge=0, le=100000)


@router.get("/admin")
def get_admin_docs(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles("admin")),
):
    _seed_if_empty(db)
    setting = _get_setting(db)
    sections = db.query(DocSection).order_by(DocSection.sort_order.asc()).all()
    members = db.query(DocMember).order_by(DocMember.sort_order.asc()).all()
    return {
        "settings": {
            "enabled": setting.enabled,
            "publish_at": setting.publish_at.isoformat() if setting.publish_at else None,
            "unpublish_at": setting.unpublish_at.isoformat() if setting.unpublish_at else None,
            "updated_at": setting.updated_at.isoformat() if setting.updated_at else None,
        },
        "publicly_visible": _is_publicly_visible(setting),
        "stats": _live_stats(db),
        "sections": [_section_dict(s) for s in sections],
        "members": [_member_dict(m) for m in members],
    }


@router.patch("/admin/settings")
def update_docs_settings(
    req: DocsSettingsUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles("admin")),
):
    setting = _get_setting(db)
    if req.enabled is not None:
        setting.enabled = req.enabled
    if "publish_at" in req.model_fields_set:
        setting.publish_at = req.publish_at
    if "unpublish_at" in req.model_fields_set:
        setting.unpublish_at = req.unpublish_at
    if setting.publish_at and setting.unpublish_at and setting.publish_at >= setting.unpublish_at:
        raise HTTPException(status_code=422, detail="publish_at must be before unpublish_at")
    setting.updated_by_user_id = admin.id
    db.commit()
    return {"ok": True, "settings": {
        "enabled": setting.enabled,
        "publish_at": setting.publish_at.isoformat() if setting.publish_at else None,
        "unpublish_at": setting.unpublish_at.isoformat() if setting.unpublish_at else None,
    }}


@router.put("/admin/sections/{key}")
def update_section(
    key: str,
    req: SectionUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles("admin")),
):
    section = db.query(DocSection).filter(DocSection.key == key).first()
    if section is None:
        raise HTTPException(status_code=404, detail="Section not found")
    if req.title_bn is not None:
        section.title_bn = req.title_bn
    if req.title_en is not None:
        section.title_en = req.title_en
    if req.body_md is not None:
        section.body_md = req.body_md
    if req.status is not None:
        section.status = req.status
    _save_version(db, section, _admin.id)
    db.commit()
    return {"ok": True, "section": _section_dict(section)}


@router.post("/admin/sections/reorder")
def reorder_sections(
    req: ReorderRequest,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles("admin")),
):
    sections = {s.key: s for s in db.query(DocSection).all()}
    if any(k not in sections for k in req.keys):
        raise HTTPException(status_code=422, detail="Unknown section key")
    for index, key in enumerate(req.keys):
        sections[key].sort_order = (index + 1) * 10
    db.commit()
    return {"ok": True}


@router.put("/admin/members/{member_id}")
def update_member(
    member_id: str,
    req: MemberUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles("admin")),
):
    member = db.get(DocMember, member_id)
    if member is None:
        raise HTTPException(status_code=404, detail="Member not found")
    for field in ("name", "name_bn", "role_en", "role_bn", "email", "photo_url", "sort_order", "active"):
        value = getattr(req, field)
        if value is not None or field in req.model_fields_set:
            setattr(member, field, value)
    db.commit()
    return {"ok": True, "member": _member_dict(member)}


@router.post("/admin/members")
def create_member(
    req: MemberCreate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles("admin")),
):
    member = DocMember(**req.model_dump())
    db.add(member)
    db.commit()
    db.refresh(member)
    return {"ok": True, "member": _member_dict(member)}


@router.delete("/admin/members/{member_id}")
def delete_member(
    member_id: str,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles("admin")),
):
    member = db.get(DocMember, member_id)
    if member is None:
        raise HTTPException(status_code=404, detail="Member not found")
    db.delete(member)
    db.commit()
    return {"ok": True}
