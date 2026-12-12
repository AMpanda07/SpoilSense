# SPOIL-SENSE --- Product Requirements Document (Hackathon Edition)

**Version:** 1.0\
**Product type:** Agentic AI web application\
**Target users:** Small grocery stores, fruit and vegetable retailers,
and neighbourhood supermarkets\
**Selected track:** Web2 → AI & Automation → Data & Decision Automation\
**Team size:** 4\
**Primary build constraint:** A demonstrable, reliable prototype that
can be implemented by a four-person intermediate MERN team.

------------------------------------------------------------------------

## 1. Executive summary

SPOIL-SENSE is an AI-assisted food-waste prevention and inventory
decision system for small food retailers. It combines inventory batches,
expiry/best-before records, sales velocity, and optional storage
temperature/humidity readings to identify products that may require
attention.

It does not claim to determine whether food is safe to eat. It estimates
operational risk from the data supplied, explains the evidence, and
proposes actions such as prioritised selling, a manager-reviewed
markdown, stock rotation, or a transfer proposal. Any consequential
action requires explicit human approval.

The product is an agentic decision workflow, not a chatbot or a static
expiry tracker. It collects data from multiple sources, analyses it with
deterministic tools, investigates anomalies, prepares a plan, pauses for
approval, records the outcome, and produces a concise report.

## 2. Problem statement

Small food retailers often manage perishable inventory using notebooks,
spreadsheets, supplier invoices, and informal observation. This makes it
difficult to answer:

-   Which batches need attention first?
-   Is stock ageing faster than it is selling?
-   Which products may become unsellable before they are sold?
-   Did a storage excursion affect a batch?
-   Which action is operationally appropriate, and what evidence
    supports it?
-   Did a previous intervention reduce waste?

The result can be avoidable waste, lost margin, late decisions, and poor
traceability.

## 3. Product vision and value proposition

**Vision:** Help a small retailer act earlier on perishable-stock risk
using data they already have.

**Value proposition:** SPOIL-SENSE turns fragmented retail records into
explainable, prioritised, human-approved waste-prevention actions.

Differentiators: 1. Batch-level rather than only product-level analysis.
2. Cross-checks stock, sales, expiry and optional storage readings. 3.
Explains the evidence behind each alert. 4. Recommends an action with
expected operational impact and assumptions. 5. Learns from
accepted/rejected recommendations and recorded outcomes. 6. Preserves
human control over discounts, transfers, disposal and customer/supplier
communication.

## 4. Target users and personas

### Primary persona --- Store owner / manager

-   Runs a small grocery or produce store.
-   Has limited time and limited technical resources.
-   Uses spreadsheets, POS exports, supplier bills or manual records.
-   Needs a simple daily priority list, not a complex enterprise ERP.

### Secondary persona --- Inventory staff

-   Receives stock, checks batches, updates quantities and rotates
    shelves.
-   Needs clear batch identifiers and actionable instructions.

### Out of scope for the first version

-   Large supermarket chains with complex ERP integrations.
-   Automated food-safety certification.
-   Autonomous disposal or sale/discount execution without approval.
-   Direct integration with live POS, supplier, payment or delivery
    systems.
-   Regulatory compliance determination.

## 5. Goals and measurable success criteria

The demo should prove the following using synthetic or anonymised data:

  -----------------------------------------------------------------------
  Goal                                Prototype acceptance criterion
  ----------------------------------- -----------------------------------
  Multi-source ingestion              Import at least inventory/batch
                                      data and sales data; accept
                                      optional sensor readings

  Risk detection                      Identify seeded at-risk batches
                                      using transparent deterministic
                                      rules

  Evidence                            Every alert links to source records
                                      and shows why it was raised

  Action planning                     Produce at least one practical
                                      proposed intervention per eligible
                                      alert

  Human approval                      No consequential action executes
                                      until a user approves it

  Agent workflow                      Complete at least five visible
                                      steps across at least two
                                      tools/data sources

  Failure recovery                    Demonstrate one recoverable failure
                                      and resume/retry without
                                      duplicating an action

  Memory                              A decision from a prior run changes
                                      or informs a later recommendation

  Reporting                           Produce a concise report a store
                                      owner can understand in under two
                                      minutes
  -----------------------------------------------------------------------

These are prototype targets, not claims of measured real-world waste
reduction.

## 6. Core user journey

1.  Store manager signs in or opens the demo workspace.
2.  Manager imports inventory/batch CSV and sales CSV.
3.  Optional temperature/humidity CSV or manual readings are added.
4.  System validates rows and reports rejected records.
5.  Manager starts an analysis run.
6.  SPOIL-SENSE retrieves relevant records and calculates risk
    indicators.
7.  Agent investigates top alerts using tools and historical decisions.
8.  Agent creates a prioritised action plan with evidence and
    assumptions.
9.  Manager reviews, edits, approves or rejects each proposed action.
10. Approved actions are recorded in the demo system; no external
    discount, transfer, disposal or message is sent.
