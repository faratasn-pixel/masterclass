import assert from "node:assert/strict";
import test from "node:test";
import { getCheckoutUrl } from "../app/lib/payment.ts";

const bictorysUrl = "https://api.bictorys.com/paymentlink-management/v1/pay/0a2af05b-cf17-48ad-ad8c-e432958a7099?token=HfzVXCUaJpVVUSE284U";
const chariowUrl = "https://hnjqtdmg.mychariow.shop/prd_fojahuri";

test("la carte bancaire utilise Bictorys", () => {
  assert.equal(getCheckoutUrl("card"), bictorysUrl);
});

test("le Mobile Money utilise Chariow", () => {
  assert.equal(getCheckoutUrl("mobile-money"), chariowUrl);
});

test("un moyen de paiement absent ou inconnu empêche la redirection", () => {
  for (const method of [null, "", "virement"]) {
    assert.equal(getCheckoutUrl(method), null);
  }
});
