import type { Metadata } from "next";
import { ClosedOffer } from "../components/closed-offer";
import "../fonts.css";
import "../page-frame.css";
import "../masterclass.css";

export const metadata: Metadata = {
  title: "Offre fermée · IZI SaaS Premium™",
  description: "Les inscriptions à cette session d’IZI SaaS Premium sont fermées.",
  robots: { index: false },
};

export default function ClosedOfferPreview() {
  return <ClosedOffer full />;
}
