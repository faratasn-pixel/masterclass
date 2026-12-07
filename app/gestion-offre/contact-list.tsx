import { readReservationContactsPage } from "../lib/reservation-contacts";

const captureDate = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short", timeStyle: "short", timeZone: "Africa/Dakar",
});

function pageHref(cursor: string, legacy: boolean) {
  const params = new URLSearchParams();
  if (legacy) params.set("source", "archives");
  if (cursor !== "0") params.set("contacts", cursor);
  return `/gestion-offre${params.size ? "?" + params : ""}#contacts`;
}

export async function ContactList({ cursor, legacy }: { cursor?: string; legacy: boolean }) {
  const page = await readReservationContactsPage(cursor, legacy).catch(() => null);
  return (
    <section className="admin-panel admin-contacts" id="contacts" aria-labelledby="contacts-title">
      <h2 id="contacts-title">Historique des adresses e-mail</h2>
      {process.env.DATABASE_URL && (
        <nav className="admin-contact-actions" aria-label="Source des adresses">
          <a href={pageHref("0", false)} className="admin-text-link" aria-current={!legacy ? "page" : undefined}>Neon</a>
          <a href={pageHref("0", true)} className="admin-text-link" aria-current={legacy ? "page" : undefined}>Stockage précédent</a>
        </nav>
      )}
      <div className="admin-contact-actions">
        <a href={legacy ? "/gestion-offre/contacts.csv?source=archives" : "/gestion-offre/contacts.csv"} className="admin-text-link">Télécharger les e-mails collectés (CSV)</a>
      </div>
      {!page && <p className="admin-feedback" role="alert">La liste des adresses est momentanément indisponible.</p>}
      {page && page.contacts.length === 0 && (
        <p className="admin-help">{page.previousCursor ? "Aucune adresse sur cette page." : "Aucune adresse dans cet historique."}</p>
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
          {page.previousCursor !== null && <a className="admin-text-link" href={pageHref(page.previousCursor, legacy)}>Page précédente</a>}
          {page.nextCursor !== null && <a className="admin-text-link" href={pageHref(page.nextCursor, legacy)}>Page suivante</a>}
        </nav>
      )}
    </section>
  );
}
