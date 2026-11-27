# PulseWorks AI

A responsive team workspace dashboard built with React and Vite. The current UI includes a live workspace banner, task overview and filters, responsive navigation, and a task form validated with a strict Zod schema.

## Getting started

Requirements: Node.js 20.19+ or 22.12+.

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

The `.env.local` file is optional for the local demo. `VITE_WORKSPACE_NAME` customizes the workspace label. `VITE_API_BASE_URL` and `VITE_AI_FEATURE_ENABLED` are placeholders for upcoming integrations; this UI currently uses in-memory demo data and does not make API or AI requests.

## Validation

```powershell
npm run lint
npm run build
```
