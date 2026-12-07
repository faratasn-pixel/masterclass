import { isOfferAdmin } from "../../lib/offer-admin";
import { listReservationContacts } from "../../lib/reservation-contacts";
import { formatContactsCsv } from "./format";

const privateHeaders = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  if (!await isOfferAdmin()) {
    return new Response(null, {
      status: 303,
      headers: { ...privateHeaders, Location: "/gestion-offre?message=login-required" },
    });
  }

  try {
    const legacy = new URL(request.url).searchParams.get("source") === "archives";
    const csv = await formatContactsCsv(listReservationContacts(legacy));
    return new Response(csv, {
      headers: {
        ...privateHeaders,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="contacts-masterclass.csv"',
      },
    });
  } catch (error) {
    console.error("Export des contacts indisponible", error instanceof Error ? error.name : "Erreur de stockage");
    return new Response("Le téléchargement des contacts est momentanément indisponible. Réessaie dans un instant.", {
      status: 503,
      headers: privateHeaders,
    });
  }
}
