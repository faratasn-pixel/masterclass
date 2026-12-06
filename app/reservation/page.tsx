import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isOfferClosed } from "../lib/offer";
import { paymentCountries } from "../lib/payment";
import { readPublicOffer } from "../lib/public-offer";
import "../fonts.css";
import styles from "./reservation.module.css";

export const metadata: Metadata = {
  title: "Réserver ma place · IZI SaaS Premium™",
  robots: { index: false, follow: false },
};

export default async function ReservationPage() {
  await connection();
  const offer = await readPublicOffer();
  if (!offer || isOfferClosed(offer)) redirect("/");

  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <a className={styles.back} href="/">← Retour à la masterclass</a>
        <p className={styles.brand}>IZI SaaS Premium™</p>
        <h1>Réserver ma place</h1>
        <form action="/reservation/paiement" method="get">
          <label htmlFor="country">Ton pays</label>
          <select name="country" id="country" required defaultValue="">
            <option value="" disabled>Choisis ton pays</option>
            {paymentCountries.map(country => (
              <option key={country.value} value={country.value}>{country.label}</option>
            ))}
          </select>
          <fieldset>
            <legend>Ton moyen de paiement</legend>
            <label className={styles.choice}>
              <input type="radio" name="method" value="mobile-money" required />
              Mobile Money
            </label>
            <label className={styles.choice}>
              <input type="radio" name="method" value="card" required />
              Carte bancaire
            </label>
          </fieldset>
          <button type="submit">Continuer vers le paiement</button>
        </form>
      </div>
    </main>
  );
}
