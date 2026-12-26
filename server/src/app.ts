import express from "express";

// Creates the app without starting it, so tests can use it directly.
export function createApp() {
  const app = express();

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  return app;
}
