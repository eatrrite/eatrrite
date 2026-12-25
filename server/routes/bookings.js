import { Router } from "express";

import {
  getConfig,
  getSlots,
  startBooking,
  releaseBooking,
  getBooking,
  submitQuestionnaire,
} from "../controllers/bookingsController";

// Booking on the website: free times, payment and questionnaire
const router = Router();

router.get("/config", getConfig);
router.get("/slots", getSlots);
router.post("/", startBooking);
router.post("/release", releaseBooking);
router.get("/:id", getBooking);
router.post("/:id/questionnaire", submitQuestionnaire);

export default router;
