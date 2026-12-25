import { Router } from "express";

import { updateSchedule, getHiddenSlots, updateHiddenSlot } from "../controllers/scheduleController";

// Weekly hours and hidden slots
const router = Router();

router.put("/", updateSchedule);
router.get("/hidden-slots", getHiddenSlots);
router.put("/hidden-slots", updateHiddenSlot);

export default router;
