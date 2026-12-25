import cors from "cors";
import express from "express";

import { CLIENT_ORIGINS } from "./lib/clientOrigins";
import { formLimit } from "./lib/rateLimits";
import { requireAdmin } from "./lib/requireAdmin";
import appointments from "./routes/appointments";
import auth from "./routes/auth";
import bookings from "./routes/bookings";
import content from "./routes/content";
import dashboard from "./routes/dashboard";
import enquiries from "./routes/enquiries";
import leads from "./routes/leads";
import payments from "./routes/payments";
import profile from "./routes/profile";
import reminders from "./routes/reminders";
import schedule from "./routes/schedule";
import todos from "./routes/todos";

const app = express();
const PORT = process.env.PORT || 4000;

// The host's proxy passes on the visitor's address, which the limits below count by
app.set("trust proxy", 1);

// Tells Render and UptimeRobot that the server is awake. It comes first, so no limit or login check can block it
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Browsers may call this API only from the website. The raw body is kept because Razorpay signs it
app.use(cors({ origin: CLIENT_ORIGINS }));
app.use(express.json({ verify: (req, _res, rawBody) => { req.rawBody = rawBody; } }));

// A request without a JSON object gets an empty one, so every controller can read req.body
app.use((req, _res, next) => {
  const isObject = typeof req.body === "object" && req.body !== null && !Array.isArray(req.body);
  if (!isObject) req.body = {};
  next();
});

// Open to everyone: the website, sign-in, Razorpay and the cron job
app.use("/content", content);
app.use("/bookings", bookings);
app.use("/payments", payments);
app.use("/enquiries", formLimit, enquiries);
app.use("/reminders", reminders);
app.use("/auth", formLimit, auth);

// Every route below needs a signed-in admin
app.use(requireAdmin);

app.use("/profile", profile);
app.use("/dashboard", dashboard);
app.use("/leads", leads);
app.use("/appointments", appointments);
app.use("/schedule", schedule);
app.use("/todos", todos);

// Postgres error codes caused by the request, not by a server fault
const DB_ERRORS = {
  23502: "A required value is missing.",
  23503: "A linked record no longer exists.",
  23514: "A value is not allowed.",
  "22P02": "A value is not valid.",
  "22003": "A number is not valid.",
  "22007": "A date is not valid.",
  "22008": "A date is not valid.",
};

// Turns any error into a clean response. Express sends errors of every route here
app.use((err, _req, res, _next) => {
  const dbError = DB_ERRORS[err.code ?? ""];
  if (dbError) return res.status(400).json({ error: dbError });

  // The body is too large or not JSON
  if (err.status < 500) return res.status(err.status).json({ error: "The request is not valid." });

  // The code and message only: a database error's detail can hold a customer's data
  console.error(err.code ?? "", err.stack);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

app.listen(PORT, (error) => {
  if (error) throw error; // such as a port that is already in use
  console.log(`Server running on http://localhost:${PORT}`);
});
