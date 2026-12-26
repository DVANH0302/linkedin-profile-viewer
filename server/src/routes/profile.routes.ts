import { Router } from "express";
import { getProfile } from "../controllers/profile.controller";

export const profileRoutes = Router();

profileRoutes.get("/profile", getProfile);
