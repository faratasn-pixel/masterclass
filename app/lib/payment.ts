export const paymentCountries = [
  { value: "SN", label: "Sénégal" },
  { value: "CI", label: "Côte d’Ivoire" },
  { value: "other", label: "Autre pays" },
] as const;

const bictorysUrl = "https://api.bictorys.com/paymentlink-management/v1/pay/0a2af05b-cf17-48ad-ad8c-e432958a7099?token=HfzVXCUaJpVVUSE284U";
const chariowUrl = "https://hnjqtdmg.mychariow.shop/prd_fojahuri";

export function getCheckoutUrl(country: string | null, method: string | null): string | null {
  if (!paymentCountries.some(option => option.value === country)) return null;
  if (method === "card") return bictorysUrl;
  if (method !== "mobile-money") return null;
  return country === "SN" || country === "CI" ? bictorysUrl : chariowUrl;
}
