import type { Lesson, LessonPart, TextDoc } from '../../domain/content-types.ts';
import { GRAMMAR, RIGHTS, choice, exId, gap, lessonId, opt, order, review, short, speak, textId, vocabId, write } from '../builders.ts';
import { vocabL04 } from '../vocab/l04.ts';

const L = 4;

export const textL04: TextDoc = {
  id: textId(L),
  lessonId: lessonId(L),
  revision: 1,
  kind: 'hinweise',
  titleEs: 'El sábado en el parque',
  titleDe: 'Veranstaltungshinweise und ein Gespräch über Interessen',
  intro: 'Drei kurze Hinweise auf Veranstaltungen und ein Gespräch, in dem Elena und Lukas herausfinden, was zu ihnen passt.',
  blocks: [
    { heading: 'Concierto en el parque', es: 'El sábado, a las ocho. Es gratis.', de: 'Am Samstag um acht. Es ist kostenlos.' },
    { heading: 'Cine en la universidad', es: 'El martes, a las siete y media.', de: 'Am Dienstag um halb acht.' },
    {
      heading: 'Cocinar con amigos',
      es: 'Cocinamos en la universidad con amigos. El martes a las seis. Es gratis.',
      de: 'Wir kochen in der Universität mit Freunden. Am Dienstag um sechs. Es ist kostenlos.',
    },
    {
      speaker: 'Elena',
      es: 'Lukas, ¿qué te gusta? Hay un concierto en el parque, hay cine en la universidad y hay «Cocinar con amigos».',
      de: 'Lukas, was magst du? Es gibt ein Konzert im Park, Kino in der Universität und «Kochen mit Freunden».',
    },
    {
      speaker: 'Lukas',
      es: 'Me gusta la música, pero no me gusta mucho el cine. ¿Y a ti?',
      de: 'Ich mag Musik, aber Kino mag ich nicht so sehr. Und du?',
    },
    {
      speaker: 'Elena',
      es: 'A mí también me gusta la música. Me gusta bailar y me gustan los parques. El concierto es gratis.',
      de: 'Ich mag Musik auch. Ich tanze gern und ich mag Parks. Das Konzert ist kostenlos.',
    },
    {
      speaker: 'Lukas',
      es: 'Vale. Me gusta escuchar música y leer, pero no me gusta cocinar. ¿Quedamos el sábado?',
      de: 'Okay. Ich höre gern Musik und lese gern, aber ich koche nicht gern. Treffen wir uns am Samstag?',
    },
    {
      speaker: 'Elena',
      es: '¡Vale! ¿A qué hora quedamos? ¿A las siete y media, en el parque?',
      de: 'Okay! Um wie viel Uhr treffen wir uns? Um halb acht, im Park?',
    },
    {
      speaker: 'Lukas',
      es: 'Vale, a las siete y media. El concierto es a las ocho.',
      de: 'Okay, um halb acht. Das Konzert ist um acht.',
    },
  ],
};

