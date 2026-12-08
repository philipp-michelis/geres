import type { GrammarArticle } from '../../domain/content-types.ts';
import { GRAMMAR, RIGHTS, exId, lessonId, review } from '../builders.ts';

export const grammarHayEstar: GrammarArticle = {
  id: GRAMMAR.hayEstar,
  revision: 1,
  title: 'hay, estar und ser nach Funktion',
  summary: 'Drei Verbformen, drei Aufgaben: Existenz ({es|hay}), Ort ({es|estar}) und Art oder Identität ({es|ser}).',
  level: 'A1',
  lessonIds: [lessonId(2), lessonId(3), lessonId(4)],
  exerciseIds: [exId(2, 4), exId(2, 7), exId(2, 9), exId(4, 8)],
  rights: RIGHTS,
  review: review(),
  blocks: [
    {
      type: 'p',
      text: 'Alle drei Wörter werden im Deutschen oft mit „sein“ oder „es gibt“ übersetzt. Im Spanischen entscheidest du nach der **Funktion** des Satzes: Willst du sagen, dass etwas **existiert**, wo etwas **ist** oder **wie/was** etwas ist?',
    },
    {
      type: 'table',
      caption: 'Überblick',
      head: ['Funktion', 'Wort', 'Beispiel'],
      rows: [
        ['Existenz: „es gibt“', '{es|hay}', '{es|Hay una cama.}'],
        ['Ort / Lage eines bestimmten Dinges', '{es|estar}', '{es|La cocina está al lado de la habitación.}'],
        ['Identität, Herkunft, Beruf, Eigenschaft', '{es|ser}', '{es|La habitación es grande.}'],
        ['Zeitpunkt, Veranstaltung', '{es|ser}', '{es|Hoy es martes.} / {es|El concierto es a las ocho.}'],
      ],
    },
    {
      type: 'rule',
      title: 'hay – es gibt',
      text: '{es|hay} sagt, dass etwas vorhanden ist. Die Form ist unveränderlich ({es|Hay una silla. Hay sillas.}). Danach steht der unbestimmte Artikel oder gar keiner, aber nicht {es|el} oder {es|la}. Verneint: {es|No hay mesa.} Fragen: {es|¿Qué hay en la habitación?}',
    },
    {
      type: 'rule',
      title: 'estar – wo etwas ist',
      text: '{es|estar} nennt den Ort eines bestimmten Dinges oder einer Person. Typische Ortsangaben: {es|en}, {es|cerca de}, {es|lejos de}, {es|al lado de}. Die Frage heißt {es|¿Dónde está …?}',
    },
    {
      type: 'table',
      caption: 'estar (unregelmäßig)',
      head: ['Person', 'estar'],
      rows: [
        ['ich', '{es|estoy}'],
        ['du', '{es|estás}'],
        ['er / sie / Sie', '{es|está}'],
        ['wir', '{es|estamos}'],
        ['ihr', '{es|estáis}'],
        ['sie / Sie (Mehrzahl)', '{es|están}'],
      ],
    },
    {
      type: 'rule',
      title: 'ser – wer oder wie etwas ist',
      text: '{es|ser} beschreibt Identität, Herkunft, Beruf und Eigenschaften: {es|La habitación es tranquila.} Auch für Uhrzeiten gebraucht man {es|ser} (ab Lektion 3), zum Beispiel {es|Es la una.}',
    },
    {
      type: 'contrast',
      title: 'Eigenschaft, Ort oder Existenz?',
      items: [
        { es: 'La cocina es grande.', de: 'Die Küche ist groß.', note: 'Eigenschaft → {es|ser}' },
        { es: 'La cocina está al lado de la habitación.', de: 'Die Küche ist neben dem Zimmer.', note: 'Ort → {es|estar}' },
        { es: 'Hay una cocina.', de: 'Es gibt eine Küche.', note: 'Existenz → {es|hay}' },
      ],
    },
    {
      type: 'warn',
      text: 'Die oft gehörte Faustregel „{es|ser} = dauerhaft, {es|estar} = vorübergehend“ führt in die Irre. {es|La universidad está en Madrid.} gilt dauerhaft – trotzdem steht {es|estar}, weil es um den Ort geht. {es|Elena es estudiante.} ist nicht für immer – trotzdem steht {es|ser}, weil es um Identität oder Beruf geht. Frage dich lieber: Geht es um Existenz, um Ort oder um die Art des Dinges?',
    },
    {
      type: 'p',
      text: 'Später kommt dazu: Zustände und Befinden werden ebenfalls mit {es|estar} ausgedrückt. Bei Veranstaltungen steht der Zeitpunkt mit {es|ser} ({es|El concierto es a las ocho.}), und auch der Ort ({es|El concierto es en el parque.}), weil das Konzert dort „stattfindet“ und sich nicht „befindet“.',
    },
  ],
};

