import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors";

// Express knows this is an error handler because it has four parameters.
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  // An error we expected, such as an invalid URL.
  if (error instanceof AppError) {
    res.status(error.status).json({ error: { code: error.code, message: error.message } });
    return;
  }

  // Anything else is a bug. Log it, and do not show the details to the user.
  console.error(error);
  res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." },
  });
}
