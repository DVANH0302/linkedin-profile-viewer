import type { Express } from "express";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Main flow: GET /api/profile?url=... -> all our layers -> fake HarvestAPI answer -> JSON.

const fakeFetch = vi.fn();
let app: Express;

// "ip" pretends to be a different visitor.
function getProfile(url: string, ip = "1.1.1.1") {
  return request(app).get("/api/profile").query({ url }).set("CF-Connecting-IP", ip);
}

function fakeAnna() {
  return Response.json([{ status: 200, firstName: "Anna", lastName: "Example" }]);
}

// Loads the app again, so the cache and limits start empty and the settings are read again.
async function loadApp() {
  vi.resetModules();
  const { createApp } = await import("../src/app");
  app = createApp();
}

beforeEach(async () => {
  await loadApp();

  vi.stubGlobal("fetch", fakeFetch);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fakeFetch.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("GET /api/profile", () => {
  it("returns a profile", async () => {
    fakeFetch.mockResolvedValue(fakeAnna());

    const response = await getProfile("linkedin.com/in/anna");

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Anna Example");
  });

  it("rejects an invalid URL without calling HarvestAPI", async () => {
    const response = await getProfile("https://google.com");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_URL");
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it("rejects a missing URL", async () => {
    const response = await request(app).get("/api/profile");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_URL");
  });

  it("says when the profile does not exist", async () => {
    fakeFetch.mockResolvedValue(Response.json([{ status: 404, error: "Profile not found" }]));

    const response = await getProfile("linkedin.com/in/nobody");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { code: "NOT_FOUND", message: "We couldn't find this profile." },
    });
  });

  it("says when HarvestAPI fails", async () => {
    fakeFetch.mockResolvedValue(new Response("secret details", { status: 500 }));

    const response = await getProfile("linkedin.com/in/anna");

    expect(response.status).toBe(502);
    expect(response.body.error.code).toBe("SOURCE_ERROR");
    expect(response.text).not.toContain("secret details");
  });

  it("says when HarvestAPI is too slow", async () => {
    fakeFetch.mockRejectedValue(new DOMException("Too slow", "TimeoutError"));

    const response = await getProfile("linkedin.com/in/anna");

    expect(response.status).toBe(504);
    expect(response.body.error.code).toBe("TIMEOUT");
  });

  it("calls HarvestAPI once for the same profile", async () => {
    fakeFetch.mockImplementation(async () => fakeAnna());

    await getProfile("linkedin.com/in/anna");
    const second = await getProfile("https://vn.linkedin.com/in/Anna/");

    expect(second.body.name).toBe("Anna Example");
    expect(fakeFetch).toHaveBeenCalledTimes(1);
  });

  it("stops one visitor after 10 requests, but not the others", async () => {
    fakeFetch.mockImplementation(async () => fakeAnna());

    for (let i = 0; i < 10; i++) {
      const response = await getProfile("linkedin.com/in/anna", "1.1.1.1");
      expect(response.status).toBe(200);
    }
    const blocked = await getProfile("linkedin.com/in/anna", "1.1.1.1");
    const otherVisitor = await getProfile("linkedin.com/in/anna", "2.2.2.2");

    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe("RATE_LIMITED");
    expect(otherVisitor.status).toBe(200);
  });

  it("does not let a visitor avoid the limit with a fake X-Forwarded-For", async () => {
    fakeFetch.mockImplementation(async () => fakeAnna());

    for (let i = 0; i < 10; i++) {
      await getProfile("linkedin.com/in/anna").set("X-Forwarded-For", `9.9.9.${i}`);
    }
    const blocked = await getProfile("linkedin.com/in/anna").set("X-Forwarded-For", "9.9.9.99");

    expect(blocked.status).toBe(429);
  });

  it("still limits requests without the Cloudflare header", async () => {
    for (let i = 0; i < 10; i++) {
      await request(app).get("/api/profile");
    }
    const blocked = await request(app).get("/api/profile");

    expect(blocked.status).toBe(429);
  });

  it("uses the visitor limit from the environment", async () => {
    vi.stubEnv("VISITOR_LIMIT", "2");
    await loadApp();
    fakeFetch.mockImplementation(async () => fakeAnna());

    const first = await getProfile("linkedin.com/in/anna");
    const second = await getProfile("linkedin.com/in/anna");
    const third = await getProfile("linkedin.com/in/anna");

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
  });

  it("stops new profiles after 20 HarvestAPI calls, but still returns cached ones", async () => {
    fakeFetch.mockImplementation(async () => fakeAnna());

    // Each request comes from a different visitor, to avoid the visitor limit.
    for (let i = 0; i < 20; i++) {
      await getProfile(`linkedin.com/in/person-${i}`, `1.1.1.${i}`);
    }
    const newProfile = await getProfile("linkedin.com/in/person-20", "2.2.2.2");
    const cachedProfile = await getProfile("linkedin.com/in/person-0", "2.2.2.2");

    expect(newProfile.status).toBe(503);
    expect(newProfile.body.error.code).toBe("LIMIT_REACHED");
    expect(cachedProfile.status).toBe(200);
    expect(fakeFetch).toHaveBeenCalledTimes(20);
  });
});