11. The run closes with a report and audit trail.
12. On the next run, the agent can reference previous decisions and
    outcomes.

## 7. Functional requirements

### FR-01 --- Product and batch inventory

-   Create, view, edit and archive products.
-   Track SKU, name, category, unit, supplier, storage location and
    reorder/handling notes.
-   Track batches separately: batch ID, received date, quantity
    received, current quantity, expiry/best-before date when provided,
    and source.
-   Support FIFO/FEFO-style prioritisation as an operational suggestion,
    not a food-safety guarantee.

### FR-02 --- Data import

-   Import CSV files for products/batches and sales.
-   Optional import of storage readings with timestamp, location,
    temperature and humidity.
-   Show a preview, field mapping, validation errors and import summary.
-   Reject malformed rows safely; do not silently convert invalid dates
    or quantities.
-   Include downloadable sample CSV templates.

### FR-03 --- Sales velocity analysis

-   Calculate recent units sold per day over configurable windows.
-   Handle zero-sales and sparse-history cases explicitly.
-   Show the calculation window and data completeness.
-   Avoid presenting a forecast as certain.

### FR-04 --- Risk engine

-   Calculate a transparent, configurable operational risk score per
    batch.
-   Inputs may include days to expiry/best-before, current quantity,
    sales velocity, stock age, storage excursions and data confidence.
-   Show individual factors and their contribution.
-   Mark missing or stale data; do not invent values.
-   Support category-specific thresholds configured by the retailer.
-   Risk levels: Low, Medium, High, Critical. These indicate attention
    priority only, not whether food is safe or unsafe.

### FR-05 --- Optional visual inspection

-   Allow a user to upload a product/batch image.
-   Use a vision-capable model only to describe visible, apparent
    defects or image-quality limitations.
-   Return "needs human inspection" when uncertain.
-   Do not infer microbiological safety, exact remaining shelf life,
    contamination, or edibility from an image.
-   Vision output is supplementary evidence and cannot independently
    trigger disposal or a safety declaration.

### FR-06 --- Investigation agent

The agent must: - Plan an analysis run. - Call typed tools to fetch
inventory, sales and optional sensor data. - Ask deterministic services
to calculate risk indicators. - Investigate the highest-priority
alerts. - Retrieve relevant prior decisions. - Generate an
evidence-backed action proposal. - Explain missing data and
uncertainty. - Produce a final report.

### FR-07 --- Action recommendations

Allowed proposal types: - Prioritise shelf rotation / FEFO check. -
Increase visibility or prioritise selling. - Manager-reviewed markdown
proposal. - Transfer proposal to another store/location (demo-only). -
Request a physical quality inspection. - Contact supplier / request
clarification (draft only). - Mark a batch for human review.

Every proposal must include: - Affected product and batch. - Triggering
evidence. - Suggested action. - Expected benefit or impact estimate,
where calculable. - Assumptions and confidence/limitations. -
Expiry/validity of the proposal. - Approval status.

### FR-08 --- Human approval

-   Consequential actions remain in `PENDING_APPROVAL`.
-   User can approve, reject or edit a proposal.
-   Record actor, timestamp, decision, reason and before/after payload.
-   Approval authorises only the explicitly described in-app demo
    action.
-   No real price changes, external messages, disposal, payments or
    transfers are made in the MVP.

### FR-09 --- Memory

Store only useful operational memory: - Previous recommendations and
their outcomes. - User acceptance/rejection and reasons. -
Store-configured thresholds and preferences. - Repeated data-quality
problems. - Historical waste quantities when explicitly recorded.

Memory must be scoped to the store, timestamped, inspectable and
correctable. Do not use one store's memory for another store.

### FR-10 --- Long-running jobs and recovery

-   Persist each run and each workflow step.
-   Use explicit states: `QUEUED`, `RUNNING`, `WAITING_APPROVAL`,
    `COMPLETED`, `FAILED`, `CANCELLED`.
-   Retry transient failures with bounded retries and backoff.
-   Resume from the last completed idempotent step.
-   Use idempotency keys for action execution.
-   Never silently repeat an approved action.

### FR-11 --- Reports and audit

-   Show top risks, evidence, proposed/approved actions, unresolved
    issues and data-quality warnings.
-   Export a CSV or printable report.
-   Maintain append-only audit events for agent tool calls and human
    decisions.
-   Show what the agent did, what it could not do and why.

## 8. Non-functional requirements

-   **Usability:** Core daily workflow should be understandable without
    AI expertise.
-   **Reliability:** Deterministic calculations must work when the LLM
    is unavailable.
-   **Safety:** No autonomous irreversible action.
-   **Explainability:** Every risk and recommendation has traceable
    inputs.
-   **Security:** Secrets only in environment variables; never commit
    API keys.
-   **Privacy:** Use synthetic/anonymised demo data; minimise personal
    data.
