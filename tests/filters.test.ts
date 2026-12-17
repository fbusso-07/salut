import { test } from "node:test";
import assert from "node:assert/strict";
import { matches, parseFilters, countFilters, pricePerPerson } from "../src/lib/filters";

const tango = { kind: "experience" as const, category: "dining" as const, occasions: ["birthday"], city: "Buenos Aires", tier: "brut" as const, price_cents: 9000, guests: 2, min_guests: 1, max_guests: 8, title: "Private tango class and milonga", description: "A lesson in San Telmo" };
const robe = { ...tango, kind: "product" as const, category: "keep" as const, city: "New York", price_cents: 40000, guests: 1, min_guests: 1, max_guests: null, title: "Cashmere robe", description: "Soft" };

test("price per person splits experiences by guests, products count as one", () => {
  assert.equal(pricePerPerson(tango), 4500);
  assert.equal(pricePerPerson(robe), 40000);
});

test("filters combine and match the panel rules", () => {
  assert.ok(matches(tango, parseFilters({ city: "buenos-aires", price: "u75", people: "8" })));
  assert.ok(!matches(tango, parseFilters({ city: "new-york" })));
  assert.ok(!matches(robe, parseFilters({ people: "2" })), "people only applies to experiences");
  assert.ok(matches(robe, parseFilters({ price: "300p", type: "keep" })));
  assert.ok(matches(tango, parseFilters({ q: "tango telmo" })));
  assert.ok(!matches(tango, parseFilters({ q: "balloon" })));
});

test("bad values in the link are ignored and the count skips search text", () => {
  const f = parseFilters({ price: "free", people: "99", city: "paris", q: "wine", tier: "brut" });
  assert.deepEqual([f.price, f.people, f.city], [undefined, undefined, undefined]);
  assert.equal(countFilters(f), 1);
});
