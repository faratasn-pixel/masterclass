import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

const cookieName = "masterclass_offer_admin";
const lifetimeSeconds = 12 * 60 * 60;

function signExpiry(password: string, expiry: string) {
  return createHmac("sha256", password).update(`offer-admin/v1/${expiry}`).digest();
}

async function setSessionCookie(value: string, maxAge: number) {
  const origin = (await headers()).get("origin");
  const localHttp = origin && /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin);
  (await cookies()).set(cookieName, value, {
    path: "/gestion-offre",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production" && !localHttp,
    maxAge,
  });
}

export async function isOfferAdmin(): Promise<boolean> {
  const password = process.env.OFFER_ADMIN_PASSWORD;
  if (!password) return false;

  const token = (await cookies()).get(cookieName)?.value;
  const match = token?.match(/^(\d{1,13})\.([a-zA-Z0-9_-]{43})$/);
  if (!match || Number(match[1]) <= Date.now()) return false;

  return timingSafeEqual(signExpiry(password, match[1]), Buffer.from(match[2], "base64url"));
}

export async function startOfferSession(password: FormDataEntryValue | null) {
  const secret = process.env.OFFER_ADMIN_PASSWORD;
  if (!secret) return "not-configured";
  if (typeof password !== "string") return "invalid-password";

  const actual = createHash("sha256").update(password).digest();
  const expected = createHash("sha256").update(secret).digest();
  if (!timingSafeEqual(actual, expected)) return "invalid-password";

  const expiry = String(Date.now() + lifetimeSeconds * 1000);
  const signature = signExpiry(secret, expiry).toString("base64url");
  await setSessionCookie(`${expiry}.${signature}`, lifetimeSeconds);
  return "ok";
}

export async function endOfferSession() {
  await setSessionCookie("", 0);
}
