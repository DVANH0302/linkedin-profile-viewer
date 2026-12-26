import request from "supertest";
import { expect, it } from "vitest";
import { createApp } from "../src/app";

// Main flow: GET /api/health -> Express app -> 200 and { status: "ok" }.
it("says the server is running", async () => {
  const response = await request(createApp()).get("/api/health");

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ status: "ok" });
});
