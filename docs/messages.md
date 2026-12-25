# Messages: Emails and WhatsApp

The source of truth for every message the site sends: when, to whom, the exact template wording, and the code. Change a template here first, then in Meta, then in the code. Setup and numbers: `meta_whatsapp_flow.md`.

## Rules

- Every email has a WhatsApp twin with the same news, except the rare "Paid, but not booked" alert to the team. The two are sent separately, so one failing never stops the other, and neither ever blocks or changes a booking step.
- WhatsApp carries only first name, program, date, time, mobile and links. Never questionnaire answers, and never the contact form's free-text message (it may hold health details): those stay in the admin and the team email.
- WhatsApp templates are **Utility**, language **English** (code `en`). Plain wording only: anything that reads like an offer can be moved to Marketing by Meta (about 7 times the price).
- A URL button can hold one variable, only at the end of the address.
- Buttons may not link to WhatsApp itself (`wa.me`, `api.whatsapp.com`): Meta rejects the template.

## Overview

| # | Event | To | Email (send function) | WhatsApp template (send function) |
| --- | --- | --- | --- | --- |
| 1 | Payment confirmed (new booking only) | Customer | `sendQuestionnaireEmail` | `booking_confirmed` (`sendBookingConfirmedWhatsApp`) |
| 2 | Reminder while the questionnaire is empty | Customer | `sendReminderEmail` at 1, 3, 6, 12, 24, 30, 36 h | `questionnaire_reminder` (`sendReminderWhatsApp`) at 3 and 24 h only |
| 3 | Questionnaire submitted (first time only) | Customer | `sendMeetLinkEmail` | `consultation_meet_link` (`sendMeetLinkWhatsApp`) |
| 4 | Questionnaire submitted (first time only) | Team | `sendAdminBookingEmail` | `admin_booking_alert_v2` (`sendAdminBookingWhatsApp`) |
| 5 | Contact form sent | Team | `sendAdminEnquiryEmail` | `admin_new_enquiry` (`sendAdminEnquiryWhatsApp`) |
| 6 | Contact form reached the team | Customer | `sendEnquiryReceivedEmail`, only if they gave an email | `enquiry_received` (`sendEnquiryReceivedWhatsApp`) |
| 7 | Paid, but the slot was already taken | Team | `sendPaidNotBookedEmail` | none (rare; no template) |

## The booking flow

1. The customer pays. `POST /api/payments/verify` (or the Razorpay webhook, if the tab closed) confirms the booking. Only when it **created** the appointment: message 1, email and WhatsApp.
2. Every 15 minutes the cron (`/api/cron/questionnaire-reminders`) sends message 2 while the questionnaire is empty, for 48 hours. One reminder per run per appointment; the hour is recorded once either channel sent it.
3. The customer submits the questionnaire. `submitQuestionnaireAction` saves it and creates the Meet link. Only on the **first** save: messages 3 and 4, each on both channels.

## The contact flow

1. The visitor sends `/contact` (name, mobile, city, optional email, program, message, consent tick). `submitEnquiryAction` checks it on the server. A sales pitch stops here (one sales phrase, or 2 different sales words such as SEO and ads; 4 if it also mentions health): nothing is sent to anyone, and the visitor is told to WhatsApp or call if we got it wrong.
2. Message 5 to the team, email and WhatsApp together. If **both** fail, the visitor sees "We could not send your enquiry just now. Please WhatsApp or call us on" followed by `BRAND.phone`, and nothing else is sent.
3. If at least one reached the team: message 6 to the visitor, and a success toast. Enquiries are not stored in the database; the team messages are the record.

## WhatsApp templates

Approved on the test Messaging account; copy them to the live one with `bun run whatsapp:templates` (`meta_whatsapp_flow.md`). The name, language (`en`), number of variables and button order must match the code. Never reuse the retired names `meet_link_ready`, `admin_new_booking` and `admin_booking_alert`.

**To create one by hand:** WhatsApp Manager → Message templates → Create template → Utility, Default, language **English** (not US or UK). No header or media. For a Dynamic URL, type the address without `{{1}}`, because Meta adds it; then check the saved URL ends in exactly one `{{1}}`. If Meta suggests Marketing, keep Utility.

### 1. `booking_confirmed` (customer, after payment)

