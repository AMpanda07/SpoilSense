# SPOIL-SENSE --- Four-Member Development Plan

**Purpose:** A realistic plan for a four-person intermediate MERN team
using OpenCode with cloud models.\
**Primary target:** Build a coherent, judge-ready prototype during the
official 30-hour final.\
**Important rule:** The official Code Relay event page says judged core
project code, interfaces and contracts must be written during the
30-hour hackathon. Use this plan and the design documents for
preparation; confirm with organisers what Round 1 prototype
artefacts/code are permitted before submitting pre-event code.

------------------------------------------------------------------------

## 1. Team roles and ownership

### Member 1 --- Frontend owner

**Owns:** React application, dashboard, imports UI, risk board,
investigation detail, approvals and report screens.

Deliverables: - Shared layout and navigation. - CSV import wizard. -
Risk cards and batch detail. - Approval/rejection interface. - Run
timeline and report view. - API integration and frontend smoke tests.

### Member 2 --- Backend and database owner

**Owns:** Express API, MongoDB schemas, validation, authentication/demo
store scope, imports and audit logs.

Deliverables: - API skeleton and health check. - Data schemas and
indexes. - CSV import endpoints. - Inventory/sales/sensor
repositories. - Approval endpoints. - Audit logging and seed-data
loader.

### Member 3 --- Agent and LLM owner

**Owns:** Workflow orchestrator, typed tools, LLM adapter, structured
output, memory and recovery.

Deliverables: - LLM provider interface and mock provider. - Tool
contracts and validation. - Persisted workflow state machine. -
Investigation and action-plan generation. - Memory retrieval/write
path. - Retry/resume and idempotency integration.

### Member 4 --- Data and quality owner

**Owns:** Risk engine, sales calculations, optional image analysis
integration, test data, test plan and final integration support.

Deliverables: - Risk-factor calculations and unit tests. - CSV templates
and realistic synthetic dataset. - Storage-reading analysis. - Optional
vision adapter behind a feature flag. - Failure-drill scripts and
end-to-end test checklist. - Demo narrative and metrics definitions.

**Integration rule:** Each module has one owner. Other members
contribute through pull requests and agreed interfaces; do not let
everyone edit the same files.

------------------------------------------------------------------------

## 2. Before the 30-hour event: preparation without violating code rules

Because the official event page says judged core
code/interfaces/contracts must be created during the 30-hour final, do
not assume a prebuilt application can be submitted. Ask organisers for
written clarification if the Round 1 prototype bonus appears to conflict
with this rule.

Safe preparation items: - Finalise the idea, PRD, architecture and pitch
narrative. - Study React, Express, MongoDB, CSV parsing and LLM tool
calling. - Prepare a task board and interface checklist. - Practise
OpenCode on unrelated toy projects. - Understand the sample CSV column
definitions and test cases. - Prepare a blank repository or
documentation-only repository only if organisers permit it. - Confirm
cloud LLM quotas, network access and a mock-provider fallback. - Confirm
all four members can run the required development environment.

Do not rely on prewritten core code, interfaces or contracts being
accepted without organiser confirmation.

------------------------------------------------------------------------

## 3. OpenCode operating rules

1.  **One task per prompt.** Never ask OpenCode to build the whole
    product in one shot.
2.  **Read before edit.** Ask it to inspect the relevant files and
    report the planned change.
3.  **Contract first.** Agree request/response types before
    frontend/backend parallel work.
4.  **Small diffs.** Keep each task to one module or a small group of
    related files.
5.  **Tests with every feature.** Require unit tests for calculations
    and API tests for state changes.
6.  **No invented APIs.** OpenCode must use actual installed package
    APIs and current project files.
7.  **No secrets in prompts or Git.** Use `.env.example` with
    placeholders.
8.  **Run commands visibly.** Ask OpenCode to report commands, results
    and unresolved failures.
