# Kitchen Monitoring

A web interface prototype for reviewing school-kitchen protective-equipment observations, organizing Kitchen Areas and Cameras, and configuring monitoring checks and staff classifications. It uses sample event and connection data; live camera services, AI model connections, shared storage, and authenticated roles are not connected yet.

## Tech stack

- React 19 with TypeScript 5.8
- Vite 6 for local development and production builds
- Playwright for browser-level acceptance tests
- Browser `localStorage` for demo events, identity annotations, Kitchen Areas, Cameras, and monitoring configuration

## Project structure

```text
.
├── public/frames/          Sample full-frame illustrations served as static assets
├── src/
│   ├── data/               Sample data and browser-local persistence
│   ├── domain/             Observation Event, Camera, Kitchen Area, and monitoring types
│   ├── App.tsx             App shell, navigation, and event review interface
│   ├── CameraManagement.tsx  Kitchen Area and Camera management interface
│   ├── MonitoringSettings.tsx Admin Model, PPE check, and classification settings
│   ├── main.tsx            React entry point
│   └── styles.css          App layout, themes, and responsive styles
├── tests/                  Playwright acceptance tests for review, cameras, and settings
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

Open the local URL printed by Vite (typically `http://localhost:5173`). The app starts with sample Observation Events and demo Camera connection states. Review changes, identity annotations, Kitchen Areas, Cameras, and monitoring configuration are stored only in the current browser. Camera previews show sample frames; do not enter stream credentials or tokens because this prototype has no server-side secret store or live camera connector. Demo role selection is not authentication or a production permission boundary.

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