| Field | Value |
| --- | --- |
| Category / type | Utility / Default |
| Name | `booking_confirmed` |
| Language | English |
| Footer | `Need a different time? Reply to this message.` |
| Button 1 | Visit website · text `Fill questionnaire` · **Dynamic** · URL `https://www.eatrrite.com/appointment-confirmed?appointmentId={{1}}` |
| Button 1 sample URL | `https://www.eatrrite.com/appointment-confirmed?appointmentId=3f2b8c1e-5a6d-4e7f-9a0b-1c2d3e4f5a6b` |
| Body samples | {{1}} `Asha` · {{2}} `Tuesday, 10 November 2026` · {{3}} `11:30 AM` |

Body:
```
Hi {{1}}, your payment is received and your Eat Rrite consultation is booked for {{2}} at {{3}} IST.

Just one step left: please fill in the short questionnaire so Mukta can prepare for your call. Your Google Meet link is sent here and by email as soon as you submit it.
```

### 2. `questionnaire_reminder` (customer, while the questionnaire is empty)

| Field | Value |
| --- | --- |
| Category / type | Utility / Default |
| Name | `questionnaire_reminder` |
| Language | English |
| Footer | `Reminders stop once the questionnaire is in.` |
| Button 1 | Visit website · text `Fill questionnaire` · **Dynamic** · URL `https://www.eatrrite.com/appointment-confirmed?appointmentId={{1}}` |
| Button 1 sample URL | `https://www.eatrrite.com/appointment-confirmed?appointmentId=3f2b8c1e-5a6d-4e7f-9a0b-1c2d3e4f5a6b` |
| Body samples | {{1}} `Asha` · {{2}} `Tuesday, 10 November 2026` · {{3}} `11:30 AM` |

Body:
```
Hi {{1}}, a gentle reminder: your Eat Rrite consultation on {{2}} at {{3}} IST is reserved, but your questionnaire is still pending.

It takes about 5 minutes, and your Google Meet link is sent as soon as you submit it.
```

### 3. `consultation_meet_link` (customer, after the questionnaire)

| Field | Value |
| --- | --- |
| Category / type | Utility / Default |
| Name | `consultation_meet_link` |
| Language | English |
| Footer | `Need a different time? Reply to this message.` |
| Button 1 | Visit website · text `Join Google Meet` · **Dynamic** · URL `https://meet.google.com/{{1}}` |
| Button 1 sample URL | `https://meet.google.com/abc-defg-hij` |
| Body samples | {{1}} `Asha` · {{2}} `Tuesday, 10 November 2026` · {{3}} `11:30 AM` |

Body:
```
Hi {{1}}, thank you for completing the questionnaire. Your Eat Rrite consultation is on {{2}} at {{3}} IST.

Tap the button below to join on Google Meet at your booked time. Please join a couple of minutes early, from a quiet place.
```

### 4. `admin_booking_alert_v2` (team, after the questionnaire)

| Field | Value |
| --- | --- |
| Category / type | Utility / Default |
| Name | `admin_booking_alert_v2` |
| Language | English |
| Footer | none |
| Button 1 (must be first) | Visit website · text `Join Google Meet` · **Dynamic** · URL `https://meet.google.com/{{1}}` |
| Button 1 sample URL | `https://meet.google.com/abc-defg-hij` |
| Button 2 | Visit website · text `View appointment` · **Dynamic** · URL `https://www.eatrrite.com/admin/appointments?id={{1}}` (the appointment id) |
| Button 2 sample URL | `https://www.eatrrite.com/admin/appointments?id=3f2b8c1e-5a6d-4e7f-9a0b-1c2d3e4f5a6b` |
| Body samples | {{1}} `Asha Rao` · {{2}} `Weight Loss` · {{3}} `Tuesday, 10 November 2026` · {{4}} `11:30 AM` · {{5}} `9876543210` |

Body:
```
New consultation booked on the website.

Name: {{1}}
Program: {{2}}
Date: {{3}}
Time: {{4}} IST
Mobile: {{5}}

The client has paid and completed the questionnaire. Their answers are in the admin.
```

### 5. `enquiry_received` (customer, after the contact form)

| Field | Value |
| --- | --- |
| Category / type | Utility / Default |
| Name | `enquiry_received` |
| Language | English |
| Footer | `Eat Rrite · Holistic Nutrition and Wellbeing` |
| Buttons | none (a "Book now" button would read as marketing) |
| Body samples | {{1}} `Asha` · {{2}} `Weight Loss` |

Body:
```
Hi {{1}}, thank you for contacting Eat Rrite. We have received your enquiry about {{2}}, and our team will get back to you soon on this number.
```

### 6. `admin_new_enquiry` (team, after the contact form)

