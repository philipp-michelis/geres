import type { ReactNode } from 'react';

/** Seitentitel (h1). Der Titel des Browser-Tabs wird zentral in der App aus der Route gesetzt (`page-title.ts`). */
export function PageHeader({ title, lead, children }: { title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <header className="page-header">
      <h1>{title}</h1>
      {lead ? <p className="lead">{lead}</p> : null}
      {children}
    </header>
  );
}
