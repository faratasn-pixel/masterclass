const bictorysUrl = "https://api.bictorys.com/paymentlink-management/v1/pay/0a2af05b-cf17-48ad-ad8c-e432958a7099?token=HfzVXCUaJpVVUSE284U";
const chariowUrl = "https://hnjqtdmg.mychariow.shop/prd_fojahuri";

export function getCheckoutUrl(method: string | null): string | null {
  if (method === "card") return bictorysUrl;
  if (method === "mobile-money") return chariowUrl;
  return null;
}
