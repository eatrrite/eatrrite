import { Router } from "express";

import {
  getAppointments,
  createAppointment,
  completeAppointments,
  updateAppointment,
  updatePayment,
  deleteAppointments,
  createMeetLink,
} from "../controllers/appointmentsController";
import { getQuestionnaire, updateQuestionnaire } from "../controllers/questionnairesController";

// Appointments
const router = Router();

router.get("/", getAppointments);
router.post("/", createAppointment);
router.patch("/complete", completeAppointments);
router.put("/:id", updateAppointment);
router.patch("/:id/payment", updatePayment);
router.delete("/", deleteAppointments);
router.post("/:id/meet-link", createMeetLink);
router.get("/:id/questionnaire", getQuestionnaire);
router.put("/:id/questionnaire", updateQuestionnaire);

export default router;
