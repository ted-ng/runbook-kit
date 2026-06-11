import type { IncidentTemplate, RunbookDocument, RunbookSummary } from "../domain/types";

const request = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json() as Promise<T>;
};

export const api = {
  runbooks: (query = "", category = "all", status = "") => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category !== "all") params.set("category", category);
    if (status) params.set("status", status);
    return request<RunbookSummary[]>(`/api/runbooks?${params.toString()}`);
  },
  runbook: (slug: string) => request<RunbookDocument>(`/api/runbooks/${slug}`),
  createIncident: (slug: string) => request<IncidentTemplate>(`/api/runbooks/${slug}/incidents`, { method: "POST" })
};
