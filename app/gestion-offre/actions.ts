"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { endOfferSession, isOfferAdmin, startOfferSession } from "../lib/offer-admin";
import { InvalidOfferError, OfferConflictError, saveOffer } from "../lib/offer";

const adminPath = "/gestion-offre";

function integerField(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
}

export async function loginOfferAdmin(form: FormData) {
  const result = await startOfferSession(form.get("password"));
  if (result !== "ok") redirect(`${adminPath}?message=${result}`);
  redirect(adminPath);
}

export async function updateOffer(form: FormData) {
  if (!await isOfferAdmin()) redirect(`${adminPath}?message=login-required`);
  const closed = form.get("closed");
  if (closed !== null && closed !== "on" && closed !== "true") {
    redirect(`${adminPath}?message=invalid-values`);
  }

  try {
    await saveOffer({
      capacity: integerField(form, "capacity"),
      available: integerField(form, "available"),
      closed: closed !== null,
    }, integerField(form, "revision"));
  } catch (error) {
    if (error instanceof InvalidOfferError) redirect(`${adminPath}?message=invalid-values`);
    if (error instanceof OfferConflictError) redirect(`${adminPath}?message=conflict`);
    console.error("Échec de l’enregistrement de l’offre", error);
    redirect(`${adminPath}?message=storage-error`);
  }

  revalidatePath("/");
  revalidatePath("/pdv_masterclass");
  revalidatePath(adminPath);
  redirect(`${adminPath}?message=saved`);
}

export async function logoutOfferAdmin() {
  await endOfferSession();
  redirect(`${adminPath}?message=logged-out`);
}
