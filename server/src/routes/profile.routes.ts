import { Router } from "express";
import { getProfile } from "../controllers/profile.controller";
import { visitorLimit } from "../middleware/rateLimit";

export const profileRoutes = Router();

profileRoutes.get("/profile", visitorLimit, getProfile);
