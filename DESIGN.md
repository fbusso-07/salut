# Salut — Design Document

**Gifted together.** Group gifting of accessible-luxury experiences and premium gifts, in the US and Argentina.

- **Student:** Franco Busso (individual project)
- **Live app:** https://salut-beta.vercel.app
- **Code:** https://github.com/fbusso-07/salut

---

## 1. The problem

When friends want to give someone something special, like a spa day, a chef's table or a balloon flight, no one can pay for it alone. So a group gift starts, and it usually goes wrong:

- **Someone has to chase everyone for money.** One friend pays up front, then spends weeks asking for transfers on WhatsApp. Some never pay.
- **The money and the gift are separate.** Group-collection apps (GroupTogether, Cheddar Up, a WhatsApp "vaquita") collect money but don't buy anything. Experience-box companies (Bigbox, Virgin Experience Gifts) sell the gift, but only to one payer.
- **Vouchers disappoint.** A generic voucher often ends unused or with no available dates: in a Which? survey, about two out of three voucher users reported a problem.
- **Nobody agrees on what to give**, and the person who receives it doesn't get to choose a date or change it.

## 2. Customers

| Who | What they want | What they pay |
|---|---|---|
| **Organizer** (the friend who starts the gift) | Pick something special, share one link, stop chasing people | Nothing |
| **Contributors** (the friends) | Chip in quickly from their phone, without creating an account | Their part of the gift |
| **Recipient** (the person being celebrated) | A real experience on a date that works for them, with the option to change it | Nothing |
| **Venues** (spas, restaurants, wineries, experiences) | New groups of customers with prepaid bookings | A commission per gift sold |

Market: people 22–45 in the US and Argentina who celebrate birthdays, weddings, farewells and team milestones in groups. Salut is **accessible luxury**: a US$300 spa day is only about US$30 each when 10 friends chip in. As a reference, Bigbox sold about 320,000 experiences a year in Argentina, all to single payers.

## 3. What Salut does

**What makes it different.** Group-collection apps collect money but buy nothing; experience companies sell the gift but only to one payer. Salut joins both: friends pool money for **one concrete luxury experience with a real date**, vote while they pay, and the money is protected by the **Salut Guarantee** (automatic refund if the gift doesn't happen). I didn't find another product that combines all of this.

**Only luxury: the Salut Standard.** Every gift passes the same rules before it's listed (page `/standard`): experiences are private, all-inclusive, reviewed before listing and the recipient picks the date; pieces to keep are handmade or from a named house and delivered to the door. No gift cards, crowded tours or mass-market products. Luxury in quality, accessible because friends give it together. The catalog has 43 gifts in New York, Buenos Aires and Mendoza, 11 of them in the top level, Prestige.

**For the organizer**
1. Choose a gift from the catalog (four levels: Brut, Réserve, Grand Cru, Prestige), search it (suggestions appear while typing), filter it (city, type, occasion, price per person, people), or ask the **AI Concierge**.
2. Pick how many people will enjoy it (the price adjusts per person) and up to two alternatives for friends to vote on.
3. Set a deadline (60 days at most, so friends' money isn't held for long) and share one link on WhatsApp. Salut sends the reminders.
4. Don't know the recipient's email? Choose "I'll give it to them": Salut makes a printable card with a QR code, the recipient types their own email, and the organizer confirms it before the gift unlocks.

**For friends who chip in**
- Open the link, see the gift and the progress bar, choose an amount (suggested, or any amount from half of it), vote, and pay on Stripe's secure checkout page, then come back to the gift page with a thank-you (an embedded version that keeps Stripe's form inside the gift page is already built and turns on with one setting). **No account needed.**

**When the goal is reached**
- Salut issues a voucher with the winning option. Any extra money becomes credit at the same venue.
- On the chosen day, Salut emails the recipient the surprise link, and reminds the organizer to send it on WhatsApp with one tap.

**For the recipient**
- A surprise page: who it's from (never how much each person paid), book a date, change the group size or the experience at the same venue (paying only the difference, or keeping credit), and download a **PDF ticket** with a QR code and a Google Maps link.
- **Only the real recipient can use it:** they claim it with a 6-digit code sent to their email, and the venue checks their ID.

**Light social layer**
- A public profile with birthday and **wishlist**. Anyone can tap "Remind me" (just an email), and Salut reminds them two weeks before the birthday.
- **Moments:** after the experience, the recipient can share a photo, and they choose who sees it.
- **Member levels** (Invité, Habitué, Maison) based on gifts organized, with perks offered and paid by venues.

