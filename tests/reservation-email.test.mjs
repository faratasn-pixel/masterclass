import assert from "node:assert/strict";
import test from "node:test";
import { normalizeReservationEmail } from "../app/lib/reservation-email.ts";

test("normalise les espaces et la casse en conservant les alias de messagerie", () => {
  assert.equal(normalizeReservationEmail("  Awa.Fall+Cours@Exemple.SN "), "awa.fall+cours@exemple.sn");
  assert.equal(normalizeReservationEmail("l'eleve@exemple.ci"), "l'eleve@exemple.ci");
});

test("refuse les adresses incomplètes, multiples ou hors limites", () => {
  const invalid = [null, 42, {}, "", " @ ", "adresse", "@exemple.sn", "awa@", "awa b@exemple.sn",
    "awa@@exemple.sn", "awa..fall@exemple.sn", "awa@-exemple.sn", "awa@exemple..sn",
    "awa@exemple.sn,autre@exemple.sn", "awa\n@exemple.sn",
    `${"a".repeat(65)}@exemple.sn`, `awa@${"a".repeat(64)}.sn`,
    `${"a".repeat(64)}@${Array(4).fill("b".repeat(63)).join(".")}`];
  for (const value of invalid) assert.equal(normalizeReservationEmail(value), null);
});
