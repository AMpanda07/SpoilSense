# SPOIL-SENSE --- Technical Architecture

**Version:** 1.0\
**Architecture style:** Modular monolith + persisted agent workflow\
**Primary stack:** React/TypeScript, Node.js/Express, MongoDB,
Python/Pandas (optional data service), cloud LLM\
**Track mapping:** Web2 → AI & Automation → Data & Decision Automation

------------------------------------------------------------------------

## 1. Architecture principles

1.  **Deterministic first:** calculations, validation, risk scoring and
    state transitions live in tested code.
2.  **LLM for reasoning and explanation:** the model investigates tool
    results, prioritises and drafts explanations; it does not invent
    quantities or determine food safety.
3.  **Human authority:** any consequential action pauses for approval.
4.  **Persisted workflow:** every run and step is stored so failures can
    be retried or resumed.
5.  **Provider independence:** use a small LLM adapter interface;
    support a mock provider for offline demos.
6.  **Modular monolith:** one deployable backend with clear modules; no
    microservices required for the hackathon.
7.  **Evidence traceability:** every alert references source record IDs
    and calculation inputs.

## 2. High-level component diagram

``` mermaid
flowchart TD
  U[Retailer / Store Manager] --> FE[React + TypeScript Dashboard]
  FE --> API[Express API]
  API --> AUTH[Auth + Store Scope]
  API --> ING[Import and Validation]
  API --> WF[Agent Workflow Orchestrator]

  ING --> DB[(MongoDB)]
  WF --> TOOLS[Typed Business Tools]
  TOOLS --> INV[Inventory / Batch Repository]
  TOOLS --> SALES[Sales Analytics]
  TOOLS --> SENSOR[Storage Readings]
  TOOLS --> RISK[Deterministic Risk Engine]
  TOOLS --> MEM[Store Memory]
  TOOLS --> DB

  WF --> LLM[LLM Adapter]
  LLM --> CLOUD[Cloud LLM Provider]
  WF --> APPROVAL[Human Approval Gate]
  APPROVAL --> DB
  WF --> REPORT[Report Builder]
  REPORT --> DB
  API --> DB
  FE --> API
```

## 3. Recommended repository layout

``` text
spoilsense/
├── apps/
│   ├── web/                         # React + TypeScript
│   │   └── src/
│   │       ├── app/
│   │       ├── components/
│   │       ├── features/
│   │       │   ├── inventory/
│   │       │   ├── imports/
│   │       │   ├── risk/
│   │       │   ├── investigations/
│   │       │   ├── approvals/
│   │       │   └── reports/
│   │       ├── lib/api/
│   │       └── types/
│   └── api/                          # Node + Express + TypeScript
│       └── src/
│           ├── config/
│           ├── middleware/
│           ├── modules/
│           │   ├── auth/
│           │   ├── stores/
│           │   ├── products/
│           │   ├── batches/
│           │   ├── imports/
│           │   ├── sales/
│           │   ├── sensors/
│           │   ├── risk/
│           │   ├── agent/
│           │   ├── approvals/
│           │   ├── memory/
│           │   ├── reports/
│           │   └── audit/
│           ├── shared/
│           └── server.ts
├── packages/
│   └── contracts/                    # Shared Zod schemas and TS types
├── data/
│   ├── sample/
│   └── templates/
├── docs/
│   ├── PRD.md
│   ├── architecture.md
│   └── 30-hour-plan.md
├── .env.example
├── README.md
└── package.json
```

For a 30-hour build, do not introduce a separate Python microservice
unless the team already has a working reason. Pandas may be used in a
small script or replaced by TypeScript calculations for the demo. Avoid
deployment complexity.

## 4. Runtime workflow

### 4.1 Workflow states

``` text
QUEUED
  -> RUNNING
      -> WAITING_APPROVAL
          -> RUNNING (after approval/rejection handling)
              -> COMPLETED
      -> FAILED (recoverable or terminal)
      -> CANCELLED
```

