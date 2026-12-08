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

const title = "Masterclass IZI SaaS Premium™ · Lance ton premier SaaS avec l’IA";
const description = "Crée et lance ton premier SaaS avec l’IA en moins de 30 jours. Découvre la méthode d’Amadou Fall, le programme de la masterclass et les témoignages des élèves.";
const shareImage = {
  url: "/media/izi-saas-premium-partage.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Lance ton premier SaaS avec l’IA. La masterclass d’Amadou Fall et le programme IZI SaaS Premium.",
};

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: "Amadou Fall" }],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "IZI SaaS Premium™",
    url: "/",
    title,
    description,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage],
  },
};

function Announcement({ offer }: { offer: OfferSettings | null }) {
  return (
    <header className="announcement" id="section-1fa9306f">
      <div className="announcement-inner">
        {offer ? (
          <>
            <p className="announcement-message" id="text-2c334b7b">
              ⚠️ <strong className="announcement-white">Attention : </strong>
              <strong className="announcement-red">{offer.available}/{offer.capacity} {offer.available === 1 ? "place supplémentaire disponible" : "places supplémentaires disponibles"}</strong>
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
