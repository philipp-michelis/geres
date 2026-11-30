import { useEffect, useState } from 'react';
import { findLocalSpanishVoice, speakSpanish, stopSpeaking } from '../platform/tts.ts';
import { useAppState } from '../app/StoreContext.tsx';

/**
 * Optionale Vorlesehilfe. Wird nur angezeigt, wenn der Browser eine LOKALE spanische Stimme hat
 * und Vorlesen in den Einstellungen aktiv ist. Die Stimme ist synthetisch und ersetzt kein Hörtraining.
 */
export function ListenButton({ text, label = 'Vorlesen' }: { text: string; label?: string }) {
  const { data } = useAppState();
  const [voice, setVoice] = useState<{ name: string } | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    void findLocalSpanishVoice().then((v) => {
      if (alive) setVoice(v);
    });
    return () => {
      alive = false;
      stopSpeaking();
    };
  }, []);
  if (!data.settings.speechEnabled || !voice) return null;
  return (
    <button type="button" className="btn btn-small btn-quiet" onClick={() => speakSpanish(text)} title={`Synthetische Stimme: ${voice.name}`}>
      {label} <span className="note-inline">(synthetische Stimme)</span>
    </button>
  );
}
