// Only these people may sign up or open the admin (ADMIN_EMAILS, split by commas)
export function isAdminEmail(email) {
  const allowed = (process.env.ADMIN_EMAILS ?? "").split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}
