import matter from "gray-matter";
import { marked } from "marked";
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import type { IncidentTemplate, RunbookDocument, RunbookSummary, RunbookVersion } from "../domain/types";
import { validateRunbook } from "../domain/validator";

const readMarkdownFiles = (directory: string) =>
  readdirSync(directory).filter((file) => file.endsWith(".md")).sort();

export class RunbookLibrary {
  constructor(
    private readonly contentRoot = join(process.cwd(), "content"),
    private readonly now = new Date("2026-06-11T12:00:00.000Z")
  ) {}

  private loadVersions(slug: string): RunbookVersion[] {
    const directory = join(this.contentRoot, "versions", slug);
    try {
      return readMarkdownFiles(directory).map((file) => {
        const parsed = matter(readFileSync(join(directory, file), "utf8"));
        const changedAt = parsed.data.changedAt instanceof Date
          ? parsed.data.changedAt.toISOString().slice(0, 10)
          : String(parsed.data.changedAt);
        return {
          version: Number(parsed.data.version),
          changedAt,
          changedBy: String(parsed.data.changedBy),
          changeSummary: String(parsed.data.changeSummary)
        };
      }).sort((a, b) => b.version - a.version);
    } catch {
      return [];
    }
  }

  list(): RunbookSummary[] {
    const directory = join(this.contentRoot, "runbooks");
    const files = readMarkdownFiles(directory);
    const raw = files.map((file) => ({ file, parsed: matter(readFileSync(join(directory, file), "utf8")) }));
    const knownSlugs = new Set(raw.map(({ parsed, file }) => String(parsed.data.slug ?? basename(file, ".md"))));
    return raw.map(({ parsed }) => {
      const result = validateRunbook(parsed.data, parsed.content, knownSlugs, this.now);
      if (!result.metadata) throw new Error(`Invalid runbook metadata: ${JSON.stringify(result.checks)}`);
      return {
        ...result.metadata,
        stale: result.stale,
        staleAt: result.staleAt,
        validationPassed: result.checks.filter((check) => check.passed).length,
        validationTotal: result.checks.length
      };
    }).sort((a, b) => Number(a.stale) - Number(b.stale) || b.severity.localeCompare(a.severity));
  }

  get(slug: string): RunbookDocument | undefined {
    const summaries = this.list();
    const summary = summaries.find((item) => item.slug === slug);
    if (!summary) return undefined;
    const source = readFileSync(join(this.contentRoot, "runbooks", `${slug}.md`), "utf8");
    const parsed = matter(source);
    const result = validateRunbook(parsed.data, parsed.content, new Set(summaries.map((item) => item.slug)), this.now);
    return {
      ...summary,
      markdown: parsed.content.trim(),
      html: marked.parse(parsed.content, { async: false }) as string,
      checks: result.checks,
      versions: this.loadVersions(slug)
    };
  }

  search(query: string, category?: string, status?: "current" | "stale"): RunbookSummary[] {
    const needle = query.trim().toLowerCase();
    return this.list().filter((runbook) => {
      const matchesText = !needle || [runbook.title, runbook.summary, runbook.category, ...runbook.tags].join(" ").toLowerCase().includes(needle);
      const matchesCategory = !category || category === "all" || runbook.category === category;
      const matchesStatus = !status || (status === "stale" ? runbook.stale : !runbook.stale);
      return matchesText && matchesCategory && matchesStatus;
    });
  }

  incidentTemplate(slug: string): IncidentTemplate | undefined {
    const runbook = this.get(slug);
    if (!runbook) return undefined;
    const markdown = [
      `# Incident: ${runbook.title}`,
      "",
      `- Severity: ${runbook.severity}`,
      `- Owner: ${runbook.owner.team}`,
      `- Source runbook: ${runbook.slug} v${runbook.version}`,
      `- Escalation: ${runbook.escalation.join(" -> ")}`,
      "",
      "## Current impact",
      "- Affected clinics:",
      "- First observed:",
      "- Customer-visible symptom:",
      "",
      "## Investigation",
      "- [ ] Confirm the trigger conditions in the runbook.",
      "- [ ] Record timestamps, request IDs, and affected destinations.",
      "- [ ] Capture mitigation and verification evidence.",
      "",
      "## Customer update",
      "We are investigating delayed integration activity and will share the next update after verification."
    ].join("\n");
    return { title: `Incident: ${runbook.title}`, markdown, sourceRunbook: runbook.slug };
  }
}
