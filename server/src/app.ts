import path from "node:path";
import express from "express";
import { errorHandler } from "./middleware/errorHandler";
import { profileRoutes } from "./routes/profile.routes";

// The built React app, created by "npm run build".
const clientFolder = path.join(import.meta.dirname, "../../client/dist");

// Creates the app without starting it, so tests can use it directly.
export function createApp() {
  const app = express();

  // On Render, requests pass through a proxy. This reads the visitor's real IP.
  app.set("trust proxy", 1);

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api", profileRoutes);

  app.use(express.static(clientFolder));

  // Must be last, so it can catch errors from everything above.
  app.use(errorHandler);

  return app;
}
