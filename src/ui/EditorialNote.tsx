import type { Review } from '../domain/content-types.ts';

const LABEL: Record<Review['status'], string> = {
  draft: 'Entwurf',
  'reviewed-with-findings': 'KI-geprüft, offene Punkte',
  reviewed: 'Geprüft',
};

/** Ehrlicher redaktioneller Stand: keine Prüfung durch Menschen behaupten, die nicht stattgefunden hat. */
export function EditorialNote({ review, rights }: { review: Review; rights?: { origin: string; license: string } }) {
  // Der jüngste Eintrag steht vorn; frühere Prüfungen bleiben als Verlauf sichtbar.
  const entry = review.entries[review.entries.length - 1];
  const earlier = review.entries.slice(0, -1);
  return (
    <details className="editorial">
      <summary>
        Redaktioneller Stand: <strong>{LABEL[review.status]}</strong>
      </summary>
      <div className="editorial-body">
        {entry ? (
          <>
            <p>
              <strong>Prüfung ({entry.date}):</strong> {entry.reviewer}
            </p>
            <p>
              <strong>Geprüft wurde:</strong> {entry.scope}.
            </p>
            {entry.openFindings.length > 0 ? (
              <>
                <p>
                  <strong>Noch offen:</strong>
                </p>
                <ul>
                  {entry.openFindings.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </>
        ) : (
          <p>Noch nicht geprüft.</p>
        )}
        {earlier.length > 0 ? (
          <p className="note">
            Frühere Prüfungen: {earlier.map((e) => e.date).join(', ')} (Protokolle im Repository unter docs/reviews).
          </p>
        ) : null}
        {rights ? (
          <p>
            <strong>Herkunft:</strong> {rights.origin} <strong>Rechte:</strong> {rights.license}
          </p>
        ) : null}
      </div>
    </details>
  );
}
