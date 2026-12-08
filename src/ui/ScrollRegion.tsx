import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Umschlag für breite Tabellen: Läuft der Inhalt seitlich über (schmales Smartphone), ist der Bereich ein
 * benannter, per Tastatur fokussierbarer Scrollbereich (Pfeiltasten). Passt alles hinein, bleibt er unsichtbar
 * neutral und ohne zusätzlichen Tab-Stopp.
 */
export function ScrollRegion({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => setScrollable(el.scrollWidth > el.clientWidth + 1);
    // Der Beobachter meldet jede Größenänderung des Umschlags und seines Inhalts (auch beim ersten Beobachten).
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="table-wrap" {...(scrollable ? { tabIndex: 0, role: 'region', 'aria-label': label } : {})}>
      {children}
    </div>
  );
}
