# Appointment Rules

How booking times work. Settings, hours, services and questions live in Neon; the rules are in `features/appointment/utils/slots.ts` (`slotError` and `openTimes`, for the website and the admin). Never copy these numbers into other code.

## Settings (`er_settings`)

| Setting | Value | Meaning |
| --- | --- | --- |
| `timezone` | Asia/Kolkata | All times are India time |
| `meetingMinutes` / `prepMinutes` / `blockMinutes` | 30 / 15 / 45 | Call, buffer, and the time one booking takes |
| `startStepMinutes` | 15 | A start time every 15 minutes |
| `holdMinutes` | 15 | How long a payment holds its slot |
| `bookingDaysAhead` | 30 | Today up to 30 days ahead |
| `feeRupees` | 800 | Always read on the server |

## Starting hours (changed in the admin, Schedule)

| Day | Hours |
| --- | --- |
| Monday to Thursday | 11:30 AM–2:00 PM, 3:30 PM–5:30 PM, 8:30 PM–9:30 PM |
| Friday | Closed |
| Saturday | 11:30 AM–2:30 PM |
| Sunday | 11:30 AM–1:00 PM |

## Rules

1. The last start is 30 minutes before closing; the 45-minute block may run 15 minutes past it.
2. Blocks may touch but not overlap: after a 12:00 booking, 12:45 is free and 12:30 is not.
3. Confirmed, finalizing and completed bookings take a slot, and so does a live hold. Cancelled and expired ones free it.
4. Past times, hidden slots and dates outside the window cannot be booked.
5. The API checks again at payment, so an old screen cannot double-book. `slotError` returns `invalid-date`, `not-offered`, `out-of-window`, `past` or `taken` (409; the rest are 400).
6. The admin follows the same rules but may record past appointments. An edit that keeps its own date and time always saves.

## Booking steps in code

1. `GET /api/slots`: the open times.
2. `POST /api/appointments`: checks the slot, holds it in one locked database step (two visitors can never hold the same slot) and creates the Razorpay order. The booking is saved with the order.
3. `POST /api/appointments/release`: frees the slot when payment is closed or fails.
4. `POST /api/payments/verify` (or the Razorpay webhook): checks the signature, then `confirmPaidBooking` saves the lead and the appointment from the booking stored with the order, never from the browser.
5. `submitQuestionnaireAction`: saves the answers once, creates the Meet link and sends the messages.

| Situation | What happens |
| --- | --- |
| Payment closed or failed, or order not created | Slot freed, message shown |
| Signature check failed | No appointment; message with the payment id |
| Paid, but someone else has the slot | No appointment; the customer sees a message with the payment id, and the team gets a "Paid, but not booked" email |
| Payment arrives after the slot was freed | Booked if the slot is still free, else as above. The booking details stay 7 days for this |
| Payment for an order this site did not create | Ignored, with a log line |
| Same payment confirmed twice | One appointment |
| Questionnaire submitted twice, even at the same moment | The first answers stay and the messages go out once |
| Meet link fails | Nothing saved; the customer can submit again |
| `APPS_SCRIPT_URL` not set | Placeholder Meet link |

Checks: `bun test` (`tests/slots.test.ts` holds these rules).

Not built: admin screens for the settings, services and questions (edit them in Neon).
