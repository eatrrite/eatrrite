# WhatsApp

The site sends templates through Kapso; it has no inbox or webhook of its own. Who gets what, and when: `features.md`, Messages. Progress: `tasks.md`.

Booking or contact form → `server/lib/whatsapp.js` → Kapso → Meta → customer or team. Mukta replies in the WhatsApp Business app or at inbox.kapso.ai.

## Connect the live number

The live sender is +91 96398 77483 (`BRAND.phone`). It stays on the WhatsApp Business app and is also connected to Kapso ("coexistence").

> Never delete the WhatsApp Business app account, and never choose "Bring your own SIM": it removes the number from the phone app.

1. **Meta** (business.facebook.com, portfolio "Mukta Patil"): fill in the business info, add a payment method, check that billing is in INR.
2. **Kapso** (app.kapso.ai): create the project and an API key.
3. Kapso → Phone numbers → Connect new number → **WhatsApp Business App**. Sign in with a Facebook account that can open the portfolio.
4. Scan the QR code from the app on Mukta's phone. If Meta asks for an SMS or voice code instead, **stop**: that is the wrong path ([help](https://docs.kapso.ai/docs/how-to/whatsapp/coexistence-troubleshooting)).
5. Choose whether to share old chats. This cannot be changed later.
6. Set `KAPSO_API_KEY`, `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ADMIN_NUMBERS` in `server/.env` and on Render.
7. Copy the templates, in `server/`: `bun run whatsapp:templates 29573576805570734 <live Messaging account ID>` (the first is the test account). `WHATSAPP_TOKEN` belongs to the Meta system user `eatrrite-api`, which needs access to the live account. Wait until all 6 are Active.
8. Redeploy, and invite Mukta in Kapso as `human_agent`.

Cost: Kapso is free up to 2,000 messages a month. Meta charges about ₹0.14 per message to India (third-party figure).

## Template rules

- Category **Utility**, type Default, language **English** (`en`, not US or UK), no header. If Meta suggests Marketing, keep Utility: Marketing costs about 7 times more, so keep the wording plain.
- Name, language, number of variables and button order must match the code. Change the wording here first, then in Meta, then in the code.
- A URL button holds one variable, only at the end. Type the address without `{{1}}` (Meta adds it), then check that it ends in exactly one.
- No `wa.me` links in buttons: Meta rejects them.
- Never reuse the retired names `meet_link_ready`, `admin_new_booking` and `admin_booking_alert`.

Button addresses:

| Button | URL | Sample |
| --- | --- | --- |
| Fill questionnaire | `https://www.eatrrite.com/appointment-confirmed?appointmentId={{1}}` | any appointment id |
| Join Google Meet | `https://meet.google.com/{{1}}` | `abc-defg-hij` |
| View appointment | `https://www.eatrrite.com/admin/appointments?id={{1}}` | any appointment id |

## Templates

Samples: name `Asha`, date `Tuesday, 10 November 2026`, time `11:30 AM`, program `Weight Loss`.

### `booking_confirmed`

Button: Fill questionnaire. Footer: `Need a different time? Reply to this message.`

```
Hi {{1}}, your payment is received and your Eat Rrite consultation is booked for {{2}} at {{3}} IST.

Just one step left: please fill in the short questionnaire so Mukta can prepare for your call. Your Google Meet link is sent here and by email as soon as you submit it.
```

### `questionnaire_reminder`

Button: Fill questionnaire. Footer: `Reminders stop once the questionnaire is in.`

```
Hi {{1}}, a gentle reminder: your Eat Rrite consultation on {{2}} at {{3}} IST is reserved, but your questionnaire is still pending.

It takes about 5 minutes, and your Google Meet link is sent as soon as you submit it.
```

### `consultation_meet_link`

Button: Join Google Meet. Footer: `Need a different time? Reply to this message.`

```
Hi {{1}}, thank you for completing the questionnaire. Your Eat Rrite consultation is on {{2}} at {{3}} IST.

Tap the button below to join on Google Meet at your booked time. Please join a couple of minutes early, from a quiet place.
```

### `admin_booking_alert_v2`

Buttons, in this order: Join Google Meet, View appointment. No footer.

```
New consultation booked on the website.

Name: {{1}}
Program: {{2}}
Date: {{3}}
Time: {{4}} IST
Mobile: {{5}}

The client has paid and completed the questionnaire. Their answers are in the admin.
```

### `enquiry_received`

No button. Footer: `Eat Rrite · Holistic Nutrition and Wellbeing`

```
Hi {{1}}, thank you for contacting Eat Rrite. We have received your enquiry about {{2}}, and our team will get back to you soon on this number.
```

### `admin_new_enquiry`

No button, no footer. The mobile is written as `+91 98765 43210`, which WhatsApp makes tappable.

```
New enquiry from the website contact form.

Name: {{1}}
Mobile: {{2}}
City: {{3}}
Program: {{4}}

Any message they wrote is in the team email.
```

## Error codes in the logs

| Code | Meaning |
| --- | --- |
| `190` | Bad or expired credentials |
| `131030` | Recipient not allowed (test number) |
| `133010` | Sender not registered |
| `132001` | Template not approved, or name or language differs |
| `132000` | Wrong number of variables |
| `131026` | Number not on WhatsApp |
