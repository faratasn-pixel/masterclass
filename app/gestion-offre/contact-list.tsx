import { readReservationContactsPage } from "../lib/reservation-contacts";
import { importHistoricalContacts } from "./actions";

const captureDate = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short", timeStyle: "short", timeZone: "Africa/Dakar",
});

function pageHref(cursor: string) {
  return cursor === "0" ? "/gestion-offre#contacts" : `/gestion-offre?contacts=${encodeURIComponent(cursor)}#contacts`;
}

export async function ContactList({ cursor, message }: { cursor?: string; message?: string }) {
  const page = await readReservationContactsPage(cursor).catch(() => null);
  return (
    <section className="admin-panel admin-contacts" id="contacts" aria-labelledby="contacts-title">
      <h2 id="contacts-title">Adresses e-mail collectées</h2>
      <div className="admin-contact-actions">
        <a href="/gestion-offre/contacts.csv" className="admin-text-link">Télécharger les e-mails collectés (CSV)</a>
        {process.env.DATABASE_URL && (
          <form action={importHistoricalContacts}>
            <button type="submit" className="admin-text-link">Importer les anciennes adresses</button>
          </form>
        )}
      </div>
      {message === "contacts-imported" && <p className="admin-feedback" role="status">L’import des anciennes adresses est terminé.</p>}
      {message === "contacts-import-error" && <p className="admin-feedback" role="alert">L’import a échoué. Tu peux le relancer.</p>}
      {!page && <p className="admin-feedback" role="alert">La liste des adresses est momentanément indisponible.</p>}
      {page && page.contacts.length === 0 && (
        <p className="admin-help">{page.previousCursor ? "Aucune adresse sur cette page." : "Aucune adresse collectée pour le moment."}</p>
      )}
      {page && page.contacts.length > 0 && (
        <table aria-labelledby="contacts-title">
          <thead><tr><th scope="col">Adresse e-mail</th><th scope="col">Date de collecte (Dakar)</th></tr></thead>
          <tbody>
            {page.contacts.map(({ email, capturedAt }) => (
              <tr key={email}>
                <td>{email}</td>
                <td><time dateTime={capturedAt}>{captureDate.format(new Date(capturedAt))}</time></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {page && (page.previousCursor !== null || page.nextCursor !== null) && (
        <nav className="admin-links" aria-label="Pages des adresses collectées">
          {page.previousCursor !== null && <a className="admin-text-link" href={pageHref(page.previousCursor)}>Page précédente</a>}
          {page.nextCursor !== null && <a className="admin-text-link" href={pageHref(page.nextCursor)}>Page suivante</a>}
        </nav>
      )}
    </section>
  );
}
