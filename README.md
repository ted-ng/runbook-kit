# Runbook Kit

A searchable support runbook workspace backed by versioned Markdown. It gives support engineers one place to find an operational procedure, inspect ownership and escalation paths, see validation evidence, review change history, and create an incident starter from the current document.

![Runbook workspace](docs/screenshots/runbook-workspace-desktop.png)

## Problem and user context

Operational documentation becomes risky when ownership is missing, links break, procedures drift, or nobody can tell when a page was last reviewed. A useful runbook system needs more than full-text search: it should make document quality and freshness visible before an engineer relies on the instructions.

This repository implements a file-first workflow:

- author runbooks as reviewable Markdown with structured frontmatter;
- enforce ownership, escalation, sections, verification, and related-link rules;
- calculate stale dates from explicit review intervals;
- search and filter the validated library;
- preserve lightweight version metadata;
- generate a consistent incident template from the selected runbook.

All organizations, names, incidents, and procedures are synthetic.

## Features

- Six realistic runbooks covering integrations, billing, queues, mobile appointments, authentication, and exports.
- Eight deterministic validation checks per document.
- Stale-document detection with an intentionally expired seeded example.
- Broken related-runbook link detection.
- Fastify search, detail, health, and incident-template APIs.
- React workspace with category/status filters, document rendering, ownership, validation, escalation, and version history.
- CLI validator suitable for local use and CI.
- Unit, API integration, and Playwright workflow tests.
- Responsive desktop and mobile layouts with reproducible screenshots.

## Architecture

```mermaid
flowchart LR
  M[Versioned Markdown] --> P[Frontmatter and content parser]
  P --> V[Validation policy]
  V --> L[Runbook library]
  L --> API[Fastify REST API]
  API --> UI[React workspace]
  L --> CLI[CI validator]
  L --> T[Incident template]
```

Markdown remains the source of truth. The domain validator does not depend on Fastify or React, so the same policy is used by the API, tests, and CI command.

## Content model

Each runbook contains:

| Field | Purpose |
| --- | --- |
| `slug`, `title`, `summary`, `category`, `tags` | Discovery and stable linking. |
| `owner` | Named operational owner and responsible team. |
| `severity` | Default triage context. |
| `escalation` | Ordered support and engineering path. |
| `lastReviewed`, `reviewIntervalDays` | Deterministic freshness calculation. |
| `version`, `status` | Current document lifecycle. |
| `related` | Validated links to other runbooks. |

The body must include Overview, Impact, When to use, Procedure, Verification, Escalation, and Customer communication sections.

## Setup and usage

Requirements: Node.js 20+, npm 10+, and Chromium for Playwright.

```bash
npm install
npx playwright install chromium
npm run dev
```

Open `http://127.0.0.1:4573`. The API runs on `http://127.0.0.1:4574`.

```bash
npm run validate:runbooks
npm test
npm run test:e2e
npm run lint
npm run typecheck
npm run build
npm run verify
npm run evidence:screenshots
```

## API

| Method | Route | Behavior |
| --- | --- | --- |
| `GET` | `/health` | Service status plus current/stale document counts. |
| `GET` | `/api/runbooks` | Search by text, category, and freshness. |
| `GET` | `/api/runbooks/:slug` | Rendered document, validation checks, and history. |
| `POST` | `/api/runbooks/:slug/incidents` | Generate a Markdown incident starter. |

## Validation and testing

- `tests/validator.test.ts` covers complete content, missing sections, broken links, and stale dates.
- `tests/api.test.ts` verifies search, detail metadata, and incident-template generation.
- `e2e/runbooks.spec.ts` searches the library, opens a runbook, creates an incident template, and confirms version/validation context.
- CI installs Chromium and runs lint, type-check, runbook validation, unit/integration tests, production builds, and E2E.

The CI validator fails on structural errors. A stale document is reported visibly but does not make the entire library unavailable; teams can use the stale filter to prioritize review work.

## Operational considerations

- Review dates use a deterministic UTC date boundary.
- Related links resolve against the complete current library before documents are served.
- Invalid frontmatter stops the library load instead of silently omitting the document.
- Markdown HTML is trusted repository content. A multi-tenant editor would need sanitization and authorization before accepting user-authored content.
- Incident templates inherit current ownership, severity, version, and escalation data so the source is auditable.

See [OPERATIONS.md](docs/OPERATIONS.md) for authoring, triage, and recovery procedures.

## Evidence

- [Desktop runbook workspace](docs/screenshots/runbook-workspace-desktop.png)
- [Mobile runbook workspace](docs/screenshots/runbook-workspace-mobile.png)
- [Sample generated incident](docs/sample-incident-template.md)
- [Final verification report](docs/VERIFICATION.md)

## Limitations and future work

- The repository is file-backed and does not include an authenticated web editor or approval workflow.
- Version files store change metadata rather than complete historical document bodies.
- Search is in-memory and intended for a focused library.
- Staleness is policy-based, not proof that the technical procedure is incorrect.
- A larger deployment should add document review pull-request templates, ownership notifications, and sanitized preview builds.

## License

[MIT](LICENSE)
