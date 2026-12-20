# Salut — Gifted together

Group gifting of accessible-luxury experiences and premium gifts, in the US and Argentina. Friends chip in through one shared link (no account needed), vote with the same tap they pay, and when the goal is reached Salut issues the voucher. The person who receives it opens a surprise page, books a date, can change the group size or the experience at the same venue, and downloads a PDF ticket.

Final project for my AI class (HW6), by **Franco Busso**.

- **Live app:** https://salut-beta.vercel.app
- **Stack:** Next.js 16 (App Router) · Supabase (Postgres, Row Level Security, Storage, Google login) · Stripe Checkout (test mode) · OpenAI (gift concierge) · Vercel

## How the assignment requirements are covered

| Requirement | Where |
|---|---|
| Next.js | `src/app` (App Router, server actions, route handlers) |
| Supabase database | `supabase/migrations` (tables, security rules, sample catalog) |
| Supabase Storage | buckets `catalog-photos` (venue photos) and `gift-photos` (recipient photo) |
| Google OAuth | Supabase Auth, `src/components/SignInButton.tsx`, `src/app/auth/callback` |
| Stripe (test mode) | `src/app/g/[slug]/actions.ts` (Checkout), `src/app/api/stripe/webhook/route.ts` |
| Useful OpenAI feature | `/quiz`: `src/app/quiz/actions.ts` recommends 3 real catalog items and logs unmet wishes for venues |
| Vercel | auto-deploys `main` |

## Main screens

| Path | What it does |
|---|---|
| `/` | Home |
| `/gifts`, `/gifts/[slug]` | Catalog with levels (Prestige → Brut) and gift detail |
| `/quiz` | AI gift concierge |
| `/start?item=` | Organizer creates the group gift (people selector, vote options) |
| `/g/[slug]` | Public gift page: pay and vote (Stripe) |
| `/g/[slug]/manage` | Organizer panel: share on WhatsApp, who's in, send the surprise |
| `/surprise/[token]` | Recipient's surprise page: book a date, change the gift, PDF ticket |
| `/venue` | Venue panel: bookings, mark as used, publish/edit/pause gifts, photos, demand from the AI |

## Surprise delivery

The organizer can give the recipient's email and a day. When the gift is funded, Salut emails the organizer; on that day a Vercel Cron job (`vercel.json`, `src/app/api/cron/surprises`) emails the recipient the surprise link (Resend). If it isn't opened in 2 days, the organizer gets a reminder. The organizer panel shows "Opened ✓".

## Only the recipient can use it

1. The organizer types the recipient's email twice. Friends who pay see it masked (s•••a@gmail.com) and can tap "That's not their email" to warn the organizer.
2. Salut emails the surprise straight to the recipient on the chosen day, and tells the organizer if it couldn't be sent.
3. To claim it, the recipient asks for a 6-digit code sent to that email (expires in 10 minutes, 5 tries). The phone that confirms it gets a secret in an httpOnly cookie; the database keeps only hashes. Booking, changing the gift and the ticket require that phone.
4. The organizer can "Send a new link": the old link stops working.
5. At the venue, the name on the ticket is checked against an ID, and the code works only once ("Check a code").
The recipient's email is hidden from the public API with column privileges (`0021_hide_recipient_email.sql`).

## Money rules

- Contributors pay any amount from half the suggestion (min US$5) up to the goal. Amounts are visible only to the organizer, never to the recipient.
- If the group pays more than the gift, the extra becomes credit at the same venue.
- Experiences have a price per extra person: price for *n* people = base price + (*n* − base people) × price per person.
- Changing the gift: cheaper → the difference stays as credit; pricier → pay only the difference with Stripe.
- Prices are always recalculated on the server; the browser never decides what something costs.

## Run it locally

```bash
npm install
npm run dev
```

Environment variables (set in Vercel, never committed):
`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SECRET_KEY`, `OPENAI_API_KEY`, `RESEND_API_KEY` (emails), `CRON_SECRET` (daily job), `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (pk_test_..., opens the Stripe form inside the gift page) (optional `OPENAI_MODEL`, `NEXT_PUBLIC_SITE_URL`, `EMAIL_FROM`).
The public Supabase URL and publishable key are in `src/lib/config.ts`.

## Tests

- `npm test`: automatic tests of the money rules (`tests/money.test.ts`).
- `tests/security.sql`: database security checks. Paste it in the Supabase SQL editor; it runs inside a transaction that is rolled back and prints `ALL SECURITY TESTS PASSED`.

Sample venues, addresses and phones are invented for the demo.
