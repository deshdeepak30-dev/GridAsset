## Live Demo

**Live Application:** https://grid-asset.vercel.app

**Backend API:** https://gridasset-api.onrender.com/api/assets

**GitHub Repository:** https://github.com/deshdeepak30-dev/GridAsset

# GridAsset — Electrical Utility Asset Inventory & Maintenance Planner

GridAsset is a working full-stack prototype for managing electrical utility assets, recording maintenance, and producing explainable maintenance/replacement priorities.

## Features
- Dashboard KPIs and asset-risk distribution
- Create, read, update and delete assets
- Search and filter the inventory
- Asset detail view with maintenance history
- Maintenance record creation
- Explainable Probability of Failure (PoF) × Consequence of Failure (CoF) prioritisation
- SQLite persistence; database and sample data are created automatically
- Responsive React interface

## Stack
- React + Vite
- Node.js + Express
- SQLite via better-sqlite3
- Recharts, Axios, React Router, Lucide React

## Requirements
- Node.js 20+ and npm

## Run locally (Windows PowerShell or macOS/Linux)

### 1. Start the backend
```bash
cd server
npm install
npm run dev
```
The API runs at `http://localhost:5000`. On first launch it creates `server/data/gridasset.db` and seeds sample substations, assets and maintenance records.

### 2. Start the frontend (new terminal)
```bash
cd client
npm install
npm run dev
```
Open the URL printed by Vite (normally `http://localhost:5173`).

## Environment
Copy `server/.env.example` to `server/.env` if you want to change the port or database path. Defaults work without configuration.

## Risk model
All inputs are normalised to 0–100:
- Condition deterioration (C): entered condition score; higher means worse condition.
- Age (A): `min(asset age / useful life × 100, 100)`.
- Failure history (F): `min(failure count × 25, 100)`.
- Maintenance overdue (M): 0 if not overdue; 50 if due within 30 days; 100 if overdue.
- Criticality (K): asset criticality score.
- Operational load (L): load importance score.
- Lack of redundancy (R): 100 means no effective backup; 0 means full backup.

`PoF = 0.40C + 0.25A + 0.20F + 0.15M`

`CoF = 0.60K + 0.20L + 0.20R`

`Risk = PoF × CoF / 100`

Priority bands:
- Critical: 75–100
- High: 50–<75
- Medium: 25–<50
- Low: 0–<25

The model is an illustrative, transparent prototype—not an industry-certified condition assessment, calibrated failure probability, or substitute for an engineer's judgement. Weights and thresholds are design assumptions and should be validated against utility-specific historical data before operational use.

## Suggested demo flow
1. Open Dashboard and review the seeded portfolio.
2. Open Assets, search for `TR-001`, and inspect the asset.
3. Add a new asset using the Add Asset form.
4. Open an asset and add a maintenance record.
5. Open Priority Planner and inspect the score breakdown and recommended action.

## Project structure
```text
gridasset/
  client/                 React application
  server/
    src/
      routes/              REST endpoints
      services/            Risk scoring engine
      db.js                SQLite setup and seed data
    data/                  Created automatically
  README.md
  RESEARCH.md
  AI-NOTE.md
```

## API overview
- `GET /api/health`
- `GET /api/dashboard`
- `GET /api/assets`
- `GET /api/assets/:id`
- `POST /api/assets`
- `PUT /api/assets/:id`
- `DELETE /api/assets/:id`
- `GET /api/assets/:id/maintenance`
- `POST /api/assets/:id/maintenance`
- `GET /api/priorities`

## Notes
This is a take-home assignment prototype using synthetic sample data. Do not use its sample thresholds or recommendations to make real-world switching, safety, maintenance, or replacement decisions.
