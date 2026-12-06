import { connection } from "next/server";
import { isOfferClosed } from "../../lib/offer";
import { getCheckoutUrl } from "../../lib/payment";
import { readPublicOffer } from "../../lib/public-offer";

export async function GET(request: Request) {
  await connection();
  const settings = await readPublicOffer();
  const { searchParams } = new URL(request.url);
  const checkoutUrl = getCheckoutUrl(searchParams.get("country"), searchParams.get("method"));
  return new Response(null, {
    status: 307,
    headers: {
      Location: settings && !isOfferClosed(settings) ? checkoutUrl ?? "/reservation" : "/",
      "Cache-Control": "private, no-store",
    },
  });
}
