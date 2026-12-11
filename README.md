# Kitchen Monitoring

A web interface for reviewing school-kitchen protective-equipment observations. The current app demonstrates event review with sample data; live cameras, AI model connections, shared storage, and authenticated roles are not connected yet.

## Tech stack

- React 19 with TypeScript 5.8
- Vite 6 for local development and production builds
- Playwright for browser-level acceptance tests
- Browser `localStorage` for demo label corrections and review status

## Project structure

```text
.
├── public/frames/          Sample full-frame illustrations served as static assets
├── src/
│   ├── data/               Sample Observation Events and browser-local persistence
│   ├── domain/             Observation Event and filter types
│   ├── App.tsx             Event review interface and interactions
│   ├── main.tsx            React entry point
│   └── styles.css          App layout, themes, and responsive styles
├── tests/                  Playwright event-review acceptance tests
├── docs/adr/               Architecture decisions
├── docs/agents/            Contributor skill configuration
├── index.html              Vite HTML entry point
├── package.json            Dependencies and common commands
├── playwright.config.ts    Browser test and local server configuration
├── tsconfig.json           TypeScript compiler settings
└── vite.config.ts          Vite and React plugin configuration
```

Repository-specific agent guidance and skills live in `AGENTS.md` and `.agents/skills/`.

## Run locally

Requirements: Node.js and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). The page starts with sample non-compliant events. Corrections and review-status changes are stored only in the current browser.

## Checks and production build

```bash
npm run typecheck  # Type-check app, tests, and configuration
npm test           # Run browser acceptance tests
npm run build      # Type-check and create a production build in dist/
npm run preview    # Serve the production build locally
```

Playwright needs Chromium. Install it once with:

```bash
npx playwright install chromium
```

On Linux, if Chromium reports missing system libraries, install them with `npx playwright install-deps chromium`.
