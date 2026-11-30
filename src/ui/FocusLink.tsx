import type { ReactNode } from 'react';

/**
 * Sprunglink innerhalb der Seite. Echte `#id`-Anker würden den Hash-Router verstellen,
 * deshalb wird der Fokus per Skript gesetzt.
 */
export function FocusLink({ targetId, children, className = 'skip-link' }: { targetId: string; children: ReactNode; className?: string }) {
  return (
    <a
      href={`#${targetId}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        const el = document.getElementById(targetId);
        if (el) {
          el.focus();
          el.scrollIntoView({ block: 'start' });
        }
      }}
    >
      {children}
    </a>
  );
}
