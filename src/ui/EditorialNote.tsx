import type { Review } from '../domain/content-types.ts';

const LABEL: Record<Review['status'], string> = {
  draft: 'Entwurf',
  'reviewed-with-findings': 'KI-geprüft, offene Punkte',
  reviewed: 'Geprüft',
};

/** Ehrlicher redaktioneller Stand: keine Prüfung durch Menschen behaupten, die nicht stattgefunden hat. */
export function EditorialNote({ review, rights }: { review: Review; rights?: { origin: string; license: string } }) {
  const entry = review.entries[0];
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
        {rights ? (
          <p>
            <strong>Herkunft:</strong> {rights.origin} <strong>Rechte:</strong> {rights.license}
          </p>
        ) : null}
      </div>
    </details>
  );
}
