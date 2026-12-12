# Kitchen Monitoring

A web interface prototype for reviewing school-kitchen protective-equipment observations, organizing Kitchen Areas and Cameras, and configuring monitoring checks and staff classifications. The local Camera connector can test public HTTP endpoints and RTSP stream reachability; live video, AI Model connections, shared storage, and authenticated roles are not connected yet.

## Tech stack

- React 19 with TypeScript 5.8
- Vite 6 for local development and production builds
- Node.js built-in HTTP, TCP, and TLS modules for local Camera connection checks
- Playwright for browser-level acceptance tests
- Browser `localStorage` for demo events, identity annotations, alert rules and notifications, retention, Kitchen Areas, Cameras, and monitoring configuration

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
├── server/                 Local development Camera connection endpoint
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

Requirements: Node.js and npm. Start the UI and Camera connector in separate terminals:

```bash
npm ci
npm run dev
```

```bash
npm run dev:connector
```

Open the local URL printed by Vite (typically `http://localhost:5173`). In Cameras & Areas, admins can test HTTP endpoints and public RTSP streams such as the [Wowza RTSP test stream](https://www.wowza.com/developer/rtsp-stream-test). Public test URLs can change; copy the current RTSP URL from the provider page. The connector listens on `127.0.0.1:4174` and checks RTSP `OPTIONS`/`DESCRIBE` or an HTTP range request. It does not retain frames or credentials. Camera status and last-frame values remain sample data; a successful connection test does not mean video is being processed. Camera previews still show sample frames. The connector is a local development tool, not a production service. Review changes, identity annotations, Kitchen Areas, Cameras, and monitoring configuration are stored only in the current browser. Demo role selection is not authentication or a production permission boundary.

Observation Event metadata and Violation Event frames have separate retention settings under Monitoring Setup. Defaults are 365 days for metadata and 30 days for frames; frame retention must not exceed metadata retention. Expired data is pruned when the app loads or an admin saves retention settings. Browser-local storage cannot run cleanup while the app is closed.

Admins can configure in-app notifications by PPE violation type and choose from the demo reviewer accounts. The Demo reviewer account switcher shows notifications for the selected account. Alert rules and read status are stored in the current browser; demo accounts are not authenticated users.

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
