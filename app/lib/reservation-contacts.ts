import "server-only";

import { createHash } from "node:crypto";
import { get, head, list, put } from "@vercel/blob";
import { getLocalDatabase } from "./local-database";
import { listNeonContacts, readNeonContacts, saveNeonContacts, type ReservationContact } from "./neon-reservation-contacts";
import { normalizeReservationEmail } from "./reservation-email";

function contactPrefix() {
  const environment = process.env.VERCEL_ENV === "production" ? "production" : "preview";
  return `reservation-contacts/${environment}/`;
}

export async function captureReservationEmail(email: string): Promise<void> {
  const capturedAt = new Date().toISOString();
  if (process.env.DATABASE_URL) {
    await saveNeonContacts([{ email, capturedAt }]);
    return;
  }
  if (process.env.VERCEL !== "1") {
    const database = await getLocalDatabase();
    database.prepare(`
      INSERT INTO reservation_contacts (email, captured_at) VALUES (?, ?)
      ON CONFLICT (email) DO NOTHING
    `).run(email, capturedAt);
    return;
  }

  const digest = createHash("sha256").update(email).digest("hex");
  const pathname = `${contactPrefix()}${digest}.json`;
  try {
    await put(pathname, JSON.stringify({ email, capturedAt }), {
      access: "private", addRandomSuffix: false, allowOverwrite: false, contentType: "application/json",
    });
  } catch (error) {
    // A retry can reach an existing contact or a write whose acknowledgement was lost.
    const existing = await head(pathname).catch(() => null);
    if (existing?.pathname !== pathname) throw error;
  }
}

async function readContactBlob(pathname: string): Promise<ReservationContact> {
  const result = await get(pathname, { access: "private", useCache: false });
  if (result?.statusCode !== 200) throw new Error("Contact de réservation indisponible.");
  const contact = await new Response(result.stream).json();
  if (!contact || typeof contact.email !== "string" || normalizeReservationEmail(contact.email) !== contact.email ||
      typeof contact.capturedAt !== "string" || !Number.isFinite(Date.parse(contact.capturedAt))) {
    throw new Error("Contact de réservation invalide.");
  }
  return { email: contact.email, capturedAt: contact.capturedAt };
}

async function* listLegacyContacts(skip = 0): AsyncGenerator<ReservationContact> {
  if (process.env.VERCEL !== "1") {
    const database = await getLocalDatabase();
    const contacts = database.prepare("SELECT email, captured_at FROM reservation_contacts ORDER BY captured_at DESC, email LIMIT -1 OFFSET ?");
    for (const row of contacts.iterate(skip)) {
      yield { email: String(row.email), capturedAt: String(row.captured_at) };
    }
    return;
  }

  const prefix = contactPrefix();
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 16 });
    const files = page.blobs.filter(blob => blob.pathname.endsWith(".json"));
    const remaining = files.slice(skip);
    skip = Math.max(0, skip - files.length);
    yield* await Promise.all(remaining.map(blob => readContactBlob(blob.pathname)));
    cursor = page.cursor;
  } while (cursor);
}

export async function* listReservationContacts(): AsyncGenerator<ReservationContact> {
  yield* process.env.DATABASE_URL ? listNeonContacts() : listLegacyContacts();
}

export async function readReservationContactsPage(cursor?: string) {
  const limit = 25;
  const parsed = Number(cursor);
  const offset = Number.isSafeInteger(parsed) && parsed >= 0 && parsed <= Number.MAX_SAFE_INTEGER - limit ? parsed : 0;
  let contacts: ReservationContact[];
  if (process.env.DATABASE_URL) {
    contacts = await readNeonContacts(offset, limit + 1);
  } else {
    contacts = [];
    for await (const contact of listLegacyContacts(offset)) {
      contacts.push(contact);
      if (contacts.length > limit) break;
    }
  }
  return {
    contacts: contacts.slice(0, limit),
    nextCursor: contacts.length > limit ? String(offset + limit) : null,
    previousCursor: offset > 0 ? String(Math.max(0, offset - limit)) : null,
  };
}

export async function importLegacyReservationContacts(): Promise<void> {
  if (!process.env.DATABASE_URL) throw new Error("La connexion à Neon est absente.");
  let batch: ReservationContact[] = [];
  for await (const contact of listLegacyContacts()) {
    batch.push(contact);
    if (batch.length === 100) {
      await saveNeonContacts(batch);
      batch = [];
    }
  }
  await saveNeonContacts(batch);
}
