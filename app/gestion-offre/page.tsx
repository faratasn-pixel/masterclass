import type { Metadata } from "next";
import { isOfferClosed, MAX_OFFER_CAPACITY, readOffer } from "../lib/offer";
import { isOfferAdmin } from "../lib/offer-admin";
import { loginOfferAdmin, logoutOfferAdmin, updateOffer } from "./actions";
import "../fonts.css";
import "./gestion-offre.css";

export const metadata: Metadata = {
  title: "Gestion de l’offre · IZI SaaS Premium™",
  robots: { index: false, follow: false },
};

const loginMessages = new Map([
  ["invalid-password", "Le mot de passe est incorrect. Réessaie."],
  ["not-configured", "L’accès privé doit être configuré sur le serveur avant la première connexion."],
  ["login-required", "Connecte-toi pour modifier l’offre."],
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
      <Feedback code={message} authenticated />
      <form action={updateOffer} className="admin-form" key={offer.revision}>
        <input type="hidden" name="revision" value={offer.revision} />
        <div className="admin-quantities">
          <label className="admin-field">
            Nombre total de places
            <input name="capacity" type="number" inputMode="numeric" min="1" max={MAX_OFFER_CAPACITY} step="1" defaultValue={offer.capacity} required />
          </label>
          <label className="admin-field">
            Places disponibles
            <input name="available" type="number" inputMode="numeric" min="0" max={MAX_OFFER_CAPACITY} step="1" defaultValue={offer.available} aria-describedby="auto-close" required />
          </label>
        </div>
        <p id="auto-close" className="admin-help">À 0 place disponible, les inscriptions ferment automatiquement.</p>
        <div className="admin-closure">
          <label className="admin-check">
            <input type="checkbox" name="closed" defaultChecked={offer.closed} aria-describedby="manual-close" />
            Fermer les inscriptions manuellement
          </label>
          <p id="manual-close" className="admin-help">
            Tu peux fermer l’offre en gardant les places restantes. Pour la rouvrir, décoche cette case et indique au moins une place disponible.
          </p>
        </div>
        <button type="submit" className="admin-primary">Enregistrer les modifications</button>
      </form>
    </section>
  );
}

export default async function OfferAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string | string[] }>;
}) {
  const [authenticated, params] = await Promise.all([isOfferAdmin(), searchParams]);
  const message = typeof params.message === "string" ? params.message : undefined;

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
        {authenticated ? <OfferEditor message={message} /> : <Login message={message} />}
        <nav className="admin-links" aria-label="Pages publiques de l’offre">
          <a href="/pdv_masterclass" className="admin-text-link">Voir la page publique</a>
          {authenticated && <a href="/offre-fermee" className="admin-text-link">Aperçu de l’offre fermée</a>}
        </nav>
      </div>
    </main>
  );
}
