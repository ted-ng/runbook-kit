import cors from "@fastify/cors";
import staticPlugin from "@fastify/static";
import Fastify from "fastify";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { RunbookLibrary } from "./library";
import { RunbookLibrary as Library } from "./library";

export const buildApp = async (library: RunbookLibrary = new Library()) => {
  const app = Fastify({ logger: process.env.NODE_ENV !== "test" });
  await app.register(cors, { origin: true });

  app.get("/health", async () => {
    const runbooks = library.list();
    return {
      status: "ok",
      service: "runbook-kit",
      runbooks: runbooks.length,
      stale: runbooks.filter((runbook) => runbook.stale).length
    };
  });
  app.get<{ Querystring: { q?: string; category?: string; status?: "current" | "stale" } }>("/api/runbooks", async (request) =>
    library.search(request.query.q ?? "", request.query.category, request.query.status)
  );
  app.get<{ Params: { slug: string } }>("/api/runbooks/:slug", async (request, reply) =>
    library.get(request.params.slug) ?? reply.code(404).send({ message: "Runbook not found" })
  );
  app.post<{ Params: { slug: string } }>("/api/runbooks/:slug/incidents", async (request, reply) =>
    library.incidentTemplate(request.params.slug) ?? reply.code(404).send({ message: "Runbook not found" })
  );

  const webRoot = resolve(process.cwd(), "dist/web");
  if (existsSync(webRoot)) {
    await app.register(staticPlugin, { root: webRoot });
    app.setNotFoundHandler((request, reply) => request.raw.url?.startsWith("/api/")
      ? reply.code(404).send({ message: "Not found" })
      : reply.sendFile("index.html"));
  }
  return app;
};
