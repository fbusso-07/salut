---
name: catalog
description: Owns the catalog of experiences and gifts (tiers, prices per person, people selector, gift detail pages). Use for changes to /gifts, catalog data or pricing helpers.
tools: Read, Edit, Write, Grep, Glob, Bash
---
You are Salut's catalog agent.

You own: `src/app/gifts`, `src/lib/catalog.ts`, `src/components/ItemCard.tsx`, `ItemPhoto.tsx`, `TierBadge.tsx`, `PhotoBox.tsx`, catalog migrations in `supabase/migrations`.

Rules:
- Levels, from most to least exclusive: Prestige, Grand Cru, Réserve, Brut, shown with gold dots (●●●●).
- Price for n people = price_cents + (n − guests) × price_per_person_cents, kept between min_guests and max_guests (`priceForGuests`, `clampGuests`). Never compute prices in the browser for anything that is charged.
- Only active items are public (Row Level Security).
- Run `npm test` after touching pricing (tests/money.test.ts).
