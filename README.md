# ExportPilot AI

From Local Production to Global Markets.

Live: https://exportpilot.equisaas-bd.com
Pitch deck, 5 slides: https://exportpilot.equisaas-bd.com/pitch-deck
Docs: https://exportpilot.equisaas-bd.com/docs

## Repository boundary

The public repository holds the frontend, a backend outline, and this README.

The backend outline names each module and the job it does. It does not contain the implementation, the seed records, the datasets, the secrets, or the live database. Copying this repository does not produce a working platform.


ExportPilot AI is an export ecosystem for Bangladeshi producers, new and licensed exporters, factories, foreign buyers and compliance auditors. A small producer alone often cannot fill an export order, read the license paper trail, or reach a foreign buyer. The platform answers with three main services, each with its own surface.

## Three main services

1. Producer surface, `/services/producers`. Producers and would-be exporters find each other and combine small lots into one export lot. Group shipment is one function inside this service. Example: ten producers with 1 ton of pineapple leaf fiber each make one 10 ton shipment.
2. Export license consultancy, `/services/license`. Which papers an export license needs, where each one comes from, and what to do next, by voice and in a written checklist. General information, not legal advice. The ERC challan figure of 11,500 BDT is an estimate to confirm with CCI&E.
3. Buyer connection, `/services/buyers`. Bangladeshi exporters connect with buyer demand, and the pitch and documentation are prepared to each buyer expectation, in the buyer country language. Contact opens only after both sides agree. Buyers are not a verified phonebook.

## Who it serves

Six user roles: producer, new exporter, licensed exporter, factory owner, verified buyer, compliance auditor. Admin is a platform account and is not counted as a user role.

Catalog: 86 export sectors and niches. Demo users: 128, labelled demo.

## Pitch deck

The pitch deck at `/pitch-deck` has exactly 5 slides:

1. Problem. From Local Production to Global Markets.
2. Three main services, each with its own surface.
3. Ecosystem proof. Six user roles, 86 sectors and niches, 128 demo users labelled demo.
4. Business model. 1,000 BDT per month plus 1 percent on a successful shipment, proposed pricing. At 1 lakh factories that is 120 crore BDT per year, an estimate.
5. Team and ask. Team EquiSaaS, six people, one pilot, method published beside the result.

## Technical

Five agents over FastMCP, Deepgram Nova-3 speech, Azure OpenAI with RAG retrieval, and personal identifiers masked before any external model call. A human decides. Example figures are labelled: jute bag HS 4202.92.10, FOB $3.38, plus $3,050 per shipment in the product example, carbon Scope 2 value 0.551 against a benchmark of 1.45.

## Model Context Protocol

Six FastMCP servers are mounted when the `fastmcp` package is installed. Five are domain servers. One is the coordinator that runs the five agents in order. Identifiers are masked on the machine before any external model call. Each mounted server asks for a bearer JWT and allows a factory owner or an admin. If FastMCP is not installed, the protocol mounts stay off and the rest of the API still runs. Inventory: `GET /api/v1/mcp/servers`. Source: `backend/mcp_agents.py` and `backend/mcp_servers.py`.

```mermaid
flowchart TB
  Client["Signed in factory owner or admin"] --> Coord["Trade Agents /api/v1/mcp/protocol"]
  Coord --> A1["1 Data sovereignty"]
  A1 --> A2["2 HS code and tariff"]
  A2 --> A3["3 GraphRAG buyer match"]
  A3 --> A4["4 CBAM and ESG"]
  A4 --> A5["5 Invoice and contract draft"]
  Client --> S1["sovereignty /api/v1/mcp/sovereignty"]
  Client --> S2["hs-tariff /api/v1/mcp/hs-tariff"]
  Client --> S3["graphrag-buyers /api/v1/mcp/graphrag-buyers"]
  Client --> S4["cbam-esg /api/v1/mcp/cbam-esg"]
  Client --> S5["finance-contracts /api/v1/mcp/finance-contracts"]
```

