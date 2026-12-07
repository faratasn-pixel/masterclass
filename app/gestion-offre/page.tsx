import type { Metadata } from "next";
import { isOfferClosed, readOffer } from "../lib/offer";
import { MAX_OFFER_CAPACITY } from "../lib/offer-quantities";
import { isOfferAdmin } from "../lib/offer-admin";
import { loginOfferAdmin, logoutOfferAdmin } from "./actions";
import { ContactList } from "./contact-list";
import { OfferForm } from "./offer-form";
import "../fonts.css";
import "./gestion-offre.css";

export const metadata: Metadata = {
  title: "Gestion de l’offre · IZI SaaS Premium™",
  robots: { index: false, follow: false },
};

const loginMessages = new Map([
  ["invalid-password", "Le mot de passe est incorrect. Réessaie."],
  ["not-configured", "L’accès privé doit être configuré sur le serveur avant la première connexion."],
  ["login-required", "Connecte-toi pour accéder à la gestion de l’offre."],
  ["logged-out", "Tu es déconnecté."],
]);

const settingsMessages = new Map([
  ["saved", "Tes modifications sont en ligne."],
  ["invalid-values", `Saisis un total entre 1 et ${MAX_OFFER_CAPACITY.toLocaleString("fr-FR")}, puis un nombre de places disponibles entre 0 et ce total.`],
  ["conflict", "Les réglages ont changé depuis l’ouverture de cette page. Vérifie les valeurs affichées avant d’enregistrer à nouveau."],
  ["storage-error", "L’enregistrement a échoué. Réessaie dans un instant."],
]);

function Feedback({ code, authenticated }: { code?: string; authenticated: boolean }) {
  const message = (authenticated ? settingsMessages : loginMessages).get(code ?? "");
  if (!message) return null;
  const success = code === "saved" || code === "logged-out";
  return <p className="admin-feedback" role={success ? "status" : "alert"}>{message}</p>;
}

function Login({ message }: { message?: string }) {
  return (
    <section className="admin-panel" aria-labelledby="admin-title">
      <h1 id="admin-title">Connexion</h1>
      <p className="admin-help">Entre ton mot de passe pour gérer l’offre IZI SaaS Premium™.</p>
      <Feedback code={message} authenticated={false} />
      <form action={loginOfferAdmin} className="admin-form">
        <label className="admin-field">
          Mot de passe
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button className="admin-primary" type="submit">Se connecter</button>
      </form>
    </section>
  );
}

async function OfferEditor({ message }: { message?: string }) {
  const offer = await readOffer().catch(() => null);
  if (!offer) {
    return (
      <section className="admin-panel">
        <h1>Gestion de l’offre</h1>
        <p className="admin-feedback" role="alert">Les réglages sont indisponibles pour le moment.</p>
        <a href="/gestion-offre" className="admin-text-link">Recharger les réglages</a>
      </section>
    );
  }

  const closed = isOfferClosed(offer);
  return (
    <section className="admin-panel" aria-labelledby="admin-title">
      <h1 id="admin-title">Gestion de l’offre</h1>
      <p className="admin-state" data-closed={closed}>
        <span className="admin-state-dot" aria-hidden="true" />
        {closed ? "Inscriptions fermées" : "Inscriptions ouvertes"}
        {offer.available === 0 && " · Toutes les places sont prises"}
      </p>
      <p className="admin-help">Compteur publié <strong>{offer.available}/{offer.capacity}</strong></p>
      <OfferForm key={offer.revision} offer={offer}>
        <Feedback code={message} authenticated />
      </OfferForm>
    </section>
  );
}

export default async function OfferAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string | string[]; contacts?: string | string[]; source?: string | string[] }>;
}) {
  const [authenticated, params] = await Promise.all([isOfferAdmin(), searchParams]);
  const message = typeof params.message === "string" ? params.message : undefined;
  const cursor = typeof params.contacts === "string" && /^\d{1,9}$/.test(params.contacts) ? params.contacts : undefined;

  return (
    <main className="offer-admin">
      <div className="admin-wrap">
        <header className="admin-header">
          <p className="admin-brand">IZI SaaS <span>Premium™</span></p>
          {authenticated && (
            <form action={logoutOfferAdmin}>
              <button className="admin-text-link" type="submit">Se déconnecter</button>
            </form>
          )}
        </header>
        {authenticated ? (
          <>
            <OfferEditor message={message} />
            <ContactList cursor={cursor} legacy={params.source === "archives"} />
          </>
        ) : <Login message={message} />}
        <nav className="admin-links" aria-label="Liens de la gestion de l’offre">
          <a href="/" className="admin-text-link">Voir la page publique</a>
          {authenticated && <a href="/offre-fermee" className="admin-text-link">Aperçu de l’offre fermée</a>}
        </nav>
      </div>
    </main>
  );
}
