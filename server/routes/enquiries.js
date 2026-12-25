import { Router } from "express";

import { createEnquiry } from "../controllers/enquiriesController";

// The contact form
const router = Router();

router.post("/", createEnquiry);

export default router;
