import "server-only";

import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export type OfferSettings = {
  capacity: number;
  available: number;
  closed: boolean;
  revision: number;
};

type OfferUpdate = Omit<OfferSettings, "revision">;

export const MAX_OFFER_CAPACITY = 1_000_000;
export class InvalidOfferError extends Error {}
export class OfferConflictError extends Error {}

let database: DatabaseSync | undefined;

function getDatabase() {
  if (database) return database;

  const directory = resolve(/* turbopackIgnore: true */ process.env.OFFER_DATA_DIR || ".data");
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const connection = new DatabaseSync(join(directory, "offer.sqlite"));
  try {
    connection.exec(`
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS offer_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        capacity INTEGER NOT NULL CHECK (capacity BETWEEN 1 AND ${MAX_OFFER_CAPACITY}),
        available INTEGER NOT NULL CHECK (available BETWEEN 0 AND capacity),
        closed INTEGER NOT NULL CHECK (closed IN (0, 1)),
        revision INTEGER NOT NULL CHECK (revision >= 0)
      ) STRICT;
      INSERT INTO offer_settings (id, capacity, available, closed, revision)
      VALUES (1, 100, 100, 0, 0) ON CONFLICT (id) DO NOTHING;
    `);
  } catch (error) {
    connection.close();
    throw error;
  }
  database = connection;
  return connection;
}

export async function readOffer(): Promise<OfferSettings> {
  const row = getDatabase()
    .prepare("SELECT capacity, available, closed, revision FROM offer_settings WHERE id = 1")
    .get();
  if (!row) throw new Error("La configuration de l’offre est introuvable.");
  return {
    capacity: Number(row.capacity),
    available: Number(row.available),
    closed: row.closed === 1,
    revision: Number(row.revision),
  };
}

export async function saveOffer(settings: OfferUpdate, expectedRevision: number): Promise<void> {
  const { capacity, available, closed } = settings;
  if (
    !Number.isSafeInteger(capacity) || capacity < 1 || capacity > MAX_OFFER_CAPACITY ||
    !Number.isSafeInteger(available) || available < 0 || available > capacity ||
    typeof closed !== "boolean" || !Number.isSafeInteger(expectedRevision) || expectedRevision < 0
  ) {
    throw new InvalidOfferError();
  }

  const update = getDatabase().prepare(`
    UPDATE offer_settings SET capacity = ?, available = ?, closed = ?, revision = revision + 1
    WHERE id = 1 AND revision = ?
  `);
  if (update.run(capacity, available, Number(closed), expectedRevision).changes === 0) {
    throw new OfferConflictError();
  }
}

export function isOfferClosed(offer: Pick<OfferSettings, "closed" | "available">): boolean {
  return offer.closed || offer.available === 0;
}
