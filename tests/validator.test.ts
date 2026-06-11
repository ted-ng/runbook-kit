import matter from "gray-matter";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { staleAt, validateRunbook } from "../src/domain/validator";
import { RunbookLibrary } from "../src/server/library";

describe("runbook validation", () => {
  it("validates the selected runbook and computes its review deadline", () => {
    const source = readFileSync(join(process.cwd(), "content/runbooks/webhook-deliveries-delayed.md"), "utf8");
    const parsed = matter(source);
    const library = new RunbookLibrary();
    const known = new Set(library.list().map((runbook) => runbook.slug));
    const result = validateRunbook(parsed.data, parsed.content, known, new Date("2026-06-11T12:00:00Z"));
    expect(result.checks.every((check) => check.passed)).toBe(true);
    expect(result.stale).toBe(false);
    expect(staleAt(result.metadata!)).toBe("2026-07-19");
  });

  it("flags stale documents without failing structural validation", () => {
    const runbook = new RunbookLibrary().get("legacy-export-timeout");
    expect(runbook?.stale).toBe(true);
    expect(runbook?.checks.find((check) => check.id === "review-date")?.passed).toBe(false);
    expect(runbook?.checks.filter((check) => check.id !== "review-date").every((check) => check.passed)).toBe(true);
  });

  it("detects missing sections and broken related links", () => {
    const metadata = {
      slug: "broken-runbook", title: "Broken example", summary: "A sufficiently long synthetic summary for validation.",
      category: "Test", tags: ["test"], owner: { name: "Test Owner", team: "Test Team" },
      severity: "low", escalation: ["Support", "Engineering"], lastReviewed: "2026-06-01",
      reviewIntervalDays: 30, version: 1, status: "current", related: ["missing"]
    };
    const result = validateRunbook(metadata, "## Overview\nText", new Set(["broken-runbook"]));
    expect(result.checks.find((check) => check.id === "sections")?.passed).toBe(false);
    expect(result.checks.find((check) => check.id === "related")?.passed).toBe(false);
  });
});
