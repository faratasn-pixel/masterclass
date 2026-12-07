import { connection } from "next/server";
import { isOfferClosed } from "../../lib/offer";
import { getCheckoutUrl } from "../../lib/payment";
import { readPublicOffer } from "../../lib/public-offer";

function seeOther(location: string) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: location,
      "Cache-Control": "private, no-store",
    },
  });
}

async function checkout(method: string | null) {
  await connection();
  const offer = await readPublicOffer();
  if (!offer || isOfferClosed(offer)) return seeOther("/");
  return seeOther(getCheckoutUrl(method) ?? "/reservation");
}

export function GET(request: Request) {
  return checkout(new URL(request.url).searchParams.get("method"));
}

// A visitor may still have the previous reservation form open.
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const method = form?.get("method");
  return checkout(typeof method === "string" ? method : null);
}
