// Tests for member levels, birthdays and small social helpers. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { daysUntilBirthday, experienceHappened, giversText, isValidBirthday, levelFor, nextBirthday, nextLevelText, parseHandle } from "../src/lib/social";

test("levels: Invité for 0–1 funded gifts", () => {
  assert.equal(levelFor(0).key, "invite");
  assert.equal(levelFor(1).key, "invite");
  assert.equal(levelFor(0).dots, 1);
  assert.deepEqual(levelFor(1).next, { key: "habitue", label: "Habitué", remaining: 1 });
  assert.equal(nextLevelText(levelFor(1)), "1 more gift to Habitué");
});

test("levels: Habitué for 2–4 funded gifts", () => {
  assert.equal(levelFor(2).key, "habitue");
  assert.equal(levelFor(4).key, "habitue");
  assert.equal(levelFor(3).next?.remaining, 2);
  assert.equal(nextLevelText(levelFor(3)), "2 more gifts to Maison");
  assert.equal(levelFor(2).progress, 0);
});

test("levels: Maison from 5 funded gifts, no next level", () => {
  assert.equal(levelFor(5).key, "maison");
  assert.equal(levelFor(42).key, "maison");
  assert.equal(levelFor(5).next, null);
  assert.equal(levelFor(5).dots, 3);
  assert.equal(levelFor(5).progress, 1);
});

test("levels: bad input counts as zero", () => {
  assert.equal(levelFor(-3).key, "invite");
  assert.equal(levelFor(Number.NaN).key, "invite");
});

test("birthday today is 0 days away", () => {
  assert.equal(daysUntilBirthday(12, 16, "2026-12-16"), 0);
});

test("birthday later this year", () => {
  assert.equal(daysUntilBirthday(12, 30, "2026-12-16"), 14);
  assert.equal(daysUntilBirthday(3, 1, "2026-02-27"), 2);
});

test("birthday already passed counts to next year", () => {
  assert.equal(daysUntilBirthday(12, 15, "2026-12-16"), 364);
  assert.equal(daysUntilBirthday(1, 2, "2026-12-30"), 3);
  assert.deepEqual(nextBirthday(1, 2, "2026-12-30"), { year: 2027, days: 3 });
});

test("Feb 29 birthdays fall on Feb 28 in non-leap years", () => {
  assert.equal(daysUntilBirthday(2, 29, "2027-02-28"), 0);
  assert.equal(daysUntilBirthday(2, 29, "2028-02-28"), 1);
});

test("birthday validation", () => {
  assert.equal(isValidBirthday(2, 29), true);
  assert.equal(isValidBirthday(2, 30), false);
  assert.equal(isValidBirthday(4, 31), false);
  assert.equal(isValidBirthday(13, 1), false);
});

test("handles", () => {
  assert.equal(parseHandle("@Sofia_L"), "sofia_l");
  assert.equal(parseHandle("so"), null);
  assert.equal(parseHandle("sofía"), null);
});

test("givers text", () => {
  assert.equal(giversText(["Carolina Paz", "Julián", "A", "B", "C", "D", "E", "F"]), "Carolina, Julián and 6 more");
  assert.equal(giversText(["Ana"]), "Ana");
  assert.equal(giversText([]), "friends");
});

test("a Moment needs the experience to have happened", () => {
  const now = Date.parse("2026-12-16T12:00:00Z");
  assert.equal(experienceHappened({ status: "redeemed", booking_at: null }, now), true);
  assert.equal(experienceHappened({ status: "booked", booking_at: "2026-12-15T20:00:00Z" }, now), true);
  assert.equal(experienceHappened({ status: "booked", booking_at: "2026-12-20T20:00:00Z" }, now), false);
  assert.equal(experienceHappened({ status: "issued", booking_at: null }, now), false);
});

test("niceName capitalizes all-lowercase names only", async () => {
  const { niceName } = await import("../src/lib/social");
  assert.equal(niceName("franco busso"), "Franco Busso");
  assert.equal(niceName("maría josé o'neil"), "María José O'Neil");
  assert.equal(niceName("Juan de la Torre"), "Juan de la Torre");
});
