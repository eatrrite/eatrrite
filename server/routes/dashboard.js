import { Router } from "express";

import { getRecentLeads, getCounts } from "../controllers/dashboardController";

// Numbers and lists of the dashboard and account pages
const router = Router();

router.get("/recent-leads", getRecentLeads);
router.get("/counts", getCounts);

export default router;
