# WhatsApp setup (Kapso and Meta)

How the site sends WhatsApp, which numbers and accounts it uses, and how to connect the live number. Progress: `tasks.md`, section 1. Wording and code: `messages.md`.

## How it works

```
Booking / contact form → services/whatsapp.ts → Kapso → Meta → customer or team
Mukta reads and replies → WhatsApp Business app and/or inbox.kapso.ai
```

- Decided 14 Dec 2026: **Kapso with coexistence**. +91 96398 77483 stays on the WhatsApp Business app and is also connected to Kapso.
- The site only sends templates. It has no WhatsApp inbox, webhook or tables of its own.
- If WhatsApp fails or is not set up, the email still goes.

## Phone numbers

| Number | Who holds it | Used for |
| --- | --- | --- |
| +91 96398 77483 | Mukta (Eat Rrite, `BRAND.phone`) | Live sender, after the Kapso connect |
| +91 79938 96266 | Farhan | Team messages (`WHATSAPP_ADMIN_NUMBERS`) |
| +91 93913 60138 | Farhan | Test customer |
| +1 555-191-4889 | Meta's free test number | Old test sender |

## Meta IDs (portfolio "Mukta Patil")

| Item | ID |
| --- | --- |
| Business portfolio | `379403445981935` |
| App "Eat Rrite" (unpublished) | `4736717506546452` |
| System user `eatrrite-api` | `61597374170461` |
| Test phone number ID (still in `.env.local`) | `1541615122359080` |
| Test Messaging account (holds the templates) | `29573576805570734` |
| Test WhatsApp account | `1149846064458040` |
| Live phone number ID and Messaging account | Add here after the Kapso connect |

## Environment

| Name | Where to get it |
| --- | --- |
| `KAPSO_API_KEY` | Kapso → Integrations → API keys |
| `WHATSAPP_PHONE_NUMBER_ID` | Kapso → Phone numbers, after connecting |
| `WHATSAPP_ADMIN_NUMBERS` | Team mobiles with country code, no `+`, comma-separated |
| `WHATSAPP_TOKEN` | Meta system user `eatrrite-api`; only for the template copy script, only in `.env.local` |

## How to connect the live number

1. **Meta** (business.facebook.com, portfolio "Mukta Patil"): fill in Business info (legal name, address, phone, `https://www.eatrrite.com`), add a payment method, and check in Billing Hub that billing is in INR.
2. **Kapso** (app.kapso.ai): create the Eat Rrite project and an API key.
3. Kapso → Phone numbers → Connect new number → **WhatsApp Business App**. Sign in with a Facebook account that can open the portfolio, and enter +91 96398 77483.
4. Scan the QR code from the WhatsApp Business app on Mukta's phone. If Meta asks for an SMS or voice code instead, **stop**: that is the wrong path ([troubleshooting](https://docs.kapso.ai/docs/how-to/whatsapp/coexistence-troubleshooting)).
5. Choose whether to share old chats. This cannot be changed later.
6. Copy the new phone number ID into `.env.local` and Vercel, and both live IDs into the table above.
7. Copy the templates: `bun run whatsapp:templates 29573576805570734 <live Messaging account ID>`. The system user needs access to the live account. Wait until all 6 are Active.
8. Redeploy, invite Mukta in Kapso as `human_agent` (inbox only), then run the tests in `tasks.md`.

Never delete the WhatsApp Business app account, and never choose "Bring your own SIM" (it removes the number from the phone app).

## Cost

- Kapso Free: 2,000 messages a month, 1 number, inbox included ([pricing](https://kapso.com/pricing)).
- Meta: about ₹0.14 per message to India (third-party figure), so under ₹1 per booking.
