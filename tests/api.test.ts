import { afterEach, describe, expect, it } from "vitest";
import { buildApp } from "../src/server/app";
import { RunbookLibrary } from "../src/server/library";

const apps: Array<Awaited<ReturnType<typeof buildApp>>> = [];
afterEach(async () => { while (apps.length) await apps.pop()?.close(); });

describe("runbook API", () => {
  it("searches runbooks and exposes validation evidence", async () => {
    const app = await buildApp(new RunbookLibrary());
    apps.push(app);
    const search = await app.inject({ method: "GET", url: "/api/runbooks?q=webhook" });
    expect(search.statusCode).toBe(200);
    expect(search.json()).toHaveLength(2);
    const detail = await app.inject({ method: "GET", url: "/api/runbooks/webhook-deliveries-delayed" });
    expect(detail.statusCode).toBe(200);
    expect(detail.json().validationPassed).toBe(8);
    expect(detail.json().versions).toHaveLength(3);
  });

  it("generates a deterministic incident template", async () => {
    const app = await buildApp(new RunbookLibrary());
    apps.push(app);
    const response = await app.inject({ method: "POST", url: "/api/runbooks/webhook-deliveries-delayed/incidents" });
    expect(response.statusCode).toBe(200);
    expect(response.json().markdown).toContain("Integrations On-Call");
    expect(response.json().markdown).toContain("## Customer update");
  });
});