export const grammarPraesens: GrammarArticle = {
  id: GRAMMAR.praesens,
  revision: 1,
  title: 'Regelmäßiges Präsens',
  summary: 'Infinitivendung weg, Personenendung dran: so bildest du das Präsens von {es|-ar}-, {es|-er}- und {es|-ir}-Verben.',
  level: 'A1',
  lessonIds: [lessonId(3)],
  exerciseIds: [exId(3, 3), exId(3, 4), exId(3, 5)],
  rights: RIGHTS,
  review: review(),
  blocks: [
    {
      type: 'p',
      text: 'Spanische Verben enden im Infinitiv auf {es|-ar}, {es|-er} oder {es|-ir}. Beim regelmäßigen Präsens nimmst du die Endung weg und hängst die Personenendung an den Stamm: {es|habl-ar} → {es|hablo}.',
    },
    {
      type: 'table',
      caption: 'Regelmäßiges Präsens',
      head: ['Person', '-ar: hablar', '-er: comer', '-ir: vivir'],
      rows: [
        ['ich', '{es|hablo}', '{es|como}', '{es|vivo}'],
        ['du', '{es|hablas}', '{es|comes}', '{es|vives}'],
        ['er / sie / Sie', '{es|habla}', '{es|come}', '{es|vive}'],
        ['wir', '{es|hablamos}', '{es|comemos}', '{es|vivimos}'],
        ['ihr', '{es|habláis}', '{es|coméis}', '{es|vivís}'],
        ['sie / Sie (Mehrzahl)', '{es|hablan}', '{es|comen}', '{es|viven}'],
      ],
    },
    {
      type: 'rule',
      title: 'Das Pronomen fällt weg',
      text: 'Die Endung zeigt die Person, deshalb sagst du {es|Estudio español.} statt {es|Yo estudio español.} Das Pronomen steht meist nur zur Betonung oder im Gegensatz: {es|Yo estudio por la mañana, pero tú trabajas.}',
    },
    {
      type: 'examples',
      items: [
        { es: 'Estudio español en la universidad.', de: 'Ich lerne Spanisch an der Universität.' },
        { es: '¿Trabajas por la tarde?', de: 'Arbeitest du nachmittags?' },
        { es: 'Ana vive en Valencia.', de: 'Ana wohnt in Valencia.' },
        { es: 'Escribimos en español.', de: 'Wir schreiben auf Spanisch.' },
      ],
    },
    {
      type: 'rule',
      title: 'Vorschläge mit der Wir-Form',
      text: 'In Fragen kann die Wir-Form etwas vorschlagen: {es|¿Quedamos a las ocho?} heißt „Treffen wir uns um acht?“. Als Aussage heißt {es|Quedamos a las ocho.} „Wir treffen uns um acht“ (abgemacht). Die Verneinung steht direkt vor der Verbform: {es|Hoy no trabajo.}',
    },
    {
      type: 'warn',
      text: 'Die Endungen von {es|vosotros} tragen einen Akzent: {es|habláis}, {es|coméis}, {es|vivís}. Verben, bei denen sich der Stamm ändert oder die ganz eigene Formen haben, werden später systematisch behandelt; {es|ser} und {es|estar} kennst du schon.',
    },
  ],
};

