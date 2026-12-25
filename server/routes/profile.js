import { Router } from "express";

import { getProfile, updateProfile } from "../controllers/profileController";

// The signed-in admin's profile
const router = Router();

router.get("/", getProfile);
router.put("/", updateProfile);

export default router;
