import { vocab, vocabId } from '../builders.ts';

/** Lektion 4 – Gemeinsam Freizeit planen (15 Einträge). */
export const vocabL04 = [
  vocab(vocabId('gustar', 1), 4, {
    es: 'me gusta / te gusta', de: 'mir gefällt / dir gefällt', pos: 'wendung',
    acceptDe: ['ich mag', 'du magst', 'mir gefällt', 'dir gefällt', 'ich mag / du magst', 'mir gefällt / dir gefällt'],
    acceptEs: ['me gusta', 'te gusta'],
    forms: ['me', 'te', 'gusta'],
    example: ['Me gusta la música.', 'Ich mag Musik.'],
    context: 'Die Sache ist das Subjekt: {es|Me gusta bailar.} Mehr im Artikel «gustar».',
  }),
  vocab(vocabId('gustar', 2), 4, {
    es: 'me gustan / te gustan', de: 'mir gefallen / dir gefallen', pos: 'wendung',
    acceptDe: ['ich mag', 'du magst', 'mir gefallen', 'dir gefallen', 'mir gefallen / dir gefallen'],
    acceptEs: ['me gustan', 'te gustan'],
    forms: ['me', 'te', 'gustan'],
    example: ['Me gustan los conciertos.', 'Ich mag Konzerte.'],
    context: 'Bei mehreren Dingen steht die Mehrzahlform {es|gustan}.',
  }),
  vocab(vocabId('gustar', 3), 4, {
    es: '¿y a ti?', de: 'und dir?', pos: 'wendung', acceptDe: ['und du', 'und dir', 'und du?'],
    forms: ['y', 'a', 'ti'],
    example: ['Me gusta bailar. ¿Y a ti?', 'Ich tanze gern. Und du?'],
    context: 'Rückfrage nach der Meinung des anderen.',
  }),
  vocab(vocabId('gustar', 4), 4, {
    es: 'a mí también', de: 'mir auch', pos: 'wendung', acceptDe: ['ich auch', 'mir auch'],
    forms: ['a', 'mí', 'también'],
    example: ['Me gusta la música. – A mí también.', 'Ich mag Musik. – Mir auch.'],
    context: 'Mit Akzent! {es|mí} (mir) ist nicht {es|mi} (mein).',
  }),
  vocab(vocabId('ocio', 1), 4, {
    es: 'la música', de: 'die Musik', pos: 'nomen', gender: 'f', acceptDe: ['musik'],
    example: ['La música es tranquila.', 'Die Musik ist ruhig.'],
    context: 'Feminin, auf {es|-a}. Betont wird die erste Silbe (mú-si-ca).',
  }),
  vocab(vocabId('ocio', 2), 4, {
    es: 'el cine', de: 'das Kino', pos: 'nomen', gender: 'm', acceptDe: ['kino'],
    example: ['El cine está cerca de la universidad.', 'Das Kino ist in der Nähe der Universität.'],
    context: 'Maskulin, obwohl „das Kino“ im Deutschen sächlich ist.',
  }),
  vocab(vocabId('ocio', 3), 4, {
    es: 'el parque', de: 'der Park', pos: 'nomen', gender: 'm', plural: 'los parques', acceptDe: ['park'],
    example: ['El parque es grande y tranquilo.', 'Der Park ist groß und ruhig.'],
    context: 'Wörter auf {es|-e} haben kein festes Geschlecht – mit Artikel lernen.',
  }),
  vocab(vocabId('ocio', 4), 4, {
    es: 'el concierto', de: 'das Konzert', pos: 'nomen', gender: 'm', plural: 'los conciertos', acceptDe: ['konzert'],
    example: ['El concierto es el sábado.', 'Das Konzert ist am Samstag.'],
    context: 'Maskulin, obwohl „das Konzert“ im Deutschen sächlich ist. Bei Veranstaltungen steht der Zeitpunkt (und der Ort) mit {es|ser}: {es|El concierto es en el parque.} Mehr im Artikel «hay, estar und ser».',
  }),
  vocab(vocabId('ocio', 5), 4, {
    es: 'sábado', de: 'Samstag', pos: 'nomen', gender: 'm', acceptDe: ['der samstag', 'sonnabend'], acceptEs: ['el sábado'],
    example: ['El sábado hay un concierto.', 'Am Samstag gibt es ein Konzert.'],
    context: '{es|El sábado} = am Samstag. Wochentage schreibt man klein.',
  }),
  vocab(vocabId('ocio', 6), 4, {
    es: 'gratis', de: 'kostenlos', pos: 'adjektiv', acceptDe: ['gratis', 'umsonst'],
    example: ['El concierto es gratis.', 'Das Konzert ist kostenlos.'],
    context: 'Unveränderlich – keine Endung für männlich/weiblich oder Mehrzahl.',
  }),
  vocab(vocabId('ocio', 7), 4, {
    es: 'amigo / amiga', de: 'Freund / Freundin (kein Partner)', pos: 'nomen', gender: 'mf', plural: 'amigos / amigas',
    acceptDe: ['freund', 'freundin', 'freund/in', 'freund / freundin', 'freundin / freund'], acceptEs: ['amigo', 'amiga', 'el amigo', 'la amiga'],
    forms: ['amigo', 'amiga', 'amigos', 'amigas'],
    example: ['Ana es una amiga de Lukas.', 'Ana ist eine Freundin von Lukas.'],
    context: 'Männlich {es|el amigo}, weiblich {es|la amiga}; eine gemischte Gruppe heißt {es|los amigos}. {es|amigo/amiga} meint Freundschaft, nicht eine Liebesbeziehung.',
  }),
  vocab(vocabId('verbos', 12), 4, {
    es: 'bailar', de: 'tanzen', pos: 'verb',
    forms: ['bailar', 'bailo', 'bailas', 'baila', 'bailamos', 'bailáis', 'bailan'],
    example: ['Elena baila en el parque.', 'Elena tanzt im Park.'],
    context: 'Regelmäßig auf {es|-ar}. Nach {es|me gusta} steht der Infinitiv: {es|Me gusta bailar.}',
  }),
  vocab(vocabId('verbos', 13), 4, {
    es: 'cocinar', de: 'kochen', pos: 'verb',
    forms: ['cocinar', 'cocino', 'cocinas', 'cocina', 'cocinamos', 'cocináis', 'cocinan'],
    example: ['Me gusta cocinar.', 'Ich koche gern.'],
    context: 'Regelmäßig auf {es|-ar}. Achtung: {es|la cocina} ist die Küche, {es|cocina} (ohne Artikel) kann auch „er/sie kocht“ heißen.',
  }),
  vocab(vocabId('verbos', 14), 4, {
    es: 'escuchar', de: 'hören', pos: 'verb', acceptDe: ['zuhören', 'hören / zuhören', 'anhören'],
    forms: ['escuchar', 'escucho', 'escuchas', 'escucha', 'escuchamos', 'escucháis', 'escuchan'],
    example: ['Elena escucha música.', 'Elena hört Musik.'],
    context: 'Regelmäßig auf {es|-ar}. {es|escuchar} heißt zuhören, anhören und Musik hören; das bloße Wahrnehmen von Geräuschen wird später mit einem anderen Verb ausgedrückt.',
  }),
  vocab(vocabId('palabras', 8), 4, {
    es: 'mucho', de: 'viel', pos: 'adverb', acceptDe: ['sehr', 'viel / sehr', 'sehr viel'],
    example: ['Me gusta mucho la música.', 'Ich mag Musik sehr.'],
    context: 'Nach {es|gusta} steht {es|mucho} hinter dem Verb: {es|Me gusta mucho el cine.} Aus {es|mucho gusto} schon bekannt.',
  }),
];