**For venues**
- A free Venue panel: check a code at the door, see bookings, publish, edit or pause gifts, upload photos, set member perks, and see what people asked the AI for but couldn't find (unmet demand).

### The AI feature (OpenAI)
The **Concierge** quiz asks about the person (who they are to you, what they love, the country, how many friends chip in and the budget per person) and asks OpenAI to recommend **3 items from Salut's real catalog**, each with a one-sentence reason. A strict JSON schema makes it pick only real catalog items, so it can't invent gifts. When someone wants something Salut doesn't offer, the AI says so honestly, and that wish is saved as **demand data for venues**.

## 4. How it is built

| Requirement | How |
|---|---|
| Next.js | Next.js 16, App Router, server actions, route handlers |
| Supabase database | Postgres with 42 migrations; Row Level Security on every table |
| Supabase Storage | Venue photos, recipient photos, Moments photos |
| Google OAuth | Supabase Auth with Google (organizers, venues, profiles) |
| Stripe (test mode) | Stripe Checkout for contributions and upgrades (embedded mode built in, off by default), automatic refunds (Salut Guarantee); a signed webhook closes the gift |
| OpenAI | AI Concierge with structured output limited to the real catalog |
| Vercel | Auto-deploy from GitHub, daily Cron job, Web Analytics |
| GitHub | Repository with CI |

**Quality and security, the way larger companies work, using only free tools:**
- **Security:** prices are always recalculated on the server; Stripe webhooks are signature-checked; secret keys live only in Vercel; the recipient's email is hidden from the public API; claim codes and cookies are stored only as hashes.
- **Tests:** 32 automatic unit tests (money rules, filters, levels, birthdays, occasion texts), 13 database security checks, and a Playwright robot that every day opens all 71 public pages on desktop and phone (errors, broken images, broken links, layout) and walks the key flows up to Stripe's payment form, without paying.
- **Speed and accessibility (Lighthouse, mobile):** performance 90–99, accessibility 100, best practices 100.
- **CI:** GitHub Actions runs type checks, lint, tests and a production build on every push.
- **Monitoring:** every server error is saved (with secret links masked) and emailed at most once an hour.
- **Feature agents:** each part of the app has its own AI agent with its own rules (`.claude/agents/`: design, catalog, payments, surprise, venue, concierge, social).

## 5. How Salut makes money

1. **Commission on experiences: 15%** of each funded gift, paid by the venue (like a booking platform). Salut never holds money for long: it's a single prepaid booking.
2. **Commission on premium gifts: 12%** (watches, leather goods, cashmere, champagne).
3. **Salut Pro for venues** (from month 3): US$49 a month in the US, US$29 in Argentina, for featured placement, demand insights from the AI and member-perk campaigns. The basic tools stay free forever, so venues keep using the panel.
4. **Extra value with no extra cost to Salut:** member perks are paid by venues, and leftover credit brings customers back to the same venue.

**Why it can grow without paid ads:** every gift reaches 10 or more people who see the product working ("el lazo"). Wishlists and birthday reminders turn contributors into future organizers. I re-ran my 6-month simulation (Monte Carlo, 1,000 runs, no salaries) with the real app: the real catalog prices, Stripe fees and real fixed costs. Salut was profitable in 100% of runs, with a median of about **US$16,500 in the US** (US$9,700–24,500) and **US$6,300 in Argentina** (US$3,600–9,600). Argentina is lower because prices there are lower. These results depend on my own assumptions.

## 6. Future plans

1. **Mercado Pago for Argentina.** Stripe doesn't support Argentine businesses, so the real launch there needs Mercado Pago (installments, cash, bank transfer). Same flow, different payment provider.
2. **Salut for Companies.** HR teams pay for team gifts, farewells and work anniversaries with one invoice. Bigger tickets, and recurring.
3. **Mobile app** with push notifications for reminders and "your gift is funded", plus Apple and Google Pay.
4. **Spanish version and more cities** (Spanish for Argentina first, then Mexico, Spain and Miami).
5. **Real social proof:** photos of real people enjoying each gift and verified reviews (the review system is built: only people who lived the gift can write one), which need real customers.
6. **Running it as a real business:** own email domain (maisonsalut.com), legal terms reviewed by a lawyer, a separate staging database, and real verified venues. These cost money, so they were left out of the class project.

## 7. Known limits of this version

- Payments are in Stripe **test mode** (card 4242 4242 4242 4242).
- Venues, addresses and phones are **sample data**.
- Without its own email domain, Resend only delivers emails to the account owner's address.