const exercises = [
  choice(L, 1, {
    title: 'Was gibt es am Samstag?',
    goal: 'Aus kurzen Hinweisen Tag und Veranstaltung entnehmen.',
    textId: textId(L),
    prompt: 'Lies die drei Hinweise. Welche Veranstaltung findet am Samstag statt?',
    hints: ['Suche {es|sábado}.'],
    explanation: 'Das Konzert im Park ist am Samstag ({es|El sábado, a las ocho}). Kino und Kochen sind am Dienstag ({es|el martes}). {es|el sábado} heißt „am Samstag“.',
    options: [
      opt('a', 'Das Konzert im Park', 'Richtig: {es|Concierto en el parque – El sábado, a las ocho.}', true),
      opt('b', 'Das Kino in der Universität', 'Das Kino ist am Dienstag ({es|el martes}).'),
      opt('c', 'Das Kochen mit Freunden', 'Das Kochen ist am Dienstag, um sechs.'),
      opt('d', 'Keine der drei', 'Am Samstag gibt es das Konzert.'),
    ],
  }),
  choice(L, 2, {
    title: 'Was sagt Lukas über das Kochen?',
    goal: 'Eine Meinungsäußerung mit {es|no me gusta} verstehen.',
    textId: textId(L),
    grammarIds: [GRAMMAR.gustar],
    prompt: 'Lukas sagt: {es|No me gusta cocinar.} Was bedeutet das?',
    explanation: '{es|Me gusta cocinar} heißt „ich koche gern“; mit {es|no} davor wird es verneint: „ich koche nicht gern“. Nach {es|gusta} steht der Infinitiv.',
    options: [
      opt('a', 'Er kocht nicht gern.', 'Richtig: {es|no me gusta} verneint {es|me gusta}.', true),
      opt('b', 'Er kocht sehr gern.', 'Das wäre {es|Me gusta mucho cocinar.} – hier steht aber {es|no}.'),
      opt('c', 'Er kann nicht kochen.', '{es|no me gusta} sagt nichts über Können, sondern über Vorlieben.'),
      opt('d', 'Er lädt Elena zum Kochen ein.', 'Das steht nicht in seinem Satz.'),
    ],
  }),
  gap(L, 3, {
    title: 'gusta oder gustan?',
    goal: 'Die Verbform nach der gemochten Sache richten: Einzahl oder Mehrzahl.',
    grammarIds: [GRAMMAR.gustar],
    vocabIds: [vocabId('gustar', 1), vocabId('gustar', 2)],
    prompt: 'Setze {es|gusta} oder {es|gustan} ein.',
    template: 'Me [[1]] la música. Me [[2]] los parques. Me [[3]] bailar.',
    hints: ['Eine Sache oder ein Infinitiv: {es|gusta}. Mehrere Dinge: {es|gustan}.'],
    explanation: 'Die gemochte Sache ist das Subjekt: {es|la música} (eine Sache) → {es|gusta}; {es|los parques} (mehrere) → {es|gustan}; ein Infinitiv zählt als eine Sache → {es|gusta}.',
    gaps: [
      { id: '1', answer: { accepted: ['gusta'] } },
      { id: '2', answer: { accepted: ['gustan'] } },
      { id: '3', answer: { accepted: ['gusta'] } },
    ],
  }),
  gap(L, 4, {
    title: 'me oder te?',
    goal: 'Zwischen {es|me gusta} (ich) und {es|te gusta} (du) unterscheiden.',
    grammarIds: [GRAMMAR.gustar],
    prompt: 'Setze {es|me} oder {es|te} ein. Im ersten Satz sprichst du über dich, im zweiten fragst du eine andere Person.',
    template: '[[1]] gusta el cine. ¿[[2]] gusta cocinar?',
    hints: ['Du selbst: {es|me}. Dein Gegenüber: {es|te}.'],
    explanation: '{es|me} steht für „mir“ (ich), {es|te} für „dir“ (du). Die Frage {es|¿Te gusta cocinar?} fragt dein Gegenüber.',
    gaps: [
      { id: '1', answer: { accepted: ['Me'] } },
      { id: '2', answer: { accepted: ['Te'] } },
    ],
  }),
  short(L, 5, {
    title: 'Ich mag Musik',
    goal: 'Eine Vorliebe mit {es|me gusta} + Artikel + Nomen ausdrücken.',
    grammarIds: [GRAMMAR.gustar, GRAMMAR.artikel],
    vocabIds: [vocabId('ocio', 1), vocabId('gustar', 1)],
    prompt: 'Sage auf Spanisch: „Ich mag Musik.“',
    hints: ['Bei allgemeinen Vorlieben steht der bestimmte Artikel: {es|la música}.'],
    explanation: '{es|Me gusta la música.} – auch wenn das Deutsche keinen Artikel hat („ich mag Musik“), steht im Spanischen der bestimmte Artikel. {es|Me gusta mucho la música} ist ebenfalls richtig.',
    answer: {
      accepted: ['Me gusta la música'],
      variants: [
        { text: 'Me gusta mucho la música', note: 'Mit {es|mucho} („sehr“) – ebenfalls richtig.' },
        { text: 'A mí me gusta la música', note: 'Mit {es|a mí} betont („ich“ im Gegensatz zu anderen) – ebenfalls richtig.' },
      ],
      knownWrong: [
        { text: 'Me gusta música', message: 'Hier fehlt der bestimmte Artikel: {es|la música}.' },
        { text: 'Gusta la música', message: 'Das Pronomen fehlt: {es|me gusta}.' },
      ],
    },
  }),
  short(L, 6, {
    title: 'Konzerte mag ich nicht',
    goal: 'Eine Mehrzahl-Vorliebe verneinen.',
    grammarIds: [GRAMMAR.gustar, GRAMMAR.fragen],
    vocabIds: [vocabId('gustar', 2), vocabId('ocio', 4)],
    prompt: 'Sage auf Spanisch: „Ich mag Konzerte nicht.“',
    hints: ['{es|no} steht direkt vor {es|me}.', 'Mehrzahl: {es|gustan}.'],
    explanation: '{es|No me gustan los conciertos.} – {es|no} steht vor dem ganzen Block {es|me gustan}. Auch {es|Los conciertos no me gustan.} ist möglich. Weil {es|los conciertos} Mehrzahl ist, heißt die Verbform {es|gustan}.',
    answer: {
      accepted: ['No me gustan los conciertos'],
      variants: [
        { text: 'A mí no me gustan los conciertos', note: 'Mit {es|a mí} betont – ebenfalls richtig.' },
        { text: 'Los conciertos no me gustan', note: 'Mit vorangestellter Sache – ebenfalls richtig und sehr gebräuchlich.' },
      ],
      knownWrong: [
        { text: 'No me gusta los conciertos', message: 'Bei mehreren Dingen steht die Mehrzahlform: {es|gustan}.' },
        { text: 'Me no gustan los conciertos', message: '{es|no} steht vor {es|me}: {es|no me gustan}.' },
      ],
    },
  }),
  order(L, 7, {
    title: 'Nicht gern kochen',
    goal: 'Die Wortstellung von {es|no me gusta} + Infinitiv üben.',
    grammarIds: [GRAMMAR.gustar],
    prompt: 'Ordne die Wörter zu dem Satz: „Ich koche nicht gern.“',
    tokens: ['cocinar.', 'gusta', 'me', 'No'],
    solutions: [['No', 'me', 'gusta', 'cocinar.']],
    explanation: '{es|no} + {es|me gusta} + Infinitiv: {es|No me gusta cocinar.} Im Grundmuster bleibt die Reihenfolge so; das Deutsche stellt das Verb („koche“) anders.',
  }),
  short(L, 8, {
    title: 'Wann ist das Konzert?',
    goal: 'Bekannte Zeitangaben (Tag und Uhrzeit) wiederholen und kombinieren.',
    skill: 'wortschatz',
    grammarIds: [GRAMMAR.zahlen, GRAMMAR.hayEstar],
    vocabIds: [vocabId('ocio', 4), vocabId('ocio', 5)],
    prompt: 'Schreibe auf Spanisch: „Das Konzert ist am Samstag um acht.“ Schreibe die Uhrzeit mit Zahlwort, nicht mit Ziffer.',
    hints: ['Tag: {es|el sábado}. Uhrzeit: {es|a las ocho}. Das Verb: {es|ser}.'],
    explanation: '{es|El concierto es el sábado a las ocho.} Bei Veranstaltungen und Zeitangaben steht {es|ser} ({es|es}), nicht {es|estar}. Der Tag steht mit {es|el}, die Uhrzeit mit {es|a las}.',
    answer: {
      accepted: ['El concierto es el sábado a las ocho'],
      variants: [
        { text: 'El concierto es a las ocho el sábado', note: 'Auch möglich: Uhrzeit vor dem Tag.' },
        { text: 'El sábado el concierto es a las ocho', note: 'Auch möglich: der Tag steht vorn.' },
      ],
      nearMisses: [{ text: 'El concierto es el sábado a las 8', message: 'Inhaltlich richtig – schreibe die Zahl hier aber als Wort: {es|ocho}.' }],
      knownWrong: [{ text: 'El concierto está el sábado a las ocho', message: 'Für den Zeitpunkt einer Veranstaltung steht {es|ser}: {es|es}, nicht {es|está}.' }],
    },
  }),
  write(L, 9, {
    title: 'Eine Einladung schreiben',
    goal: 'Eine passende Aktivität auswählen und dazu einladen.',
    grammarIds: [GRAMMAR.gustar, GRAMMAR.zahlen],
    vocabIds: [vocabId('ocio', 4), vocabId('verbos', 11), vocabId('gustar', 3)],
    prompt: 'Wähle eine der drei Veranstaltungen aus dem Text (oder eine eigene Aktivität, die du mit den bekannten Wörtern ausdrücken kannst) und lade eine Freundin oder einen Freund ein. Dein Entwurf wird automatisch lokal gespeichert.',
    brief: {
      addressee: 'Eine Freundin oder ein Freund',
      purpose: 'Du erzählst, was dir gefällt, und lädst zu einer passenden Veranstaltung ein.',
      info: [
        'Begrüßung, z. B. {es|Hola, Ana.}',
        'Was dir gefällt ({es|Me gusta …}) und die Rückfrage {es|¿Y a ti?}',
        'Die Veranstaltung mit Ort, Tag und Uhrzeit ({es|hay …}, {es|el sábado}, {es|a las …})',
        'Der Vorschlag {es|¿Quedamos …?}',
      ],
    },
    sample: {
      es: 'Hola, Ana. Me gusta la música y me gusta bailar. ¿Y a ti? El sábado, a las ocho, hay un concierto en el parque. Es gratis. ¿Quedamos a las siete y media? ¿Vale?',
      de: 'Hallo, Ana. Ich mag Musik und ich tanze gern. Und du? Am Samstag um acht gibt es ein Konzert im Park. Es ist kostenlos. Treffen wir uns um halb acht? Okay?',
    },
    checklist: [
      'Ich habe gesagt, was mir gefällt ({es|me gusta} / {es|me gustan}).',
      'Die Verbform passt zur gemochten Sache (Einzahl {es|gusta}, Mehrzahl {es|gustan}).',
      'Ich habe Ort, Tag und Uhrzeit der Veranstaltung genannt.',
      'Ich habe mit {es|¿Quedamos …?} einen Treffpunkt vorgeschlagen.',
      'Ich habe mindestens eine Frage ({es|¿Y a ti?}) gestellt.',
    ],
    explanation: 'Hier gibt es keine automatische Note. Vergleiche deine Einladung mit der Musterantwort und hake die Checkliste ehrlich ab.',
  }),
  speak(L, 10, {
    title: 'Mündlich einladen',
    goal: 'Eine Einladung laut formulieren.',
    grammarIds: [GRAMMAR.gustar],
    prompt: 'Lade laut eine Freundin oder einen Freund zu einer Veranstaltung ein. Sprich in ganzen Sätzen und schaue danach in den Mustertext.',
    role: 'Du rufst eine Freundin an und lädst sie zum Konzert im Park ein.',
    cues: ['{es|Me gusta … ¿Y a ti?}', '{es|El sábado hay …}', '{es|¿Quedamos a las …?}'],
    sample: {
      es: 'Hola, Ana. Me gusta la música. ¿Y a ti? El sábado hay un concierto en el parque. ¿Quedamos a las ocho?',
      de: 'Hallo, Ana. Ich mag Musik. Und du? Am Samstag gibt es ein Konzert im Park. Treffen wir uns um acht?',
    },
    checklist: [
      'Ich habe laut gesprochen und nicht nur gelesen.',
      'Ich habe {es|me gusta}, {es|hay} und {es|¿Quedamos …?} verwendet.',
      'Ich habe meine Fassung mit dem Mustertext verglichen.',
    ],
    explanation: 'Selbstübung ohne Aufnahme und ohne automatische Bewertung: Du prüfst selbst, ob die drei Muster flüssig klingen.',
  }),
];

