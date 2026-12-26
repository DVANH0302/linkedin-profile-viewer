import type { Request, Response } from "express";
import { AppError } from "../errors";
import { findProfile } from "../services/profile.service";
import { cleanLinkedInUrl } from "../utils/linkedinUrl";

export async function getProfile(req: Request, res: Response) {
  // Step 1: read ?url= from the request and check it.
  const input = req.query.url;
  const url = typeof input === "string" ? cleanLinkedInUrl(input) : null;
  if (!url) {
    throw new AppError(
      400,
      "INVALID_URL",
      "Please enter a LinkedIn profile URL, like linkedin.com/in/name.",
    );
  }

  // Step 2: get the profile and send it. Errors go to the error handler.
  const profile = await findProfile(url);
  res.json(profile);
}
