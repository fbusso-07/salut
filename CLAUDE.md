# Salut — guide for AI agents

Group gifting of accessible-luxury experiences (US + Argentina). Next.js 16 · Supabase · Stripe (test) · OpenAI · Resend · Vercel.

Each feature has its own agent in `.claude/agents/`:

| Agent | Feature |
|---|---|
| `design` | Look, navigation, marketing pages |
| `catalog` | Experiences, gifts, levels, people pricing |
| `payments` | Creating a group gift, Stripe payments, vouchers |
| `surprise` | Recipient page, claim code, booking, ticket, email delivery |
| `venue` | My account, Settings, Venue panel |
| `concierge` | AI quiz with OpenAI |
| `social` | Profiles, wishlist, birthday reminders, Moments, member levels |

Shared rules: never put secret keys in code; re-read prices on the server; keep Row Level Security on every table; wrap data reads in `<Suspense>`; check with `npx tsc --noEmit`, `npm run lint`, `npm test`.

@AGENTS.md
