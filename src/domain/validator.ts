import { z } from "zod";
import type { RunbookMetadata, ValidationCheck } from "./types";

const metadataSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(8),
  summary: z.string().min(20),
  category: z.string().min(3),
  tags: z.array(z.string()).min(1),
  owner: z.object({ name: z.string().min(3), team: z.string().min(3) }),
  severity: z.enum(["low", "medium", "high", "critical"]),
  escalation: z.array(z.string()).min(2),
  lastReviewed: z.preprocess(
    (value) => value instanceof Date ? value.toISOString().slice(0, 10) : value,
    z.string().date()
  ),
  reviewIntervalDays: z.number().int().positive(),
  version: z.number().int().positive(),
  status: z.enum(["current", "deprecated"]),
  related: z.array(z.string())
});

const requiredSections = ["Overview", "Impact", "When to use", "Procedure", "Verification", "Escalation", "Customer communication"];

export const staleAt = (metadata: Pick<RunbookMetadata, "lastReviewed" | "reviewIntervalDays">) => {
  const date = new Date(`${metadata.lastReviewed}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + metadata.reviewIntervalDays);
  return date.toISOString().slice(0, 10);
};

export const validateRunbook = (
  rawMetadata: unknown,
  markdown: string,
  knownSlugs: Set<string>,
  now = new Date()
): { metadata?: RunbookMetadata; checks: ValidationCheck[]; stale: boolean; staleAt: string } => {
  const parsed = metadataSchema.safeParse(rawMetadata);
  const metadata = parsed.success ? parsed.data : undefined;
  const sectionFailures = requiredSections.filter((section) => !new RegExp(`^## ${section}$`, "m").test(markdown));
  const related = metadata?.related ?? [];
  const brokenRelated = related.filter((slug) => !knownSlugs.has(slug));
  const due = metadata ? staleAt(metadata) : "unknown";
  const stale = metadata ? new Date(`${due}T23:59:59.999Z`).getTime() < now.getTime() : true;

  const checks: ValidationCheck[] = [
    {
      id: "frontmatter",
      label: "Required ownership metadata",
      passed: parsed.success,
      message: parsed.success ? "Required frontmatter is complete." : parsed.error.issues.map((issue) => issue.path.join(".")).join(", ")
    },
    {
      id: "sections",
      label: "Required operational sections",
      passed: sectionFailures.length === 0,
      message: sectionFailures.length === 0 ? "All required sections are present." : `Missing: ${sectionFailures.join(", ")}`
    },
    {
      id: "procedure",
      label: "Actionable procedure",
      passed: /^1\.\s/m.test(markdown) && /^2\.\s/m.test(markdown),
      message: "Procedure must include at least two ordered steps."
    },
    {
      id: "verification",
      label: "Verification evidence",
      passed: /## Verification[\s\S]*-\s\[[ x]\]/m.test(markdown),
      message: "Verification must contain a checklist."
    },
    {
      id: "customer-safe",
      label: "Customer communication",
      passed: /## Customer communication[\s\S]*Customer update:/m.test(markdown),
      message: "A customer-safe update template is required."
    },
    {
      id: "related",
      label: "Related runbook links",
      passed: brokenRelated.length === 0,
      message: brokenRelated.length === 0 ? "All related runbooks resolve." : `Broken links: ${brokenRelated.join(", ")}`
    },
    {
      id: "review-date",
      label: "Review date",
      passed: !stale,
      message: stale ? `Review expired on ${due}.` : `Review remains current through ${due}.`
    },
    {
      id: "escalation",
      label: "Escalation path",
      passed: (metadata?.escalation.length ?? 0) >= 2,
      message: "At least two escalation levels are required."
    }
  ];

  return { metadata, checks, stale, staleAt: due };
};
