# Database and Auth (Neon)

One Neon Postgres database. Admin users live in it too, through Neon Auth (`neon_auth."user"`).

## Setup on a new database

1. Neon Console → **Auth** → Enable Auth. Copy the Auth URL.
2. Set `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` (`openssl rand -base64 32`) and `ADMIN_EMAILS` in `.env.local`.
3. Run `bun run db:migrate`. It runs `db/migrations/001_initial.sql`, which builds everything. Do not paste the file into the Neon SQL Editor; it can fail there.
4. Open `/admin/signup` and sign up with an email from `ADMIN_EMAILS`.

| File | Use |
| --- | --- |
| `001_initial.sql` | Tables, triggers and starting rows |
| `002_dashboard_seed.sql` | Sample leads and appointments. **Never on the live database.** Payment ids start with `pay_seed_` |
| `003_…`, `004_…` | Only for a database made before `payment_status` existed |

Run one file with `bun run db:migrate db/migrations/<file>`.

If old sample bookings are dated in the future, run: `update er_appointments set created_at = least(created_at, now()), paid_at = least(paid_at, now()) where created_at > now() or paid_at > now();`

## Tables

| Table | Holds |
| --- | --- |
| `er_profiles` | Admin profile; `id` is the Neon Auth user id |
| `er_settings` | One row: call length, buffer, hold time, booking window, fee (the notification columns are not used) |
| `er_schedule_slots` | Working hours per weekday (no rows means closed) |
| `er_services` | Services a booking can choose |
| `er_questions` | The questionnaire, in order |
| `er_leads` | People who booked or were added by the admin |
| `er_appointments` | One consultation: date, time, service, status, Meet link, payment, questionnaire answers; `lead_id` → `er_leads` |
| `er_slot_holds` | A slot kept for 15 minutes during payment |
| `er_hidden_slots` | Start times hidden from the website |
| `er_todos` | The dashboard to-do list |

- **`payment_status`:** `paid` (₹800 received), `due` (added by the admin before payment) or `refunded`. `paid_at` is set when first paid, kept on refund, cleared when set back to due.
- **Revenue** on the dashboard is paid appointments × the fee, by `paid_at`. A cancelled one counts until it is marked refunded.
- **Answers** are stored as `[{ "key": "primary_goal", "answer": "…" }]`, with the key from `er_questions`.

## In the code

- `db()` in `services/database.ts` is the only database client.
- Each admin page loads its own data on the server (`features/admin/services/adminQueries.ts`). A change saves through a server action, and the page then shows the saved data.
- `proxy.ts` sends signed-out visitors to `/admin/login`; the admin layout and every admin action check `ADMIN_EMAILS` again.