### Coordinator

Name: ExportPilot Trade Agents. Mount: `/api/v1/mcp/protocol`. The workspace stream is `POST /api/v1/mcp/run-pipeline-stream`.

- `agent_1_data_sovereignty` redacts NID, phone, email, trade licence, and bank fields locally.
- `agent_2_hs_tariff_classifier` checks the HS candidate against the local catalog. Duty notes are indicative.
- `agent_3_graphrag_buyer_matchmaker` returns illustrative buyers and the product trade subgraph. These are not verified contacts.
- `agent_4_cbam_esg_auditor` compares Scope 2 intensity with the configured benchmark. This is a screen, not a legal CBAM ruling.
- `agent_5_invoice_contract_synthesizer` drafts offer language and non-binding terms. A human checks them before anything is sent.
- `run_five_agent_pipeline` runs those five agents in that order.

```mermaid
sequenceDiagram
  participant U as Factory owner or admin
  participant P as Trade Agents
  participant M as Local mask
  participant C as Catalog and graph
  U->>P: Run five agent pipeline
  P->>M: Agent 1 redact identifiers
  M->>P: Redacted context
  P->>C: Agent 2 HS and tariff
  P->>C: Agent 3 illustrative buyers
  P->>C: Agent 4 carbon screen
  P->>U: Agent 5 draft for a human to check
```

### Domain servers

Transport for each is Streamable HTTP and SSE. Auth is the same bearer JWT.

1. `exportpilot-sovereignty-mcp` at `/api/v1/mcp/sovereignty`. Tools: `mask_bangla_english_pii`, `sanitize_export_kyc_payload`, `verify_sovereignty_guardrails`. Bangla and English PII masking and KYC redaction, done locally.
2. `exportpilot-hs-tariff-mcp` at `/api/v1/mcp/hs-tariff`. Tools: `classify_export_product`, `lookup_preferential_duty_matrix`, `model_fob_chattogram_cost_stack`. HS classification, a treaty duty matrix, and an FOB Chattogram estimate.
3. `exportpilot-graphrag-buyers-mcp` at `/api/v1/mcp/graphrag-buyers`. Tools: `extract_trade_knowledge_subgraph`, `match_illustrative_buyers_by_hs`, `simulate_chattogram_maritime_corridor`. Buyer corridor graph and a Chattogram maritime risk screen. Buyer rows stay illustrative.
4. `exportpilot-cbam-esg-mcp` at `/api/v1/mcp/cbam-esg`. Tools: `calculate_cbam_carbon_exposure`, `parse_sample_utility_bill_emissions`, `inspect_quality_aql_compliance`. Carbon exposure estimate, a sample utility bill parse, and an AQL inspection screen.
5. `exportpilot-finance-contracts-mcp` at `/api/v1/mcp/finance-contracts`. Tools: `score_bangladesh_bank_export_finance`, `calculate_cash_incentive_subsidy`, `audit_lc_ucp600_terms`, `draft_multilingual_counter_offer`. Finance score, cash incentive estimate, a letter of credit term screen, and a multilingual draft. Not a bank decision and not legal advice.

## Honest limits

No booking inside the platform. No money held, no payment gateway. No live courier service. Buyer records are not a verified phonebook. Estimates are labelled estimate, demo records are labelled demo.

## Team

Team EquiSaaS: Khadija Tull Khushbu (leader), Md Rifat Khan, MD Badsha Miah, Md Sharif Foysal Shoron, Md Ahthasham Rasul Alif, Abu Hurayra.

## Server map

The public backend folder is an outline. Each file names one module and the job it does. The code that runs the platform is not in that folder.

