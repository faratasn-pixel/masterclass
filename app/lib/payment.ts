const stripeUrl = "https://buy.stripe.com/00w5kE8Gn8G0caT6cV28801";
const chariowUrl = "https://hnjqtdmg.mychariow.shop/prd_fojahuri";

export function getCheckoutUrl(method: string | null): string | null {
  if (method === "card") return stripeUrl;
  if (method === "mobile-money") return chariowUrl;
  return null;
}