export const grammarZahlen: GrammarArticle = {
  id: GRAMMAR.zahlen,
  revision: 1,
  title: 'Zahlen, Uhrzeit und Zeitangaben',
  summary: 'Zahlen von 1 bis 12, die Uhrzeit mit {es|es la una / son las …} und häufige Zeitangaben.',
  level: 'A1',
  lessonIds: [lessonId(3)],
  exerciseIds: [exId(3, 6), exId(3, 7), exId(3, 8), exId(3, 9), exId(3, 14)],
  rights: RIGHTS,
  review: review(),
  blocks: [
    {
      type: 'table',
      caption: 'Zahlen 1–6',
      head: ['1', '2', '3', '4', '5', '6'],
      rows: [['{es|uno}', '{es|dos}', '{es|tres}', '{es|cuatro}', '{es|cinco}', '{es|seis}']],
    },
    {
      type: 'table',
      caption: 'Zahlen 7–12',
      head: ['7', '8', '9', '10', '11', '12'],
      rows: [['{es|siete}', '{es|ocho}', '{es|nueve}', '{es|diez}', '{es|once}', '{es|doce}']],
    },
    {
      type: 'rule',
      title: 'Wie spät ist es?',
      text: 'Gefragt wird mit {es|¿Qué hora es?} Bei „ein Uhr“ steht die Einzahl: {es|Es la una.} Ab zwei Uhr steht die Mehrzahl: {es|Son las dos.}, {es|Son las tres.} Nach der vollen Stunde: {es|y cuarto}, {es|y media}; vor der nächsten vollen Stunde: {es|menos cuarto}.',
    },
    {
      type: 'examples',
      items: [
        { es: 'Es la una.', de: 'Es ist ein Uhr.' },
        { es: 'Son las ocho y cuarto.', de: 'Es ist Viertel nach acht (8:15).' },
        { es: 'Son las siete menos cuarto.', de: 'Es ist Viertel vor sieben (6:45).', note: 'Die kommende Stunde wird genannt.' },
        { es: 'Son las tres y media.', de: 'Es ist halb vier (3:30).', note: 'Achtung: Das Spanische zählt von der vollen Stunde aus.' },
      ],
    },
    {
      type: 'contrast',
      title: 'Halb: Deutsch und Spanisch',
      items: [
        { es: 'Son las tres y media.', de: '3:30 = „halb vier“', note: 'Spanisch: drei Uhr und eine halbe Stunde (3 + 30 Minuten)' },
        { es: 'Son las doce y media.', de: '12:30 = „halb eins“', note: 'nicht „halb zwölf“' },
      ],
    },
    {
      type: 'rule',
      title: 'Zu welcher Uhrzeit?',
      text: 'Gefragt wird mit {es|¿A qué hora …?}, geantwortet mit {es|a las …}, bei eins mit {es|a la una}: {es|¿A qué hora quedamos? – A las ocho.}',
    },
    {
      type: 'table',
      caption: 'Wochentage (zur Übersicht – als Wörter kommen im Kurs {es|martes} und {es|sábado} vor)',
      head: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
      rows: [['{es|lunes}', '{es|martes}', '{es|miércoles}', '{es|jueves}', '{es|viernes}', '{es|sábado}', '{es|domingo}']],
    },
    {
      type: 'rule',
      title: 'Tag und Tageszeit',
      text: 'Wochentage sind männlich und werden klein geschrieben: {es|el martes} = „am Dienstag“. Tageszeiten: {es|por la mañana} (morgens), {es|por la tarde} (nachmittags bis in den frühen Abend). {es|Hoy} heißt „heute“. Wenn aus dem Zusammenhang nicht klar ist, ob es morgens oder abends gemeint ist, ergänzt man bei einer Uhrzeit die Tageszeit ({es|de la mañana}, {es|de la tarde}); das üben wir später. {es|por la tarde} gilt ohne Uhrzeit.',
    },
    {
      type: 'warn',
      text: 'Das Wort {es|mañana} hat zwei Bedeutungen, und die Form entscheidet: {es|la mañana} (mit Artikel) ist der Morgen/Vormittag, {es|mañana} (ohne Artikel) heißt „morgen“ (der nächste Tag). Beides zusammen: {es|mañana por la mañana} = morgen früh.',
    },
  ],
};

