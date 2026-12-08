import { useEffect, useRef, useState } from 'react';
import { getActiveField, insertAtCursor } from './active-field.ts';
import { useKeyboardInset } from './useKeyboardInset.ts';

// ¿ ¡ ñ zuerst: Sie fehlen auf deutschen Tastaturen am dringendsten und bleiben auf schmalen Bildschirmen sichtbar.
const LOWER = ['¿', '¡', 'ñ', 'á', 'é', 'í', 'ó', 'ú', 'ü'];
const UPPER = ['¿', '¡', 'Ñ', 'Á', 'É', 'Í', 'Ó', 'Ú', 'Ü'];

const NAMES: Record<string, string> = {
  á: 'a mit Akut', é: 'e mit Akut', í: 'i mit Akut', ó: 'o mit Akut', ú: 'u mit Akut', ü: 'u mit Trema', ñ: 'n mit Tilde',
  '¿': 'umgekehrtes Fragezeichen', '¡': 'umgekehrtes Ausrufezeichen',
  Á: 'großes A mit Akut', É: 'großes E mit Akut', Í: 'großes I mit Akut', Ó: 'großes O mit Akut', Ú: 'großes U mit Akut', Ü: 'großes U mit Trema', Ñ: 'großes N mit Tilde',
};

const isSpanishField = (el: EventTarget | null): el is HTMLInputElement | HTMLTextAreaElement =>
  (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && el.hasAttribute('data-es-input');

/**
 * Zeichenhilfe für spanische Eingaben. Die Schaltflächen nehmen dem Eingabefeld den Fokus nicht weg
 * (Maus/Touch) und geben ihn nach dem Einfügen zurück (Tastatur).
 *
 * Jede Leiste gehört zu den Feldern ihres Bereichs (Elternelement): Sie fügt nur dort ein und ist nur dann
 * „aktiv“. Bei geöffneter Bildschirmtastatur steht sie als einzeilige, seitlich scrollbare Leiste direkt über
 * der Tastatur, solange eines ihrer Felder den Fokus hat; sonst bleibt sie an ihrem Platz im Text.
 */
export function SpecialChars({ compact = false }: { compact?: boolean }) {
  const [upper, setUpper] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const inset = useKeyboardInset();
  const floating = focused && inset > 0;
  const chars = upper ? UPPER : LOWER;

  useEffect(() => {
    const scope = root.current?.parentElement;
    if (!scope) return;
    const onIn = (e: FocusEvent) => setFocused(isSpanishField(e.target));
    const onOut = (e: FocusEvent) => {
      // Fokus bleibt im Bereich (z. B. von Feld zu Feld): `focusin` setzt den neuen Wert.
      if (!(e.relatedTarget instanceof Node) || !scope.contains(e.relatedTarget)) setFocused(false);
    };
    scope.addEventListener('focusin', onIn);
    scope.addEventListener('focusout', onOut);
    return () => {
      scope.removeEventListener('focusin', onIn);
      scope.removeEventListener('focusout', onOut);
    };
  }, []);

  function insert(ch: string) {
    const scope = root.current?.parentElement;
    const field = getActiveField();
    if (field && (!scope || scope.contains(field))) {
      setHint(null);
      insertAtCursor(field, ch);
    } else {
      setHint('Tippe zuerst in das Feld, in das der Buchstabe soll.');
    }
  }

  return (
    <div ref={root} className={`chars-slot${compact ? ' chars-slot-compact' : ''}`}>
      <div
        className={`chars${compact ? ' chars-compact' : ''}${floating ? ' chars-floating' : ''}`}
        style={floating ? { bottom: inset } : undefined}
        role="group"
        aria-label="Zeichenhilfe für spanische Buchstaben und Satzzeichen"
      >
        {chars.map((ch) => (
          <button
            key={ch}
            type="button"
            className="chars-btn"
            lang="es"
            aria-label={`${ch} einfügen (${NAMES[ch] ?? ch})`}
            onPointerDown={(e) => e.preventDefault()}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insert(ch)}
          >
            {ch}
          </button>
        ))}
        <button type="button" className="chars-btn chars-shift" aria-pressed={upper} onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} onClick={() => setUpper((u) => !u)}>
          {upper ? 'abc' : 'ABC'}
          <span className="sr-only"> Großbuchstaben umschalten</span>
        </button>
      </div>
      {hint ? <p className="note chars-hint" role="status">{hint}</p> : null}
    </div>
  );
}
