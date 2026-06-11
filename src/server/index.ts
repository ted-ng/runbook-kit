import { buildApp } from "./app";

const port = Number(process.env.PORT ?? 4574);
const app = await buildApp();
await app.listen({ host: "127.0.0.1", port });
