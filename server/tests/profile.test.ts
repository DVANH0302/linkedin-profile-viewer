import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app";

// Main flow: GET /api/profile?url=... -> all our layers -> fake HarvestAPI answer -> JSON.

const fakeFetch = vi.fn();

function getProfile(url: string) {
  return request(createApp()).get("/api/profile").query({ url });
}

beforeEach(() => {
  vi.stubGlobal("fetch", fakeFetch);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fakeFetch.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GET /api/profile", () => {
  it("returns a profile", async () => {
    fakeFetch.mockResolvedValue(
      Response.json([{ status: 200, firstName: "Anna", lastName: "Example" }]),
    );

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
    const response = await request(createApp()).get("/api/profile");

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
});
