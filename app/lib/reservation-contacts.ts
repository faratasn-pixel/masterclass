import "server-only";

import { get, list } from "@vercel/blob";
import { openLocalContactArchive } from "./local-database";
import { listNeonContacts, readNeonContacts, type ReservationContact } from "./neon-reservation-contacts";
import { normalizeReservationEmail } from "./reservation-email";

function contactPrefix() {
  const environment = process.env.VERCEL_ENV === "production" ? "production" : "preview";
  return `reservation-contacts/${environment}/`;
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
    const database = await openLocalContactArchive();
    if (!database) return;
    try {
      if (!database.prepare("SELECT 1 FROM sqlite_schema WHERE type = 'table' AND name = 'reservation_contacts'").get()) return;
      const contacts = database.prepare("SELECT email, captured_at FROM reservation_contacts ORDER BY captured_at DESC, email LIMIT -1 OFFSET ?");
      for (const row of contacts.iterate(skip)) {
        yield { email: String(row.email), capturedAt: String(row.captured_at) };
      }
    } finally {
      database.close();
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

export async function* listReservationContacts(legacy = false): AsyncGenerator<ReservationContact> {
  yield* process.env.DATABASE_URL && !legacy ? listNeonContacts() : listLegacyContacts();
}

export async function readReservationContactsPage(cursor?: string, legacy = false) {
  const limit = 25;
  const parsed = Number(cursor);
  const offset = Number.isSafeInteger(parsed) && parsed >= 0 && parsed <= Number.MAX_SAFE_INTEGER - limit ? parsed : 0;
  let contacts: ReservationContact[];
  if (process.env.DATABASE_URL && !legacy) {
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
