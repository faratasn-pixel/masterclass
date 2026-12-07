import "server-only";

import { mkdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { MAX_OFFER_CAPACITY } from "./offer-quantities";

let database: DatabaseSync | undefined;

function databasePath() {
  return resolve(/* turbopackIgnore: true */ process.env.OFFER_DATA_DIR || ".data", "offer.sqlite");
}

export async function openLocalContactArchive() {
  const path = databasePath();
  if (!statSync(path, { throwIfNoEntry: false })) return null;
  const { DatabaseSync } = await import("node:sqlite");
  return new DatabaseSync(path, { readOnly: true });
}

export async function getLocalDatabase() {
  const { DatabaseSync } = await import("node:sqlite");
  if (database) return database;

  const path = databasePath();
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const connection = new DatabaseSync(path);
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