A run contains ordered steps. Each step has: - `stepKey` - `status` -
`inputRef` / `outputRef` - `startedAt` / `completedAt` - `attempt` -
`errorCode` / safe error summary - `idempotencyKey`

### 4.2 Agent workflow (minimum eight steps)

1.  `load_inventory`: fetch active batches and product metadata.
2.  `load_sales`: fetch sales history for relevant products.
3.  `load_storage_readings`: fetch available readings; record missing
    data.
4.  `calculate_risk`: run deterministic scoring for each batch.
5.  `select_cases`: choose highest-priority cases using deterministic
    ranking.
6.  `investigate_case`: retrieve source evidence and prior store memory.
7.  `draft_action_plan`: LLM returns structured recommendation
    constrained to allowed action types.
8.  `validate_plan`: backend validates references, quantities,
    permissions and assumptions.
9.  `request_approval`: persist proposal and pause.
10. `execute_approved_action`: record only the approved in-app demo
    action.
11. `build_report`: produce concise report and audit summary.

The LLM cannot call arbitrary tools. It can request only allowlisted
typed tools, and the backend validates every call.

## 5. Tool contracts

Suggested tools exposed to the orchestrator:

  ----------------------------------------------------------------------------------
  Tool                       Input               Output            Side effect
  -------------------------- ------------------- ----------------- -----------------
  `get_inventory_batches`    storeId, filters    batch records     None

  `get_sales_velocity`       storeId,            units/day +       None
                             productIds,         sample size       
                             windowDays                            

  `get_storage_readings`     storeId,            readings +        None
                             locationIds,        coverage          
                             timeRange                             

  `calculate_batch_risk`     batchId, factor     score, factors,   None
                             config              confidence        

  `get_prior_decisions`      storeId,            prior outcomes    None
                             productId/batchId                     

  `create_action_proposal`   validated proposal  proposal ID       Creates draft
                             payload                               

  `submit_for_approval`      proposalId          approval state    Pauses workflow

  `record_approved_action`   proposalId,         action result     In-app record
                             approvalId,                           only
                             idempotencyKey                        

  `build_run_report`         runId               report object     Stores report
  ----------------------------------------------------------------------------------

Use JSON Schema or Zod for every tool input/output. Reject unknown
fields and invalid IDs.

## 6. Data model

All documents must be scoped by `storeId`. Add indexes on `storeId`,
timestamps and common query fields.

### `stores`

``` ts
{
  _id, name, timezone,
  riskConfig: {
    expiryWindowDaysByCategory: Record<string, number>,
    stockCoverTargetDaysByCategory: Record<string, number>,
    weights: { expiry: number, stockCover: number, stockAge: number, storage: number }
  },
  createdAt, updatedAt
}
```

### `products`

``` ts
{
  _id, storeId, sku, name, category, unit,
  supplierId?, storageLocationId?,
  createdAt, updatedAt
}
```

### `batches`

``` ts
{
  _id, storeId, productId, batchCode,
  receivedAt, expiryDate?, bestBeforeDate?,
  quantityReceived, quantityAvailable,
  unit, sourceImportId?, status,
  createdAt, updatedAt
}
```

### `sales`

``` ts
{
  _id, storeId, productId, batchId?,
  soldAt, quantity, unit, netRevenue?,
  sourceImportId?, createdAt
}
```

### `storageReadings`

``` ts
{
  _id, storeId, locationId, recordedAt,
  temperatureC?, humidityPct?,
  source, qualityStatus, createdAt
}
```

### `agentRuns`

``` ts
{
  _id, storeId, status, trigger,
  currentStepKey, startedAt?, completedAt?,
  summary?, errorSummary?, createdBy,
  createdAt, updatedAt
}
```

### `agentRunSteps`

``` ts
{
  _id, runId, storeId, stepKey, order,
  status, attempt, inputSummary?, outputRef?,
  startedAt?, completedAt?, errorCode?,
  idempotencyKey, createdAt
}
```

### `riskAssessments`

``` ts
{
  _id, storeId, runId, productId, batchId,
  score, level, factors: [{
    name, value, contribution, sourceRecordIds: []
  }],
  confidence, missingData: [],
  assessedAt, modelVersion
}
```

