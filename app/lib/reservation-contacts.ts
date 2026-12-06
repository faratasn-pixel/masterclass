import "server-only";

import { createHash } from "node:crypto";
import { get, head, list, put } from "@vercel/blob";
import { getLocalDatabase } from "./local-database";
import { normalizeReservationEmail } from "./reservation-email";

type ReservationContact = { email: string; capturedAt: string };

function contactPrefix() {
  const environment = process.env.VERCEL_ENV === "production" ? "production" : "preview";
  return `reservation-contacts/${environment}/`;
}

export async function captureReservationEmail(email: string): Promise<void> {
  const capturedAt = new Date().toISOString();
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

export async function* listReservationContacts(): AsyncGenerator<ReservationContact> {
  if (process.env.VERCEL !== "1") {
    const database = await getLocalDatabase();
    const contacts = database.prepare("SELECT email, captured_at FROM reservation_contacts ORDER BY email");
    for (const row of contacts.iterate()) {
      yield { email: String(row.email), capturedAt: String(row.captured_at) };
    }
    return;
  }

  const prefix = contactPrefix();
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 16 });
    const files = page.blobs.filter(blob => blob.pathname.endsWith(".json"));
    yield* await Promise.all(files.map(blob => readContactBlob(blob.pathname)));
    cursor = page.cursor;
  } while (cursor);
}
