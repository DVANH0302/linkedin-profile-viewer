import type { Request } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { VISITOR_LIMIT, VISITOR_WINDOW_MINUTES } from "../config";
import { AppError } from "../errors";

// Each visitor (IP address) can send a limited number of requests in each time window.
export const visitorLimit = rateLimit({
  windowMs: VISITOR_WINDOW_MINUTES * 60 * 1000, // The library wants milliseconds.
  limit: VISITOR_LIMIT,
  keyGenerator: getVisitorKey, // Requests with the same key share one counter.
  standardHeaders: true, // Tells the browser how many requests are left.
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new AppError(429, "RATE_LIMITED", "Too many searches. Try again in a few minutes."));
  },
});

function getVisitorKey(req: Request) {
  // For debugging only: IP addresses are personal data, so keep this off in production.
  // On Render, req.ip was "::1" (a local proxy), so it cannot tell visitors apart.
  // console.log("IP check:", { reqIp: req.ip, cfConnectingIp: req.get("CF-Connecting-IP") });

  // Render is behind Cloudflare, which puts the visitor's IP in this header.
  // On our own computer there is no Cloudflare, so we use the connection's IP.
  const ip = req.get("CF-Connecting-IP") ?? req.ip ?? "";

  // One person can have many IPv6 addresses. This groups them together.
  return ipKeyGenerator(ip);
}