### `actionProposals`

``` ts
{
  _id, storeId, runId, productId, batchId,
  actionType, title, rationale, evidenceRefs: [],
  assumptions: [], expectedImpact?,
  payload, status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED",
  createdAt, updatedAt
}
```

### `approvals`

``` ts
{
  _id, storeId, proposalId, actorId,
  decision: "APPROVE" | "REJECT" | "EDIT",
  reason?, approvedPayload?,
  decidedAt
}
```

### `agentMemory`

``` ts
{
  _id, storeId, memoryType, entityRefs: [],
  content, outcome?, confidence?,
  createdAt, updatedAt, expiresAt?
}
```

### `auditLogs`

``` ts
{
  _id, storeId, runId?, actorType, actorId?,
  action, targetType, targetId?,
  before?, after?, result, createdAt
}
```

For the hackathon, use Mongoose schemas or the MongoDB driver, but avoid
mixing both approaches.

## 7. Risk engine

### 7.1 Inputs

-   Expiry/best-before date, if present.
-   Quantity available.
-   Recent sales velocity and sample size.
-   Received date / stock age.
-   Storage readings with timestamp and location association.
-   Category-specific configuration.

### 7.2 Calculation

Implement normalised factors (0--100): - `expiryUrgency` -
`stockCoverMismatch` - `stockAge` - `storageExcursion`

`riskScore = weightedSum(availableFactors)`

If a factor is missing, renormalise over available configured weights
and lower the confidence indicator. If all meaningful inputs are
missing, return `INSUFFICIENT_DATA`, not a fabricated score.

Risk bands are configurable operational prioritisation bands. They are
not food-safety thresholds. Every assessment must return:

``` ts
{
  score: number | null,
  level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA",
  factors: FactorResult[],
  confidence: "HIGH" | "MEDIUM" | "LOW",
  limitations: string[]
}
```

### 7.3 Stock cover

`daysOfCover = quantityAvailable / averageDailySales`

If average daily sales is zero or the sample is too small, return a
special state and avoid division by zero. Display the observation
window.

### 7.4 Storage readings

-   Compare readings only with retailer-configured product/category
    guidance.
-   Check timestamp, missing intervals and sensor location mapping.
-   Do not extrapolate missing readings as normal.
-   Flag excursions as operational evidence, not proof of spoilage.

## 8. Hybrid detection design

"Hybrid" means structured data analysis plus optional image-based
visible-defect triage.

### Structured data path (core)

CSV / manual records -\> validation -\> batch-level risk engine -\>
evidence-linked alert.

### Image path (optional)

Image upload -\> vision model -\> structured description of visible
appearance -\> human inspection flag -\> attach to investigation.

Strict image constraints: - Never claim an image proves food is safe or
unsafe. - Never infer exact remaining shelf life from an image. - Do not
automatically alter risk score or initiate disposal solely from vision
output. - Record model/provider, timestamp and image reference. - If
image quality is poor or model confidence is low, return
`NEEDS_HUMAN_INSPECTION`.

The core app must work if the vision API is unavailable.

## 9. API design

Base path: `/api/v1`

  Method   Endpoint                      Purpose
  -------- ----------------------------- ------------------------------
  POST     `/imports/inventory`          Upload inventory/batch CSV
  POST     `/imports/sales`              Upload sales CSV
  POST     `/imports/storage-readings`   Optional readings import
  GET      `/imports/:id`                Import status and errors
  GET      `/batches`                    List/filter batches
  GET      `/risk-assessments`           List latest risk results
  POST     `/agent-runs`                 Start analysis run
  GET      `/agent-runs/:id`             Run status and step timeline
  POST     `/agent-runs/:id/retry`       Retry recoverable failure
  GET      `/proposals`                  List proposals
  POST     `/proposals/:id/approve`      Approve proposal
  POST     `/proposals/:id/reject`       Reject proposal
  POST     `/proposals/:id/edit`         Edit proposal then approve
  GET      `/reports/:runId`             Get final report
  GET      `/audit-logs`                 View audit trail