-   **Performance:** Prototype should process a few thousand CSV rows on
    a normal laptop without blocking the UI.
-   **Accessibility:** Clear text labels, keyboard-operable controls and
    non-colour-only risk indicators.
-   **Observability:** Each run has a run ID, step status, error and
    timestamps.

## 9. Risk scoring --- MVP approach

Use a deterministic, transparent scoring model rather than asking the
LLM to invent a risk score.

Possible factors (weights are configurable and must be described in the
UI): - Time-to-expiry/best-before relative to category threshold. - Days
of stock cover based on recent sales velocity. - Stock age / time since
receipt. - Storage excursion severity and duration, if reliable readings
exist. - Data confidence/completeness.

Illustrative formula:

`riskScore = weightedSum(expiryUrgency, stockCoverMismatch, stockAge, storageExcursion)`

Normalise each factor to 0--100 and cap the final score to 0--100. If a
factor is missing, exclude it and disclose the reduced confidence; do
not treat missing data as zero risk. Thresholds must be configurable and
clearly labelled as operational heuristics, not validated food-safety
limits.

The LLM may explain the calculated result and propose next steps. It
must not override deterministic calculations or invent sensor values.

## 10. MVP scope and prioritisation

### Must-have

1.  Retailer demo workspace.
2.  CSV import for batch inventory and sales.
3.  Optional storage readings import.
4.  Deterministic batch-level risk scoring.
5.  Evidence-linked risk dashboard.
6.  One agentic workflow with at least five steps and two data/tool
    sources.
7.  Typed tool calls and bounded failure recovery.
8.  Human approval queue.
9.  Persistent run history and basic memory.
10. Final report and audit trail.

### Should-have

-   Vision-assisted visible-defect triage with mandatory human
    inspection.
-   Category-specific thresholds.
-   Multiple store locations using synthetic data.
-   PDF/print report.

### Could-have

-   Sensor simulator / live mock stream.
-   Supplier email draft.
-   What-if markdown simulator.
-   Hindi/Odia interface.

### Explicitly not in MVP

-   Real IoT hardware.
-   Live POS integrations.
-   Autonomous markdowns or price changes.
-   Food-safety certification or remaining-shelf-life guarantees.
-   Multi-agent complexity unless the core workflow is complete.

## 11. Demo scenario

Use a synthetic retail dataset with: - Several product categories. -
Multiple batches per product. - Recent sales history. -
Expiry/best-before dates. - A few sensor excursions. - One missing or
malformed data row. - One deliberately seeded risk case. - One previous
rejected recommendation in memory.

Demo sequence: 1. Import files and show validation. 2. Start agent run.
3. Show inventory and sales tools being called. 4. Show risk calculation
and evidence. 5. Show an investigation with a prior decision retrieved
from memory. 6. Trigger one simulated tool failure, then retry/resume.
7. Show a markdown/rotation/inspection proposal. 8. Reject or edit one
proposal and approve another. 9. Show audit trail and final report.

## 12. Safety, trust and limitations

SPOIL-SENSE is an operational decision-support tool. It is not a
food-safety authority.

-   Expiry/best-before dates and storage readings are only as reliable
    as the source data.
-   Temperature thresholds vary by product and applicable guidance;
    retailers must configure them using authoritative local guidance.
-   Visual analysis cannot establish that food is safe to consume.
-   A risk alert is not proof of spoilage, contamination, fraud or
    supplier fault.
-   Disposal, sale, markdown, transfer and external communication
    require human review.
-   The app must preserve source records and show uncertainty.

## 13. Hackathon judging alignment

  -----------------------------------------------------------------------
  Official judging concern            SPOIL-SENSE evidence
  ----------------------------------- -----------------------------------
  Agent design depth                  Persistent multi-step workflow,
                                      tool calls, memory and recovery

  Problem/agent fit                   Retail food-waste prevention from
                                      fragmented operational data

  Safety/failure design               Human approval, bounded retries,
                                      idempotency, audit trail and
                                      uncertainty

  Architecture/feasibility            MERN + deterministic data engine +
                                      provider-agnostic LLM

  Report/user experience              Prioritised evidence report and
                                      clear action queue

  Clarity                             One focused retail use case and one
                                      end-to-end demo
  -----------------------------------------------------------------------

The official AI & Automation brief calls for a real job of at least five
steps across at least two tools/data sources, recovery from a failure,
human approval before irreversible action, and a report a human can act
on quickly. It also requires at least four of six agent design patterns,
with Human Approval compulsory.

## 14. Assumptions and open questions

-   Initial deployment is a single-store demo; multi-store is optional.
-   Demo data is synthetic or anonymised.
-   LLM provider and free-tier availability may change; the app must
    support a mock provider.
-   Image analysis is optional and must not block the core workflow.
-   Organiser confirmation should be sought if any pre-event prototype
    code is intended for judging, because the official event rules state
    that judged core code/interfaces/contracts must be created during
    the 30-hour final.
