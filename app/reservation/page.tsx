import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isOfferClosed } from "../lib/offer";
import { readPublicOffer } from "../lib/public-offer";
import "../fonts.css";
import styles from "./reservation.module.css";

export const metadata: Metadata = {
  title: "Réserver ma place · IZI SaaS Premium™",
  robots: { index: false, follow: false },
};

const supportNumbers = ["+221 70 709 14 69", "+221 76 627 89 26"];
const supportEmail = "amadoufinances@gmail.com";

function Arrow() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h16m-6-6 6 6-6 6" />
    </svg>
  );
}

export default async function ReservationPage() {
  await connection();
  const offer = await readPublicOffer();
  if (!offer || isOfferClosed(offer)) redirect("/");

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
          <nav className={styles.options} aria-label="Options de réservation">
            <a className={styles.choice} href="/reservation/paiement?method=card">
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4.5" width="20" height="15" rx="2.5" /><path d="M2 9.5h20M6 15h3" />
              </svg>
              <span>Carte bancaire <small>via Stripe</small></span>
              <Arrow />
            </a>
            <a className={styles.choice} href="/reservation/paiement?method=mobile-money">
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5.5" y="2" width="13" height="20" rx="2.8" /><path d="M10 5h4m-3 14h2" />
              </svg>
              <span>Mobile Money <small>via Chariow</small></span>
              <Arrow />
            </a>
          </nav>
          <section className={styles.support} aria-labelledby="support-title">
            <h2 id="support-title">Un souci après ton paiement ?</h2>
            <p>Contacte l’équipe IZI SaaS sur WhatsApp.</p>
            <ul>
              {supportNumbers.map(number => (
                <li key={number}>
                  <a href={`https://wa.me/${number.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
                    aria-label={`Contacter le support sur WhatsApp au ${number}`}>{number}</a>
                </li>
              ))}
            </ul>
            <p>Pour tout problème, tu peux aussi écrire à Amadou à l’adresse{" "}
              <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
            </p>
          </section>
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