- Accounts and roles. Six user roles, plus admin as a platform account. A guest who opens a protected page is sent to login and returned after login.
- Catalog. 86 sectors and niches. Modelled figures are labelled estimate. Demo records are labelled demo.
- Producer surface. Search by district, sector, and quantity. Group shipment is one function inside this service, not a separate product.
- License consultancy. Which papers, where each one comes from, and the single next action. General information, not legal advice.
- Buyer connection. Illustrative demand and draft papers in the buyer country language. Phone and email stay hidden until both sides agree.
- Password reset. The request waits in an admin queue. A temporary password forces a new password on the next login.
- Chat. A guest gets an on-device answer. A signed-in user can reach the model only after identifiers are masked. A reply can be a table, numbered steps, or a checklist, in the language of the question.
- Voice and language. Speech to text, spoken answers, and 22 interface languages. Arabic, Urdu, and Persian use a right-to-left layout.
- Six FastMCP servers. One coordinator runs five agents in order. Five domain servers expose the same work as separate tools. A human checks the draft before it is sent.

## Diagrams

The first diagram is the full system topology. The diagrams after it are the same system, one view at a time: use case, services, a short architecture, deployment, data flow, login, password reset, roles, group shipment states, the data model, hardening, chat, and the later rounds.

### System topology

```mermaid
flowchart TD
  subgraph ClientTier["Client tier"]
    UI["Landing and three service pages"]
    Pitch["Pitch deck, 5 slides"]
    VoiceUI["Voice guide and spoken questions"]
    Deal["Deal room and document drafts"]
    Buyers["Buyer catalog, illustrative profiles"]
    Eco["Ecosystem, district map, group lots"]
  end

  subgraph GatewayTier["Gateway tier"]
    Router["API /api/v1"]
    Auth["Session and role check"]
    Mask["Mask NID, phone, email, TIN before any model"]
    Limit["Rate limit and request size"]
  end

  subgraph AgentTier["Agent tier"]
    A1["Agent 1 Data sovereignty"]
    A2["Agent 2 HS code and tariff"]
    A3["Agent 3 Illustrative buyer match"]
    A4["Agent 4 Carbon and ESG screen"]
    A5["Agent 5 Draft offer, human checks it"]
    MCP["Six FastMCP servers"]
    Model["Azure OpenAI, after the mask"]
    Speech["Deepgram speech to text, Azure Speech spoken answers"]
  end

  subgraph DataTier["Data tier"]
    DB[("SQLite")]
    Demo["Demo rows labelled demo"]
    Estimate["Modelled numbers labelled estimate"]
  end

  UI --> Router
  Pitch --> Router
  VoiceUI --> Router
  Deal --> Router
  Buyers --> Router
  Eco --> Router
  Router --> Auth
  Auth --> Mask
  Mask --> Limit
  Limit --> A1
  A1 --> A2
  A2 --> A3
  A3 --> A4
  A4 --> A5
  Limit --> MCP
  A3 --> Model
  VoiceUI --> Speech
  A2 --> DB
  A3 --> DB
  A5 --> DB
  DB --> Demo
  DB --> Estimate
```

### Use case diagram

```mermaid
flowchart LR
  Producer["Producer"] --> S1["Service 1 Producer surface"]
  NewExporter["New exporter"] --> S1
  NewExporter --> S2["Service 2 License consultancy"]
  Licensed["Licensed exporter"] --> S1
  Licensed --> S3["Service 3 Buyer connection"]
  Factory["Factory owner"] --> S3
  Buyer["Verified buyer"] --> S3
  Auditor["Compliance auditor"] --> Review["Review and audit queue"]
  Admin["Admin platform account"] --> Manage["Manage users and reset queue"]
  S1 --> Group["Group shipment one lot"]
  S2 --> Checklist["Papers checklist voice and written"]
  S3 --> Docs["Buyer language documentation"]
```

### Three services

```mermaid
flowchart TD
  Home["From Local Production to Global Markets"] --> A["1 Producer surface"]
  Home --> B["2 Export license consultancy"]
  Home --> C["3 Buyer connection"]
  A --> A1["Find each other"]
  A --> A2["Small lots one export lot"]
  B --> B1["Which papers"]
  B --> B2["Voice and written guidance"]
  C --> C1["Buyer expectation"]
  C --> C2["Documentation in buyer language"]
```

