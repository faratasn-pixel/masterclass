import assert from "node:assert/strict";
import test from "node:test";
import { formatContactsCsv } from "../app/gestion-offre/contacts.csv/format.ts";

const header = "\uFEFFAdresse e-mail;Date de collecte (UTC)\r\n";
const capturedAt = "2026-12-06T11:00:00.000Z";

async function* contacts(emails) {
  for (const email of emails) yield { email, capturedAt };
}

test("l’export vide fournit les en-têtes en UTF-8 pour Excel", async () => {
  assert.equal(await formatContactsCsv(contacts([])), header);
});

test("l’export protège les cellules de formule et conserve les données textuelles", async () => {
  const emails = ["nom+tag@example.org", "+tag@example.org", "-tag@example.org", "=tag@example.org", 'nom;"alias"@example.org'];
  const expectedCells = ['"nom+tag@example.org"', '"\'+tag@example.org"', '"\'-tag@example.org"', '"\'=tag@example.org"', '"nom;""alias""@example.org"'];
  const expectedRows = expectedCells.map(cell => cell + ';"' + capturedAt + '"\r\n');
  assert.equal(await formatContactsCsv(contacts(emails)), header + expectedRows.join(""));
});

test("une lecture incomplète interrompt la génération du CSV", async () => {
  async function* incomplete() {
    yield { email: "contact@example.org", capturedAt };
    throw new Error("Lecture interrompue");
  }
  await assert.rejects(formatContactsCsv(incomplete()), /Lecture interrompue/);
});
