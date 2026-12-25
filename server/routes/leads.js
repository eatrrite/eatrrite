import { Router } from "express";

import { getLeads, createLead, updateLead, deleteLeads } from "../controllers/leadsController";

// Leads
const router = Router();

router.get("/", getLeads);
router.post("/", createLead);
router.put("/:id", updateLead);
router.delete("/", deleteLeads);

export default router;
