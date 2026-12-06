import type { Metadata } from "next";
import type { ReactNode } from "react";
import { connection } from "next/server";
import { Bonuses, Hero, Offer, Programme } from "./components/programme";
import { ClosedOffer } from "./components/closed-offer";
import { PageFooter } from "./components/page-footer";
import { isOfferClosed, type OfferSettings } from "./lib/offer";
import { readPublicOffer } from "./lib/public-offer";
import { ReservationLink } from "./components/reservation";
import { ScrollEffects } from "./components/scroll-effects";
import { StudentTestimonials, VideoTestimonials } from "./components/testimonials";
import "./fonts.css";
import "./page-frame.css";
import "./masterclass.css";
import "./motion.css";

const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const metadata: Metadata = productionDomain
  ? { alternates: { canonical: `https://${productionDomain}/` } }
  : {};

function Announcement({ offer }: { offer: OfferSettings | null }) {
  return (
    <header className="announcement" id="section-1fa9306f">
      <div className="announcement-inner">
        {offer ? (
          <>
            <p className="announcement-message" id="text-2c334b7b">
              ⚠️ <strong className="announcement-white">Attention : </strong>
              <strong className="announcement-red">{offer.available}/{offer.capacity} {offer.available === 1 ? "Place disponible" : "Places disponibles"}</strong>
              <strong>. Offre Valable Jusqu'</strong><span className="announcement-white">à</span><strong> Demain 00H !!</strong>
            </p>
            <ReservationLink id="button-bd0523af" />
          </>
        ) : (
          <p className="announcement-message">Réservations momentanément indisponibles. Réessaie dans quelques instants.</p>
        )}
      </div>
    </header>
  );
}

function PageSection({ id, children, reservationId }: { id: string; children: ReactNode; reservationId?: string | null }) {
  return (
    <section className="page-section" id={id}>
      {children}
      {reservationId && <ReservationLink id={reservationId} />}
    </section>
  );
}

export default async function MasterclassPage() {
  await connection();
  const settings = await readPublicOffer();
  if (settings && isOfferClosed(settings)) return <ClosedOffer full={settings.available === 0} />;

  return (
    <>
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <Announcement offer={settings} />
      <main id="contenu" tabIndex={-1}>
        <PageSection id="section-f125ea0c" reservationId={settings && "button-f1836f05"}><Hero /></PageSection>
        <PageSection id="section-062e8494" reservationId={settings && "button-1c4fe0b9"}><Programme /></PageSection>
        <PageSection id="section-e33e0094" reservationId={settings && "button-48fb6a13"}><Bonuses /></PageSection>
        <PageSection id="section-d4e6e542"><StudentTestimonials /></PageSection>
        <PageSection id="section-4cd41f76" reservationId={settings && "button-961cbf18"}><VideoTestimonials /></PageSection>
        <PageSection id="section-f53dc1c2" reservationId={settings && "button-39d2e9bf"}><Offer /></PageSection>
      </main>
      <PageFooter />
      <ScrollEffects />
    </>
  );
}
