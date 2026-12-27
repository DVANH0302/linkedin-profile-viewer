import { rateLimit } from "express-rate-limit";
import { VISITOR_LIMIT, VISITOR_WINDOW_MINUTES } from "../config";
import { AppError } from "../errors";

// Each visitor (IP address) can send a limited number of requests in each time window.
export const visitorLimit = rateLimit({
  windowMs: VISITOR_WINDOW_MINUTES * 60 * 1000, // The library wants milliseconds.
  limit: VISITOR_LIMIT,
  standardHeaders: true, // Tells the browser how many requests are left.
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new AppError(429, "RATE_LIMITED", "Too many searches. Try again in a few minutes."));
  },
});
