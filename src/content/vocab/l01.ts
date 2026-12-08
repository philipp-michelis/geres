import { vocab, vocabId } from '../builders.ts';

/** Lektion 1 – Ankommen und sich vorstellen (28 Einträge). */
export const vocabL01 = [
  // Begrüßen und Vorstellen
  vocab(vocabId('saludos', 1), 1, {
    es: 'hola', de: 'hallo', pos: 'wendung',
    example: ['Hola, me llamo Lukas.', 'Hallo, ich heiße Lukas.'],
    context: 'Begrüßung, formell und informell.',
  }),
  vocab(vocabId('saludos', 2), 1, {
    es: 'buenos días', de: 'guten Morgen', pos: 'wendung', acceptDe: ['guten Tag'],
    example: ['Buenos días, Marta.', 'Guten Morgen, Marta.'],
    context: 'Wird bis etwa zum Mittag gesagt. Für den Nachmittag gibt es eine andere Grußformel (folgt später).',
  }),
  vocab(vocabId('saludos', 3), 1, {
    es: 'mucho gusto', de: 'freut mich', pos: 'wendung', forms: ['mucho', 'gusto', 'encantado', 'encantada'], acceptEs: ['encantado', 'encantada'], acceptDe: ['sehr erfreut', 'angenehm', 'freut mich sehr'],
    example: ['Mucho gusto, Lukas.', 'Freut mich, Lukas.'],
    context: 'Beim Kennenlernen. Ebenfalls gebräuchlich: {es|encantado} (sagt ein Mann) bzw. {es|encantada} (sagt eine Frau).',
  }),
  vocab(vocabId('saludos', 4), 1, {
    es: 'me llamo', de: 'ich heiße', pos: 'wendung', acceptDe: ['ich heisse'],
    example: ['Me llamo Marta.', 'Ich heiße Marta.'],
    context: 'Feste Wendung (wörtlich „ich nenne mich“). Die Form wird hier nur als Ganzes gelernt: {es|me llamo, te llamas, se llama}.',
  }),
  vocab(vocabId('saludos', 5), 1, {
    es: '¿cómo te llamas?', de: 'Wie heißt du?', pos: 'wendung', acceptDe: ['wie heisst du'],
    forms: ['cómo', 'te', 'llamas'],
    example: ['Hola, ¿cómo te llamas?', 'Hallo, wie heißt du?'],
    context: 'Du-Form für Personen, die du duzt. Höflich fragt man {es|¿Cómo se llama usted?}.',
  }),
  vocab(vocabId('saludos', 6), 1, {
    es: 'se llama', de: 'er heißt / sie heißt', pos: 'wendung', acceptDe: ['er heißt', 'sie heißt', 'er/sie heißt', 'sie heißt / er heißt', 'er heisst', 'sie heisst'],
    example: ['Ella se llama Elena.', 'Sie heißt Elena.'],
    context: 'Für eine dritte Person (er, sie) und für {es|usted}.',
  }),
  // Pronomen
  vocab(vocabId('pronombres', 1), 1, {
    es: 'yo', de: 'ich', pos: 'pronomen',
    example: ['Yo soy de Alemania.', 'Ich bin aus Deutschland.'],
    context: 'Das Subjektpronomen wird meist weggelassen ({es|Soy de Alemania.}); es steht zur Betonung oder zum Gegensatz.',
  }),
  vocab(vocabId('pronombres', 2), 1, {
    es: 'tú', de: 'du', pos: 'pronomen',
    example: ['¿De dónde eres tú?', 'Woher bist du?'],
    context: 'Mit Akzent! {es|tu} ohne Akzent heißt „dein“.',
  }),
  vocab(vocabId('pronombres', 3), 1, {
    es: 'él / ella', de: 'er / sie', pos: 'pronomen', acceptDe: ['er', 'sie', 'er / sie'], acceptEs: ['él', 'ella'],
    forms: ['él', 'ella'],
    example: ['Ella es italiana.', 'Sie ist Italienerin.'],
    context: 'Mit Akzent! {es|él} (er) ist nicht der Artikel {es|el} (der).',
  }),
  vocab(vocabId('pronombres', 4), 1, {
    es: 'usted', de: 'Sie (höflich)', pos: 'pronomen', acceptDe: ['sie', 'sie höflich'],
    example: ['¿De dónde es usted?', 'Woher sind Sie?'],
    context: 'Höfliche Anrede im Singular; das Verb steht wie bei {es|él/ella}. Die Mehrzahl heißt {es|ustedes}.',
  }),
  vocab(vocabId('pronombres', 5), 1, {
    es: 'nosotros / nosotras', de: 'wir', pos: 'pronomen', acceptEs: ['nosotros', 'nosotras'],
    example: ['Nosotros somos estudiantes.', 'Wir sind Studierende.'],
    context: '{es|nosotras} für eine Gruppe nur aus Frauen, sonst {es|nosotros}.',
  }),
  vocab(vocabId('pronombres', 6), 1, {
    es: 'vosotros / vosotras', de: 'ihr', pos: 'pronomen', acceptEs: ['vosotros', 'vosotras'],
    example: ['Vosotros sois de España.', 'Ihr seid aus Spanien.'],
    context: 'Informelles „ihr“ in Spanien. In Lateinamerika ersetzt {es|ustedes} (sonst die höfliche Mehrzahl) auch {es|vosotros} – ebenfalls ein gültiger Standard.',
    }),
  vocab(vocabId('pronombres', 7), 1, {
    es: 'ellos / ellas', de: 'sie (Mehrzahl)', pos: 'pronomen', acceptDe: ['sie', 'sie (plural)', 'sie mehrzahl'], acceptEs: ['ellos', 'ellas'],
    example: ['Ellos son de Italia.', 'Sie sind aus Italien.'],
    context: '{es|ellas} nur für Frauen, sonst {es|ellos}.',
  }),
  vocab(vocabId('verbos', 1), 1, {
    es: 'ser', de: 'sein', pos: 'verb',
    forms: ['ser', 'soy', 'eres', 'es', 'somos', 'sois', 'son'],
    example: ['Yo soy Lukas.', 'Ich bin Lukas.'],
    context: 'Unregelmäßig: {es|soy, eres, es, somos, sois, son}. Mehr im Grammatikartikel «Pronomen und ser».',
  }),
  // Kleine Wörter
  vocab(vocabId('palabras', 1), 1, {
    es: 'y', de: 'und', pos: 'konjunktion',
    example: ['Lukas y Elena son estudiantes.', 'Lukas und Elena sind Studierende.'],
    context: 'Vor bestimmten Wörtern ändert sich die Form (später).',
  }),
  vocab(vocabId('palabras', 2), 1, {
    es: 'no', de: 'nein', pos: 'adverb', acceptDe: ['nicht', 'nein / nicht', 'nein, nicht'],
    example: ['No, no soy de Berlín.', 'Nein, ich bin nicht aus Berlin.'],
    context: 'Antwortwort „nein“ und Verneinung „nicht“ – steht vor dem Verb.',
  }),
  vocab(vocabId('palabras', 3), 1, {
    es: 'sí', de: 'ja', pos: 'adverb',
    example: ['Sí, soy alemán.', 'Ja, ich bin Deutscher.'],
    context: 'Mit Akzent! {es|si} ohne Akzent heißt „wenn/ob“.',
  }),
  vocab(vocabId('palabras', 4), 1, {
    es: 'de', de: 'aus / von', pos: 'praeposition', acceptDe: ['aus', 'von', 'von / aus'],
    example: ['Soy de Hamburgo.', 'Ich bin aus Hamburg.'],
    context: 'Herkunft ({es|soy de…}) und Zugehörigkeit.',
  }),
  vocab(vocabId('preguntas', 1), 1, {
    es: '¿de dónde?', de: 'woher?', pos: 'fragewort', acceptDe: ['woher'],
    forms: ['de', 'dónde'],
    example: ['¿De dónde eres?', 'Woher bist du?'],
    context: 'Fragewörter tragen einen Akzent. {es|¿Dónde?} allein fragt „wo?“ (Lektion 2).',
  }),
  vocab(vocabId('preguntas', 2), 1, {
    es: '¿quién?', de: 'wer?', pos: 'fragewort', acceptDe: ['wer'],
    example: ['¿Quién es ella?', 'Wer ist sie?'],
    context: 'Mit Akzent im Fragesatz.',
  }),
  // Personen, Länder, Nationalitäten
  vocab(vocabId('personas', 1), 1, {
    es: 'profesor / profesora', de: 'Lehrer / Lehrerin', pos: 'nomen', gender: 'mf',
    acceptDe: ['lehrer', 'lehrerin', 'lehrer/in', 'lehrer / lehrerin', 'lehrerin / lehrer', 'dozent', 'dozentin', 'professor', 'professorin', 'professor/in'],
    acceptEs: ['profesor', 'profesora', 'profesor/profesora', 'el profesor', 'la profesora'],
    forms: ['profesor', 'profesora'],
    example: ['Marta es profesora.', 'Marta ist Lehrerin.'],
    context: 'Berufe stehen nach {es|ser} ohne Artikel: {es|Soy profesora.} Je nach Schulart passt Lehrer/in, Dozent/in oder Professor/in.',
  }),
  vocab(vocabId('personas', 2), 1, {
    es: 'estudiante', de: 'Student / Studentin', pos: 'nomen', gender: 'mf', plural: 'estudiantes', acceptEs: ['el estudiante', 'la estudiante'],
    acceptDe: ['student', 'studentin', 'student/in', 'student / studentin', 'studierende', 'studierender'],
    example: ['Elena es estudiante.', 'Elena ist Studentin.'],
    context: 'Gleiche Form für Männer und Frauen; erst der Artikel (ab Lektion 2) zeigt das Geschlecht.',
  }),
  vocab(vocabId('paises', 1), 1, {
    es: 'Alemania', de: 'Deutschland', pos: 'nomen', gender: 'f',
    example: ['Soy de Alemania.', 'Ich bin aus Deutschland.'],
    context: 'Ländernamen stehen meist ohne Artikel.',
  }),
  vocab(vocabId('paises', 2), 1, {
    es: 'España', de: 'Spanien', pos: 'nomen', gender: 'f',
    example: ['Marta es de España.', 'Marta ist aus Spanien.'],
    context: 'Mit ñ: ein eigener Buchstabe, kein Akzent.',
  }),
  vocab(vocabId('paises', 3), 1, {
    es: 'Italia', de: 'Italien', pos: 'nomen', gender: 'f',
    example: ['Elena es de Italia.', 'Elena ist aus Italien.'],
    context: 'Ländernamen stehen meist ohne Artikel.',
  }),
  vocab(vocabId('nacionalidades', 1), 1, {
    es: 'alemán / alemana', de: 'deutsch (Deutscher / Deutsche)', pos: 'adjektiv',
    acceptDe: ['deutsch', 'deutscher', 'deutsche', 'deutscher / deutsche', 'deutscher/deutsche'],
    acceptEs: ['alemán', 'alemana'],
    forms: ['alemán', 'alemana', 'alemanes', 'alemanas'],
    example: ['Lukas es alemán.', 'Lukas ist Deutscher.'],
    context: 'Die Form richtet sich nach der Person: {es|alemán} (Mann), {es|alemana} (Frau). Nationalitäten schreibt man klein.',
  }),
  vocab(vocabId('nacionalidades', 2), 1, {
    es: 'español / española', de: 'spanisch (Spanier / Spanierin)', pos: 'adjektiv',
    acceptDe: ['spanisch', 'spanier', 'spanierin', 'spanier / spanierin', 'spanier/in'],
    acceptEs: ['español', 'española'],
    forms: ['español', 'española', 'españoles', 'españolas'],
    example: ['Marta es española.', 'Marta ist Spanierin.'],
    context: 'Das Wort bezeichnet auch die Sprache (Spanisch). Nationalitäten schreibt man klein.',
  }),
  vocab(vocabId('nacionalidades', 3), 1, {
    es: 'italiano / italiana', de: 'italienisch (Italiener / Italienerin)', pos: 'adjektiv',
    acceptDe: ['italienisch', 'italiener', 'italienerin', 'italiener / italienerin', 'italiener/in'],
    acceptEs: ['italiano', 'italiana'],
    forms: ['italiano', 'italiana', 'italianos', 'italianas'],
    example: ['Elena es italiana.', 'Elena ist Italienerin.'],
    context: 'Die Form richtet sich nach der Person: {es|italiano} (Mann), {es|italiana} (Frau).',
  }),
];
