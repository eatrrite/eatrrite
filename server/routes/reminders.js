import { Router } from "express";

import { sendQuestionnaireReminders } from "../controllers/remindersController";

// Called by the cron job every 15 minutes
const router = Router();

router.get("/questionnaire", sendQuestionnaireReminders);

export default router;
