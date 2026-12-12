# SPOIL-SENSE

Agentic AI food-waste prevention platform for small retailers. Built with a MERN stack and TypeScript.

## Overview

SPOIL-SENSE helps small retailers reduce food waste by:
- Automatically tracking inventory and expiry dates
- Analyzing sales patterns to predict risk
- Generating actionable recommendations via AI
- Providing approval workflows for safe execution

## Architecture

```
spoilsense/
├── apps/
│   ├── api/           # Express.js API server
│   └── web/           # React + Vite frontend
├── packages/
│   └── contracts/     # Shared Zod schemas and types
├── data/
│   ├── sample/        # Sample CSV files for demos
│   └── templates/     # Import templates
└── docs/
    ├── PRD.md         # Product Requirements Document
    ├── architecture.md # System architecture
    └── 30-hour-plan.md # Development plan
```

## Tech Stack

### Frontend (`apps/web`)
- **Framework**: React 18 + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Routing**: React Router DOM 6

### Backend (`apps/api`)
- **Framework**: Express.js
- **Database**: MongoDB 8 + Mongoose
- **Language**: TypeScript with tsx
- **Validation**: Zod schemas from `@spoilsense/contracts`

### Shared (`packages/contracts`)
- **Purpose**: Centralized type definitions and Zod validation schemas
- **Imports**: Used by both frontend and backend

## Prerequisites

- Node.js 20+
- npm 10+ or pnpm/yarn
- MongoDB (local or Atlas)

## Getting Started

### 1. Clone and Install

```bash
git clone <repository-url>
cd Spoil-sense

# Install all dependencies
npm install
```

### 2. Environment Configuration

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your MongoDB connection string
# For development, MongoDB should be running locally
```

### 3. Seed the Database

```bash
# Reset and seed with sample data
npm run db:reset
npm run db:seed
```

### 4. Run the Development Servers

```bash
# Start both API and Web servers concurrently
npm run dev
```

The API will be available at `http://localhost:4000` and the web app at `http://localhost:5173`.

## Available Scripts

### Root Scripts
| Script | Description |
|--------|-------------|
| `npm run dev` | Starts API and Web in dev mode |
| `npm run build` | Builds all workspaces |
| `npm run test` | Runs all tests |
| `npm run db:seed` | Seeds the database with sample data |
| `npm run db:reset` | Drops and recreates the database |

### API (`apps/api`)
| Script | Description |
|--------|-------------|
| `npm run dev --workspace=apps/api` | Starts API server with tsx watch |
| `npm run build --workspace=apps/api` | Compiles TypeScript |
| `npm run test --workspace=apps/api` | Runs vitest tests |

### Web (`apps/web`)
| Script | Description |
|--------|-------------|
| `npm run dev --workspace=apps/web` | Starts Vite dev server |
| `npm run build --workspace=apps/web` | Builds production bundle |
| `npm run preview --workspace=apps/web` | Preview production build |

## API Endpoints

All endpoints are prefixed with `/api/v1`.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/stores` | GET | List stores |
| `/stores/:id` | GET | Get store by ID |
| `/products` | GET | List products (requires storeId) |
| `/batches` | GET | List batches (requires storeId) |
| `/imports/inventory` | POST | Upload inventory CSV |
| `/imports/sales` | POST | Upload sales CSV |
| `/imports/storage-readings` | POST | Upload storage readings CSV |
| `/risk-assessments` | GET | Get risk assessments |
| `/agent-runs` | POST | Start a new agent run |
| `/agent-runs/:id` | GET | Get run status |
| `/agent-runs/:id/execute` | POST | Execute an agent run |
| `/agent-runs/:id/retry` | POST | Retry a failed run |
| `/agent-runs/:id/resume` | POST | Resume after approval |
| `/proposals` | GET | List action proposals |
| `/proposals/:id/approve` | POST | Approve a proposal |
| `/proposals/:id/reject` | POST | Reject a proposal |
| `/reports/:runId` | GET | Get report for a run |
| `/audit-logs` | GET | Get audit trail |

## Data Models

See `docs/architecture.md` for the complete data model schema including:
- Store, Product, Batch, Sale
- StorageReading, AgentRun, AgentRunStep
- RiskAssessment, ActionProposal, Approval
- AgentMemory, AuditLog, Import, Report

## License

MIT