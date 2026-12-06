import { connection } from "next/server";
import { isOfferClosed, readOffer } from "../lib/offer";

const checkoutUrl = "https://hnjqtdmg.mychariow.shop/prd_fojahuri";

export async function GET() {
  await connection();
  const settings = await readOffer();
  // Also enforce closure for visitors who opened the sales page before it closed.
  return new Response(null, {
    status: 307,
    headers: {
      Location: isOfferClosed(settings) ? "/pdv_masterclass" : checkoutUrl,
      "Cache-Control": "private, no-store",
    },
  });
}
