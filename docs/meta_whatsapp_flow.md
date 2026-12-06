# WhatsApp (Meta Cloud API): setup and status

How the site sends WhatsApp messages, what is set up in Meta, and what is left. Message wording, buttons, triggers, code and error codes: `messages.md` (source of truth). Decided with Mukta: Meta's Cloud API, direct, no provider.

## Where we stand (5 Dec 2026)

- **Working on Meta's test number.** A local test booking sent `booking_confirmed`, `consultation_meet_link` and `admin_booking_alert` to the right phones, worded as in `messages.md`.
- **In review:** `admin_booking_alert_v2`, the team message whose second button is now **View appointment** (opens that appointment in the admin, after login if needed). The code already uses it: until Meta approves it, the team WhatsApp after a questionnaire fails with `132001` (the team email still goes).
- **Still open:** test the contact form and a reminder; decide how Mukta's number becomes the sender (Go-live); then deploy.

## Numbers

| Number | Whose | Role |
| --- | --- | --- |
| +1 555-191-4889 | Meta's free test number | Sender while testing |
| +91 96398 77483 | Mukta Patil, the Eat Rrite business number (website, `BRAND.phone`), on the WhatsApp Business app | Planned sender at go-live |
| +91 79938 96266 | Farhan, WhatsApp Business app number | Gets every team message (`WHATSAPP_ADMIN_NUMBERS=917993896266`) |
| +91 93913 60138 | Farhan, personal number | Test customer: typed into the booking and contact forms |

Customer messages always go to the mobile typed into the form. The test sender delivers only to numbers on its allowed list (both of Farhan's are on it); any other fails with `131030`.

## Meta assets

| Item | ID |
| --- | --- |
| Business portfolio "Mukta Patil" (owner: Mukta; Farhan is a Business admin) | `379403445981935` |
| App "Eat Rrite" (use case Connect on WhatsApp, Integrate with API, unpublished) | `4736717506546452` |
| Test sender, Phone number ID | `1541615122359080` |
| Test Messaging account (holds the templates) | `29573576805570734` |
| Test WhatsApp account (the number's profile; takes no template calls) | `1149846064458040` |
| System user `eatrrite-api` (Employee), owner of the token | `61597374170461` |
| Live WhatsApp account "Eat Rrite - Nutrition And Wellness" | not connected yet |

Graph API `v25.0`. Templates live on the Messaging account; messages are sent from the Phone number ID.

## How a message is sent

1. A booking or contact step calls one send function, after the response (`after()`), so it never blocks the visitor.
2. `services/whatsapp.ts` posts the template name, language `en` and the variables to `/{WHATSAPP_PHONE_NUMBER_ID}/messages` with `WHATSAPP_TOKEN`.
3. Without the token or the phone number ID, WhatsApp is skipped with a log line. Failures are logged as `WhatsApp failed: <template> (HTTP …, Meta code …)`.

## Setup done (test)

1. App "Eat Rrite" in Mukta's portfolio; Use cases → Connect on WhatsApp → Step 1. Try it out → test number claimed.
2. Allowed recipients (same page → Manage phone number list): Farhan's two numbers, each verified by code.
3. System user `eatrrite-api` (Employee) with full access to the app, the Test WhatsApp account and the Test Messaging account.
4. Token from the system user: app Eat Rrite, never expires, `whatsapp_business_messaging` and `whatsapp_business_management`. Only in `.env.local` (and the host later).
5. Number registered: `POST /{Phone number ID}/register` with `{ "messaging_product": "whatsapp", "pin": "<6 digits>" }`. Before this it showed Pending and every send failed with `133010`. The PIN is the number's two-step PIN; it is kept in a password manager, never in the repo.
6. Templates created by API on the Test Messaging account (below).

## Templates

All `UTILITY`, language `en`, created with `POST /{Messaging account ID}/message_templates` (body with samples, footer, buttons exactly as in `messages.md`).

| Template | ID | Status |
| --- | --- | --- |
| `booking_confirmed` | `1932865838074894` | Approved |
| `questionnaire_reminder` | `40523147060663869` | Approved |
| `consultation_meet_link` | `1961688064802265` | Approved |
| `admin_booking_alert_v2` | `1174258141661487` | In review (5 Dec 2026) |
| `enquiry_received` | `4711744995772738` | Approved |
| `admin_new_enquiry` | `4725459611022957` | Approved |
| `admin_booking_alert` | `1526143456233656` | Approved, retired (had "Today's appointments") |

Check status: `GET /29573576805570734/message_templates?fields=name,status`. Copy the six to another Messaging account (lists only without the second ID): `bun run whatsapp:templates <from ID> <to ID>`.

## Go-live: sending from Mukta's number

Only the sender changes; who receives what stays as above. Mukta's number is already on the WhatsApp Business app, and Meta registers such a number on the Cloud API only after its WhatsApp account is deleted. So choose one way with Mukta first:

| Way | Mukta keeps her app | Catch |
| --- | --- | --- |
| A. Coexistence | Yes, chats stay in step | Only through a Meta Solution Partner or Tech Provider (Embedded Signup); app 2.24.17 or later |
| B. Move her number to the API | No, the app account is deleted | Nobody can read customer replies or the site's WhatsApp chats; not advised |
| C. New SIM only for these messages | Yes, nothing changes | Quickest; replies to it are not read, so the "Reply to this message" footers need new wording |

Then:

1. Add the number to "Eat Rrite - Nutrition And Wellness" (A: Embedded Signup; B or C: WhatsApp Manager, code by SMS or call); display name "Eat Rrite" approved.
2. Mukta's card as the payment method on that account.
3. Assign that WhatsApp account and its Messaging account to `eatrrite-api` (full access). Same token.
4. `bun run whatsapp:templates 29573576805570734 <her Messaging account ID>`; wait for Approved.
5. B or C: register the number (Setup step 5) until it shows `CONNECTED`.
6. Vercel: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` (new number), `WHATSAPP_ADMIN_NUMBERS=917993896266`; deploy to www.eatrrite.com, where the template buttons point.
7. One live booking and one enquiry: all messages arrive from "Eat Rrite".

## Cost

Test number free. Live: Utility templates, charged per delivered message, about ₹0.14 each to +91 (₹0.115 + GST). A booking sends 3 to 5, an enquiry 2; 100 bookings a month is about ₹41 to ₹68. Meta's rates can change each quarter.
