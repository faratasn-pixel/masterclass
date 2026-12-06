import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.izisaas100.com"),
  title: "IZI SaaS Premium™ · Masterclass",
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: { url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" },
  },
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