| Field | Value |
| --- | --- |
| Category / type | Utility / Default |
| Name | `admin_new_enquiry` |
| Language | English |
| Footer | none |
| Buttons | none. Meta rejects `wa.me` links in buttons ("Direct links to WhatsApp aren't allowed for buttons"); WhatsApp makes the `+91 …` mobile in the body tappable, which offers chat or call |
| Body samples | {{1}} `Asha Rao` · {{2}} `+91 98765 43210` · {{3}} `Pune` · {{4}} `Weight Loss` |

Body:
```
New enquiry from the website contact form.

Name: {{1}}
Mobile: {{2}}
City: {{3}}
Program: {{4}}

Any message they wrote is in the team email.
```

## Emails

All share one look (`emails/layout.ts`: logo, teal band, white card, beige footer with WhatsApp, phone and email from `constants/brand.ts`) and parts (`emails/parts.ts`: details card, main button, outlined second button, section title, note). Every value is escaped.

| Email | Subject | Buttons |
| --- | --- | --- |
| `sendQuestionnaireEmail` | Booking confirmed for {date, time}: one step left | Fill in the questionnaire |
| `sendReminderEmail` | Reminder: your questionnaire for {date, time} | Fill in the questionnaire |
| `sendMeetLinkEmail` | Your Google Meet link for {date, time} | Join Google Meet |
| `sendAdminBookingEmail` | New consultation: {name}, {date, time} | Join Google Meet; View appointment |
| `sendPaidNotBookedEmail` | Action needed: {name} paid, but the slot was taken | none |
| `sendAdminEnquiryEmail` | New enquiry: {name}, {program} | Reply on WhatsApp; Call |
| `sendEnquiryReceivedEmail` | We have received your enquiry, {first name} | Book a consultation |

Team emails go to every `ADMIN_NOTIFY_EMAIL` address with Reply-To set to the customer, have no sign-off, and never include questionnaire answers.

## Code

| File | Holds |
| --- | --- |
| `constants/messages.ts` | `WHATSAPP_TEMPLATES`: the template names as created in Meta; the reminder hours |
| `services/mailer.ts`, `services/whatsapp.ts` | The only code that talks to SMTP and to Kapso |
| `features/appointment/messages/` | `bookingEvents.ts` (one function per event, sends every message on both channels), customer emails, team emails, WhatsApp, their data, the reminder job |
| `features/contact/messages/` | `enquiryEvents.ts`, contact form emails and WhatsApp |
| `emails/` | The shared email look, and `plainText.ts` for the plain-text copy |

To add a message: write it here, create the template in Meta, add it to `WHATSAPP_TEMPLATES`, write one send function per channel in the feature's `messages/` folder, and add both to that event's function in `bookingEvents.ts` or `enquiryEvents.ts`.

## Edge cases

| Case | What happens |
| --- | --- |
| WhatsApp or SMTP not set up (development) | Skipped with a log line; bookings carry on. The contact form shows the "could not send" message, because nothing reached the team |
| Payment confirmed twice (page and webhook) | Message 1 once: only when `outcome.created` |
| Questionnaire submitted twice | Messages 3 and 4 once: only on `firstSubmit` |
| No Meet link | Messages 3 and 4 skipped with a log line, never sent with a broken button |
| Phone not a usable Indian mobile | WhatsApp skipped with a log line; emails still go |
| One `WHATSAPP_ADMIN_NUMBERS` entry bad | That number is skipped, the others still get the message |
| Reminder: one channel fails | The hour is recorded (the other sent it). Both fail: retried next run |
| Reminder email permanently failing | Reminders stay on the first unsent hour, so the WhatsApp reminders (3 and 24 h) wait too; fix SMTP |
| Contact form filled by a bot (hidden `website` field) | Told it worked, nothing sent, log line |
| Contact form message is a sales pitch (`isPromotionalMessage`) | Nothing sent; error toast with the phone number, log line without the message. If a new pitch gets through, add it to `scripts/check-enquiry-spam.ts`, add a phrase or word, and run `bun run check:enquiry` |
| Contact form: team email and WhatsApp both fail | Error toast with the phone number; no acknowledgement to the visitor |
| Admin opens "View appointment" signed out | Sign-in page, then that appointment's details (`?next=`) |
| Meet button in testing | Templates hold `www.eatrrite.com`, so test buttons open the live site; the questionnaire link only works there if that deployment uses the same database |
| Meta slow or down | Gives up after 10 seconds, logs, returns false |

Meta error codes in the logs: `190` bad or expired credentials; `131030` recipient not allowed (test number); `133010` sender not registered; `132001` template not approved, or name or language differs; `132000` wrong number of variables; `131026` number not on WhatsApp; `131047` more than 24 hours since the customer's last reply (only for free-text replies in Kapso/phone).
