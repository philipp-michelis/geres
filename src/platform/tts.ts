/**
 * Optionale Vorlesehilfe über die Sprachausgabe des Browsers. Bewusst eng gefasst:
 *  - nur LOKALE spanische Stimmen (`localService === true`); entfernte Sprachdienste werden nie
 *    als versteckter Ersatz aktiviert,
 *  - ohne passende Stimme bleibt die Funktion ausgeblendet; der Lernablauf funktioniert trotzdem,
 *  - die Wiedergabe ist synthetisch und kein Hörverständnis- oder Aussprachetraining.
 */
export interface SpanishVoiceInfo {
  name: string;
  lang: string;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

function pickLocalSpanish(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const local = voices.filter((v) => v.localService && v.lang.toLowerCase().replace('_', '-').startsWith('es'));
  if (local.length === 0) return null;
  const norm = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-');
  return local.find((v) => norm(v) === 'es-es') ?? local[0] ?? null;
}

/** Wartet kurz auf die (asynchron geladene) Stimmenliste. */
export function findLocalSpanishVoice(timeoutMs = 1500): Promise<SpanishVoiceInfo | null> {
  if (!isSpeechSupported()) return Promise.resolve(null);
  const synth = window.speechSynthesis;
  const now = pickLocalSpanish(synth.getVoices());
  if (now) return Promise.resolve({ name: now.name, lang: now.lang });
  return new Promise((resolve) => {
    const done = () => {
      synth.removeEventListener('voiceschanged', onChange);
      clearTimeout(timer);
      const v = pickLocalSpanish(synth.getVoices());
      resolve(v ? { name: v.name, lang: v.lang } : null);
    };
    const onChange = () => done();
    const timer = setTimeout(done, timeoutMs);
    synth.addEventListener('voiceschanged', onChange);
  });
}

export function speakSpanish(text: string, rate = 0.9): boolean {
  if (!isSpeechSupported()) return false;
  const synth = window.speechSynthesis;
  const voice = pickLocalSpanish(synth.getVoices());
  if (!voice) return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = rate;
  synth.speak(u);
  return true;
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}
