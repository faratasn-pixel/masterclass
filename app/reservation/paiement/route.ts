import { connection } from "next/server";
import { isOfferClosed } from "../../lib/offer";
import { getCheckoutUrl } from "../../lib/payment";
import { readPublicOffer } from "../../lib/public-offer";
import { captureReservationEmail } from "../../lib/reservation-contacts";
import { normalizeReservationEmail } from "../../lib/reservation-email";

function seeOther(location: string) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: location,
      "Cache-Control": "private, no-store",
    },
  });
}

// Older copies of the reservation page submitted a GET without an email.
export function GET() {
  return seeOther("/reservation");
}

export async function POST(request: Request) {
  await connection();
  const offer = await readPublicOffer();
  if (!offer || isOfferClosed(offer)) return seeOther("/");

  const form = await request.formData().catch(() => null);
  const country = form?.get("country");
  const method = form?.get("method");
  if (typeof country !== "string" || typeof method !== "string") return seeOther("/reservation?erreur=choix");
  const checkoutUrl = getCheckoutUrl(country, method);
  if (!checkoutUrl) return seeOther("/reservation?erreur=choix");

  const choices = new URLSearchParams({ country, method });
  const email = normalizeReservationEmail(form?.get("email"));
  if (!email) return seeOther(`/reservation?erreur=email&${choices}`);
  try {
    await captureReservationEmail(email);
  } catch (error) {
    console.error("Enregistrement du contact indisponible", error instanceof Error ? error.name : "Erreur de stockage");
    return seeOther(`/reservation?erreur=enregistrement&${choices}`);
  }
  return seeOther(checkoutUrl);
}
