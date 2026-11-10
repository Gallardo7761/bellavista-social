import test from "node:test";
import assert from "node:assert/strict";
import { isoDay, timeAgo } from "@/lib/dates.js";
import { initials, normalize, plural } from "@/lib/text.js";

test("iniciales de un nombre", () => {
  assert.equal(initials("Ana García"), "AG");
});

test("plural en español", () => {
  assert.equal(plural(1, "vecino la apoya", "vecinos la apoyan"), "1 vecino la apoya");
  assert.equal(plural(3, "vecino la apoya", "vecinos la apoyan"), "3 vecinos la apoyan");
});

test("normalizar quita tildes y mayúsculas", () => {
  assert.equal(normalize("Velá de BELLAVISTA"), "vela de bellavista");
});

test("hace cuánto", () => {
  const now = Date.parse("2026-11-10T12:00:00Z");
  assert.equal(timeAgo(now - 30_000, now), "Ahora mismo");
  assert.equal(timeAgo(now - 5 * 60_000, now), "Hace 5 min");
  assert.equal(timeAgo(now - 3 * 3_600_000, now), "Hace 3 h");
});

test("día en formato ISO", () => {
  assert.equal(isoDay(new Date(2026, 0, 5)), "2026-01-05");
});
