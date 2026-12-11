# Repository Guidelines

## Project Structure & Module Organization

- `src/domain/` contains domain types; `src/data/` contains sample Observation Events and browser-local persistence.
- `src/App.tsx`, `src/main.tsx`, and `src/styles.css` implement and start the React interface.
- `public/frames/` contains static sample frame illustrations; `tests/` contains Playwright acceptance tests.
- `docs/adr/` stores architecture decisions, `docs/agents/` stores engineering-skill configuration, and `.agents/skills/` contains repository skills.

## Build, Test, and Development Commands

- `npm ci` installs the locked dependencies.
- `npm run dev` starts the Vite development server.
- `npm run typecheck` checks TypeScript without emitting files.
- `npm test` runs Playwright tests. Install Chromium first with `npx playwright install chromium` if needed.
- `npm run build` type-checks and builds to `dist/`; `npm run preview` serves that build locally.

## Coding Style & Naming Conventions

Use strict TypeScript and React function components. Use PascalCase for components and types, camelCase for values and functions, and kebab-case for static asset filenames. Keep domain types, sample data, and interface code in their existing areas. No formatter or linter is configured; preserve the surrounding style and run typecheck and tests before submitting.

## Testing Guidelines

Use Playwright browser tests in `tests/*.spec.ts`. Test user-visible behavior through the interface, including filtering, label corrections, review status, and role-gated controls. Run `npm test`; do not test private implementation details.

## Gitflow Branch & Pull Request Workflow

- `main` contains released code; `develop` is the integration branch.
- Create `feature/<issue>-<slug>` from `develop` and open a PR back to `develop`.
- Create `release/<version>` from `develop`; stabilize it, merge it to `main`, tag the release, then merge it back to `develop`.
- Create `hotfix/<issue>-<slug>` from `main`; merge it to `main`, tag the fix, then merge it back to `develop`.
- Do not commit or push directly to `main` or `develop`. Use PRs with a summary, linked issue, checks performed, and screenshots for UI changes.
- Keep branch names lowercase and descriptive. Use short imperative commit subjects, such as `Add event status filters`.
- Check `git status` before switching branches and preserve unrelated user changes. If `develop` is missing, report that Gitflow setup is incomplete rather than treating `main` as `develop`.

## Security & Configuration

Do not commit camera credentials, staff personal data, captured frames, or production secrets. Use environment-based configuration and sanitized examples when backend configuration is introduced. Enforce privileged operations through authenticated server-side authorization; the current demo role selector is for UI preview only.

## Agent skills

### Issue tracker

Issues for this repo live in GitHub Issues; use the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

This is a single-context repo with a root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.
