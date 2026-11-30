/**
 * Minimales Inline-Markup für Inhaltstexte. Es gibt bewusst KEIN HTML:
 *   {es|Soy de Alemania}  → spanische Passage (lang="es")
 *   **fett**              → Hervorhebung (darf {es|…} enthalten)
 * Nicht geschlossene Markierungen bleiben als normaler Text erhalten (Texte sind Daten).
 */
export type InlineNode =
  | { t: 'text'; v: string }
  | { t: 'es'; v: string }
  | { t: 'strong'; children: InlineNode[] };

export function parseInline(src: string): InlineNode[] {
  const out: InlineNode[] = [];
  let buf = '';
  const flush = () => {
    if (buf) out.push({ t: 'text', v: buf });
    buf = '';
  };
  let i = 0;
  while (i < src.length) {
    if (src.startsWith('{es|', i)) {
      const end = src.indexOf('}', i + 4);
      if (end > 0) {
        flush();
        out.push({ t: 'es', v: src.slice(i + 4, end) });
        i = end + 1;
        continue;
      }
    }
    if (src.startsWith('**', i)) {
      const end = src.indexOf('**', i + 2);
      if (end > i + 2) {
        flush();
        out.push({ t: 'strong', children: parseInline(src.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }
    buf += src[i];
    i += 1;
  }
  flush();
  return out;
}

/** Alle spanischen Passagen (`{es|…}`) eines Inline-Strings, ohne Markup. */
export function spanishPassages(src: string): string[] {
  const found: string[] = [];
  const walk = (nodes: InlineNode[]) => {
    for (const n of nodes) {
      if (n.t === 'es') found.push(n.v);
      else if (n.t === 'strong') walk(n.children);
    }
  };
  walk(parseInline(src));
  return found;
}

/** Klartext ohne Markup (für Suche, aria-label, Tests). */
export function stripInline(src: string): string {
  const walk = (nodes: InlineNode[]): string =>
    nodes.map((n) => (n.t === 'strong' ? walk(n.children) : n.v)).join('');
  return walk(parseInline(src));
}
