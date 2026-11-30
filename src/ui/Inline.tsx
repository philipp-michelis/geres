import type { ReactNode } from 'react';
import { parseInline, type InlineNode } from '../domain/inline.ts';

/**
 * Rendert Inline-Markup als React-Elemente. Es wird KEIN HTML interpretiert:
 * alle Inhalte (auch importierte) sind Textknoten. Spanische Passagen erhalten lang="es".
 */
function renderNodes(nodes: InlineNode[]): ReactNode[] {
  return nodes.map((n, i) => {
    switch (n.t) {
      case 'text':
        return n.v;
      case 'es':
        return (
          <span key={i} lang="es" className="es">
            {n.v}
          </span>
        );
      case 'strong':
        return <strong key={i}>{renderNodes(n.children)}</strong>;
    }
  });
}

export function Inline({ text }: { text: string }) {
  return <>{renderNodes(parseInline(text))}</>;
}

/** Rein spanischer Text (Klartext). */
export function Es({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span lang="es" className={className ? `es ${className}` : 'es'}>
      {children}
    </span>
  );
}
