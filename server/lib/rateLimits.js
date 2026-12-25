import { rateLimit } from "express-rate-limit";

// Sign-in and enquiry forms: slows down someone guessing passwords or sending spam. Counted per address
export const formLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many tries. Wait a few minutes and try again." },
});
