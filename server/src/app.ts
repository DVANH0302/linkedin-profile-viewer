import path from "node:path";
import express from "express";
import { errorHandler } from "./middleware/errorHandler";
import { profileRoutes } from "./routes/profile.routes";

// The built React app, created by "npm run build".
const clientFolder = path.join(import.meta.dirname, "../../client/dist");

// Creates the app without starting it, so tests can use it directly.
export function createApp() {
  const app = express();

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api", profileRoutes);

  app.use(express.static(clientFolder));

  // Must be last, so it can catch errors from everything above.
  app.use(errorHandler);

  return app;
}