export const grammarGustar: GrammarArticle = {
  id: GRAMMAR.gustar,
  revision: 1,
  title: 'gustar: das Grundmuster',
  summary: 'Mit {es|me gusta} und {es|me gustan} sagst du, was dir gefällt – die Sache ist das Subjekt.',
  level: 'A1',
  lessonIds: [lessonId(4)],
  exerciseIds: [exId(4, 3), exId(4, 4), exId(4, 5), exId(4, 6), exId(4, 7)],
  rights: RIGHTS,
  review: review(),
  blocks: [
    {
      type: 'p',
      text: 'Das Spanische sagt „mögen“ andersherum: Nicht „ich mag Musik“, sondern „die Musik gefällt mir“. Die gemochte **Sache** ist das Subjekt, deshalb richtet sich die Verbform nach ihr – nicht nach dir.',
    },
    {
      type: 'table',
      caption: 'Das Grundmuster mit me (ich) und te (du)',
      head: ['Was gefällt?', 'Muster', 'Beispiel'],
      rows: [
        ['eine Sache (Einzahl)', '{es|me gusta} / {es|te gusta} + Artikel + Nomen', '{es|Me gusta la música.}'],
        ['mehrere Sachen (Mehrzahl)', '{es|me gustan} / {es|te gustan} + Artikel + Nomen im Plural', '{es|Me gustan los parques.}'],
        ['eine Tätigkeit', '{es|me gusta} / {es|te gusta} + Infinitiv', '{es|Me gusta bailar.}'],
      ],
    },
    {
      type: 'rule',
      title: 'Einzahl oder Mehrzahl?',
      text: 'Eine Sache oder ein Infinitiv: {es|gusta}. Auch bei zwei Infinitiven bleibt es bei {es|gusta}: {es|Me gusta escuchar música y leer.} Mehrere Dinge: {es|gustan}. Der bestimmte Artikel bleibt stehen, auch wenn das Deutsche keinen hat: {es|Me gusta la música.} („ich mag Musik“).',
    },
    {
      type: 'rule',
      title: 'Verneinen, nachfragen, zustimmen',
      text: '{es|no} steht ganz vorn: {es|No me gusta cocinar.} Die Rückfrage heißt {es|¿Y a ti?}, die Zustimmung {es|A mí también.} Mit {es|mucho} verstärkst du: {es|Me gusta mucho el cine.} Verneint heißt {es|no me gusta mucho} „ich mag es nicht besonders“. {es|A mí también} passt nur nach einer positiven Aussage; für „ich auch nicht“ gibt es später eine andere Wendung.',
    },
    {
      type: 'examples',
      items: [
        { es: '¿Te gusta el cine?', de: 'Magst du Kino?' },
        { es: 'No me gustan los conciertos.', de: 'Ich mag keine Konzerte.' },
        { es: 'Me gusta escuchar música y leer.', de: 'Ich höre gern Musik und lese gern.' },
        { es: 'Me gusta la música. – A mí también.', de: 'Ich mag Musik. – Ich auch.' },
      ],
    },
    {
      type: 'warn',
      text: 'Achte auf den Akzent: {es|mí} (mir) in {es|a mí} ist nicht {es|mi} (mein).',
    },
    {
      type: 'rule',
      title: 'Ausblick: Veranstaltungen',
      text: 'Bei Veranstaltungen steht auch der Ort mit {es|ser}: {es|El concierto es en el parque.} Ein Konzert „befindet sich“ nicht an einem Ort, es „findet“ dort „statt“. Das Vorhandensein sagst du weiter mit {es|hay}: {es|Hay un concierto en el parque.}',
    },
    { type: 'p', text: 'Weitere Personen (er/sie, wir, ihr, sie) folgen in späteren Lektionen; hier lernst du nur das Muster mit „mir“ und „dir“.' },
  ],
};
