# Meta WhatsApp Cloud API: setup and flow

How the site sends WhatsApp messages, what is configured in Meta, and where to resume. The messages themselves (6 templates, wording, buttons, triggers, code, edge cases) are in `messages.md`, the source of truth.

**Decided with Mukta:** Meta's WhatsApp Cloud API, direct, no provider. Every booking and contact email also goes out on WhatsApp.

**Status (5 Dec 2026):** test setup done in Mukta's portfolio; the 6 templates are **approved**, the test number is **registered** (`CONNECTED`) and test messages arrive on the customer and team mobiles. The booking and contact flows are still to be tested on localhost. Mukta's own number is connected later (Go-live).

Phone numbers of people and the token are never written in docs: the token, the phone number ID and the team numbers live in `.env.local` and on the host; Mukta's public number is `BRAND.phone` (`constants/brand.ts`).

## 1. Meta assets

| Item | Name | ID |
| --- | --- | --- |
| Business portfolio (owner: Mukta) | Mukta Patil | `379403445981935` |
| App (owned by the portfolio) | Eat Rrite | `4736717506546452` |
| Test sender number | +1 555-191-4889, display name "Test Number" | Phone number ID `1541615122359080` |
| Test **Messaging account** (holds the templates) | Test Messaging Account | `29573576805570734` |
| Test **WhatsApp account** (the number's profile) | Test WhatsApp Account | `1149846064458040` |
| System user | `eatrrite-api` (Employee) | `61597374170461` |
| Live WhatsApp account (later) | Eat Rrite - Nutrition And Wellness | – |

Graph API version: `v25.0` (`WHATSAPP_GRAPH_VERSION` in `constants/whatsappTemplates.ts`).

Templates are created and read on the **Messaging account ID**; messages are sent from the **Phone number ID**. The WhatsApp account is the number's profile and does not take template calls.

## 2. Setup, step by step (done)

1. **Developer access.** In business.facebook.com → Settings (portfolio "Mukta Patil") → Users → **People**, Farhan Ahmed (`f4rh4n67@gmail.com`) has **full control** (Business admin) and is assigned the app `Eat Rrite` and the WhatsApp account with full access. All further setup is done from his own login; Mukta is needed only for her phone and card at go-live.
2. **App.** developers.facebook.com → My Apps → `Eat Rrite`, created in the portfolio "Mukta Patil" with the use case **Connect on WhatsApp** (shown as "Connect with customers through WhatsApp"). Integration type: **Integrate with API**. The app stays unpublished; that is fine for the API.
3. **Test number.** App → **Use cases** → **Customize** (Connect on WhatsApp) → **Basic setup → Step 1. Try it out** → **Claim a WhatsApp test number**. Meta creates the test number and its test accounts (IDs above). The Phone number ID goes in `.env.local` as `WHATSAPP_PHONE_NUMBER_ID`.
4. **Allowed recipients.** Same page → **Recipient** → **Manage phone number list**: the team mobile and the customer test mobile are added and verified with the code WhatsApp sends (up to 5). The test number delivers only to these.
5. **System user.** Settings → Users → **System users** → **Add** → name `eatrrite-api`, role **Employee**. It holds the token for the assets assigned to it.
6. **Assets on the system user** (system user → **Assign assets**, or the asset → **Assign people**), each with **full access**:
   - Apps → `Eat Rrite`
   - WhatsApp accounts → Test WhatsApp Account
   - Messaging accounts → **Test Messaging Account**
7. **Token.** System user → **Generate token**: app `Eat Rrite`, expiry **Never**, permissions `whatsapp_business_messaging` and `whatsapp_business_management`. Stored only in `.env.local` as `WHATSAPP_TOKEN` (and on the host later).
8. **Register the number.** Until then it shows Pending and sends fail with `133010`. With the token, `POST https://graph.facebook.com/v25.0/{Phone number ID}/register` with `{ "messaging_product": "whatsapp", "pin": "<6 digits>" }`. The PIN becomes the number's two-step PIN: keep it in a password manager, never in the repo or docs. The number then shows `CONNECTED`.
9. **Templates.** The 6 templates in `messages.md` were created by API on the Test Messaging Account (§3), all `UTILITY`, language `en`, and went to review.

## 3. Templates (submitted 2 Dec 2026, approved)

Created with one request each (body, footer, buttons and samples exactly as in `messages.md`):

```
POST https://graph.facebook.com/v25.0/29573576805570734/message_templates
Authorization: Bearer $WHATSAPP_TOKEN
{ "name": "...", "language": "en", "category": "UTILITY", "components": [BODY (+ example.body_text), FOOTER, BUTTONS] }
```

Dynamic URL buttons hold `{{1}}` once, at the end, with an `example` URL (for example `https://meet.google.com/{{1}}` with `https://meet.google.com/abc-defg-hij`).

| Template | ID | Status |
| --- | --- | --- |
| `booking_confirmed` | `1932865838074894` | Approved |
| `questionnaire_reminder` | `40523147060663869` | Approved |
| `consultation_meet_link` | `1961688064802265` | Approved |
| `admin_booking_alert` | `1526143456233656` | Approved |
| `enquiry_received` | `4711744995772738` | Approved |
| `admin_new_enquiry` | `4725459611022957` | Approved |

Check status (approval usually takes minutes, at most 24 hours):

```
GET https://graph.facebook.com/v25.0/29573576805570734/message_templates?fields=name,status
```

## 4. How the code uses it

- `.env.local` / host: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ADMIN_NUMBERS` (team numbers with country code, comma-separated). All optional: without the token or phone number ID, WhatsApp is skipped with a log line and bookings carry on.
- `services/whatsapp.ts` posts to `/{WHATSAPP_PHONE_NUMBER_ID}/messages` with the template name, `en` and the variables; the template names are in `constants/whatsappTemplates.ts`. Triggers and send functions: `messages.md`.
- Customer messages go to the mobile typed into the form. While testing, only allowed recipients receive them; any other number fails with Meta code `131030`, which is logged.

## 5. Resume here

1. Restart `bun run dev`, book with the customer test mobile, pay with a Razorpay test card → `booking_confirmed`.
2. Submit the questionnaire → `consultation_meet_link` to the customer, `admin_booking_alert` to the team. Tap "Today's appointments": the admin calendar opens on today.
3. Send the contact form → `admin_new_enquiry` to the team, `enquiry_received` to the customer.
4. Leave a questionnaire empty for 3 hours with the cron running (or call `/api/cron/questionnaire-reminders` with `Authorization: Bearer <CRON_SECRET>`) → `questionnaire_reminder`.
5. Watch the server log for `WhatsApp failed` or `WhatsApp skipped` (Meta codes in `messages.md`). Template buttons open www.eatrrite.com, the live domain.

## 6. Go-live: Mukta's number

1. **Connect her number** to "Eat Rrite - Nutrition And Wellness" with **coexistence**, so it keeps working in the WhatsApp Business app (app 2.24.17 or later, used for at least 7 days). Never register an app number straight on the Cloud API: it stops working in the app. Coexistence may need Meta's Embedded Signup through a Tech Provider; confirm during setup. Her phone is needed for the code or QR scan.
2. Display name "Eat Rrite" approved; a payment method (her card) in Billing Hub.
3. Assign that WhatsApp account and its Messaging account to `eatrrite-api` (full access).
4. Create the same 6 templates on her Messaging account (§3, her ID) and wait for `APPROVED`. Templates do not move between accounts. Check her number shows `CONNECTED`; if it is Pending, see §2, step 8 (coexistence numbers are connected by the signup itself).
5. On the host: `WHATSAPP_PHONE_NUMBER_ID` = her number's Phone number ID, `WHATSAPP_ADMIN_NUMBERS` = her number plus any team numbers, `WHATSAPP_TOKEN` = the system-user token. Redeploy; no code changes.
6. One live booking and one enquiry: all six messages arrive from "Eat Rrite" (`tasks.md`, Handover). Then remove the test recipients.

## Cost

- Test number: free, no payment method.
- Live: every message is a Utility template, charged only when delivered: ₹0.115 + 18% GST ≈ ₹0.14 to a +91 number. A booking sends 4 to 6 messages (≈ ₹0.55 to ₹0.85), an enquiry 2 (≈ ₹0.28); 100 bookings a month ≈ ₹55 to ₹85. No monthly or setup fee.
- A template that reads like an offer can be moved to Marketing (about 7 times the price), so templates stay plain. Meta's India rates (from 1 Oct 2026) can change each quarter; check before go-live.
