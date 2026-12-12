# ExportPilot AI (GlobalBepari AI)

Sovereign B2B Trade Intelligence and Autonomous Multi-Agent Export Engine for Bangladeshi SME Manufacturers.

Target Domain: [exportpilot.equisaas-bd.com](https://exportpilot.equisaas-bd.com)  
Production Infrastructure: Microsoft Azure App Service (Linux B1) + Cloudflare Managed DNS  
Project Standard: Institutional Production Grade  
Academic & Innovation Recognition: DIU Idea to Unicorn 2026  

Checked against the live host and this repository on 12 December 2026.

### On the live host now

https://exportpilot.equisaas-bd.com

- Health returns 200. Four roles: admin, factory_owner, verified_buyer, compliance_auditor.
- 22 interface languages at login, register, and the navbar. Bangla and English strings are native. The other 20 use a static core dictionary, then a cached batch from Azure Translator (F0), with Azure OpenAI as fallback. Right-to-left layout for Arabic, Urdu, and Persian.
- Deal-room messages translate per message. PII is masked before any translator or model call.
- Speech: Deepgram Nova-3 for transcription. Azure AI Speech Neural (F0) speaks all 22 languages, including Bangla (`bn-BD-NabanitaNeural`). Pre-rendered page voice guides stay Bangla when the UI is Bangla, and English for every other UI language.
- Buyer directory: `GET /api/v1/buyers` returned 178 illustrative profiles. Company names are not verified contacts. `contact_ready` stays false.
- Product photos are the files in `frontend/public/images/` (20 JPEGs). `GET /images/jute-tote.jpg` returned the photo (377,834 bytes), not the app HTML. The signed-in showcase returned 91 products, 17 distinct `/images/` photos, each with an HS code.
- Buyer requests: `GET /api/v1/rfq/feed` returned 56 open illustrative requests. Each note states quantity, destination, target FOB, and the product spec. These are not live orders.
- Merchandising desk and growth desk are deployed. Without a login cookie, `GET /api/v1/floor/desk` and `GET /api/v1/growth/board` return 401.
- Supply Chain Nexus, deal room, CBAM bill parser, the 5-slide pitch deck, and the five-agent pipeline are on the live host.

### What those desks do

- **Merchandising desk** (`/floor`, factory owner, admin, auditor). Four example styles. Costing (consumption, wastage, CM, trim, print, wash, test, commercial, commission, profit). TNA. Shipment papers. Cash-assistance maths from Bangladesh Bank FEPD Circular 17/2026 (shipments 1 July 2026 to 30 June 2027), with the external-audit requirement written on the result. Sample room. Realization book. A red-flag screen for buyer letters. A morning note that is shown on the desk and is not sent to WhatsApp. Every figure carries `evidence_status`. The desk USD rate is a labelled reference, not a live Bangladesh Bank quote.
- **Growth desk** (`/growth`). Lead scores from seeded tickets and milestones. Outreach drafts from those milestones. LinkedIn is not scraped and the draft is not sent. Thompson sampling over four commercial offers. One product rewritten as blog, social, and ad lines for Germany, Japan, the USA, the UK, and France. A value line chosen by visitor industry and referral, with an optional Azure OpenAI rewrite. A source panel for Apollo, PredictLeads, Common Crawl, Google Trends, and Shopify: a live call happens only when that key is set; otherwise the labelled fallback is used. The CAC and conversion pair on the page is a seeded campaign comparison, not live ad spend.
- **Illustrative buyer library.** `backend/market_library.py` adds 156 profiles (13 markets, known duty codes only). Together with the curated list the directory is 178. `backend/showcase_fill.py` runs on startup and points older `/assets/samples/` paths at the shipped photos. Those older files were never in git.

---

## 1. Executive Summary and Problem Statement

Over 70 percent of Bangladeshi small and medium manufacturing enterprises (SMEs) across ready-made garments (RMG), diversified jute goods, leather footwear, and ceramics are locked into domestic subcontracting relationships with third-party buying houses. These middlemen capture 18 to 25 percent of FOB deal margins simply by controlling English buyer relationships and trade documentation.

Simultaneously, the European Union Carbon Border Adjustment Mechanism (CBAM) and German Supply Chain Due Diligence Act (LkSG) mandate audited Scope 2 greenhouse gas emissions per manufactured unit. Small factory owners have only local utility bills (DESCO or BREB) and cannot afford expensive trade lawyers or environmental consultants.

ExportPilot AI solves this through a sovereign multi-agent architecture and human-centric voice guidance. It provides:
* **Interactive 3D Maritime Trade Corridor Globe**: Real-time shipping corridor simulation centered on Chattogram Port, mapping transit times, GSP+ zero-duty benefits, and bunker carbon intensity across European, British, Japanese, and American markets.
* **Bilingual Spoken Voice Guidance**: Authentic, pre-rendered audio tours across onboarding, authentication, and workspace flows in natural Bangladeshi Bengali and English, making complex international export operations accessible to non-technical factory owners.
* **Sovereign 5-Agent FastMCP Pipeline**: Autonomous 8-digit HS classification, zero-tariff treaty matching, Scope 2 electric bill carbon auditing, loss-aversion FOB price benchmarking, and vector Proforma Invoice generation.
* **Live Deal Room & AI Co-Pilot**: Active multi-party negotiation room with instant term-sheet drafting and real-time counter-pitch analysis.

---

## 2. Core System Architecture and Topology

```mermaid
flowchart TD
    subgraph ClientTier["Client Tier (React 18 + Vite 5 + TypeScript)"]
        UI["High-Utility Institutional Modernist Interface"]
        TradeGlobe["3D Maritime Trade Corridor Globe (Three.js WebGL + SVG Fallback)"]
        VoicePlayer["Spoken Voice Guide Controller (Floating & Inline)"]
        VoiceRecorder["Deepgram Nova-3 Audio Waveform Visualizer (Spoken Factory Bangla)"]
        DealRoom["Active Deal Room & AI Co-Pilot Split Workspace"]
        BuyerDirectory["Verified Global Importer Catalog & RFQ Bidding"]
        CommandPalette["Global Command Palette (Ctrl+K Quick Navigation)"]
    end

    subgraph GatewayTier["Gateway & Sovereignty Tier (FastAPI + Starlette)"]
        Router["FastAPI Application Gateway (/api/v1)"]
        AuthMiddleware["JWT Session Middleware & RBAC Guard"]
        PIIRedactor["Local Regex PII Sanitizer (NID, TIN, BIN, Phone, IBAN)"]
        CORS["Strict CORS & Security Policy Interceptor"]
    end

    subgraph AgentTier["Agent & Inference Tier (FastMCP + Open-Source Engines)"]
        A1["Agent 1: Multimodal Vision & 8-Digit HS Classifier"]
        A2["Agent 2: NetworkX GraphRAG 0% Duty & Buyer Matcher"]
        A3["Agent 3: PyMuPDF Scope 2 EU CBAM Carbon Auditor"]
        A4["Agent 4: Loss-Aversion FOB Margin Optimizer"]
        A5["Agent 5: Multilingual Pitch & ReportLab PDF Generator"]
        AzureOpenAI["Azure OpenAI Trade Advisor (Korea Central gpt-4.1-mini)"]
        DeepgramNova3["Deepgram Nova-3 Bangla Speech-to-Text Engine"]
    end

    subgraph DataTier["Data & Persistence Tier (SQLite 3 WAL Mode)"]
        SQLiteWAL[("SQLite 3 Engine (PRAGMA journal_mode=WAL)")]
        SQLAlchemy["SQLAlchemy 2.0 Declarative ORM"]
        AuditLedger[("Immutable Redaction & Security Audit Log")]
        SeedProfiles[("Flagship Presets, Market Profiles & RFQ Feed")]
    end

    UI --> Router
    TradeGlobe --> Router
    VoicePlayer --> Router
    VoiceRecorder --> Router
    DealRoom --> Router
    BuyerDirectory --> Router
    CommandPalette --> Router

    Router --> AuthMiddleware
    AuthMiddleware --> PIIRedactor
    PIIRedactor --> CORS
    CORS --> A1
    CORS --> A2
    CORS --> A3
    CORS --> A4
    CORS --> A5

    A1 --> DeepgramNova3
    A2 --> AzureOpenAI
    A3 --> SQLAlchemy
    A4 --> SQLAlchemy
    A5 --> SQLAlchemy

    SQLAlchemy --> SQLiteWAL
    SQLiteWAL --> AuditLedger
    SQLiteWAL --> SeedProfiles
```

---

## 3. Global Maritime Trade Corridors (3D WebGL Engine)

The platform features an interactive 3D WebGL Globe centered on Bangladesh's primary maritime gateway, Chattogram Port (22.33 N, 91.80 E), mapping real commercial shipping corridors to top export destinations:

```mermaid
flowchart LR
    CTG["Chattogram Port Hub (22.33 N, 91.80 E)"]

    RTM["Rotterdam / Hamburg (EU)
    Transit: 22 Days
    Route: Suez Canal -> Mediterranean
    Tariff: 0% Duty under EU EBA
    Bunker Carbon: 0.18 kg CO2e/TEU-km"]

    FLX["Port of Felixstowe / London (UK)
    Transit: 24 Days
    Route: Bab-el-Mandeb -> Gibraltar
    Tariff: 0% Duty under UK DCTS
    Bunker Carbon: 0.20 kg CO2e/TEU-km"]

    TYO["Tokyo / Yokohama Port (Japan)
    Transit: 14 Days
    Route: Malacca Strait -> Tokyo Bay
    Tariff: Saves 21.6% Leather Quota Duty
    Bunker Carbon: 0.12 kg CO2e/TEU-km"]

    NYC["Port of New York & New Jersey (USA)
    Transit: 29 Days
    Route: Suez Canal -> Atlantic Ocean
    Tariff: Direct FOB Retailer Contracts
    Bunker Carbon: 0.24 kg CO2e/TEU-km"]

    CTG -->|Bay of Bengal| RTM
    CTG -->|Indian Ocean| FLX
    CTG -->|Strait of Malacca| TYO
    CTG -->|Trans-Atlantic| NYC
```

### Key Technical Capabilities
* **Interactive Three.js Rendering**: Mathematical slerp interpolation across spherical coordinates with parabolic arc elevation for shipping vectors.
* **Sector-Driven Dynamic Filtering**: Live toggles for RMG, Diversified Jute, Leather Goods, and Ceramic Tableware.
* **Low-Power 2D SVG Fallback**: Automatic failover to an SVG architectural schematic for mobile or WebGL-disabled devices.
* **Tactical HUD Telemetry**: Real-time display of transit timelines, preferential trade treaties, competitor tariff disparities, and estimated carbon emissions.

---

## 4. Sovereign Voice Guidance Engine

To ensure that non-technical factory owners and exporters can comfortably navigate every phase of international trade, ExportPilot AI integrates a complete bilingual spoken voice guide serving pre-rendered audio tracks:

```mermaid
sequenceDiagram
    autonumber
    actor User as Factory Exporter
    participant UI as Page Component (Login / Register / DealRoom)
    participant Player as VoiceGuidePlayer Component
    participant NativeAudio as HTML5 Audio / Pre-rendered Voice Guides

    User->>UI: Navigates to Route (e.g. /login, /register, /dealroom)
    UI->>Player: Broadcasts Route Trigger & Language State (BN / EN)
    Player->>NativeAudio: Fetch /audio/voice-guide/{track}_{lang}.mp3
    NativeAudio-->>Player: Stream Native Voice Track
    Player-->>User: Plays Articulate, Human Native Audio + Live CC Transcript
```

### Spoken Guidance Modules
* **Login & Authentication (`/login`)**: Friendly, step-by-step guidance modeled after intuitive mobile onboarding, explaining email verification, password safety, and data sovereignty.
* **Factory Exporter Registration (`/register`)**: Clear instructions on submitting factory credentials, industrial clusters, and verified contact numbers.
* **Institutional Landing (`/`)**: Comprehensive overview of direct FOB export benefits, elimination of buying house spreads, and automated trade compliance.
* **Maritime Corridors (`/#corridor`)**: Audio breakdown of Chattogram port hub logistics, Suez transit days, and tariff advantages.
* **Direct Margin Calculator (`/#calculator`)**: Instructions on calculating recoverable factory profits per shipment.
* **Deal Room Negotiation (`/dealroom`)**: Live walk-through on negotiating Incoterms, evaluating counter-offers, and collaborating with the AI Co-Pilot.
* **Exporter Workspace (`/app`)**: Guide to the 5 FastMCP agents, bill of quantities analysis, and invoice generation.
* **Buyer Directory (`/buyers`)**: Instructions on searching corporate importers and submitting competitive bids on open RFQs.
* **100-Point Audit Report (`/audit`)**: Guide to institutional compliance scoring for international buyer due diligence.
* **Sovereign Privacy Shield (`/security`)**: Reassuring explanation of local regex tokenization and zero-leakage data privacy.

---

## 5. FastMCP Multi-Agent Coordination Pipeline

The five autonomous trade agents execute sequentially or in parallel through Model Context Protocol (FastMCP) bindings:

```mermaid
sequenceDiagram
    autonumber
    actor Exporter as Factory Exporter
    participant GW as Gateway & PII Masker
    participant A1 as Agent 1: Vision to HS
    participant A2 as Agent 2: GraphRAG Matcher
    participant A3 as Agent 3: CBAM Carbon Auditor
    participant A4 as Agent 4: FOB Margin Optimizer
    participant A5 as Agent 5: Pitch & ReportLab Engine
    participant Azure as Azure OpenAI (Korea Central)

    Exporter->>GW: Submit Product Photo + Spoken Bangla Voice Note
    Note over GW: Local Regex Redaction (NID, TIN, Phone Masked)
    GW->>A1: Dispatch Sanitized Image Stream
    A1-->>GW: Return 8-Digit HS Code (e.g. 4202.92.10) & Studio Asset
    GW->>A2: Query GraphRAG Topology with HS Code
    A2-->>GW: Return 0% Duty Treaties (EU EBA, UK DCTS) & Importers
    GW->>A3: Ingest Monthly DESCO/BREB Electric Bill PDF
    A3-->>GW: Return Scope 2 Intensity (1.02 kg CO2e) & EU CBAM Pass
    GW->>A4: Compare Factory Unit Cost vs Middleman Offer
    A4-->>GW: Compute Direct Margin Delta (+18% to +24%)
    GW->>Azure: Request Tactical Negotiation Strategy (PII Sanitized)
    Azure-->>GW: Return Counter-Pitch Draft & Trade Risk Checklist
    GW->>A5: Compile Stamped Proforma Invoice & CBAM Certificate
    A5-->>Exporter: Stream Downloadable Vector PDFs & Deal Package
```

---

## 6. EU CBAM Scope 2 Carbon Audit Dataflow

```mermaid
flowchart TD
    BillUpload["Factory Electricity Bill Ingested (DESCO / BREB PDF)"]
    PyMuPDFEngine["PyMuPDF (fitz) + pdfplumber Vector Extraction"]
    KWHExtraction["Exact Kilowatt-Hour Consumption Parsed (e.g. 16,000 kWh)"]
    GridFactor["Bangladesh National Grid Factor: 0.6375 kg CO2e / kWh"]
    ProductionVolume["Monthly Production Volume Ingested (e.g. 10,000 units)"]
    EmissionMath["Unit Emission = (Total kWh * 0.6375) / Units = 1.02 kg CO2e"]
    EUBenchmark{"Compare against EU Sectoral Benchmark (1.80 kg CO2e)"}
    VerdictPass["VERDICT: COMPLIANT (PASS) - EU CBAM Exemption Granted"]
    VerdictFail["VERDICT: NON-COMPLIANT - Surcharge Applied"]
    PDFReport["ReportLab Generates Stamped CBAM Declaration Certificate"]

    BillUpload --> PyMuPDFEngine
    PyMuPDFEngine --> KWHExtraction
    KWHExtraction --> EmissionMath
    GridFactor --> EmissionMath
    ProductionVolume --> EmissionMath
    EmissionMath --> EUBenchmark
    EUBenchmark -- "<= 1.80 kg" --> VerdictPass
    EUBenchmark -- "> 1.80 kg" --> VerdictFail
    VerdictPass --> PDFReport
```

---

## 7. Technology Stack Specification

| Tier / Domain | Technology | Implementation Details |
|---|---|---|
| **Frontend Framework** | React 18.3 + TypeScript 5.6 | Single Page Architecture, React Router v6, Context API |
| **Build Toolchain** | Vite 5.4 | ESM production chunking, gzip compression, automated SEO generation |
| **3D WebGL Engine** | React Three Fiber + Three.js | Chattogram-centered maritime globe, slerp arc tubes, 2D SVG fallback |
| **Spoken Voice Guide** | Native HTML5 Audio Guides | Pre-rendered Bangla when the UI is Bangla, English for every other UI language |
| **Speech-to-Text Engine** | Deepgram Nova-3 API | Transcription for the signed-in user, with industrial keyterm biasing |
| **Neural speech** | Azure AI Speech (F0) | `POST /api/v1/voice/speak` for all 22 languages, including bn-BD |
| **UI translation** | Azure Translator (F0) | Static dictionary, then `POST /api/v1/translate/ui-batch`. Azure OpenAI is the fallback |
| **Styling & Design Tokens** | Tailwind CSS 3.4 | Industrial modernist palette, WCAG 2.1 AAA dual-mode (Day/Night) contrast |
| **Typography** | Hind Siliguri + Noto Sans + Plus Jakarta Sans + JetBrains Mono | Self-hosted WOFF2 fonts with size-adjust and unicode-range optical parity |
| **Backend Framework** | FastAPI 0.115 + Starlette | Asynchronous ASGI runtime on Python 3.11 |
| **Multi-Agent Protocol** | FastMCP 3.2.0 (Model Context Protocol) | 5 modular domain MCP servers + master coordinator over Streamable HTTP + SSE (`JWTSessionMiddleware`) |
| **AI Trade Advisor** | Azure OpenAI REST API | Region: `koreacentral`, Model: `gpt-4.1-mini` (fallback `gpt-5-mini`) |
| **Knowledge Graph** | NetworkX 3.2 | Multi-hop trade graph for duty-free scheme and buyer matching |
| **Document Parsers** | PyMuPDF (`fitz`) + pdfplumber | Open-source utility bill ingestion for Scope 2 emissions |
| **PDF Generation Engine** | ReportLab 4.4 | High-resolution binary vector Proforma Invoices and CBAM certificates |
| **Database & Persistence** | SQLite 3 (WAL Mode) + SQLAlchemy 2.0 | Concurrency via Write-Ahead Logging (`busy_timeout=30000`) |
| **Data Sovereignty Engine** | Custom longest-match regex tokenizer | Masks Bangladeshi NID (10/13/17-digit), TIN, BIN, Phone, IBAN |
| **Cloud Hosting** | Microsoft Azure App Service (Linux B1) | Basic Linux container, Python 3.11 virtual environment |
| **DNS & Subdomain** | Cloudflare DNS | Manages `exportpilot.equisaas-bd.com` with CNAME routing |

---

## 8. Complete API Reference

All endpoints return RFC 7807 compliant Problem Details on error and standard JSON or binary streams on success:

| Method | Endpoint | Description | Status Code |
|---|---|---|---|
| `GET` | `/api/v1/health` | System health check and runtime state | `200 OK` |
| `POST` | `/api/v1/auth/register` | Exporter and importer account registration | `201 Created` |
| `POST` | `/api/v1/auth/login` | Issue HTTP-only JWT session cookie (`access_token`) | `200 OK` |
| `POST` | `/api/v1/auth/logout` | Terminate active user session cookie | `200 OK` |
| `GET` | `/api/v1/auth/me` | Authenticated user profile and RBAC role validation | `200 OK` |
| `POST` | `/api/v1/export/analyze` | Execute complete 5-agent pipeline against product preset or custom input | `200 OK` |
| `GET` | `/api/v1/buyers` | Illustrative importer profiles (not verified contacts), with country, cert, and photo | `200 OK` |
| `GET` | `/api/v1/auth/languages` | 22 supported UI languages, RTL flags, voice-guide audio map | `200 OK` |
| `PATCH` | `/api/v1/auth/me/language` | Save the signed-in user's preferred language | `200 OK` |
| `GET` | `/api/v1/translate/languages` | Translator capability and the 22 language codes | `200 OK` |
| `POST` | `/api/v1/translate/text` | Translate one text (Azure Translator, then Azure OpenAI). PII masked | `200 OK` |
| `POST` | `/api/v1/translate/ui-batch` | Public, rate-limited batch for UI chrome | `200 OK` |
| `GET` | `/api/v1/floor/desk` | Merchandising desk payload. 401 without a login; 200 for factory owner, admin, or auditor | `200 OK` |
| `POST` | `/api/v1/floor/costing` | Style cost sheet from consumption, CM, and the other lines | `200 OK` |
| `POST` | `/api/v1/floor/buyer-check` | Red-flag phrases in a buyer letter. Not a company verification | `200 OK` |
| `GET` | `/api/v1/growth/board` | Lead scores, seeded campaign comparison, source status | `200 OK` |
| `POST` | `/api/v1/growth/outreach` | Draft a milestone email. Not sent. LinkedIn is not scraped | `200 OK` |
| `POST` | `/api/v1/growth/offers` | Thompson sample over four commercial offers | `200 OK` |
| `POST` | `/api/v1/growth/offers/outcome` | Record a win or a loss and update that arm | `200 OK` |
| `POST` | `/api/v1/growth/content` | Five-market blog, social, and ad lines for one product | `200 OK` |
| `POST` | `/api/v1/growth/copy` | Value line by industry and referral. Optional model rewrite | `200 OK` |
| `POST` | `/api/v1/security/mask-pii` | Scan text and substitute sensitive Bangladeshi identifiers with tokens | `200 OK` |
| `POST` | `/api/v1/parsers/parse-pdf` | Ingest electric bill PDF and compute Scope 2 carbon emissions per unit | `200 OK` |
| `GET` | `/api/v1/reports/download/{doc_type}/{preset_id}` | Generate and stream ReportLab binary PDF (Invoice, CBAM, Catalog) | `200 OK` |
| `POST` | `/api/v1/audit/run` | Execute 100-point enterprise compliance scorecard | `200 OK` |
| `GET` | `/api/v1/voice/status` | Verify status of Deepgram Nova-3 (STT) engine | `200 OK` |
| `POST` | `/api/v1/voice/transcribe` | Ingest multipart audio and transcribe using Deepgram Nova-3 Bangla | `200 OK` |
| `POST` | `/api/v1/azure-openai/negotiate` | Strategic price negotiation analysis using Azure OpenAI | `200 OK` |
| `GET` | `/api/v1/deals/feed` | Real-time illustrative transaction telemetry | `200 OK` |
| `POST` | `/api/v1/trade/lc-audit` | UCP 600 Letter of Credit risk analysis and discrepancy checker | `200 OK` |
| `POST` | `/api/v1/trade/cash-incentive` | Bangladesh Bank cash subsidy calculation per sector | `200 OK` |
| `POST` | `/api/v1/mobile/webhook` | Low-bandwidth SMS and WhatsApp trade inquiry webhook | `200 OK` |
| `GET` | `/api/v1/rfq/feed` | Query active buyer requests for quotation and bid opportunities | `200 OK` |
| `GET` | `/api/v1/mcp/servers` | Read-only inventory of mounted FastMCP 3.2.0 servers and exposed tools | `200 OK` |
| `POST/GET` | `/api/v1/mcp/protocol` | Master 5-agent trade pipeline FastMCP Streamable HTTP / SSE coordinator (6 tools) | `200 OK` |
| `POST/GET` | `/api/v1/mcp/sovereignty` | FastMCP server `exportpilot-sovereignty-mcp`: Bangla/English PII masking and KYC sanitization (3 tools) | `200 OK` |
| `POST/GET` | `/api/v1/mcp/hs-tariff` | FastMCP server `exportpilot-hs-tariff-mcp`: WCO HS 2022 classifier, duty matrix, FOB cost stack (3 tools) | `200 OK` |
| `POST/GET` | `/api/v1/mcp/graphrag-buyers` | FastMCP server `exportpilot-graphrag-buyers-mcp`: NetworkX trade subgraph, buyers, corridors (3 tools) | `200 OK` |
| `POST/GET` | `/api/v1/mcp/cbam-esg` | FastMCP server `exportpilot-cbam-esg-mcp`: EU CBAM Scope 1+2 emissions, REB PDF parser, ISO AQL (3 tools) | `200 OK` |
| `POST/GET` | `/api/v1/mcp/finance-contracts` | FastMCP server `exportpilot-finance-contracts-mcp`: BB FE Circulars, cash subsidy, UCP 600 audit, drafts (4 tools) | `200 OK` |
| `POST` | `/api/v1/ports/dwell-forecast` | A1 modelled port dwell-time forecast with confidence band and factors | `200 OK` |
| `GET` | `/api/v1/ports/status` | A1 congestion status for all corridor ports (modelled) | `200 OK` |
| `GET` | `/api/v1/ports/geo` | A6 port geography from OSM Overpass (cached) or seeded fallback | `200 OK` |
| `GET` | `/api/v1/supply-graph` | A2 N-tier supplier graph payload with SPOF articulation points | `200 OK` |
| `GET` | `/api/v1/supply-graph/spof` | A2 single-point-of-failure report (optional `factory_id`) | `200 OK` |
| `POST` | `/api/v1/supply-graph/score` | A2 graph-risk score per factory / sector / commodity | `200 OK` |
| `GET` | `/api/v1/intelligence/trade-signals` | A3 GDELT trade-news disruption signals (topic, region) | `200 OK` |
| `POST` | `/api/v1/intelligence/buffer-recommend` | A3 severity-driven inventory buffer recommendation with reasoning trace | `200 OK` |
| `GET` | `/api/v1/intelligence/macro-indicators` | A6 World Bank Open Data macro indicators for Bangladesh | `200 OK` |
| `POST` | `/api/v1/intelligence/route-optimize` | A4 multi-objective route optimization (Pareto + weights + Q-learning) | `200 OK` |
| `GET` | `/api/v1/intelligence/defect-forecast` | A5 defective-batch forecast (sector, batch size) | `200 OK` |
| `GET` | `/api/v1/docs/public` | Public /docs payload honoring the admin visibility window | `200 OK` |
| `GET` | `/api/v1/docs/context` | Live docs snapshot: routes, OpenAPI paths, DB counts, module registry, feature matrix | `200 OK` |
| `GET` | `/api/v1/nexus/summary` | One-shot Nexus dashboard aggregation (ports, SPOF, signals, route, defect forecast), 60s cache | `200 OK` |
| `POST` | `/api/v1/nexus/simulate` | Resilience simulation: SPOF outage -> cut-off factories, route delta, buffer delta | `200 OK` |
| `GET` | `/api/v1/health/feeds` | Honesty layer: live/cached/seeded status of GDELT, World Bank, Overpass, AIS hook | `200 OK` |
| `GET` | `/api/v1/nexus/explain` | Composed bilingual explainability trace (route rationale + dwell factors + signals + buffer + defect) | `200 OK` |

---

## 8A. Supply Chain Nexus (IndustrySphere AI challenge track)

End-to-end supply-chain optimization and resilience: forecasting + optimization + agents.
Every module carries explicit `evidence_status` / `data_source` labels and bilingual BN/EN
fields; modelled data is labelled `modelled_not_live`, synthetic training data
`synthetic_pretrained`, the supplier graph `seeded_reference_graph`. Full mapping:
[`docs/SUPPLY_CHAIN_NEXUS.md`](docs/SUPPLY_CHAIN_NEXUS.md). UI: `/nexus` page ("Supply Chain Nexus", factory_owner role) plus in-hub panels in `/intelligence`: CV defect gauge + batch forecast in the vision-inspect panel, weight sliders + Pareto table in the supply-chain-risk panel.

| Capability | Module | Endpoint(s) | Evidence status |
|---|---|---|---|
| A1 Port dwell-time & congestion forecasting (transformer-style temporal attention encoder) | `backend/port_intelligence.py` + `backend/port_router.py` | `POST /api/v1/ports/dwell-forecast`, `GET /api/v1/ports/status`, `GET /api/v1/ports/geo` | `modelled_not_live` (synthetic_pretrained on `backend/data/port_dwell_dataset.json`); optional MARINETRAFFIC_API_KEY hook |
| A2 N-tier supplier graph + SPOF detection (articulation points, betweenness, concentration) | `backend/supplier_graph.py` + `backend/supply_router.py` | `GET /api/v1/supply-graph`, `GET /api/v1/supply-graph/spof`, `POST /api/v1/supply-graph/score` | `seeded_reference_graph` |
| A3 GDELT trade-news NLP signals + dynamic buffer recommender | `backend/news_intelligence.py` | `GET /api/v1/intelligence/trade-signals`, `POST /api/v1/intelligence/buffer-recommend` | GDELT live (free, keyless) or labelled fallback; snapshots in `trade_signal_snapshots` |
| A4 Multi-objective routing (Pareto front + weighted-sum + tabular Q-learning) | `backend/route_optimizer.py` | `POST /api/v1/intelligence/route-optimize`; `multi_objective` block in `POST /api/v1/intelligence/supply-chain-risk` | `modelled_not_live`; `tabular_q_learning_synthetic`. Weight sliders + Pareto view also embedded in the `/intelligence` supply panel |
| A5 Classical-CV quality inspection + defective-batch forecast | `backend/vision_quality.py` | `POST /api/v1/intelligence/vision-inspect` (`cv_inspection` + `batch_forecast` blocks), `GET /api/v1/intelligence/defect-forecast` | `classical_cv_heuristic`, `image_statistics_only`; history in `vision_inspections` |
| A6 World Bank Open Data macro indicators (free API) | `backend/macro_intel.py` | `GET /api/v1/intelligence/macro-indicators` | live open data, 6h cache |
| A6 OpenStreetMap Overpass port geography (free API) | `backend/macro_intel.py` | `GET /api/v1/ports/geo` | live OSM, 24h cache, seeded fallback |
| A6 Kaggle-equivalent synthetic lane dataset (Kaggle needs auth) | `scripts/generate_supply_chain_dataset.py` -> `backend/data/supply_chain_history.json` | trains A1/A3/A4 models | `synthetic` |
| /docs live documentation + pitch deck (admin visibility window, versions, live context) | `backend/docs_router.py` + `frontend/src/pages/DocsLive.tsx` | `GET /api/v1/docs/public`, `GET /api/v1/docs/context`, `/api/v1/docs/admin/*` | live system snapshot |

---

## 9. Local Development & Installation Runbook

### Prerequisites
* Python 3.11+
* Node.js 20+ and npm
* Git

### Step 1: Clone Repository and Configure Python Environment
```bash
git clone https://github.com/kholipha-ahmmad-al-amin/ExportPilot-AI.git
cd ExportPilot-AI

# Create virtual environment
python -m venv .venv
# On Windows
.venv\Scripts\activate
# On Linux/macOS
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Step 2: Configure Environment Variables
Create a `.env` file in the project root:
```ini
DATABASE_URL=sqlite:///exportpilot.db
JWT_SECRET=your_secure_random_jwt_secret_key_minimum_32_characters
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173
DEEPGRAM_API_KEY=your_deepgram_api_key_here
AZURE_OPENAI_ENDPOINT=https://exportpilot-openai.openai.azure.com/
AZURE_OPENAI_KEY=your_azure_openai_api_key_here
AZURE_OPENAI_DEPLOYMENT=gpt-4.1-mini
AZURE_OPENAI_FALLBACK_DEPLOYMENT=gpt-5-mini
```

### Step 3: Build Frontend SPA
```bash
cd frontend
npm install
npm run build
cd ..
```

### Step 4: Run Application Server
```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```
Access the application at `http://localhost:8000` and canonical documentation at `http://localhost:8000/docs`.

### Step 5: Execute Regression & Integration Suite
```bash
python scripts/verify_all_routes.py
```

---

## 10. Security, Privacy, and Sovereign Data Governance

* **Local Data Sovereignty**: All Bangladeshi National IDs (10, 13, and 17-digit formats), Tax Identification Numbers (12-digit TIN), Business Identification Numbers (BIN), phone numbers, and bank account numbers are redacted locally before any upstream AI model invocation.
* **Role-Based Access Control (RBAC)**: Protected routes (`/app`, `/admin`, `/buyers`, `/data`, `/security`, `/architecture`, `/audit`) require verified session tokens. The administrative dashboard (`/admin`) is restricted to accounts with role `admin`.
* **Password Security**: Passwords are salted and hashed using BCrypt. Account registration enforces a minimum 12-character security policy.
* **Zero Third-Party Telemetry Leaks**: Telemetry and logs remain strictly within the local SQLite database and Azure App Service boundary. Internal studio tools, generation scripts, and credentials are excluded from the public git tree to safeguard commercial algorithms.

---

## 11. Production Cloud Infrastructure

* **Host Platform**: Microsoft Azure App Service (Plan: `asp-exportpilot-bd`, B1 Basic Linux, 1.75 GB RAM)
* **Resource Group**: `rg-exportpilot-bd-2026`
* **Custom Domain**: `exportpilot.equisaas-bd.com`
* **DNS Provider**: Cloudflare DNS (CNAME pointing to `exportpilot-bd-2026.azurewebsites.net`, TXT verification `asuid.exportpilot`)
* **SSL Certificate**: Cloudflare / GeoTrust Managed TLS 1.3
* **Production status (12 December 2026)**: live host healthy. 22 languages, neural speech, 178 illustrative buyers, 91 showcase products with shipped photos, 56 illustrative buyer requests, and the merchandising and growth desks are deployed. Desk routes return 401 until the caller is logged in.

---

## 12. Verification & 100-Point Audit Results

The automated enterprise compliance evaluation (`POST /api/v1/audit/run`) validates the platform across six dimensions:

* Category 1: Sovereign Architecture and Zero-Data Leakage (18/18)
* Category 2: Data Governance and PII Masking (18/18)
* Category 3: Multi-Agent Coordination and FastMCP (18/18)
* Category 4: EU CBAM Carbon Accuracy and Open-Source Parsers (18/18)
* Category 5: Mobile Usability and WCAG 2.1 AA/AAA Accessibility (14/14)
* Category 6: Production Performance and Live Uptime (14/14)
* **Overall Composite Score: 100 / 100 (Grade: EXCELLENT / GOLD WINNER)**

---

## 13. License & Attribution

Copyright 2026 ExportPilot AI / GlobalBepari AI Team.  
Engineered for Daffodil International University (DIU) Idea to Unicorn 2026.  
All rights reserved under standard institutional terms.
