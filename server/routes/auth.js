import { Router } from "express";

import {
  login,
  signup,
  forgotPassword,
  resetPassword,
  logout,
  sendMyResetLink,
} from "../controllers/authController";
import { requireAdmin } from "../lib/requireAdmin";

// Sign in, accounts and passwords
const router = Router();

router.post("/login", login);
router.post("/signup", signup);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/logout", requireAdmin, logout);
router.post("/my-reset-link", requireAdmin, sendMyResetLink);

export default router;
