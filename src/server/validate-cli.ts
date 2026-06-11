import { RunbookLibrary } from "./library";

const library = new RunbookLibrary();
const runbooks = library.list();
const failures = runbooks.flatMap((summary) => {
  const document = library.get(summary.slug);
  return (document?.checks ?? []).filter((check) => !check.passed && check.id !== "review-date")
    .map((check) => `${summary.slug}: ${check.label} - ${check.message}`);
});

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Validated ${runbooks.length} runbooks; ${runbooks.filter((runbook) => runbook.stale).length} stale document flagged.`);
}
