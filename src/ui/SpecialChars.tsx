import { useState } from 'react';
import { getActiveField, insertAtCursor } from './active-field.ts';

const LOWER = ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'];
const UPPER = ['Á', 'É', 'Í', 'Ó', 'Ú', 'Ü', 'Ñ', '¿', '¡'];

const NAMES: Record<string, string> = {
  á: 'a mit Akut', é: 'e mit Akut', í: 'i mit Akut', ó: 'o mit Akut', ú: 'u mit Akut', ü: 'u mit Trema', ñ: 'n mit Tilde',
  '¿': 'umgekehrtes Fragezeichen', '¡': 'umgekehrtes Ausrufezeichen',
  Á: 'großes A mit Akut', É: 'großes E mit Akut', Í: 'großes I mit Akut', Ó: 'großes O mit Akut', Ú: 'großes U mit Akut', Ü: 'großes U mit Trema', Ñ: 'großes N mit Tilde',
};

/**
 * Zeichenhilfe für spanische Eingaben. Die Schaltflächen nehmen dem Eingabefeld den Fokus nicht weg
 * (Maus/Touch) und geben ihn nach dem Einfügen zurück (Tastatur).
 */
export function SpecialChars({ compact = false }: { compact?: boolean }) {
  const [upper, setUpper] = useState(false);
  const chars = upper ? UPPER : LOWER;
  return (
    <div className={compact ? 'chars chars-compact' : 'chars'} role="group" aria-label="Zeichenhilfe für spanische Buchstaben und Satzzeichen">
      {chars.map((ch) => (
        <button
          key={ch}
          type="button"
          className="chars-btn"
          lang="es"
          aria-label={`${ch} einfügen (${NAMES[ch] ?? ch})`}
          onPointerDown={(e) => e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            const field = getActiveField();
            if (field) insertAtCursor(field, ch);
          }}
        >
          {ch}
        </button>
      ))}
      <button type="button" className="chars-btn chars-shift" aria-pressed={upper} onClick={() => setUpper((u) => !u)}>
        {upper ? 'abc' : 'ABC'}
        <span className="sr-only"> Großbuchstaben umschalten</span>
      </button>
    </div>
  );
}
