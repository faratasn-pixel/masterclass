import "server-only";

import { DatabaseError, Pool } from "pg";

export type ReservationContact = { email: string; capturedAt: string };
type ContactRow = { email: string; captured_at: Date };

let database: Pool | undefined;

function environment() {
  if (process.env.VERCEL !== "1") return "local";
  return process.env.VERCEL_ENV === "production" ? "production" : "preview";
}

function getDatabase() {
  if (database) return database;
  if (!process.env.DATABASE_URL) throw new Error("La connexion à Neon est absente.");
  database = new Pool({
    connectionString: process.env.DATABASE_URL,
    enableChannelBinding: true,
    max: 3,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 10_000,
  });
  database.on("error", () => console.error("Connexion PostgreSQL inactive interrompue."));
  return database;
}

async function selectContacts(sql: string, values: (string | number)[]): Promise<ReservationContact[]> {
  try {
    const { rows } = await getDatabase().query<ContactRow>(sql, values);
    return rows.map(row => ({ email: row.email, capturedAt: row.captured_at.toISOString() }));
  } catch (error) {
    // Installations that never captured a contact can have no archive table.
    if (error instanceof DatabaseError && error.code === "42P01") return [];
    throw error;
  }
}

export async function readNeonContacts(offset: number, limit: number): Promise<ReservationContact[]> {
  return selectContacts(`
    SELECT email, captured_at FROM public.reservation_contacts WHERE environment = $1
    ORDER BY captured_at DESC, email LIMIT $2 OFFSET $3
  `, [environment(), limit, offset]);
}

export async function* listNeonContacts(): AsyncGenerator<ReservationContact> {
  let afterEmail = "";
  for (;;) {
    const contacts = await selectContacts(`
      SELECT email, captured_at FROM public.reservation_contacts
      WHERE environment = $1 AND email > $2 ORDER BY email LIMIT 256
    `, [environment(), afterEmail]);
    yield* contacts;
    if (contacts.length < 256) return;
    afterEmail = contacts[contacts.length - 1].email;
  }
}
