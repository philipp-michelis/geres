import { vocab, vocabId } from '../builders.ts';

/** Lektion 3 – Lernen, arbeiten und sich verabreden (31 Einträge). */
export const vocabL03 = [
  // Zahlen 1–12 (für Uhrzeiten)
  vocab(vocabId('numeros', 1), 3, {
    es: 'uno', de: 'eins', pos: 'zahl', acceptDe: ['1', 'ein'], acceptEs: ['1'],
    example: ['Es la una.', 'Es ist ein Uhr.'],
    context: 'Vor weiblichen Nomen und bei der Uhrzeit: {es|una} ({es|la una}); vor männlichen Nomen: {es|un}.',
  }),
  vocab(vocabId('numeros', 2), 3, {
    es: 'dos', de: 'zwei', pos: 'zahl', acceptDe: ['2'], acceptEs: ['2'],
    example: ['Son las dos.', 'Es ist zwei Uhr.'], context: 'Ab zwei Uhr steht {es|son las} (Mehrzahl).',
  }),
  vocab(vocabId('numeros', 3), 3, {
    es: 'tres', de: 'drei', pos: 'zahl', acceptDe: ['3'], acceptEs: ['3'],
    example: ['Son las tres.', 'Es ist drei Uhr.'], context: 'Zählform wie im Deutschen.',
  }),
  vocab(vocabId('numeros', 4), 3, {
    es: 'cuatro', de: 'vier', pos: 'zahl', acceptDe: ['4'], acceptEs: ['4'],
    example: ['Son las cuatro.', 'Es ist vier Uhr.'], context: 'Zählform wie im Deutschen.',
  }),
  vocab(vocabId('numeros', 5), 3, {
    es: 'cinco', de: 'fünf', pos: 'zahl', acceptDe: ['5', 'fuenf'], acceptEs: ['5'],
    example: ['Son las cinco.', 'Es ist fünf Uhr.'], context: 'Zählform wie im Deutschen.',
  }),
  vocab(vocabId('numeros', 6), 3, {
    es: 'seis', de: 'sechs', pos: 'zahl', acceptDe: ['6'], acceptEs: ['6'],
    example: ['¿Quedamos a las seis?', 'Treffen wir uns um sechs?'], context: 'Zählform wie im Deutschen.',
  }),
  vocab(vocabId('numeros', 7), 3, {
    es: 'siete', de: 'sieben', pos: 'zahl', acceptDe: ['7'], acceptEs: ['7'],
    example: ['Son las siete.', 'Es ist sieben Uhr.'], context: 'Zählform wie im Deutschen.',
  }),
  vocab(vocabId('numeros', 8), 3, {
    es: 'ocho', de: 'acht', pos: 'zahl', acceptDe: ['8'], acceptEs: ['8'],
    example: ['Quedamos a las ocho.', 'Wir treffen uns um acht.'], context: 'Zählform wie im Deutschen.',
  }),
  vocab(vocabId('numeros', 9), 3, {
    es: 'nueve', de: 'neun', pos: 'zahl', acceptDe: ['9'], acceptEs: ['9'],
    example: ['Estudio a las nueve.', 'Ich lerne um neun.'], context: 'Zählform wie im Deutschen.',
  }),
  vocab(vocabId('numeros', 10), 3, {
    es: 'diez', de: 'zehn', pos: 'zahl', acceptDe: ['10'], acceptEs: ['10'],
    example: ['Trabajo a las diez.', 'Ich arbeite um zehn.'], context: 'Zählform wie im Deutschen.',
  }),
  vocab(vocabId('numeros', 11), 3, {
    es: 'once', de: 'elf', pos: 'zahl', acceptDe: ['11'], acceptEs: ['11'],
    example: ['Son las once.', 'Es ist elf Uhr.'], context: 'Zählform wie im Deutschen.',
  }),
  vocab(vocabId('numeros', 12), 3, {
    es: 'doce', de: 'zwölf', pos: 'zahl', acceptDe: ['12', 'zwoelf'], acceptEs: ['12'],
    example: ['Son las doce.', 'Es ist zwölf Uhr.'], context: 'Zählform wie im Deutschen.',
  }),
  // Verben (regelmäßig)
  vocab(vocabId('verbos', 4), 3, {
    es: 'estudiar', de: 'lernen; studieren', pos: 'verb', acceptDe: ['studieren', 'lernen', 'lernen / studieren', 'studieren / lernen'],
    forms: ['estudiar', 'estudio', 'estudias', 'estudia', 'estudiamos', 'estudiáis', 'estudian'],
    example: ['Elena estudia español.', 'Elena lernt Spanisch.'],
    context: 'Regelmäßig auf {es|-ar}: {es|estudio, estudias, estudia, estudiamos, estudiáis, estudian}.',
  }),
  vocab(vocabId('verbos', 5), 3, {
    es: 'trabajar', de: 'arbeiten', pos: 'verb',
    forms: ['trabajar', 'trabajo', 'trabajas', 'trabaja', 'trabajamos', 'trabajáis', 'trabajan'],
    example: ['Yo trabajo por la tarde.', 'Ich arbeite nachmittags.'],
    context: 'Regelmäßig auf {es|-ar}.',
  }),
  vocab(vocabId('verbos', 6), 3, {
    es: 'hablar', de: 'sprechen', pos: 'verb', acceptDe: ['reden'],
    forms: ['hablar', 'hablo', 'hablas', 'habla', 'hablamos', 'habláis', 'hablan'],
    example: ['Hablo español y alemán.', 'Ich spreche Spanisch und Deutsch.'],
    context: 'Regelmäßig auf {es|-ar}. Das h wird nicht gesprochen.',
  }),
  vocab(vocabId('verbos', 7), 3, {
    es: 'comer', de: 'essen', pos: 'verb',
    forms: ['comer', 'como', 'comes', 'come', 'comemos', 'coméis', 'comen'],
    example: ['Como a las doce y media.', 'Ich esse um halb eins.'],
    context: 'Regelmäßig auf {es|-er}: {es|como, comes, come, comemos, coméis, comen}.',
  }),
  vocab(vocabId('verbos', 8), 3, {
    es: 'leer', de: 'lesen', pos: 'verb',
    forms: ['leer', 'leo', 'lees', 'lee', 'leemos', 'leéis', 'leen'],
    example: ['Leo en la universidad.', 'Ich lese in der Universität.'],
    context: 'Regelmäßig auf {es|-er}: {es|leo, lees, lee, leemos, leéis, leen}.',
  }),
  vocab(vocabId('verbos', 9), 3, {
    es: 'vivir', de: 'wohnen', pos: 'verb', acceptDe: ['leben', 'wohnen / leben', 'leben / wohnen'],
    forms: ['vivir', 'vivo', 'vives', 'vive', 'vivimos', 'vivís', 'viven'],
    example: ['Ana vive en Valencia.', 'Ana wohnt in Valencia.'],
    context: 'Regelmäßig auf {es|-ir}: {es|vivo, vives, vive, vivimos, vivís, viven}.',
  }),
  vocab(vocabId('verbos', 10), 3, {
    es: 'escribir', de: 'schreiben', pos: 'verb',
    forms: ['escribir', 'escribo', 'escribes', 'escribe', 'escribimos', 'escribís', 'escriben'],
    example: ['Elena escribe en español.', 'Elena schreibt auf Spanisch.'],
    context: 'Regelmäßig auf {es|-ir}.',
  }),
  vocab(vocabId('verbos', 11), 3, {
    es: 'quedar', de: 'sich treffen', pos: 'verb', acceptDe: ['sich verabreden', 'treffen', 'verabreden', 'sich treffen / sich verabreden'],
    forms: ['quedar', 'quedo', 'quedas', 'queda', 'quedamos', 'quedáis', 'quedan'],
    example: ['¿Quedamos a las ocho?', 'Treffen wir uns um acht?'],
    context: 'Regelmäßig auf {es|-ar}. Mit {es|¿Quedamos…?} schlägst du ein Treffen vor („Sollen wir uns … treffen?“). Das ist im europäischen Spanisch sehr üblich; in anderen Varietäten sind für Verabredungen auch andere Wendungen geläufig.',
  }),
  // Fragen und Uhrzeit
  vocab(vocabId('preguntas', 4), 3, {
    es: '¿qué hora es?', de: 'Wie spät ist es?', pos: 'wendung', acceptDe: ['wie spät ist es', 'wie viel uhr ist es', 'wieviel uhr ist es', 'wie viel uhr', 'wie spaet ist es'],
    forms: ['qué', 'hora', 'es'],
    example: ['¿Qué hora es? – Son las tres.', 'Wie spät ist es? – Es ist drei Uhr.'],
    context: 'Antwort mit {es|Es la una} oder {es|Son las…}.',
  }),
  vocab(vocabId('preguntas', 5), 3, {
    es: '¿a qué hora?', de: 'um wie viel Uhr?', pos: 'wendung', acceptDe: ['um wieviel uhr', 'um wie viel uhr'],
    forms: ['a', 'qué', 'hora'],
    example: ['¿A qué hora quedamos?', 'Um wie viel Uhr treffen wir uns?'],
    context: 'Antwort mit {es|a las…} (bei eins: {es|a la una}).',
  }),
  vocab(vocabId('tiempo', 1), 3, {
    es: 'y media', de: 'und 30 Minuten (…:30)', pos: 'wendung', acceptDe: ['und eine halbe', 'und eine halbe stunde', ':30', '30 minuten nach', 'und dreißig minuten'],
    forms: ['y', 'media'],
    example: ['Son las tres y media.', 'Es ist halb vier.'],
    context: 'Achtung: {es|las tres y media} ist 3:30 – im Deutschen „halb vier“. Gemeint ist dieselbe Uhrzeit, nur wird sie anders gebildet: Das Spanische zählt von der vollen Stunde aus, das Deutsche von der kommenden.',
  }),
  vocab(vocabId('tiempo', 2), 3, {
    es: 'y cuarto', de: 'Viertel nach', pos: 'wendung', acceptDe: ['und viertel', 'viertel nach (…:15)', '15 minuten nach'],
    forms: ['y', 'cuarto'],
    example: ['Es la una y cuarto.', 'Es ist Viertel nach eins.'],
    context: 'Nach der vollen Stunde: {es|las ocho y cuarto} = 8:15.',
  }),
  vocab(vocabId('tiempo', 3), 3, {
    es: 'menos cuarto', de: 'Viertel vor', pos: 'wendung', acceptDe: ['viertel vor (…:45)', '15 minuten vor', 'ein viertel vor'],
    forms: ['menos', 'cuarto'],
    example: ['Son las siete menos cuarto.', 'Es ist Viertel vor sieben.'],
    context: 'Die kommende Stunde wird genannt: {es|las siete menos cuarto} = 6:45.',
  }),
  vocab(vocabId('tiempo', 4), 3, {
    es: 'por la mañana', de: 'morgens', pos: 'wendung', acceptDe: ['vormittags', 'am morgen', 'am vormittag', 'am morgen / vormittag', 'morgens / vormittags'],
    forms: ['por', 'la', 'mañana'],
    example: ['Por la mañana estudio.', 'Morgens lerne ich.'],
    context: '{es|La mañana} (mit Artikel) ist der Morgen/Vormittag; {es|mañana} ohne Artikel heißt „morgen“ (der nächste Tag): Die Form entscheidet.',
  }),
  vocab(vocabId('tiempo', 5), 3, {
    es: 'por la tarde', de: 'nachmittags', pos: 'wendung', acceptDe: ['am nachmittag', 'nachmittags / am nachmittag'],
    forms: ['por', 'la', 'tarde'],
    example: ['Por la tarde trabajo.', 'Nachmittags arbeite ich.'],
    context: '{es|La tarde} reicht in Spanien bis in den frühen Abend.',
  }),
  vocab(vocabId('tiempo', 6), 3, {
    es: 'hoy', de: 'heute', pos: 'adverb',
    example: ['Hoy trabajo.', 'Heute arbeite ich.'],
    context: 'Zeitangabe, steht oft am Satzanfang.',
  }),
  vocab(vocabId('tiempo', 7), 3, {
    es: 'martes', de: 'Dienstag', pos: 'nomen', gender: 'm', acceptDe: ['der dienstag'], acceptEs: ['el martes'],
    example: ['Hoy es martes.', 'Heute ist Dienstag.'],
    context: 'Wochentage sind maskulin und werden klein geschrieben: {es|el martes} = am Dienstag.',
  }),
  vocab(vocabId('palabras', 6), 3, {
    es: 'con', de: 'mit', pos: 'praeposition',
    example: ['Como con Elena.', 'Ich esse mit Elena.'],
    context: 'Begleitung: {es|con Elena}.',
  }),
  vocab(vocabId('palabras', 7), 3, {
    es: 'vale', de: 'okay', pos: 'wendung', acceptDe: ['ok', 'einverstanden', 'in ordnung', 'alles klar', 'gut', 'okay / einverstanden'],
    example: ['¿Quedamos a las ocho? – Vale.', 'Treffen wir uns um acht? – Okay.'],
    context: 'Sehr gebräuchlich in Spanien für „okay, einverstanden“. In anderen Varietäten sind andere Wörter üblich (z. B. {es|bueno}) – beides ist Standardsprache.',
  }),
];
