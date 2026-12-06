import type { ReactNode } from "react";
import { connection } from "next/server";
import { Bonuses, Hero, Offer, Programme } from "./components/programme";
import { ClosedOffer } from "./components/closed-offer";
import { PageFooter } from "./components/page-footer";
import { isOfferClosed, readOffer } from "./lib/offer";
import { ReservationLink } from "./components/reservation";
import { ScrollEffects } from "./components/scroll-effects";
import { StudentTestimonials, VideoTestimonials } from "./components/testimonials";
import "./fonts.css";
import "./page-frame.css";
import "./masterclass.css";
import "./motion.css";

function Announcement({ available, capacity }: { available: number; capacity: number }) {
  return (
    <header className="announcement" id="section-1fa9306f">
      <div className="announcement-inner">
        <p className="announcement-message" id="text-2c334b7b">
          ⚠️ <strong className="announcement-white">Attention : </strong>
          <strong className="announcement-red">{available}/{capacity} {available === 1 ? "Place disponible" : "Places disponibles"}</strong>
          <strong>. Offre Valable Jusqu'</strong><span className="announcement-white">à</span><strong> Demain 00H !!</strong>
        </p>
        <ReservationLink id="button-bd0523af" />
      </div>
    </header>
  );
}

function PageSection({ id, children, reservationId }: { id: string; children: ReactNode; reservationId?: string }) {
  return (
    <section className="page-section" id={id}>
      {children}
      {reservationId && <ReservationLink id={reservationId} />}
    </section>
  );
}

export default async function MasterclassPage() {
  await connection();
  const settings = await readOffer();
  if (isOfferClosed(settings)) return <ClosedOffer full={settings.available === 0} />;

  return (
    <>
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <Announcement available={settings.available} capacity={settings.capacity} />
      <main id="contenu" tabIndex={-1}>
        <PageSection id="section-f125ea0c" reservationId="button-f1836f05"><Hero /></PageSection>
        <PageSection id="section-062e8494" reservationId="button-1c4fe0b9"><Programme /></PageSection>
        <PageSection id="section-e33e0094" reservationId="button-48fb6a13"><Bonuses /></PageSection>
        <PageSection id="section-d4e6e542"><StudentTestimonials /></PageSection>
        <PageSection id="section-4cd41f76" reservationId="button-961cbf18"><VideoTestimonials /></PageSection>
        <PageSection id="section-f53dc1c2" reservationId="button-39d2e9bf"><Offer /></PageSection>
      </main>
      <PageFooter />
      <ScrollEffects />
    </>
  );
}