### Product map

```mermaid
mindmap
  root((ExportPilot AI))
    Producer surface
      Find each other
      One lot from small shares
    License consultancy
      Paper list
      Voice and a written checklist
    Buyer connection
      Illustrative demand
      Contact only after consent
    Platform
      Six user roles
      Admin is not a user role
      22 languages
      Estimates labelled estimate
```

### Architecture

```mermaid
flowchart LR
  Web["React frontend"] --> API["FastAPI backend"]
  API --> DB["SQLite database"]
  API --> Agents["Five FastMCP agents"]
  Agents --> Mask["Mask identifiers first"]
  Mask --> Azure["Azure OpenAI with RAG"]
  Web --> Voice["Deepgram Nova-3 Bangla voice"]
```

### Data flow

```mermaid
flowchart LR
  User["User input"] --> Validate["Validation"]
  Validate --> Mask2["Mask NID TIN phone email"]
  Mask2 --> Engine["Deterministic calculations"]
  Engine --> Result["Labelled result estimate or demo"]
  Result --> Human["Human decides"]
```

### Login redirect

```mermaid
flowchart TD
  Click["Click protected page"] --> Logged{"Logged in"}
  Logged -->|No| Login["Redirect to login with return path"]
  Login --> Back["Return to intended page"]
  Logged -->|Yes| Page["Open page by role"]
```

### Admin password reset sequence

```mermaid
sequenceDiagram
  participant U as User
  participant W as Website
  participant A as Admin panel
  U->>W: Forgot password with email
  W->>A: Request queue name phone role district
  A->>U: Call or WhatsApp to verify
  A->>W: Set temporary password
  U->>W: Login with temporary password
  W->>U: Force new password in profile
```

### Deployment

```mermaid
flowchart LR
  Person["Browser"] --> Dns["Cloudflare DNS, not a proxy"]
  Dns --> App["Azure App Service, East Asia"]
  App --> Store["SQLite on the app"]
  App --> Azure["Azure OpenAI, Translator, Speech"]
  App --> Dg["Deepgram"]
```

The custom domain is a CNAME to the app hostname. The certificate is served by the app. A deploy replaces the running code. It does not recreate the domain.

### Role map

```mermaid
classDiagram
  class Producer
  class NewExporter
  class LicensedExporter
  class FactoryOwner
  class VerifiedBuyer
  class Auditor
  class Admin
  Producer --> GroupLot : lists a share
  NewExporter --> Checklist : next paper
  LicensedExporter --> GroupLot : accepts a full lot
  FactoryOwner --> BuyerDemand : connects
  VerifiedBuyer --> BuyerDemand : posts demand
  Auditor --> ReviewQueue : reviews documents
  Admin --> ResetQueue : sets a temporary password
```

### Group shipment states

```mermaid
stateDiagram-v2
  [*] --> forming
  forming --> filled
  filled --> accepted
  accepted --> documents
  documents --> ready
  ready --> closed
  forming --> cancelled
  filled --> cancelled
```

### Entity relationship

```mermaid
erDiagram
  USER ||--o{ LISTING : creates
  USER ||--o{ GROUP_MEMBER : joins
  GROUP_SHIPMENT ||--o{ GROUP_MEMBER : contains
  USER ||--o{ DOCUMENT : uploads
  USER ||--o{ PASSWORD_RESET : requests
  BUYER ||--o{ REQUIREMENT : posts
  USER ||--o{ AUDIT_EVENT : generates
```


### Round 2 hardening and schema guard

```mermaid
flowchart LR
  Browser["Browser"] --> Client["API client request id idempotency retry"]
  Client --> Middleware["Hardening middleware headers body limit"]
  Middleware --> API["FastAPI routers"]
  API --> Guard["Schema guard indexes migration ledger"]
  Guard --> DB["SQLite or Postgres"]
  API --> Mask["PII masking audit redaction"]
```

