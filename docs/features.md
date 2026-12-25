# Features

How each feature behaves and what happens when something goes wrong. Wording of WhatsApp messages: `whatsapp.md`.

## Booking times

All rules are in `slotError()` in `server/utils/slots.js`. The admin's form uses the same rules from `client/src/utils/appointment/slots.js`: change both together. The numbers are in `er_settings`, the hours in the admin (Schedule). Never copy them into code.

- All times are India time. A call is 30 minutes plus a 15-minute buffer: one booking takes 45 minutes.
- A start time every 15 minutes. The last start is 30 minutes before closing; the buffer may run past it.
- Bookings may touch but not overlap: after a 12:00 booking, 12:45 is free and 12:30 is not.
- Every appointment except a cancelled one takes its slot, and so does a live hold.
- Customers book from today up to 30 days ahead, never a past or hidden time.
- The admin may also use past and hidden times. An edit that keeps its date and time always saves.

## Booking a consultation

The order never changes: slot, payment, questionnaire, Meet link.

1. `GET /bookings/slots`: the open times.
2. `POST /bookings`: checks the slot, holds it for 15 minutes in one locked step, creates the ₹800 Razorpay order and saves the booking with it.
3. `POST /payments/verify`, or the webhook if the tab closed: checks the signature, then `confirmPaidBooking` saves the lead and appointment. The customer gets message 1.
4. `POST /bookings/:id/questionnaire`, from `/appointment-confirmed?appointmentId=…`: creates the Meet link, saves both, sends messages 3 and 4.

| Case | What happens |
| --- | --- |
| Slot taken while the page was open | 409 and a message; other bad slots give 400 |
| Payment closed or failed, or order not created | Slot freed, message shown |
| Bad signature | No appointment; message with the payment id |
| Paid after the slot was freed | Booked if still free (details stay 7 days), else as below |
| Paid, but someone else has the slot | No appointment; the customer sees the payment id, the team gets an "Action needed" email |
| Order this site did not create | Ignored, with a log line |
| Same mobile number and name as a lead | Booked on that lead; its email becomes the one just typed, and all messages go there |
| Half name once, full name later ("Farhan", "Farhan Ahmed"), or a title added ("Syed Farhan") | Same lead, and it keeps the fuller name. If a half name fits two leads on that number, a new lead is made |
| Same mobile number, different name (a family) | A new lead; the other one is not touched |
| Questionnaire names someone else | The lead changes only when this is its only appointment |
| Page and webhook both confirm | One appointment, one set of messages |
| Questionnaire sent twice, even together | First answers stay, messages go out once |
| Meet link fails | Nothing saved; the customer can submit again |
| `APPS_SCRIPT_URL` not set | Placeholder Meet link |
| Server asleep or down | `/book` shows "Try again"; other pages keep working with the copy they have |

## Messages

Each event has one function (`bookingEvents.js`, `enquiryEvents.js` in `server/messages/`) that sends every message on both channels, after the page has its answer. One failing never stops the other or the booking step.

| # | When | To | Email | WhatsApp template |
| --- | --- | --- | --- | --- |
| 1 | Payment confirmed | Customer | `sendQuestionnaireEmail` | `booking_confirmed` |
| 2 | Questionnaire still empty | Customer | `sendReminderEmail` at 1, 3, 6, 12, 24, 30, 36 h | `questionnaire_reminder` at 3 and 24 h |
| 3 | Questionnaire submitted | Customer | `sendMeetLinkEmail` | `consultation_meet_link` |
| 4 | Questionnaire submitted | Team | `sendAdminBookingEmail` | `admin_booking_alert_v2` |
| 5 | Contact form sent | Team | `sendAdminEnquiryEmail` | `admin_new_enquiry` |
| 6 | Contact form reached the team | Customer | `sendEnquiryReceivedEmail` | `enquiry_received` |
| 7 | Paid, but the slot was taken | Team | `sendPaidNotBookedEmail` | none |

