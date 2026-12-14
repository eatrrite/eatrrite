# WhatsApp via Kapso: status, decision and owner checklist

How Eat Rrite sends WhatsApp, how Mukta reads and replies, what is set up in Meta, and what is left. Message wording, buttons, triggers and send code: `messages.md` (source of truth). Kapso docs followed: [Introduction](https://docs.kapso.ai/docs/introduction), [Connect WhatsApp](https://docs.kapso.ai/docs/how-to/whatsapp/connect-whatsapp), [Send messages](https://docs.kapso.ai/docs/whatsapp/send-messages), [Team inbox](https://docs.kapso.ai/docs/platform/for-your-team).

## Decision (14 Dec 2026)

- **Kapso** is the WhatsApp layer (Meta Cloud API through Kapso, a Meta partner). The site sends templates through Kapso; Mukta reads and replies in Kapso’s inbox and/or the WhatsApp Business app.
- **Coexistence:** +91 96398 77483 stays on the **WhatsApp Business app** and is also connected to Kapso. Do **not** delete the Business app account. Chat history can stay on the phone; Meta may offer to share chats into Kapso during connect.
- **Inbox UI:** Kapso’s hosted inbox (`inbox.kapso.ai` / embed). We do **not** build an admin WhatsApp inbox on Neon, and we do **not** use wacrm.
- **Site code:** `services/whatsapp.ts` posts to `https://api.kapso.ai/meta/whatsapp/...` with `KAPSO_API_KEY`. Same Meta template payload as before.

Earlier plan (11 Dec 2026: Cloud API direct, delete the Business app, build a Neon inbox) is replaced by this. Reason: coexistence needs a Meta partner; Kapso provides that, plus inbox, without a second self-hosted CRM.

## Where we stand (14 Dec 2026)

| Part | State |
| --- | --- |
| Site send code | **Done:** Kapso proxy in `services/whatsapp.ts` |
| 6 Utility templates (`en`) | **Active – Quality High** on the Test Messaging account in portfolio “Mukta Patil” (checked in WhatsApp Manager, 14 Dec 2026), including `admin_booking_alert_v2` |
| Booking confirmed, Meet link, team booking alert | **Verified on the test number** earlier (5 Dec 2026) via Meta direct; re-test through Kapso after connect |
| Questionnaire reminders, contact form WhatsApp | **Built, not tested** end to end |
| Customer phone | Number typed in the form; Indian mobiles only (`utils/phone.ts`). Abroad → email only |
| Team alerts | To `WHATSAPP_ADMIN_NUMBERS` (Farhan’s number) |
| Kapso project, API key, live number connect | **Not done** — owner checklist below |
| Business contact details + payment method (Meta portfolio) | **Not done** — required before paid production delivery |
| Inbox | Kapso hosted (after connect); not in Eat Rrite admin |
| Real number +91 96398 77483 | On WhatsApp Business app; not yet connected to Kapso |

## Numbers

| Number | Whose | Role |
| --- | --- | --- |
| +1 555-191-4889 | Meta’s free test number | Earlier local testing only |
| +91 96398 77483 | Eat Rrite (`BRAND.phone`), Mukta | Live sender: Business app + Kapso (coexistence) |
| +91 79938 96266 | Farhan | Team messages (`WHATSAPP_ADMIN_NUMBERS`) |
| +91 93913 60138 | Farhan | Test customer |

## Meta assets (portfolio “Mukta Patil”)

| Item | ID |
| --- | --- |
| Business portfolio | `379403445981935` |
| App “Eat Rrite” (unpublished) | `4736717506546452` |
| Test sender Phone number ID | `1541615122359080` |
| Test Messaging account | `29573576805570734` |
| Test WhatsApp account | `1149846064458040` |
| System user `eatrrite-api` (Employee) | `61597374170461` — full access to the Eat Rrite app, Test WhatsApp Account, Test Messaging Account |
| Live WhatsApp / Messaging for +91 96398 77483 | After Kapso “WhatsApp Business App” connect; note IDs in Kapso → Phone numbers |

Templates (all `UTILITY`, `en`): `booking_confirmed`, `questionnaire_reminder`, `consultation_meet_link`, `admin_booking_alert_v2`, `enquiry_received`, `admin_new_enquiry`. Retired: `admin_booking_alert`. Copy to another Messaging account: `bun run whatsapp:templates <from ID> <to ID>` (needs `WHATSAPP_TOKEN` from `eatrrite-api`).

## Architecture

```
Booking / contact ──> sendWhatsApp*() ──> services/whatsapp.ts ──> Kapso ──> Meta Cloud API
Mukta ──> WhatsApp Business app (same number) and/or inbox.kapso.ai
```

- No Eat Rrite WhatsApp webhook, Neon WhatsApp tables, or admin inbox screens.
- Email twins stay the fallback for every booking message (`messages.md`).

## Env

| Name | Where from | Used for |
| --- | --- | --- |
| `KAPSO_API_KEY` | Kapso → Integrations → API keys | Site sends |
| `WHATSAPP_PHONE_NUMBER_ID` | Kapso → Phone numbers (after connect) | Site sends |
| `WHATSAPP_ADMIN_NUMBERS` | Team mobiles, country code, no `+` | Team templates |
| `WHATSAPP_TOKEN` | Meta system user `eatrrite-api` | Template copy script only |

## Cost (order of magnitude)

| Item | Cost |
| --- | --- |
| Kapso Free | $0 / month: 2,000 messages, 1 number, team inbox, unlimited seats ([pricing](https://kapso.com/pricing)) |
| Meta Utility to +91 | About ₹0.14 per delivered template (third-party figures); Meta bill separate, passed through Kapso at cost |
| A booking | 3–5 templates ≈ ₹0.42–₹0.70; ~100 bookings/month fits Free easily |
| Inbox hosting | Kapso — no Neon inbox |

India INR billing: Meta asks India-billed accounts to use INR by 31 Dec 2026 or messages stop 1 Jan 2027. Check Billing Hub on the live WABA before go-live.

---

## Owner checklist (Meta + Kapso)

Do these in order. Tick in `tasks.md` when done. Screens: [Kapso connect](https://docs.kapso.ai/docs/how-to/whatsapp/connect-whatsapp), [coexistence troubleshooting](https://docs.kapso.ai/docs/how-to/whatsapp/coexistence-troubleshooting).

### A. Meta Business portfolio (business.facebook.com)

- [ ] **A1. Business contact details** — Portfolio “Mukta Patil” → Business info / Business details: legal name, address, business phone, public HTTPS website (`https://www.eatrrite.com`). Payment setup often blocks until this is complete.
- [ ] **A2. Payment method** — WhatsApp Manager / Billing Hub for the WhatsApp account that will send: add Mukta’s card. Without it, Meta stops paid deliveries.
- [ ] **A3. Confirm INR billing** — Same Billing Hub: India accounts must be on INR before 31 Dec 2026.
- [ ] **A4. Keep the Business app** — Do **not** delete WhatsApp Business on +91 96398 77483. Update the app; keep the phone nearby for the QR step.

### B. Kapso (app.kapso.ai)

- [ ] **B1. Create project** — Sign up / log in; create an Eat Rrite project (Farhan + Mukta as needed).
- [ ] **B2. API key** — Integrations → API keys → create key → put in `.env.local` and Vercel as `KAPSO_API_KEY`.
- [ ] **B3. Connect the live number (coexistence)** — Phone numbers → Connect new number → **WhatsApp Business App**. Complete Meta Embedded Signup with the Facebook account that has access to portfolio “Mukta Patil”. Enter +91 96398 77483; when Meta shows a **QR code**, scan it from the WhatsApp Business app (Chats → camera). If Meta asks for **SMS/voice code instead of QR**, stop — wrong path; see Kapso coexistence troubleshooting.
- [ ] **B4. Chat history** — When the app asks Share all chats / Don’t share: choose once (cannot change later).
- [ ] **B5. Copy phone number ID** — After Kapso shows the number connected, copy **Phone number ID** into `WHATSAPP_PHONE_NUMBER_ID` (`.env.local` + Vercel). Redeploy.
- [ ] **B6. Templates on the live Messaging account** — In WhatsApp Manager, select the Messaging account tied to +91 (not only “Test Messaging Account”). All six names from `messages.md` must be **Active**. If missing: `bun run whatsapp:templates 29573576805570734 <live Messaging account ID>` with `WHATSAPP_TOKEN`, or create by hand from `messages.md`. Wait until Approved.
- [ ] **B7. Invite Mukta** — Kapso project members: Mukta as `human_agent` (inbox only) or `member`. She uses `inbox.kapso.ai` and/or the phone app.
- [ ] **B8. Optional embed** — Kapso Inbox Embeds → iframe for a later `/admin` page if wanted. Not required to go live.

### C. Prove it works

- [ ] **C1. Sandbox / connect check** — From Kapso or a booking on localhost with Kapso env set: one template reaches Farhan’s test customer number.
- [ ] **C2. Phone app** — Same thread visible (or replyable) in WhatsApp Business on +91 96398 77483.
- [ ] **C3. Kapso inbox** — Same conversation visible in `inbox.kapso.ai`; Mukta can reply.
- [ ] **C4. Full booking** — Pay → questionnaire WhatsApp → Meet + admin WhatsApp; “View appointment” opens the appointment.
- [ ] **C5. Contact form** — `enquiry_received` + `admin_new_enquiry`.
- [ ] **C6. One reminder** — `questionnaire_reminder` at 3 h or 24 h.
- [ ] **C7. Privacy Policy** — Cosmic line that WhatsApp about consultations/enquiries goes through Meta (and Kapso as the provider); lawyer checks.

### Do not

- Delete the WhatsApp Business account on +91 96398 77483 for this plan.
- Build Neon WhatsApp tables / `/api/whatsapp/webhook` / admin inbox for v1.
- Connect via “Bring your own SIM” if the goal is to keep the phone app (that path is API-only).
- Put health data or questionnaire answers in WhatsApp (`messages.md`).
