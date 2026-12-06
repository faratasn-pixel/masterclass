"use client";

import { type ReactNode, useActionState, useState } from "react";
import type { OfferSettings } from "../lib/offer";
import { resolveQuantities, type OfferDraft, type OfferFormState } from "../lib/offer-quantities";
import { updateOffer } from "./actions";

const initialState: OfferFormState = {};

export function OfferForm({ offer, children }: { offer: OfferSettings; children: ReactNode }) {
  const [state, action, pending] = useActionState(updateOffer, initialState, "/gestion-offre");
  const [draft, setDraft] = useState<OfferDraft>(() => state.draft ?? {
    capacity: String(offer.capacity),
    available: String(offer.available),
    closed: offer.closed,
  });
  const quantities = resolveQuantities(offer, draft);
  const submittedValues = state.draft?.available === draft.available && state.draft?.capacity === draft.capacity;
  const errors = "errors" in quantities ? quantities.errors : submittedValues ? state.errors : undefined;
  const changed = draft.available !== String(offer.available) || draft.capacity !== String(offer.capacity) || draft.closed !== offer.closed;

  return (
    <>
      {!changed && !state.errors && children}
      <form action={action} className="admin-form">
        <input type="hidden" name="revision" value={offer.revision} />
        <div className="admin-quantities">
          <div className="admin-field">
            <label htmlFor="offer-available">Places disponibles</label>
            <input id="offer-available" name="available" type="text" inputMode="numeric" autoComplete="off" required
              value={draft.available} onChange={event => setDraft({ ...draft, available: event.target.value })}
              aria-invalid={Boolean(errors?.available)} aria-describedby={errors?.available ? "available-error quantity-help" : "quantity-help"} />
            {errors?.available && <p id="available-error" className="admin-field-error" role="alert">{errors.available}</p>}
          </div>
          <div className="admin-field">
            <label htmlFor="offer-capacity">Nombre total de places</label>
            <input id="offer-capacity" name="capacity" type="text" inputMode="numeric" autoComplete="off" required
              value={draft.capacity} onChange={event => setDraft({ ...draft, capacity: event.target.value })}
              aria-invalid={Boolean(errors?.capacity)} aria-describedby={errors?.capacity ? "capacity-error quantity-help" : "quantity-help"} />
            {errors?.capacity && <p id="capacity-error" className="admin-field-error" role="alert">{errors.capacity}</p>}
          </div>
        </div>
        <p id="quantity-help" className="admin-help">
          Si tu ajoutes plus de places disponibles que le total actuel, le total augmente.
          Si tu modifies seulement le total, les places déjà prises sont déduites. À zéro place disponible, les inscriptions ferment.
        </p>
        <div className="admin-closure">
          <label className="admin-check">
            <input type="checkbox" name="closed" checked={draft.closed} onChange={event => setDraft({ ...draft, closed: event.target.checked })}
              aria-describedby="manual-close" />
            Fermer les inscriptions manuellement
          </label>
          <p id="manual-close" className="admin-help">
            Pour rouvrir, décoche cette case et indique au moins une place disponible.
          </p>
        </div>
        {changed && !("errors" in quantities) && (
          <p className="admin-preview" role="status">
            Après enregistrement, il restera <strong>{quantities.available}/{quantities.capacity}</strong> places disponibles.
            {" "}Les inscriptions seront {draft.closed || quantities.available === 0 ? "fermées" : "ouvertes"}.
          </p>
        )}
        {state.errors?.form && <p className="admin-feedback" role="alert">{state.errors.form}</p>}
        <button type="submit" className="admin-primary" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer les modifications"}
        </button>
      </form>
    </>
  );
}