Round 2 added 240 scopes, numbered 506 to 745, in docs/upgrade-scopes-500.md. Frontend hardening, accessible primitives, backend hardening, schema guard indexes and migration ledger, tests. Total checked scopes 745.

## Access rules

Protected pages redirect a guest directly to login and return after login. Public pages are landing, the three services, about, privacy, docs and the 5 slide pitch deck. Design follows Hallmark and Unslop: quiet chrome, one bright element, no glow, no gradient text, no emoji icons, sentence case labels, focus visible, reduced motion respected.

### Round 3 UI UX and chatbot

```mermaid
flowchart LR
  User["User role and page"] --> Suggest["For you suggestions"]
  Suggest --> Chat["Chatbot"]
  Chat --> Mask["PII masked before send"]
  Mask --> Advisor["Browser advisor guest or Azure RAG logged in"]
  Advisor --> Reply["Reply with disclaimer and source check"]
  Reply --> Voice["Listen or voice input"]
```

Round 3 added 240 scopes, numbered 746 to 985, total 985 checked.
Shared layer frontend/src/lib/ux.ts and components/ui/ux-primitives.tsx:
breadcrumbs, tabs, accordion, search, filter bar, table shell, empty
states, skeleton, progress, notifications, toasts, avatar, suggestion
chips. Chatbot suggestions follow role and page, PII masked for guest
and logged in users, Escape closes, focus returns, clear chat, feedback,
1000 character limit, multiline input, voice cleanup. Voice guide
buttons are 44px with pressed state. Hallmark and Unslop rules hold:
quiet chrome, sentence case, no glow, no gradient text, no emoji icons.

### Round 4 chatbot reply quality

```mermaid
flowchart LR
  Ask["User message any of 22 languages"] --> Detect["Detect message language"]
  Detect --> Advisor["Advisor prompt structured rules"]
  Advisor --> Clean["Clean gate dashes emoji slop"]
  Clean --> Render["ChatMarkdown table steps checklist"]
  Render --> Show["Reply same language"]
```

Round 4 added 76 scopes, numbered 986 to 1061, total 1061 checked.
Chatbot replies never carry an em dash, an en dash, emoji, sparkles or
slop openers, in Bangla, English and the other 20 supported languages.
Cleaning runs in backend/chat_reply.py after the model and again in
frontend/src/lib/chatReply.ts before display. Comparison, pricing,
documents, fees and timelines render as real tables through
components/chat/ChatMarkdown.tsx, steps as numbered lists, documents
as checklists. The reply follows the user message language, headings
and table headers included. Renderer is sanitized: React text nodes
only, safe links only, images as alt text.

## Rounds 5 to 10

Workflow depth, data trust, voice and language, security and privacy, performance and mobile, competition final. Total scopes 1301, all checked in docs/upgrade-scopes-500.md. Rounds 5 to 10 are scopes 1062 to 1301, 40 each round.

```mermaid
flowchart LR
  Consent --> Contact
  Listing --> GroupStage
  GroupStage --> Quality
  Quality --> Vault
  Vault --> RFQ
  RFQ --> AuditorQueue
  AuditorQueue --> AdminGuard
```

```mermaid
flowchart LR
  FOB["FOB estimate"] --> Label["Estimate label"]
  Carbon["Carbon estimate"] --> Label
  Demo["Demo data"] --> Separate["Demo label"]
  Voice["22 languages"] --> RTL["RTL ar ur fa"]
  Security["Session rate audit"] --> Signed["Signed URL"]
  Perf["Budgets mobile 390"] --> Judge["Competition final"]
```

Formulas: FOB Chattogram estimate = unit price x quantity + packing + transport + documentation. Carbon Scope 2 estimate = kWh x 0.58. Pricing proposal 1,000 BDT per month + 1% on a successful shipment, not collected yet. Catalog 86, demo users 128, six user roles, admin is a platform account, pitch deck 5 slides, three main services.
