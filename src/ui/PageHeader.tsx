import { useEffect, type ReactNode } from 'react';

/** Seitentitel (h1) und Dokumenttitel. Der Fokus wird beim Routenwechsel auf <main> gesetzt. */
export function PageHeader({ title, lead, children }: { title: string; lead?: ReactNode; children?: ReactNode }) {
  useEffect(() => {
    document.title = `${title} – geres`;
  }, [title]);
  return (
    <header className="page-header">
      <h1>{title}</h1>
      {lead ? <p className="lead">{lead}</p> : null}
      {children}
    </header>
  );
}
