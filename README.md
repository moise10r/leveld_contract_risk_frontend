# Leveld  Contract Risk Frontend

Next.js 16 frontend for the Leveld contract risk analyser. Users upload a PDF or paste contract text, watch real-time analysis progress over SSE, then review a structured risk dashboard showing every risky clause with severity ratings and negotiation recommendations.



## Prerequisites

- **Node.js** 18 or later
- **npm** 9 or later

The backend API must be running before starting the frontend. See the backend `README.md` for setup.


## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create your env file
cp .env.example .env

# 3. Start the dev server
npm run dev
```

The app is now running at **http://localhost:3000**.


## Environment Variables

All variables are documented in `.env.example`.


## Scripts

```bash
# Dev server with Turbopack (hot reload)
npm run dev

# Production build
npm run build

# Serve production build
npm start

# ESLint check
npm run lint
```

## Key Design Decisions

**SSE over polling** : the backend streams a progress event after each of the 6 pipeline stages. The frontend renders stage labels and a progress bar in real time rather than polling.

**React Query for caching** : `useMutation` wraps the contract submission so retry and loading state are handled consistently. `queryClient.fetchQuery` in the SSE fallback means a dropped connection that recovers will serve the cached result without a redundant network call.

**No global state library** : `useAnalysis` is a self-contained hook. All analysis state lives there and is passed down as props. React Query handles server-state caching; no Redux or Zustand needed.
