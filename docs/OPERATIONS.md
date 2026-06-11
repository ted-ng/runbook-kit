# Operations guide

## Add or update a runbook

1. Copy an existing file under `content/runbooks/`.
2. Give the document a unique lowercase `slug`.
3. Complete every frontmatter field and required body section.
4. Add a version entry under `content/versions/<slug>/` when preserving change history.
5. Run `npm run validate:runbooks`.
6. Run `npm run verify` before merging.

Do not place credentials, real clinic details, access tokens, or raw customer messages in runbook content.

## Respond to validation failures

| Check | Corrective action |
| --- | --- |
| Required ownership metadata | Complete or correct the frontmatter reported by the validator. |
| Required operational sections | Add the named section with actionable content. |
| Actionable procedure | Add at least two ordered investigation or mitigation steps. |
| Verification evidence | Add a checklist under `## Verification`. |
| Customer communication | Add a customer-safe line beginning with `Customer update:`. |
| Related runbook links | Correct the slug or add the missing document. |
| Review date | Have the owner review the procedure, then update `lastReviewed`. |
| Escalation path | Name at least the first-line and specialist escalation levels. |

Do not refresh a review date without checking the procedure, owner, links, verification steps, and customer wording.

## Service triage

1. Check `GET /health` for document and stale counts.
2. Run `npm run validate:runbooks` to separate content problems from server problems.
3. Confirm the expected files exist under `content/runbooks/`.
4. Rebuild with `npm run build`.
5. Start the production bundle with `npm start` and retry the failing route.

The application reads files at request time. A malformed document can prevent the library from loading; fix the source file and restart the process.

## Recovery

- Revert a faulty content change through normal version control.
- Do not delete version metadata to hide a bad change.
- If a related runbook is intentionally retired, remove inbound links in the same reviewed change.
- Treat the generated incident template as a starting point. Confirm current impact and evidence before sharing any update.
