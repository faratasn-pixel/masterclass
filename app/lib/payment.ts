const stripeUrl = "https://buy.stripe.com/5kQ6oI1dV8G01wfeJr28802";
const chariowUrl = "https://hnjqtdmg.mychariow.shop/prd_fojahuri";

export function getCheckoutUrl(method: string | null): string | null {
  if (method === "card") return stripeUrl;
  if (method === "mobile-money") return chariowUrl;
  return null;
}
