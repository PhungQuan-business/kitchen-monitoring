# Repository Guidelines

## Project Structure & Module Organization

This repository does not yet contain application source code, tests, or build configuration. The product being planned is a school-kitchen monitoring web application. As implementation begins, keep application code in a clearly named source directory (such as `src/`), tests alongside modules or under `tests/`, and static assets in `public/` or `assets/`. Keep repository-specific agent skills under `.agents/skills/`; do not place application code there.

## Build, Test, and Development Commands

No build system or package manager is configured yet, so there are currently no project run, build, or test commands. When choosing the application stack, add its standard scripts to the project manifest and document the exact install, development, build, lint, and test commands here. Run the relevant checks before submitting changes.

## Coding Style & Naming Conventions

No formatter or language conventions have been established. Follow the formatter and lint rules adopted with the application stack, and commit their configuration so contributors get consistent results. Use descriptive names: PascalCase for UI components, camelCase for variables and functions, and kebab-case for route and asset filenames unless the chosen framework specifies otherwise. Keep camera, area, event, and model concerns in separate modules as the codebase grows.

## Testing Guidelines

There is no test framework or coverage target yet. Add tests with the application stack and document how to run them. Cover core behavior such as event filtering and label edits, camera-to-area assignment, and role-restricted model selection. Use clear test names that describe the behavior being checked.

## Commit & Pull Request Guidelines

No Git history is available to establish commit conventions. Use short, imperative commit subjects (for example, `Add event status filters`). Pull requests should explain the user-visible change, list validation performed, link any related issue, and include screenshots for UI changes.

## Security & Configuration

Do not commit camera stream credentials, staff personal data, captured frames, or production secrets. Use environment-based configuration and provide a sanitized example file when backend configuration is introduced. Restrict model administration and event identity annotations to authorized roles.
