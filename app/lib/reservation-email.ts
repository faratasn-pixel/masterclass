const mailboxAtom = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+$/;
const domainLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function normalizeReservationEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254) return null;
  const [mailbox, domain, extra] = email.split("@");
  if (!domain || extra !== undefined || mailbox.length > 64) return null;
  if (!mailbox.split(".").every(atom => mailboxAtom.test(atom))) return null;
  if (!domain.split(".").every(label => domainLabel.test(label))) return null;
  return email;
}
