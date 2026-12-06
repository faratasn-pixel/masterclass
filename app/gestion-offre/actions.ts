"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { endOfferSession, isOfferAdmin, startOfferSession } from "../lib/offer-admin";
import { OfferConflictError, readOffer, saveOffer } from "../lib/offer";
import { resolveQuantities, type OfferFormState } from "../lib/offer-quantities";
import { importLegacyReservationContacts } from "../lib/reservation-contacts";

const adminPath = "/gestion-offre";

export async function loginOfferAdmin(form: FormData) {
  const result = await startOfferSession(form.get("password"));
  if (result !== "ok") redirect(`${adminPath}?message=${result}`);
  redirect(adminPath);
}

export async function updateOffer(_previous: OfferFormState, form: FormData): Promise<OfferFormState> {
  if (!await isOfferAdmin()) redirect(`${adminPath}?message=login-required`);
  const capacity = form.get("capacity");
  const available = form.get("available");
  const closed = form.get("closed");
  const revision = form.get("revision");
  const draft = {
    capacity: typeof capacity === "string" ? capacity : "",
    available: typeof available === "string" ? available : "",
    closed: closed !== null,
  };

  try {
    const published = await readOffer();
    if (revision !== String(published.revision)) throw new OfferConflictError();
    if (closed !== null && closed !== "on" && closed !== "true") {
      return { draft, errors: { form: "Vérifie le réglage de fermeture des inscriptions." } };
    }
    const quantities = resolveQuantities(published, draft);
    if ("errors" in quantities) return { draft, errors: quantities.errors };
    await saveOffer({ ...quantities, closed: draft.closed }, published.revision);
  } catch (error) {
    if (error instanceof OfferConflictError) redirect(`${adminPath}?message=conflict`);
    console.error("Échec de l’enregistrement de l’offre", error);
    return { draft, errors: { form: "L’enregistrement a échoué. Ta saisie est conservée. Réessaie dans un instant." } };
  }

  revalidatePath("/");
  revalidatePath(adminPath);
  redirect(`${adminPath}?message=saved`);
}

export async function logoutOfferAdmin() {
  await endOfferSession();
  redirect(`${adminPath}?message=logged-out`);
}

export async function importHistoricalContacts() {
  if (!await isOfferAdmin()) redirect(`${adminPath}?message=login-required`);
  try {
    await importLegacyReservationContacts();
  } catch (error) {
    console.error("Import des contacts indisponible", error instanceof Error ? error.name : "Erreur de stockage");
    redirect(`${adminPath}?message=contacts-import-error#contacts`);
  }
  revalidatePath(adminPath);
  redirect(`${adminPath}?message=contacts-imported#contacts`);
}
