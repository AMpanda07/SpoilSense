<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:22c55e,100:064e3b&height=220&section=header&text=SPOIL-SENSE&fontSize=72&fontColor=ffffff&fontAlignY=32&desc=Agentic%20AI%20Food%20Waste%20Prevention%20for%20Small%20Retailers&descSize=18&descAlignY=52&animation=fadeIn" width="100%" />

<a href="https://github.com/AMpanda07/SpoilSense">
  <img src="https://readme-typing-svg.demolab.com?font=Inter:wght@600&size=22&duration=2800&pause=900&color=22C55E&center=true&vCenter=true&multiline=true&repeat=true&width=680&height=90&lines=Track+inventory.+Predict+spoilage.+Approve+actions.;Stop+throwing+money+away+one+batch+at+a+time." alt="Typing SVG" />
</a>

[![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](./LICENSE)

---

*Fresh intelligence for perishable inventory — built with the MERN stack.*

</div>

## ✨ What is SPOIL-SENSE?

SPOIL-SENSE helps small retailers **reduce food waste** by turning plain inventory data into
**agentic, risk-aware decisions** — automatically tracking expiry dates, predicting which batches
will spoil, generating AI recommendations, and requiring **human approval** before anything executes.

<div align="center">

```mermaid
flowchart LR
    A[📥 Import CSVs] --> B[🧮 Risk Engine]
    B --> C{🤖 Agent Run}
    C --> D[📝 Proposals]
    D --> E{👤 Manager?}
    E -- Approve --> F[⚡ Execute Action]
    E -- Reject --> G[🗂 Audit Log]
    F --> G
    F --> H[📊 Report]
```

</div>

---

## 🚀 Feature Highlights

| | Feature | What it does |
|---|---|---|
| 🏠 | **Home Dashboard** | Time-aware greeting, pending approvals and store vitals at a glance |
| 📦 | **Inventory Tracking** | Products, batches and expiry dates in one live view |
| ⚠️ | **Risk Board** | CRITICAL → LOW scoring across every active batch |
| 🔍 | **Investigation** | Drill into a single batch for a full risk breakdown |
| 🤖 | **Agent Runs** | Multi-step agent analyzes data and proposes markdown actions |
| ✅ | **Approval Workflow** | Nothing executes without a manager's explicit sign-off |
| 📊 | **Reports & History** | Every run, decision and outcome — fully audited |
| 🌙 | **Dark Mode** | System-aware light/dark theme, one click to switch |

---

## 🎬 App Flow

```mermaid
flowchart TD
    S[💫 Splash Screen · 2s] --> W[🟩 Green Welcome Screen]
    W -->|Let's Start| L[🔐 Sign In / Sign Up]
    L --> H[🏠 Home Dashboard]
    H --> O[📈 Overview] & I[📦 Inventory] & R[⚠️ Risk Board] & P[✅ Approvals]
```

---

## 🧱 Architecture

```
SpoilSense/
├── apps/
│   ├── api/           # Express.js API server
│   │   └── data/      # Sample CSVs and import templates
│   └── web/           # React + Vite frontend
├── packages/
│   └── contracts/     # Shared Zod schemas and types
└── docs/              # PRD, architecture and the 30-hour plan
```

<details>
<summary><b>🛠 Tech Stack</b> — <i>click to expand</i></summary>

| Layer | Technology |
|---|---|
| **Frontend** (`apps/web`) | React 18 · Vite 5 · TypeScript · Tailwind CSS · shadcn/ui · React Router 6 · Recharts · Framer Motion |
| **Backend** (`apps/api`) | Express.js · MongoDB + Mongoose · TypeScript (tsx) · Zod validation |
| **Shared** (`packages/contracts`) | Centralized Zod schemas & TypeScript types used by both apps |

</details>

---

## ⚙️ Prerequisites

- **Node.js** 20+
- **npm** 10+
- **MongoDB** — local instance or an Atlas cluster

## 🏁 Getting Started

```bash
# 1 · Clone the repository
git clone https://github.com/AMpanda07/SpoilSense.git
cd Spoil-sense

# 2 · Install dependencies for all workspaces
npm install

# 3 · Configure the environment
cp .env.example .env        # then add your MongoDB connection string

# 4 · Seed the database with sample data
npm run db:reset
npm run db:seed

# 5 · Start both servers (API on :4000 · Web on :5173)
npm run dev
```

<div align="center">

🎯 Open **http://localhost:5173** — sign in with any email & password while auth is scaffolded.

</div>

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start API + Web in dev mode (concurrently) |
| `npm run build` | Build all workspaces |
| `npm run test` | Run all tests |
| `npm run db:seed` | Seed the database with sample data |
| `npm run db:reset` | Drop and recreate the database |

<details>
<summary><b>Workspace scripts</b> — <i>click to expand</i></summary>

| Script | Description |
|---|---|
| `npm run dev --workspace=apps/api` | API server with tsx watch |
| `npm run build --workspace=apps/api` | Compile the API |
| `npm run test --workspace=apps/api` | Vitest suites |
| `npm run dev --workspace=apps/web` | Vite dev server |
| `npm run build --workspace=apps/web` | Production bundle |
| `npm run preview --workspace=apps/web` | Preview the production build |

</details>

---

## 📡 API Endpoints

All endpoints are prefixed with **`/api/v1`**.

| Endpoint | Method | Description |
|---|---|---|
| `/health` | `GET` | Health check |
| `/stores` | `GET` | List stores |
| `/stores/:id` | `GET` | Get store by ID |
| `/products` | `GET` | List products (requires `storeId`) |
| `/batches` | `GET` | List batches (requires `storeId`) |
| `/imports/inventory` | `POST` | Upload inventory CSV |
| `/imports/sales` | `POST` | Upload sales CSV |
| `/imports/storage-readings` | `POST` | Upload storage readings CSV |
| `/risk-assessments` | `GET` | Get risk assessments |
| `/agent-runs` | `POST` | Start a new agent run |
| `/agent-runs/:id` | `GET` | Get run status |
| `/agent-runs/:id/execute` | `POST` | Execute an agent run |
| `/agent-runs/:id/retry` | `POST` | Retry a failed run |
| `/agent-runs/:id/resume` | `POST` | Resume after approval |
| `/proposals` | `GET` | List action proposals |
| `/proposals/:id/approve` | `POST` | Approve a proposal |
| `/proposals/:id/reject` | `POST` | Reject a proposal |
| `/reports/:runId` | `GET` | Get report for a run |
| `/audit-logs` | `GET` | Get audit trail |

---

## 🗃 Data Models

<details>
<summary><b>Schema overview</b> — <i>click to expand</i></summary>

See `docs/architecture.md` for the complete data model, including:

- **Core commerce** — Store · Product · Batch · Sale
- **Telemetry** — StorageReading
- **Agentic loop** — AgentRun · AgentRunStep · AgentMemory
- **Decisioning** — RiskAssessment · ActionProposal · Approval
- **Governance** — AuditLog · Import · Report

</details>

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:064e3b,100:22c55e&height=140&section=footer&text=Made%20with%20%E2%9A%A1%20by%20the%20SPOIL-SENSE%20team&fontSize=22&fontColor=ffffff&animation=fadeIn" width="100%" />

**MIT License** · © 2026 SPOIL-SENSE

</div>
