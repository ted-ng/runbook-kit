export type Severity = "low" | "medium" | "high" | "critical";
export type RunbookStatus = "current" | "deprecated";

export interface RunbookOwner {
  name: string;
  team: string;
}

export interface RunbookMetadata {
  slug: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  owner: RunbookOwner;
  severity: Severity;
  escalation: string[];
  lastReviewed: string;
  reviewIntervalDays: number;
  version: number;
  status: RunbookStatus;
  related: string[];
}

export interface ValidationCheck {
  id: string;
  label: string;
  passed: boolean;
  message: string;
}

export interface RunbookSummary extends RunbookMetadata {
  stale: boolean;
  staleAt: string;
  validationPassed: number;
  validationTotal: number;
}

export interface RunbookVersion {
  version: number;
  changedAt: string;
  changedBy: string;
  changeSummary: string;
}

export interface RunbookDocument extends RunbookSummary {
  markdown: string;
  html: string;
  checks: ValidationCheck[];
  versions: RunbookVersion[];
}

export interface IncidentTemplate {
  title: string;
  markdown: string;
  sourceRunbook: string;
}