- Questionnaire answers are never in any message. The contact form's free text goes only in the team email.
- Team emails go to every `ADMIN_NOTIFY_EMAIL`, with Reply-To set to the customer.
- Emails leave through the website: `server/lib/mailer.js` → `/api/send-email` on Vercel → Gmail. Both sides need the same `EMAIL_SECRET`.
- Emails share `layout.js` and `parts.js` in `server/messages/email/`; every value is escaped. Each has a `label` for the logs, because subjects hold client names.

| Case | What happens |
| --- | --- |
| Email or Kapso not set up, no email address, or no usable Indian mobile | That message is skipped, with a log line when a service is not set up |
| Website down, wrong `EMAIL_SECRET`, or Gmail refuses | That email is not sent; the server logs why, never the address |
| No Meet link | Messages 3 and 4 skipped, never sent with a broken button |
| Reminder: one channel fails | Counted as sent. If both fail, the next run tries again |
| Reminder job runs late or twice | One reminder per run per appointment; stops 48 hours after payment |
| Appointment added by the admin, or a lead without an email | No reminders |
| Kapso or Meta slow | Gives up after 10 seconds |

**Add a message:** add it to the table, create the template (`whatsapp.md`), add its name to `server/constants/messages.js`, write one send function per channel, call both in the event function.

## Contact form

`POST /enquiries` checks the input, then sends message 5, then 6. Enquiries are not stored: the team messages are the record.

| Case | What happens |
| --- | --- |
| Neither team message sent | Error toast with the phone number; no message 6 |
| Hidden `website` field filled (a bot) | Told it worked, nothing sent |
| Sales pitch (`isPromotionalMessage`) | Nothing sent; the visitor is told to WhatsApp or call. If a new pitch gets through, add it to `server/test/enquirySpam.test.js` first |

## Admin

- Access: a Neon Auth session whose email is in `ADMIN_EMAILS`. The login token is kept in the browser (`client/src/lib/session.js`) and sent with every request; `server/lib/requireAdmin.js` checks it each time. A session ends 7 days after the last visit.
- Without a session, `AdminGuard` opens `/admin/login?next=<page>`; `pathAfterLogin` accepts only this site's admin pages. The guard is only for comfort: the data is protected on the server.
- `payment_status` is `paid`, `due` (added by the admin before payment) or `refunded`. `paid_at` is kept on a refund and cleared when set back to due.
- Revenue is paid appointments × the fee, by `paid_at`. A cancelled one counts until it is marked refunded.
- A schedule change affects the bookable times at once, and the hours written on the pages within a few minutes. Hiding a slot affects only the website.

## Site copy (Cosmic)

Edit in Cosmic → Publish. The website shows it within about 5 minutes. Pages read Cosmic through the server (`GET /content/…`).

- **Cosmic is the source of truth.** The JSON in `client/src/constants/` is the fallback when Cosmic or the server fails. The full list is in `client/src/constants/cms/cmsSources.js`; a new page or collection also needs its key in `server/constants/cmsKeys.js`.
- Not in Cosmic, on purpose: page SEO text, banner titles, the questionnaire, booking messages, logo and banner photo.
- New field: add it to the JSON and a metafield with the **same key** in Cosmic. Send `null` for an empty image, or it takes the previous item's.

**Blog post:** Blog Posts → Add. Title; slug (becomes `/blog/<slug>`, do not change later); SEO title under 60 characters; description under 155; category; date; image with description, credit and source. Use Heading 2 for sections, then Publish. A post with an empty required field is left out with a log line. Images, tables and code inside the text are not shown.

## SEO

- Main address `https://www.eatrrite.com`; other addresses redirect to it. Old pages redirect in `client/src/constants/routes/redirects.js` (301).
- The name is Eat Rrite, always with the space. Joined spellings only in structured data.
- No city names in titles or descriptions. Addresses only in structured data and the Google Business Profile.
- No bought links, link swaps or mass directories.
- Code in `client/src/`: `utils/shared/seo.js`, `utils/shared/structuredData.js`, `app/sitemap.js`, `app/robots.js`.
