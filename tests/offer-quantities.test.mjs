import assert from "node:assert/strict";
import test from "node:test";
import { resolveQuantities } from "../app/lib/offer-quantities.ts";

const published = { capacity: 100, available: 91 };

test("modifier les places disponibles garde le total ou l’agrandit si nécessaire", () => {
  assert.deepEqual(resolveQuantities(published, { capacity: "100", available: "17" }), { capacity: 100, available: 17 });
  assert.deepEqual(resolveQuantities(published, { capacity: "100", available: "0" }), { capacity: 100, available: 0 });
  assert.deepEqual(resolveQuantities(published, { capacity: "100", available: "1 200" }), { capacity: 1200, available: 1200 });
});

test("modifier seulement le total tient compte des neuf places déjà prises", () => {
  assert.deepEqual(resolveQuantities(published, { capacity: "35", available: "91" }), { capacity: 35, available: 26 });
  assert.deepEqual(resolveQuantities(published, { capacity: "5", available: "91" }), { capacity: 5, available: 0 });
});

test("deux quantités modifiées ensemble conservent les valeurs explicitement saisies", () => {
  assert.deepEqual(resolveQuantities(published, { capacity: "35", available: "20" }), { capacity: 35, available: 20 });
  assert.ok(resolveQuantities(published, { capacity: "35", available: "39" }).errors.available);
});

test("chaque champ signale les saisies invalides", () => {
  for (const capacity of ["", "0", "-5", "2.3", "1 00", "1e2", "1 000 001"]) {
    assert.ok(resolveQuantities(published, { capacity, available: "20" }).errors.capacity, capacity);
  }
  for (const available of ["", "cent", "-1", "2,5", "1000001"]) {
    assert.ok(resolveQuantities(published, { capacity: "100", available }).errors.available, available);
  }
});