9.  **No broad refactors near deadline.** Fix only release-blocking
    issues after the integration freeze.
10. **Human review.** A team member must inspect every generated change
    before merge.

### Reusable OpenCode task prompt

``` text
You are implementing one bounded module of SPOIL-SENSE.

Before editing:
1. Inspect the existing repository and the agreed architecture.
2. Summarise the files you will change and the interfaces you will use.
3. Identify assumptions and risks. Do not invent missing API contracts.

Implementation rules:
- Work only on the requested module.
- Preserve existing conventions and avoid unrelated refactors.
- Use TypeScript types and runtime validation where applicable.
- Do not hardcode secrets, sample business data or provider-specific assumptions.
- Add focused tests for the behaviour you implement.
- Do not claim completion unless tests/commands were actually run.

After editing, report:
- Files changed
- Behaviour implemented
- Commands/tests run and their actual results
- Known limitations
- Exact integration contract for the next module
```

------------------------------------------------------------------------

## 4. The 30-hour execution schedule

The plan assumes the team has a working development environment and
divides work into parallel tracks. The times are relative to the
official hacking start, not the event's clock time.

  -----------------------------------------------------------------------
  Time                    Main objective          Exit condition
  ----------------------- ----------------------- -----------------------
  T+0--2 h                Confirm scope, repo,    All members can run
                          contracts and           app; API contracts
                          environment             agreed

  T+2--6 h                Parallel foundations    Frontend shell, API
                                                  skeleton, schemas,
                                                  risk-engine tests

  T+6--10 h               Data ingestion and core Inventory/sales CSV
                          screens                 import works; data
                                                  visible in UI

  T+10--14 h              Risk engine and         Batch risk results
                          evidence                deterministic and
                                                  traceable

  T+14--18 h              Agent workflow and tool Multi-step run calls at
                          calls                   least two data tools

  T+18--21 h              Human approval and      Proposal pauses;
                          memory                  approve/reject
                                                  recorded; memory
                                                  retrieved

  T+21--24 h              Failure recovery and    One failure drill
                          reports                 passes; run resumes;
                                                  report generated

  T+24--26 h              Optional vision         Only if core path is
                          integration             stable; otherwise skip

  T+26--28 h              End-to-end testing and  Clean demo dataset
                          bug fixes               passes from import to
                                                  report

  T+28--29 h              Demo rehearsal and      3-minute demo path
                          submission packaging    rehearsed; README and
                                                  slides ready

  T+29--30 h              Freeze and present      No new features; only
                                                  release-blocking fixes
  -----------------------------------------------------------------------

### Non-negotiable cut line

At T+18 hours, if the agent workflow and approval gate are not working
end to end, drop image analysis and all optional features. Finish the
core agent.

------------------------------------------------------------------------

## 5. Parallel work and integration contracts

### Frontend ↔ Backend

Agree these response shapes early: - Import response: `importId`,
`acceptedRows`, `rejectedRows`, `errors[]`. - Risk list: `batchId`,
`productName`, `score`, `level`, `factors[]`, `confidence`. - Run
detail: `runId`, `status`, `steps[]`, `summary`. - Proposal:
`proposalId`, `actionType`, `evidenceRefs[]`, `assumptions[]`,
`status`. - Approval response: `proposalId`, `status`, `auditEventId`.

### Backend ↔ Agent

-   Backend owns persistence and permissions.
-   Agent calls only typed business tools.
-   Agent never accesses MongoDB directly.
-   Every tool call returns structured data and a safe error.
-   Agent creates drafts; backend enforces approval.

### Agent ↔ Data engine

-   Data engine owns calculations and data confidence.
-   Agent receives risk results and evidence references.
-   LLM cannot modify risk scores or fabricate source values.

### Data ↔ Frontend

-   Risk-factor names and risk bands are stable enums.
-   Every factor has a human-readable explanation.
-   Missing data is represented explicitly.

