// Automatic tests for the money rules. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { canChoosePeople, clampGuests, priceForGuests, type Sizable } from "../src/lib/catalog";
import { amountChips, minContributionCents, newGiftSlug, suggestedCents } from "../src/lib/gifts";
import { newBookingRef, wallTimeToIso, formatBooking } from "../src/lib/booking";

// Polo day: US$750 for 4 people, US$190 per extra person, 1 to 12 people
const polo: Sizable = { kind: "experience", price_cents: 75000, guests: 4, price_per_person_cents: 19000, min_guests: 1, max_guests: 12 };
const watch: Sizable = { kind: "product", price_cents: 190000, guests: 1, price_per_person_cents: null, min_guests: 1, max_guests: 1 };

test("price for the base number of people is the listed price", () => {
  assert.equal(priceForGuests(polo, 4), 75000);
});

test("each extra person adds the price per person", () => {
  assert.equal(priceForGuests(polo, 6), 75000 + 2 * 19000);
});

test("fewer people costs less", () => {
  assert.equal(priceForGuests(polo, 2), 75000 - 2 * 19000);
});

test("people are kept between the venue's minimum and maximum", () => {
  assert.equal(clampGuests(polo, 0), 1);
  assert.equal(clampGuests(polo, 50), 12);
  assert.equal(priceForGuests(polo, 50), priceForGuests(polo, 12));
});

test("products have a fixed price and no people selector", () => {
  assert.equal(canChoosePeople(watch), false);
  assert.equal(priceForGuests(watch, 5), 190000);
});

test("a price never goes below US$5", () => {
  const cheap: Sizable = { kind: "experience", price_cents: 6000, guests: 2, price_per_person_cents: 5000, min_guests: 1, max_guests: 4 };
  assert.ok(priceForGuests(cheap, 1) >= 500);
});

test("suggested amount splits the goal and rounds up to whole dollars", () => {
  assert.equal(suggestedCents(75000, 10), 7500);
  assert.equal(suggestedCents(10000, 3), 3400);
});

test("amount chips: suggestion, a bit more, and double", () => {
  assert.deepEqual(amountChips(75000, 10), [7500, 11500, 15000]);
});

test("minimum contribution is half the suggestion, never under US$5", () => {
  assert.equal(minContributionCents(75000, 10), 3800);
  assert.equal(minContributionCents(2000, 10), 500);
});

test("overshoot becomes credit: raised minus the gift's price", () => {
  const raised = 79000;
  assert.equal(Math.max(0, raised - priceForGuests(polo, 4)), 4000);
});

test("gift links are 8 characters without look-alike letters", () => {
  for (let i = 0; i < 200; i++) assert.match(newGiftSlug(), /^[a-km-np-z2-9]{8}$/);
});

test("booking numbers look like BK-XXXXXX", () => {
  assert.match(newBookingRef(), /^BK-[A-Z2-9]{6}$/);
});

test("the booking time shown is the time the person chose", () => {
  const iso = wallTimeToIso("2026-12-31T20:30")!.toISOString();
  assert.match(formatBooking(iso), /December 31, 2026 at 8:30\s?PM/);
});