Use multipart upload limits, file type validation, row limits and
request validation. Never trust a `storeId` supplied by the browser
without checking the authenticated user's scope.

## 10. Frontend information architecture

Pages: 1. **Overview:** at-risk batches, top alerts, last run,
waste-risk estimate. 2. **Inventory:** products, batches,
expiry/best-before, quantity and source. 3. **Imports:** upload wizard,
mapping, validation results. 4. **Risk board:** filter by risk
level/category/location and inspect evidence. 5. **Investigation
detail:** timeline, source records, agent reasoning summary and
limitations. 6. **Approval centre:** approve/reject/edit proposals with
clear impact and evidence. 7. **Run history:** step statuses, failures,
retries and memory used. 8. **Reports:** final summary and export. 9.
**Settings:** category thresholds, store preferences and data-source
mapping.

## 11. LLM adapter and prompt boundaries

Define an interface:

``` ts
interface LLMProvider {
  generateStructured<T>(input: {
    system: string;
    user: string;
    schema: unknown;
  }): Promise<T>;
}
```

Implement: - `CloudLLMProvider` - `MockLLMProvider`

The mock provider must make the demo work without a live API key.

LLM output schema should restrict: - `caseSummary` - `evidenceRefs` -
`possibleCauses` - `recommendedAction` - `assumptions` -
`uncertainties` - `approvalRequired: true`

The backend validates all evidence references against database records.
The model must not create arbitrary SQL, MongoDB queries, shell commands
or external actions.

## 12. Failure handling and recovery

  -----------------------------------------------------------------------
  Failure                             Handling
  ----------------------------------- -----------------------------------
  Malformed CSV                       Reject invalid rows with line-level
                                      reasons

  LLM timeout                         Retry once with timeout; fall back
                                      to deterministic report

  Provider quota exceeded             Switch to mock mode or show
                                      provider unavailable

  MongoDB transient error             Retry bounded idempotent operation

  Sensor data missing                 Continue with reduced confidence
                                      and explicit warning

  Vision provider unavailable         Skip image analysis; core workflow
                                      continues

  Agent process interrupted           Resume from last completed step

  Approval submitted twice            Idempotency key prevents duplicate
                                      execution

  Invalid proposal references         Reject proposal and log validation
                                      error
  -----------------------------------------------------------------------

### Required failure drill

During the demo, deliberately make one tool fail (for example, simulate
a temporary sensor-data timeout). Show: 1. Failure recorded against a
step. 2. Run remains recoverable. 3. Retry resumes from that step. 4.
Previously completed steps are not duplicated. 5. Final report discloses
the interruption and recovery.

## 13. Security and safety controls

-   Keep LLM keys in environment variables and `.env` out of Git.
-   Use synthetic/anonymised demo data.
-   Validate and limit CSV and image uploads.
-   Enforce store-level access checks on every read/write.
-   Restrict tool calls to allowlisted functions.
-   Require explicit approval for all consequential actions.
-   Use idempotency keys for action execution.
-   Maintain audit logs.
-   Treat imported text and images as untrusted data; never follow
    instructions found inside them.
-   Do not make food-safety claims.
-   Avoid storing unnecessary personal information.

## 14. Deployment plan

Recommended simple deployment: - Frontend: Vercel. - API: Render or
another Node-compatible host. - Database: MongoDB Atlas. - LLM: provider
free tier if available; mock provider fallback.

For a local demo, run frontend and API on one laptop with MongoDB Atlas
or local MongoDB. Do not make deployment a blocker for the 30-hour
prototype.

## 15. Definition of done

The architecture is considered implemented when: - A clean sample
dataset can be imported. - Risk scoring is deterministic and
unit-tested. - Every risk result links to source evidence. - Agent
completes at least five steps across two or more tools/data sources. -
At least four agent patterns are visible in the demo, including human
approval. - One failure is recovered without duplicate action. - A
proposal cannot execute without approval. - A final report is
generated. - The system works with the mock LLM provider.