------------------------------------------------------------------------

## 6. Minimum test suite

### Data tests

-   Expiry date in the past, today and future.
-   Zero sales velocity and insufficient sales history.
-   Missing expiry date.
-   Missing/stale sensor readings.
-   Invalid units and negative quantities.
-   Duplicate batch and sales rows.
-   Daylight/timezone date handling.

### Agent tests

-   Successful end-to-end run.
-   LLM timeout with mock/deterministic fallback.
-   Tool timeout followed by retry.
-   Resume after process interruption.
-   Memory retrieval from a prior run.
-   Invalid model-generated evidence reference rejected.
-   Agent cannot invoke an unlisted tool.

### Approval tests

-   Pending proposal cannot execute.
-   Rejected proposal never executes.
-   Double approval does not duplicate action.
-   Edited proposal requires a recorded approval.
-   Audit event exists for every decision.

### UI tests

-   CSV validation errors are visible.
-   Risk is not communicated by colour alone.
-   Approval screen shows evidence and limitations.
-   Failed runs show retry status.
-   Report can be read without opening raw logs.

------------------------------------------------------------------------

## 7. Failure drill for the judges

Use a repeatable scripted failure: 1. Start a run with valid inventory
and sales data. 2. Configure the sensor tool to fail once with a
simulated timeout. 3. Show the failed step and safe error message. 4.
Retry the run. 5. Confirm completed steps are not rerun unnecessarily.
6. Confirm sensor data is marked unavailable or retried successfully. 7.
Confirm the final report discloses the failure and recovery. 8. Confirm
no action executed without approval.

A second useful drill: reject a proposed markdown, rerun analysis, and
show that the prior rejection is retrieved from store-scoped memory.

------------------------------------------------------------------------

## 8. Demo script (approximately 3 minutes)

**0:00--0:25 --- Problem** Show a small retailer's fragmented inventory,
sales and storage records. Explain the risk of late action and
preventable waste.

**0:25--0:55 --- Ingestion** Upload the three sample datasets. Show row
validation and data-quality warnings.

**0:55--1:30 --- Agent investigation** Start a run. Show the step
timeline, two or more tools/data sources, deterministic risk factors and
evidence.

**1:30--2:05 --- Failure recovery** Trigger the one-time sensor timeout.
Show the run's failed step, retry and successful continuation.

**2:05--2:35 --- Human approval** Show a proposed action with evidence
and assumptions. Reject or edit one proposal; approve another in the
demo system.

**2:35--3:00 --- Memory and report** Show prior decision memory, final
action summary and audit trail. Close with the intended impact and
limitations.

------------------------------------------------------------------------

## 9. Release checklist

-   [ ] One clean end-to-end run works.
-   [ ] At least five workflow steps are visible.
-   [ ] At least two tools/data sources are used.
-   [ ] At least four agent patterns are demonstrated; Human Approval is
    one.
-   [ ] A failure is recovered and recorded.
-   [ ] A human approval is shown live.
-   [ ] Memory changes or informs a later run.
-   [ ] Final report is clear and concise.
-   [ ] No API keys are committed.
-   [ ] Synthetic/anonymised data is used.
-   [ ] No unsupported food-safety claims appear.
-   [ ] Vision is optional and cannot trigger an irreversible action.
-   [ ] README explains setup, architecture, tools, model choice and
    limitations.
-   [ ] Demo video follows the official submission instructions.
-   [ ] Team has confirmed pre-existing-code rules with organisers.

## 10. Scope discipline

If time becomes short, preserve this order:

1.  CSV import and data validation.
2.  Deterministic risk engine.
3.  Evidence-linked dashboard.
4.  Agent tool workflow.
5.  Human approval.
6.  Failure recovery.
7.  Memory.
8.  Final report.
9.  Optional vision.

A reliable data-to-decision agent with approval and recovery is stronger
than a visually impressive application with unfinished agent behaviour.
