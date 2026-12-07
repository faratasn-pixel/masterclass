import assert from "node:assert/strict";
import test from "node:test";
import { getCheckoutUrl } from "../app/lib/payment.ts";

const stripeUrl = "https://buy.stripe.com/5kQ6oI1dV8G01wfeJr28802";
const chariowUrl = "https://hnjqtdmg.mychariow.shop/prd_fojahuri";

test("la carte bancaire utilise le lien Stripe de la masterclass", () => {
  assert.equal(getCheckoutUrl("card"), stripeUrl);
});

test("le Mobile Money utilise Chariow", () => {
  assert.equal(getCheckoutUrl("mobile-money"), chariowUrl);
});

test("un moyen de paiement absent ou inconnu empêche la redirection", () => {
  for (const method of [null, "", "virement"]) {
    assert.equal(getCheckoutUrl(method), null);
  }
});
