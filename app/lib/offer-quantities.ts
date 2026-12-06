export const MAX_OFFER_CAPACITY = 1_000_000;

export type QuantityBase = { capacity: number; available: number };
export type OfferDraft = { capacity: string; available: string; closed: boolean };
type QuantityErrors = Partial<Record<keyof QuantityBase, string>>;
export type OfferFormState = {
  draft?: OfferDraft;
  errors?: QuantityErrors & { form?: string };
};

function wholeNumber(text: string): number {
  const value = text.trim();
  // Accept plain digits and French thousands separators, e.g. « 1 000 ».
  return /^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(value)
    ? Number(value.replace(/[ \u00a0\u202f]/g, ""))
    : NaN;
}

export function resolveQuantities(
  published: QuantityBase,
  draft: Pick<OfferDraft, "capacity" | "available">,
): QuantityBase | { errors: QuantityErrors } {
  const capacity = wholeNumber(draft.capacity);
  const available = wholeNumber(draft.available);
  const errors: QuantityErrors = {};
  const maximum = MAX_OFFER_CAPACITY.toLocaleString("fr-FR");
  if (!Number.isSafeInteger(available) || available < 0 || available > MAX_OFFER_CAPACITY) {
    errors.available = `Indique un nombre entier de places disponibles entre 0 et ${maximum}.`;
  }
  if (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > MAX_OFFER_CAPACITY) {
    errors.capacity = `Indique un nombre total de places entre 1 et ${maximum}.`;
  }
  if (errors.available || errors.capacity) return { errors };

  if (capacity === published.capacity) return { capacity: Math.max(capacity, available), available };
  if (available === published.available) {
    const taken = published.capacity - published.available;
    return { capacity, available: Math.max(0, capacity - taken) };
  }
  if (available > capacity) {
    return { errors: { available: `Tu as indiqué un total de ${capacity} places. Augmente ce total ou indique au plus ${capacity} places disponibles.` } };
  }
  return { capacity, available };
}
