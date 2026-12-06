import "server-only";

import { Pool } from "pg";

export type ReservationContact = { email: string; capturedAt: string };
type ContactRow = { email: string; captured_at: Date };

let database: Promise<Pool> | undefined;

function environment() {
  if (process.env.VERCEL !== "1") return "local";
  return process.env.VERCEL_ENV === "production" ? "production" : "preview";
}

async function openDatabase() {
  if (!process.env.DATABASE_URL) throw new Error("La connexion à Neon est absente.");
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    enableChannelBinding: true,
    max: 3,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 10_000,
  });
  pool.on("error", () => console.error("Connexion PostgreSQL inactive interrompue."));
  try {
    // PostgreSQL runs this multi-statement query in one implicit transaction.
    // Serialize schema creation across cold starts, including independent instances.
    await pool.query(`
      SELECT pg_advisory_xact_lock(hashtext('izisaas.reservation_contacts'));
      CREATE TABLE IF NOT EXISTS public.reservation_contacts (
        environment text NOT NULL,
        email text NOT NULL,
        captured_at timestamptz NOT NULL,
        PRIMARY KEY (environment, email)
      );
      CREATE INDEX IF NOT EXISTS reservation_contacts_by_date
        ON public.reservation_contacts (environment, captured_at DESC, email);
    `);
    return pool;
  } catch (error) {
    await pool.end();
    throw error;
  }
}

function getDatabase() {
  database ??= openDatabase().catch(error => {
    database = undefined;
    throw error;
  });
  return database;
}

export async function saveNeonContacts(contacts: ReservationContact[]) {
  const pool = await getDatabase();
  if (!contacts.length) return;
  await pool.query(`
    INSERT INTO public.reservation_contacts AS existing (environment, email, captured_at)
    SELECT $1, contact.email, contact.captured_at
    FROM unnest($2::text[], $3::timestamptz[]) AS contact(email, captured_at)
    ON CONFLICT (environment, email) DO UPDATE SET captured_at = EXCLUDED.captured_at
    WHERE EXCLUDED.captured_at < existing.captured_at
  `, [environment(), contacts.map(contact => contact.email), contacts.map(contact => contact.capturedAt)]);
}

function fromRow(row: ContactRow): ReservationContact {
  return { email: row.email, capturedAt: row.captured_at.toISOString() };
}

export async function readNeonContacts(offset: number, limit: number): Promise<ReservationContact[]> {
  const pool = await getDatabase();
  const { rows } = await pool.query<ContactRow>(`
    SELECT email, captured_at FROM public.reservation_contacts WHERE environment = $1
    ORDER BY captured_at DESC, email LIMIT $2 OFFSET $3
  `, [environment(), limit, offset]);
  return rows.map(fromRow);
}

export async function* listNeonContacts(): AsyncGenerator<ReservationContact> {
  const pool = await getDatabase();
  let afterEmail = "";
  for (;;) {
    const { rows } = await pool.query<ContactRow>(`
      SELECT email, captured_at FROM public.reservation_contacts
      WHERE environment = $1 AND email > $2 ORDER BY email LIMIT 256
    `, [environment(), afterEmail]);
    for (const row of rows) yield fromRow(row);
    if (rows.length < 256) return;
    afterEmail = rows[rows.length - 1].email;
  }
}
