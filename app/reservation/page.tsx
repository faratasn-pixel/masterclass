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

const errorMessages = new Map([
  ["email", "Saisis une adresse e-mail valide pour continuer."],
  ["choix", "Choisis ton pays et ton moyen de paiement pour continuer."],
  ["enregistrement", "L’enregistrement de ton adresse e-mail a échoué. Réessaie dans un instant."],
]);

function Arrow() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h16m-6-6 6 6-6 6" />
    </svg>
  );
}

export default async function ReservationPage({ searchParams }: {
  searchParams: Promise<{ erreur?: string | string[]; country?: string | string[]; method?: string | string[] }>;
}) {
  await connection();
  const [offer, { erreur, country, method }] = await Promise.all([readPublicOffer(), searchParams]);
  if (!offer || isOfferClosed(offer)) redirect("/");
  const errorMessage = typeof erreur === "string" ? errorMessages.get(erreur) : undefined;
  const selectedCountry = errorMessage && paymentCountries.some(option => option.value === country) ? country : "";

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <img src="/icon.svg" width="32" height="32" alt="" />
          IZI SaaS Premium™
        </div>
        <a className={styles.back} href="/"><Arrow /> Retour à la masterclass</a>
      </header>

      <main className={styles.checkout}>
        <section className={styles.panel} aria-labelledby="reservation-title">
          <h1 id="reservation-title">Réserver ma place</h1>
          {errorMessage && <p className={styles.error} id="reservation-error" role="alert">{errorMessage}</p>}
          <form action="/reservation/paiement" method="post" className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="email">Ton adresse e-mail</label>
              <input id="email" name="email" type="email" autoComplete="email" placeholder="toi@exemple.com"
                required maxLength={254} aria-invalid={erreur === "email" || undefined}
                aria-describedby={erreur === "email" ? "reservation-error email-help" : "email-help"} />
              <p className={styles.help} id="email-help">Nous enregistrons cette adresse pour ta réservation.</p>
            </div>

            <div className={styles.field}>
              <label htmlFor="country">Ton pays</label>
              <select name="country" id="country" required defaultValue={selectedCountry}>
                <option value="" disabled>Choisis ton pays</option>
                {paymentCountries.map(country => (
                  <option key={country.value} value={country.value}>{country.label}</option>
                ))}
              </select>
            </div>

            <fieldset className={styles.methods}>
              <legend>Ton moyen de paiement</legend>
              <div className={styles.options}>
                <label className={styles.choice}>
                  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="5.5" y="2" width="13" height="20" rx="2.8" /><path d="M10 5h4m-3 14h2" />
                  </svg>
                  <input type="radio" name="method" value="mobile-money" defaultChecked={Boolean(errorMessage && method === "mobile-money")} required />
                  <span>Mobile Money</span>
                </label>
                <label className={styles.choice}>
                  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4.5" width="20" height="15" rx="2.5" /><path d="M2 9.5h20M6 15h3" />
                  </svg>
                  <input type="radio" name="method" value="card" defaultChecked={Boolean(errorMessage && method === "card")} required />
                  <span>Carte bancaire</span>
                </label>
              </div>
            </fieldset>
            <button type="submit" className={styles.submit}>Continuer vers le paiement <Arrow /></button>
          </form>
        </section>

        <aside className={styles.summary} aria-label="La masterclass réservée">
          <div>
            <p className={styles.author}>Masterclass · Amadou Fall</p>
            <h2>IZI SaaS <span>Premium™</span></h2>
            <p className={styles.description}>Crée et lance ton premier SaaS avec l’IA en moins de 30 jours.</p>
          </div>
          <img className={styles.art} src="/media/offre-izisaas-768.webp" width="768" height="393"
            alt="Le programme IZI SaaS Premium et ses bonus" />
          <div className={styles.price}><span>Tarif de la masterclass</span><strong>100 000 <small>FCFA</small></strong></div>
        </aside>
      </main>
    </div>
  );
}
