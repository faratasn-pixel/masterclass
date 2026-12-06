import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "IZI SaaS Premium™ · Masterclass",
  description: "La masterclass d’Amadou Fall pour créer et lancer ton premier SaaS avec l’IA en moins de 30 jours.",
  icons: { icon: "/media/favicon.ico" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preload" as="font" href="/fonts/poppins-700-fr.woff2" type="font/woff2" crossOrigin="anonymous" />
        <noscript><link rel="stylesheet" href="/fonts/noscript.css" /></noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
