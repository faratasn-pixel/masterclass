import { connection } from "next/server";
import { isOfferClosed } from "../lib/offer";
import { readPublicOffer } from "../lib/public-offer";

const checkoutUrl = "https://hnjqtdmg.mychariow.shop/prd_fojahuri";

export async function GET() {
  await connection();
  const settings = await readPublicOffer();
  // Also enforce closure for visitors who opened the sales page before it closed.
  return new Response(null, {
    status: 307,
    headers: {
      Location: settings && !isOfferClosed(settings) ? checkoutUrl : "/",
      "Cache-Control": "private, no-store",
    },
  });
}
