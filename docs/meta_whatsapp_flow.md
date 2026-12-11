# WhatsApp (Meta Cloud API): status, decision and plan

How Eat Rrite sends and receives WhatsApp messages, what is set up in Meta, and what is left. Message wording, buttons, triggers and send code: `messages.md` (source of truth).

## Decision (11 Dec 2026)

- **Meta's Cloud API, direct, no partner or paid tool** (decided with Mukta, confirmed 10 Dec 2026). The site's own code sends every message; it was built this way from the start.
- **+91 96398 77483 moves from the WhatsApp Business app to the Cloud API** (way B). The number was bought only for Eat Rrite, so losing the app on it is acceptable. Its chat history is lost (see Go-live).
- **The inbox is built into our admin, on Neon** (not wacrm, not Supabase). Customers and Mukta talk in one thread per number; the automated messages sit in the same thread.

Why the plan changed: the earlier plan had the site only send, and asked Mukta to choose between deleting her app account (replies and every chat from the site's WhatsApp links unread) or a new SIM (two numbers). Mukta needs to read and answer customers. Coexistence (app and API on one number) is the only way to keep the app, and Meta offers it only through a Solution Partner or Tech Provider, which we do not use. So the number goes fully to the API and we add the inbox ourselves.

### Why not wacrm (checked 10–11 Dec 2026)

wacrm is real: MIT licence, official Cloud API, signed webhooks, a working inbox. It does not fit:

- It needs its own Supabase project (database, auth, storage) and a second deployment: a second stack beside Neon, Neon Auth and Vercel. The Supabase free plan pauses after 7 days of low activity; Vercel Hobby is non-commercial only. Self-hosted is not free here.
- Our booking messages only show in its threads if the site sends through its API (`POST /api/v1/messages`). Its template path drops URL-button values without an error when its local template copy is missing.
- No phone push and no installable app (browser notifications only); separate logins; not embeddable in our admin.
- It is a template to fork ("not a collaborative product", version 0.8.0): we would maintain a large codebase (pipelines, broadcasts, AI) for an inbox and a reply box.

Our own inbox is three tables, one webhook route and two admin screens, on the database and sign-in we already run, and every message we send is saved where it is sent.

## Where we stand (11 Dec 2026)

| Part | State |
| --- | --- |
| 6 templates | **Verified:** all Approved on the test Messaging account (checked through the API, 10 Dec 2026), including `admin_booking_alert_v2` |
| Booking confirmed, Meet link, team booking alert | **Verified on the test number** (5 Dec 2026): a local booking sent `booking_confirmed`, `consultation_meet_link` and the old `admin_booking_alert` to the right phones. `admin_booking_alert_v2` ("View appointment") not yet sent once |
| Questionnaire reminders (3 h, 24 h), contact form (`enquiry_received`, `admin_new_enquiry`) | **Built, not tested** |
| Customer phone | The number typed in the form; Indian mobiles only (`utils/phone.ts`). Customers abroad get email only |
| Team alerts | To `WHATSAPP_ADMIN_NUMBERS` (Farhan's number) |
| Sending | `services/whatsapp.ts`, fire-and-forget in `after()`. "Accepted by Meta" is logged; nothing is stored, nothing is retried, delivery is never confirmed. The email twin always goes |
| Receiving, webhook, inbox, message storage | **Not built.** No WhatsApp table in Neon. The Meta app is unpublished (Dev mode) |
| Depends on the test number | Everything: sender, allowed-recipient list (only Farhan's two numbers), token assets |
| Real number | On the WhatsApp Business app. Not on the API |

## Numbers

| Number | Whose | Role |
| --- | --- | --- |
| +1 555-191-4889 | Meta's free test number | Sender while testing |
| +91 96398 77483 | Eat Rrite business number (website, `BRAND.phone`), bought only for Eat Rrite, owned by Mukta; WhatsApp Business app today | Live sender and inbox number after go-live |
| +91 79938 96266 | Farhan, WhatsApp Business app number | Gets every team message (`WHATSAPP_ADMIN_NUMBERS=917993896266`) |
| +91 93913 60138 | Farhan, personal number | Test customer |

The test sender delivers only to numbers on its allowed list; any other fails with `131030`.

## Meta assets

| Item | ID |
| --- | --- |
| Business portfolio "Mukta Patil" (owner: Mukta; Farhan is a Business admin) | `379403445981935` |
| App "Eat Rrite" (Connect on WhatsApp, unpublished) | `4736717506546452` |
| Test sender, Phone number ID | `1541615122359080` (`CONNECTED`, quality green) |
| Test Messaging account (holds the templates) | `29573576805570734` |
| Test WhatsApp account | `1149846064458040` |
| System user `eatrrite-api` (Employee), owner of the never-expiring token | `61597374170461` |
| Live WhatsApp account "Eat Rrite - Nutrition And Wellness" | exists in the portfolio; check it is an API account before go-live |

Graph API `v25.0`. Templates live on the Messaging account; messages go from the Phone number ID. Test setup steps (claim test number, allowed recipients, system user, token, `POST /{phone-id}/register` with the two-step PIN, templates by API) are in git history.

Templates (all `UTILITY`, `en`): `booking_confirmed` `1932865838074894`, `questionnaire_reminder` `40523147060663869`, `consultation_meet_link` `1961688064802265`, `admin_booking_alert_v2` `1174258141661487`, `enquiry_received` `4711744995772738`, `admin_new_enquiry` `4725459611022957`; `admin_booking_alert` `1526143456233656` is retired. Status: `GET /29573576805570734/message_templates?fields=name,status`. Copy to another account: `bun run whatsapp:templates <from ID> <to ID>`.

## Architecture (to build)

```
Booking / contact / admin reply ──> sendWhatsApp() ──> row in er_whatsapp_messages (queued) ──> Meta /messages
                                                                    └── wamid + sent | retry | failed
Meta ──> POST /api/whatsapp/webhook ──> check signature ──> row in er_whatsapp_events ──> 200
                                         └── after(): messages → conversation + message rows; statuses → message status
Cron (every 15 min, existing) ──> events not processed, messages due for retry, alert on failures
Admin ──> /admin/inbox: conversations, thread, reply box (free text inside 24 h, template after)
```

- **Tables (Neon, new migration file):** `er_whatsapp_conversations` (one per customer number: phone unique, WhatsApp profile name, optional lead, last customer message time, unread); `er_whatsapp_messages` (direction, `wamid` unique, type, text, template, status queued/sent/delivered/read/failed/received, Meta error code, sent by automation or which admin, `dedupe_key` unique, attempts, next attempt); `er_whatsapp_events` (raw webhook body, received, processed, error, attempts).
- **One send function** for automation and admin replies. The six send functions and `after()` lines stay; only `services/whatsapp.ts` changes underneath.
- **Human and automation:** there is no bot. Automation only sends the six event templates; customer replies land in the inbox and Mukta answers. Nothing to pause or hand over.
- **Alerts:** a new conversation (or the first message after Mukta has read the thread) emails `ADMIN_NOTIFY_EMAIL` with name, number and an inbox link, never the message text. The inbox refreshes itself every 30 seconds.
- **Env (new):** `WHATSAPP_APP_SECRET` (signature check), `WHATSAPP_VERIFY_TOKEN` (webhook handshake).

## Reliability

| Failure | What happens |
| --- | --- |
| Webhook arrives | Signature checked on the raw body; the body is stored **before** answering 200. Processing runs after |
| Database down when a webhook arrives | Answer 500; Meta retries with decreasing frequency for up to 7 days |
| Processing fails or the server stops mid-way | The event stays unprocessed; the cron runs it again |
| Duplicate webhook (Meta warns retries duplicate) | Message insert ignores a known `wamid`; status updates only move forward (sent → delivered → read; failed kept) |
| Status arrives before the send saved its `wamid` | Event left for the next run; dropped with a log line after an hour |
| Send fails on network, timeout, HTTP 5xx or a throughput code (`130429`, `131057`) | Status `retry`; the cron tries again after 1, 5, 15 and 60 minutes, then `failed` |
| Send fails for good (`131026` not on WhatsApp, `132001` template, `131047` window closed, bad number) | Status `failed` with Meta's code, shown in the thread; no retry |
| Same automation message twice | `dedupe_key` (template + appointment id) is unique, so it is sent once |
| Admin browser closed | Nothing depends on it: receiving, storing, retries and alerts all run on the server |
| Failed sends or stuck events | The cron emails the team once when any appear |

Limits no code can remove: Meta drops a webhook it could not deliver for 7 days, and there is no API to fetch past messages; "accepted" is not "delivered", and a missing status webhook leaves a message at `sent`; inbound media can be downloaded for only 7 days (we keep text and captions; storing files is a later choice); the email twins stay the fallback for every booking message.

## Go-live plan

Each phase is checked before the next. Phases 1 to 5 run on the test number; the real number moves only in phase 6.

1. **Finish the test checks:** one booking ("View appointment" opens it), the contact form, one reminder. Done when each message arrives and matches `messages.md`.
2. **Meta app:** add the privacy policy URL, switch the app to Live (Meta: some webhooks are not sent in Dev mode), add `WHATSAPP_APP_SECRET`. Done when the dashboard's test webhook reaches a preview deployment.
3. **Tables and webhook:** migration, `/api/whatsapp/webhook` (handshake, signature, store, process), subscribe the app (`POST /{WABA ID}/subscribed_apps`, field `messages`). Done when a message from Farhan's phone to the test number is stored once, and a re-sent webhook adds nothing.
4. **Sending through the table:** `services/whatsapp.ts` saves, sends, records `wamid`, retries; statuses update rows. Done when a booking shows its messages as delivered and a forced failure retries then fails visibly.
5. **Inbox:** conversation list, thread, reply box, template-only after 24 hours, email alert. Done when Mukta reads and answers a test conversation on her phone and laptop.
6. **Move the number** (one sitting, quiet hour):
   1. Mukta exports any chats she needs (chat → More → Export chat). WhatsApp's help says deleting the account erases history and its Google backup; a backup made before cannot be restored afterwards.
   2. Give `eatrrite-api` full access to the live WhatsApp account and its Messaging account, copy the six templates there and wait for Approved (before the switch, so automation has no gap). Add Mukta's card; Meta stops delivering paid messages without one.
   3. Mukta deletes the WhatsApp account on the phone: Settings → Account → Delete my account. **Not reversible for the history.** The number frees within about 3 minutes.
   4. WhatsApp Manager → the live account → Add phone number → display name "Eat Rrite" → code by SMS or call to the SIM (Mukta reads it out).
   5. Subscribe the app to that account; `POST /{phone-id}/register` with a new six-digit PIN (password manager; 10 tries per 72 hours).
   6. Vercel: new `WHATSAPP_PHONE_NUMBER_ID`; deploy. Done when a message to +91 96398 77483 lands in the inbox and a reply arrives.
7. **Live check:** one real booking and one enquiry; watch failed sends and stuck events for a week.

If phase 6 fails before step 6.5, the number is not on any WhatsApp and can go back on the Business app by SMS code (history is gone either way). Later, the number can leave the API by deleting it in WhatsApp Manager (needs the PIN; not within 30 days of paid messages) or `POST /{phone-id}/deregister`. The SIM and the portfolio stay Mukta's throughout.

## Meta rules that apply

- **Messaging limit:** 250 unique customers a day outside an open window, per portfolio, at first; it rises after business verification or 2,000 good template sends in 30 days. Enough for today's volume.
- **24-hour window:** free text only within 24 hours of the customer's last message; after that, templates only. A short Utility "reply to us" template is needed for the inbox to reopen a closed chat (to write in `messages.md`; Meta may class it as Marketing).
- **Throughput:** 80 messages a second; too many messages to one person in a short time gives a pair rate limit error.
- **Billing in INR:** Meta asks accounts billed to India to move to INR by 31 Dec 2026 or their messages stop on 1 Jan 2027. Mukta checks the live account in Billing Hub before go-live.

## Cost

| Item | Cost |
| --- | --- |
| Utility templates to +91 | about ₹0.115 + 18% GST (about ₹0.14) per delivered message; third-party figures, Meta's INR rate card not yet opened. Meta says utility templates sent in reply inside an open window are free |
| Free-text replies (service) | first 1,000 a month per number free; charged after that since 1 Oct 2026 |
| A booking | 3 to 5 templates: about ₹0.42 to ₹0.70; 100 bookings a month about ₹70 |
| Inbox hosting | No new service: same Vercel project and Neon database. A few small tables and webhook calls |
| Not chosen | wacrm would add a Supabase project (free plan pauses; paid plan monthly) and a second host |