const parts: LessonPart[] = [
  {
    key: 'hinweise',
    title: 'Veranstaltungshinweise lesen',
    purpose: 'Du liest kurze Hinweise und findest Tag, Uhrzeit und Ort einer Veranstaltung.',
    explain: [
      { type: 'p', text: 'Lies die drei Hinweise und das Gespräch (Reiter „Text“). Am Anfang stehen Tag und Uhrzeit: {es|El sábado, a las ocho.} Das Wörtchen {es|gratis} heißt „kostenlos“.' },
    ],
    vocabIds: [1, 2, 3, 4, 5, 6, 7].map((n) => vocabId('ocio', n)).concat(vocabId('verbos', 13)),
    exerciseIds: [exId(L, 1), exId(L, 2)],
    checkCount: 0,
  },
  {
    key: 'gustar',
    title: 'Was mir gefällt: me gusta, me gustan',
    purpose: 'Du sagst, was dir gefällt und was nicht, und fragst zurück.',
    explain: [
      { type: 'p', text: 'Das Spanische sagt „mögen“ andersherum: nicht „ich mag Musik“, sondern „die Musik gefällt mir“. Die gemochte **Sache** bestimmt die Verbform.' },
      {
        type: 'table',
        head: ['Was gefällt?', 'Muster', 'Beispiel'],
        rows: [
          ['eine Sache (Einzahl)', '{es|me gusta} / {es|te gusta} + Artikel + Nomen', '{es|Me gusta la música.}'],
          ['mehrere Sachen (Mehrzahl)', '{es|me gustan} / {es|te gustan} + Artikel + Nomen im Plural', '{es|Me gustan los parques.}'],
          ['eine Tätigkeit', '{es|me gusta} / {es|te gusta} + Infinitiv', '{es|Me gusta bailar.}'],
        ],
      },
      { type: 'rule', title: 'Verneinen, nachfragen, zustimmen', text: '{es|no} steht ganz vorn: {es|No me gusta cocinar.} Die Rückfrage heißt {es|¿Y a ti?}, die Zustimmung {es|A mí también.}' },
    ],
    grammarIds: [GRAMMAR.gustar],
    vocabIds: [1, 2, 3, 4].map((n) => vocabId('gustar', n)).concat([vocabId('verbos', 12), vocabId('verbos', 14), vocabId('palabras', 8)]),
    exerciseIds: [exId(L, 3), exId(L, 4), exId(L, 5), exId(L, 6), exId(L, 7)],
    checkCount: 0,
  },
  {
    key: 'einladung',
    title: 'Abschluss: Veranstaltung planen und einladen',
    purpose: 'Du nennst Tag, Uhrzeit und Ort einer Veranstaltung und lädst jemanden ein.',
    explain: [
      { type: 'p', text: 'Hier kommt alles zusammen: Tag und Uhrzeit ({es|el sábado, a las ocho}), Ort ({es|en el parque}) und was dir gefällt ({es|me gusta …}). Für den Zeitpunkt einer Veranstaltung steht {es|ser}: {es|El concierto es el sábado a las ocho.} Die Einladung im Gespräch zwischen Elena und Lukas ist dein Vorbild.' },
    ],
    grammarIds: [GRAMMAR.hayEstar],
    vocabIds: [],
    exerciseIds: [exId(L, 8), exId(L, 9), exId(L, 10)],
    checkCount: 0,
  },
];

