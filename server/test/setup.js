// Runs before every test. Bun loads .env by itself, which can hold the live database and real email and
// WhatsApp keys, so this replaces them: no test can save or send anything
const SERVICES = /^(DATABASE_URL|NEON_|RAZORPAY_|APPS_SCRIPT_|EMAIL_|ADMIN_|KAPSO_|WHATSAPP_|CRON_|COSMIC_)/;

for (const name of Object.keys(process.env).filter((name) => SERVICES.test(name))) delete process.env[name];

process.env.DATABASE_URL = "postgresql://test:test@localhost:1/no-database";
process.env.RAZORPAY_KEY_SECRET = "test-key-secret";
process.env.RAZORPAY_WEBHOOK_SECRET = "test-webhook-secret";
