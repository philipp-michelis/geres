import { vocab, vocabId } from '../builders.ts';

/** Lektion 2 – Ein Zimmer und seine Umgebung (24 Einträge). */
export const vocabL02 = [
  vocab(vocabId('habitacion', 1), 2, {
    es: 'la habitación', de: 'das Zimmer', pos: 'nomen', gender: 'f', plural: 'las habitaciones',
    acceptDe: ['zimmer', 'raum', 'der raum'], acceptEs: [],
    example: ['La habitación es grande.', 'Das Zimmer ist groß.'],
    context: 'Wörter auf {es|-ción} sind fast immer feminin. Plural: {es|las habitaciones} (der Akzent entfällt).',
  }),
  vocab(vocabId('habitacion', 2), 2, {
    es: 'la cama', de: 'das Bett', pos: 'nomen', gender: 'f', plural: 'las camas',
    acceptDe: ['bett'],
    example: ['Hay una cama.', 'Es gibt ein Bett.'],
    context: 'Feminin, obwohl „das Bett“ im Deutschen sächlich ist.',
  }),
  vocab(vocabId('habitacion', 3), 2, {
    es: 'el armario', de: 'der Schrank', pos: 'nomen', gender: 'm', plural: 'los armarios',
    acceptDe: ['schrank', 'kleiderschrank'],
    example: ['El armario es pequeño.', 'Der Schrank ist klein.'],
    context: 'Wörter auf {es|-o} sind meist maskulin.',
  }),
  vocab(vocabId('habitacion', 4), 2, {
    es: 'la mesa', de: 'der Tisch', pos: 'nomen', gender: 'f', plural: 'las mesas',
    acceptDe: ['tisch'],
    example: ['La mesa está en la habitación.', 'Der Tisch steht im Zimmer.'],
    context: '{es|La mesa} ist feminin, „der Tisch“ im Deutschen maskulin: Das Geschlecht lernst du mit jedem Wort mit.',
  }),
  vocab(vocabId('habitacion', 5), 2, {
    es: 'la silla', de: 'der Stuhl', pos: 'nomen', gender: 'f', plural: 'las sillas',
    acceptDe: ['stuhl'],
    example: ['Hay una silla y una mesa.', 'Es gibt einen Stuhl und einen Tisch.'],
    context: 'Feminin, obwohl „der Stuhl“ im Deutschen maskulin ist.',
  }),
  vocab(vocabId('habitacion', 6), 2, {
    es: 'la cocina', de: 'die Küche', pos: 'nomen', gender: 'f', plural: 'las cocinas',
    acceptDe: ['küche', 'kueche'],
    example: ['La cocina está al lado de la habitación.', 'Die Küche ist neben dem Zimmer.'],
    context: 'Wörter auf {es|-a} sind meist feminin.',
  }),
  vocab(vocabId('habitacion', 7), 2, {
    es: 'el baño', de: 'das Bad', pos: 'nomen', gender: 'm', plural: 'los baños',
    acceptDe: ['bad', 'badezimmer', 'das badezimmer', 'toilette'],
    example: ['El baño es pequeño.', 'Das Bad ist klein.'],
    context: 'Maskulin, obwohl „das Bad“ im Deutschen sächlich ist. Mit ñ: ein eigener Buchstabe.',
  }),
  vocab(vocabId('habitacion', 8), 2, {
    es: 'la universidad', de: 'die Universität', pos: 'nomen', gender: 'f', plural: 'las universidades',
    acceptDe: ['universität', 'uni', 'hochschule', 'universitaet'],
    example: ['La universidad está cerca.', 'Die Universität ist in der Nähe.'],
    context: 'Wörter auf {es|-dad} sind feminin. Plural: {es|las universidades}.',
  }),
  vocab(vocabId('adjetivos', 1), 2, {
    es: 'grande', de: 'groß', pos: 'adjektiv', acceptDe: ['gross'],
    forms: ['grande', 'grandes'],
    example: ['La mesa es grande.', 'Der Tisch ist groß.'],
    context: 'Gleiche Form für männlich und weiblich; Plural: {es|grandes}.',
  }),
  vocab(vocabId('adjetivos', 2), 2, {
    es: 'pequeño / pequeña', de: 'klein', pos: 'adjektiv', acceptEs: ['pequeño', 'pequeña'],
    forms: ['pequeño', 'pequeña', 'pequeños', 'pequeñas'],
    example: ['El armario es pequeño.', 'Der Schrank ist klein.'],
    context: 'Mit ñ: ein eigener Buchstabe – ersetzt man es durch ein einfaches n, ist die Schreibung falsch.',
  }),
  vocab(vocabId('adjetivos', 3), 2, {
    es: 'tranquilo / tranquila', de: 'ruhig', pos: 'adjektiv', acceptEs: ['tranquilo', 'tranquila'],
    forms: ['tranquilo', 'tranquila', 'tranquilos', 'tranquilas'],
    example: ['La habitación es tranquila.', 'Das Zimmer ist ruhig.'],
    context: 'Passt sich Geschlecht und Zahl an: {es|tranquilo, tranquila, tranquilos, tranquilas}.',
  }),
  vocab(vocabId('adjetivos', 4), 2, {
    es: 'barato / barata', de: 'günstig', pos: 'adjektiv', acceptDe: ['billig', 'preiswert', 'günstig / billig', 'guenstig'], acceptEs: ['barato', 'barata'],
    forms: ['barato', 'barata', 'baratos', 'baratas'],
    example: ['La habitación es barata.', 'Das Zimmer ist günstig.'],
    context: 'Passt sich an: {es|barato, barata, baratos, baratas}.',
  }),
  vocab(vocabId('verbos', 2), 2, {
    es: 'estar', de: 'sein (Ort); sich befinden', pos: 'verb', acceptDe: ['sich befinden', 'sein', 'sein (ort)', 'sich befinden / sein', 'sein / sich befinden'],
    forms: ['estar', 'estoy', 'estás', 'está', 'estamos', 'estáis', 'están'],
    example: ['La silla está al lado de la mesa.', 'Der Stuhl steht neben dem Tisch.'],
    context: 'Unregelmäßig: {es|estoy, estás, está, estamos, estáis, están}. Für den Ort: {es|¿Dónde está…?} Mehr im Artikel «hay, estar und ser».',
  }),
  vocab(vocabId('verbos', 3), 2, {
    es: 'hay', de: 'es gibt', pos: 'wendung', acceptDe: ['gibt es', 'da ist', 'da sind', 'es ist vorhanden'],
    example: ['En la habitación hay una cama.', 'Im Zimmer gibt es ein Bett.'],
    context: 'Unveränderlich für Einzahl und Mehrzahl: {es|Hay una silla. Hay sillas.} Verneint: {es|No hay mesa.}',
  }),
  vocab(vocabId('articulos', 1), 2, {
    es: 'el / la / los / las', de: 'der / die / das (bestimmter Artikel)', pos: 'artikel',
    acceptDe: ['der', 'die', 'das', 'der / die / das', 'bestimmter artikel', 'der die das'],
    acceptEs: ['el', 'la', 'los', 'las', 'el la los las', 'el / la'],
    forms: ['el', 'la', 'los', 'las'],
    example: ['La cama y el armario están en la habitación.', 'Das Bett und der Schrank sind im Zimmer.'],
    context: 'Männlich {es|el}/{es|los}, weiblich {es|la}/{es|las}. Es gibt kein sächliches Geschlecht.',
  }),
  vocab(vocabId('articulos', 2), 2, {
    es: 'un / una / unos / unas', de: 'ein / eine (unbestimmter Artikel)', pos: 'artikel',
    acceptDe: ['ein', 'eine', 'ein / eine', 'unbestimmter artikel', 'ein eine'],
    acceptEs: ['un', 'una', 'unos', 'unas', 'un una unos unas', 'un / una'],
    forms: ['un', 'una', 'unos', 'unas'],
    example: ['Hay una mesa y un armario.', 'Es gibt einen Tisch und einen Schrank.'],
    context: '{es|unos}/{es|unas} heißt „einige“ und wird oft nicht übersetzt.',
  }),
  vocab(vocabId('lugar', 1), 2, {
    es: 'en', de: 'in', pos: 'praeposition', acceptDe: ['auf', 'an', 'in / auf / an', 'in / an / auf'],
    example: ['Lukas está en la universidad.', 'Lukas ist in der Universität.'],
    context: 'Allgemeine Ortsangabe: in, auf, an.',
  }),
  vocab(vocabId('lugar', 2), 2, {
    es: 'cerca de', de: 'in der Nähe von', pos: 'praeposition', acceptDe: ['nahe', 'in der nähe', 'nahe bei'],
    forms: ['cerca', 'de'],
    example: ['La habitación está cerca de la universidad.', 'Das Zimmer ist in der Nähe der Universität.'],
    context: 'Gegenteil: {es|lejos de}.',
  }),
  vocab(vocabId('lugar', 3), 2, {
    es: 'lejos de', de: 'weit weg von', pos: 'praeposition', acceptDe: ['weit von', 'weit entfernt von', 'fern von', 'weit weg'],
    forms: ['lejos', 'de'],
    example: ['La habitación está lejos de la universidad.', 'Das Zimmer ist weit von der Universität entfernt.'],
    context: 'Gegenteil: {es|cerca de}.',
  }),
  vocab(vocabId('lugar', 4), 2, {
    es: 'al lado de', de: 'neben', pos: 'praeposition', acceptDe: ['daneben', 'direkt neben', 'neben / daneben'],
    forms: ['al', 'lado', 'de'],
    example: ['El baño está al lado de la cocina.', 'Das Bad ist neben der Küche.'],
    context: 'Feste Wendung; {es|al} ist die Verschmelzung der Präposition a mit dem Artikel el.',
  }),
  vocab(vocabId('palabras', 5), 2, {
    es: 'pero', de: 'aber', pos: 'konjunktion',
    example: ['La habitación es pequeña, pero es barata.', 'Das Zimmer ist klein, aber günstig.'],
    context: 'Vor {es|pero} steht im Spanischen ein Komma.',
  }),
  vocab(vocabId('preguntas', 6), 2, {
    es: '¿cómo?', de: 'wie?', pos: 'fragewort', acceptDe: ['wie'],
    example: ['¿Cómo es la habitación?', 'Wie ist das Zimmer?'],
    context: 'Fragt nach der Art oder Beschaffenheit: {es|¿Cómo es…?} Mit Akzent; ohne Akzent ist es ein anderes Wort.',
  }),
  vocab(vocabId('preguntas', 7), 2, {
    es: '¿dónde?', de: 'wo?', pos: 'fragewort', acceptDe: ['wo'],
    example: ['¿Dónde está la cocina?', 'Wo ist die Küche?'],
    context: 'Fragt nach dem Ort; die Antwort steht mit {es|estar}: {es|¿Dónde está…?} Aus {es|¿de dónde?} (woher?) schon bekannt.',
  }),
  vocab(vocabId('preguntas', 3), 2, {
    es: '¿qué?', de: 'was?', pos: 'fragewort', acceptDe: ['was', 'welche', 'welcher', 'welches'],
    example: ['¿Qué hay en la habitación?', 'Was gibt es im Zimmer?'],
    context: 'Mit Akzent; {es|que} ohne Akzent ist ein anderes Wort („dass“).',
  }),
];