export const lesson04: Lesson = {
  id: lessonId(L),
  number: L,
  title: 'Gemeinsam Freizeit planen',
  level: 'A1',
  variety: 'es-ES',
  revision: 2,
  situation: 'Du liest kurze Veranstaltungshinweise, sagst, was dir gefällt, und lädst jemanden zu einer passenden Aktivität ein.',
  goals: [
    'Ich kann sagen, was mir gefällt und was nicht.',
    'Ich kann eine Veranstaltung aus kurzen Hinweisen auswählen.',
    'Ich kann eine Einladung mit Ort, Tag und Uhrzeit schreiben.',
  ],
  recommended: 'Lektion 1 bis 3 – empfohlen: Uhrzeit, Ortsangaben, regelmäßige Verben.',
  focus: ['me/te gusta und me/te gustan', 'Infinitiv nach gusta', 'Wiederholung: Ort und Zeit'],
  estimatedMinutes: 55,
  textId: textId(L),
  vocabIds: vocabL04.map((v) => v.id),
  grammarIds: [GRAMMAR.gustar, GRAMMAR.hayEstar],
  parts,
  exerciseIds: parts.flatMap((p) => p.exerciseIds),
  rights: RIGHTS,
  review: review([], ['Gliederung in drei Lernschritte ohne zusätzliche Aufgaben: Lektion 4 wurde in Sitzung 02 nur gegliedert, nicht inhaltlich überarbeitet.']),
};

export const exercisesL04 = exercises;
