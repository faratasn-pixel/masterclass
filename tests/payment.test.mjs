import assert from "node:assert/strict";
import test from "node:test";
import { getCheckoutUrl } from "../app/lib/payment.ts";

const bictorysUrl = "https://api.bictorys.com/paymentlink-management/v1/pay/0a2af05b-cf17-48ad-ad8c-e432958a7099?token=HfzVXCUaJpVVUSE284U";
const chariowUrl = "https://hnjqtdmg.mychariow.shop/prd_fojahuri";

test("la carte bancaire utilise Bictorys quel que soit le pays", () => {
  for (const country of ["SN", "CI", "other"]) {
    assert.equal(getCheckoutUrl(country, "card"), bictorysUrl, country);
  }
});

test("le Mobile Money utilise Bictorys au Sénégal et en Côte d’Ivoire et Chariow ailleurs", () => {
  assert.equal(getCheckoutUrl("SN", "mobile-money"), bictorysUrl);
  assert.equal(getCheckoutUrl("CI", "mobile-money"), bictorysUrl);
  assert.equal(getCheckoutUrl("other", "mobile-money"), chariowUrl);
});

test("un pays ou un moyen de paiement absent ou inconnu empêche la redirection", () => {
  for (const country of [null, "", "inconnu"]) {
    assert.equal(getCheckoutUrl(country, "card"), null);
    assert.equal(getCheckoutUrl(country, "mobile-money"), null);
  }
  for (const method of [null, "", "virement"]) {
    assert.equal(getCheckoutUrl("SN", method), null);
    assert.equal(getCheckoutUrl("other", method), null);
  }
});
