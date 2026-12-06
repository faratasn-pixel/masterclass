import "server-only";

import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { BlobPreconditionFailedError, get, list, put } from "@vercel/blob";
import { MAX_OFFER_CAPACITY } from "./offer-quantities";

export type OfferSettings = {
  capacity: number;
  available: number;
  closed: boolean;
  revision: number;
};

type OfferUpdate = Omit<OfferSettings, "revision">;

export class InvalidOfferError extends Error {}
export class OfferConflictError extends Error {}

let database: DatabaseSync | undefined;

async function getDatabase() {
  const { DatabaseSync } = await import("node:sqlite");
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

function validSettings(value: Partial<OfferSettings>): boolean {
  const { capacity, available, closed, revision } = value;
  return typeof capacity === "number" && Number.isSafeInteger(capacity) && capacity >= 1 && capacity <= MAX_OFFER_CAPACITY &&
    typeof available === "number" && Number.isSafeInteger(available) && available >= 0 && available <= capacity &&
    typeof closed === "boolean" &&
    typeof revision === "number" && Number.isSafeInteger(revision) && revision >= 0;
}

function blobPath() {
  return process.env.VERCEL_ENV === "production" ? "offers/production.json" : "offers/preview.json";
}

async function readBlobOffer(): Promise<{ settings: OfferSettings; etag: string | null }> {
  const pathname = blobPath();
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result) {
    // A missing object and an invalid store can both return 404 on the download URL.
    // Confirm that the authenticated store exists before treating this as a new offer.
    const { blobs } = await list({ prefix: pathname, limit: 1 });
    if (!blobs.some(blob => blob.pathname === pathname)) {
      return { settings: { capacity: 100, available: 100, closed: false, revision: 0 }, etag: null };
    }
    throw new Error("Les réglages de l’offre sont momentanément indisponibles.");
  }
  if (result.statusCode !== 200 || !result.blob.etag) {
    throw new Error("La version des réglages de l’offre est introuvable.");
  }
  const settings = await new Response(result.stream).json();
  if (typeof settings !== "object" || settings === null || !validSettings(settings)) {
    throw new Error("Les réglages enregistrés pour l’offre sont invalides.");
  }
  return { settings, etag: result.blob.etag };
}

export async function readOffer(): Promise<OfferSettings> {
  if (process.env.VERCEL === "1") return (await readBlobOffer()).settings;
  const row = (await getDatabase())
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
  if (!validSettings({ ...settings, revision: expectedRevision }) || expectedRevision === Number.MAX_SAFE_INTEGER) {
    throw new InvalidOfferError();
  }

  if (process.env.VERCEL === "1") {
    const current = await readBlobOffer();
    if (current.settings.revision !== expectedRevision) throw new OfferConflictError();
    const next = { ...settings, revision: expectedRevision + 1 };
    try {
      await put(blobPath(), JSON.stringify(next), {
        access: "private",
        addRandomSuffix: false,
        contentType: "application/json",
        allowOverwrite: current.etag !== null,
        ifMatch: current.etag ?? undefined,
      });
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) throw new OfferConflictError();
      // Concurrent first writes use create-only PUT. The SDK has no dedicated
      // "already exists" error, so confirm the winner's revision before reporting a conflict.
      if (current.etag === null && (await readBlobOffer()).settings.revision !== expectedRevision) {
        throw new OfferConflictError();
      }
      throw error;
    }
    return;
  }

  const { capacity, available, closed } = settings;
  const update = (await getDatabase()).prepare(`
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
