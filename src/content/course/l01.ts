import type { Lesson, TextDoc } from '../../domain/content-types.ts';
import { GRAMMAR, RIGHTS, choice, exId, gap, lessonId, opt, order, review, short, speak, textId, vocabId, write } from '../builders.ts';
import { vocabL01 } from '../vocab/l01.ts';

const L = 1;

export const textL01: TextDoc = {
  id: textId(L),
  lessonId: lessonId(L),
  revision: 1,
  kind: 'dialog',
  titleEs: 'Hola, buenos días',
  titleDe: 'Der erste Tag im Spanischkurs',
  intro: 'Erster Tag im Spanischkurs: Marta ist die Lehrerin, Lukas und Elena sind neu in der Gruppe.',
  blocks: [
    {
      speaker: 'Marta',
      es: '¡Hola, buenos días! Me llamo Marta y soy profesora. ¿Cómo te llamas?',
      de: 'Hallo, guten Morgen! Ich heiße Marta und bin Lehrerin. Wie heißt du?',
    },
    {
      speaker: 'Lukas',
      es: 'Hola, me llamo Lukas. Soy de Alemania. ¿Y tú? ¿De dónde eres?',
      de: 'Hallo, ich heiße Lukas. Ich bin aus Deutschland. Und du? Woher bist du?',
    },
    {
      speaker: 'Marta',
      es: 'Soy de España, de Valencia. Mucho gusto, Lukas.',
      de: 'Ich bin aus Spanien, aus Valencia. Freut mich, Lukas.',
    },
    {
      speaker: 'Lukas',
      es: 'Mucho gusto. ¿Cómo se llama ella?',
      de: 'Freut mich. Wie heißt sie?',
    },
    {
      speaker: 'Marta',
      es: 'Se llama Elena. Elena, ¿de dónde eres?',
      de: 'Sie heißt Elena. Elena, woher bist du?',
    },
    {
      speaker: 'Elena',
      es: 'Soy italiana. Y tú, Lukas, ¿eres alemán?',
      de: 'Ich bin Italienerin. Und du, Lukas, bist du Deutscher?',
    },
    {
      speaker: 'Lukas',
      es: 'Sí, soy alemán. No soy de Berlín, soy de Hamburgo.',
      de: 'Ja, ich bin Deutscher. Ich bin nicht aus Berlin, ich bin aus Hamburg.',
    },
  ],
};

const exercises = [
  choice(L, 1, {
    title: 'Worum geht es?',
    goal: 'Die Situation eines kurzen Dialogs erfassen.',
    textId: textId(L),
    prompt: 'Lies den Dialog «Hola, buenos días». Welche Aussage beschreibt die Situation am besten?',
    hints: ['Achte auf die Wendungen {es|me llamo} und {es|soy de}.'],
    explanation: 'Im Dialog begrüßt die Lehrerin Marta die Gruppe, alle nennen Namen und Herkunft. Solche Wendungen brauchst du in jedem Kennenlerngespräch.',
    options: [
      opt('a', 'Eine Lehrerin begrüßt zwei Teilnehmende im Sprachkurs und alle stellen sich vor.', 'Richtig: Marta ist die Lehrerin; Lukas und Elena nennen Name und Herkunft.', true),
      opt('b', 'Zwei Freunde verabreden sich zum Essen.', 'Von einer Verabredung ist nicht die Rede – das Thema folgt erst in Lektion 3.'),
      opt('c', 'Eine Person sucht ein Zimmer.', 'Zimmer sind das Thema von Lektion 2, nicht dieses Dialogs.'),
      opt('d', 'Drei Studierende vergleichen ihre Stundenpläne.', 'Marta ist die Lehrerin, und es geht nur um Namen und Herkunft.'),
    ],
  }),
  choice(L, 2, {
    title: 'Wer ist wer?',
    goal: 'Einzelinformationen zu Herkunft und Beruf im Text finden.',
    textId: textId(L),
    prompt: 'Welcher Satz stimmt mit dem Dialog überein?',
    explanation: 'Herkunft und Beruf stehen mit {es|ser}: {es|Marta es de Valencia.} Hamburg und Berlin sind verschiedene Städte – Lukas sagt ausdrücklich, dass er nicht aus Berlin ist.',
    options: [
      opt('a', '{es|Lukas es de Berlín.}', 'Falsch: Lukas sagt {es|No soy de Berlín, soy de Hamburgo.}'),
      opt('b', '{es|Elena es de Alemania.}', 'Falsch: Elena sagt {es|Soy italiana.}'),
      opt('c', '{es|Marta es de Valencia.}', 'Richtig: Marta sagt {es|Soy de España, de Valencia.}', true),
      opt('d', '{es|Marta es estudiante.}', 'Falsch: Marta sagt {es|soy profesora.}'),
    ],
  }),
  gap(L, 3, {
    title: 'ser: Singular',
    goal: 'Die Formen {es|soy, eres, es} von ser einsetzen.',
    grammarIds: [GRAMMAR.ser],
    vocabIds: [vocabId('verbos', 1)],
    prompt: 'Setze die richtige Form von {es|ser} ein.',
    template: 'Yo [[1]] de Alemania. Tú [[2]] estudiante. Ella [[3]] profesora.',
    hints: ['Die Formen: {es|soy, eres, es, somos, sois, son}.'],
    explanation: '{es|Yo soy, tú eres, él/ella es}: {es|ser} ist unregelmäßig und wird als Ganzes gelernt. Die Verbform zeigt schon die Person, deshalb steht das Pronomen oft nur zur Betonung.',
    gaps: [
      { id: '1', answer: { accepted: ['soy'] } },
      { id: '2', answer: { accepted: ['eres'] } },
      { id: '3', answer: { accepted: ['es'] } },
    ],
  }),
  gap(L, 4, {
    title: 'ser: Plural',
    goal: 'Die Formen {es|somos, sois, son} von ser einsetzen.',
    grammarIds: [GRAMMAR.ser],
    vocabIds: [vocabId('verbos', 1)],
    prompt: 'Setze die richtige Form von {es|ser} ein.',
    template: 'Elena y yo [[1]] estudiantes. Vosotros [[2]] de España. Ellos [[3]] de Italia.',
    hints: ['{es|nosotros somos, vosotros sois, ellos son}'],
    explanation: '{es|Elena y yo} ist „wir“ → {es|somos}. {es|vosotros} (ihr) → {es|sois}, {es|ellos} → {es|son}. Das Wort {es|estudiantes} ist die Mehrzahl von {es|estudiante}; mehr dazu in Lektion 2.',
    gaps: [
      { id: '1', answer: { accepted: ['somos'] } },
      { id: '2', answer: { accepted: ['sois'] } },
      { id: '3', answer: { accepted: ['son'] } },
    ],
  }),
  short(L, 5, {
    title: 'Sich vorstellen',
    goal: 'Mit der festen Wendung {es|me llamo} den eigenen Namen sagen.',
    skill: 'wortschatz',
    vocabIds: [vocabId('saludos', 4)],
    prompt: 'Schreibe auf Spanisch: „Ich heiße Lukas.“ Benutze die Wendung {es|me llamo}.',
    hints: ['Das Muster: {es|me llamo} + Name.'],
    explanation: '{es|Me llamo Lukas.} ist eine feste Wendung (wörtlich „ich nenne mich Lukas“). Lerne sie zunächst als Ganzes; die Erklärung der Form folgt später. Im Gespräch geht auch {es|Soy Lukas.}, hier übst du aber die Wendung.',
    answer: {
      accepted: ['Me llamo Lukas'],
      variants: [{ text: 'Yo me llamo Lukas', note: 'Mit {es|yo} ist der Satz ebenfalls richtig, klingt aber betonter.' }],
      nearMisses: [{ text: 'Soy Lukas', message: '{es|Soy Lukas.} ist richtig und natürlich – hier sollst du aber die feste Wendung {es|me llamo} üben.' }],
      knownWrong: [{ text: 'Soy llamo Lukas', message: '{es|me llamo} ist eine feste Wendung und wird nicht mit {es|soy} kombiniert.' }],
    },
  }),
  short(L, 6, {
    title: 'Nach dem Namen fragen',
    goal: 'Die Frage {es|¿Cómo te llamas?} mit den spanischen Satzzeichen schreiben.',
    skill: 'grammatik',
    grammarIds: [GRAMMAR.fragen],
    vocabIds: [vocabId('saludos', 5)],
    prompt: 'Du möchtest eine gleichaltrige Mitstudentin nach ihrem Namen fragen und duzt sie. Schreibe die Frage auf Spanisch – mit den spanischen Satzzeichen.',
    hints: ['Eine spanische Frage beginnt mit {es|¿} und endet mit {es|?}.', 'Du-Form: {es|te llamas}.'],
    explanation: 'Spanische Fragen werden von {es|¿ … ?} umschlossen. {es|¿Cómo te llamas?} fragst du eine Person, die du duzt. Das Fragewort {es|cómo} trägt einen Akzent.',
    answer: {
      accepted: ['¿Cómo te llamas?'],
      knownWrong: [{ text: '¿Cómo se llama?', message: '{es|se llama} gilt für eine dritte Person („wie heißt er/sie?“) oder für die Höflichkeitsform. Für „du“ brauchst du {es|te llamas}.' }],
      policy: { punctuation: 'required' },
    },
  }),
  order(L, 7, {
    title: 'Frage nach der Herkunft',
    goal: 'Ein Fragewort an den Anfang stellen und die Frage korrekt bilden.',
    grammarIds: [GRAMMAR.fragen, GRAMMAR.ser],
    prompt: 'Ordne die Wörter zu der Frage: „Woher bist du?“',
    tokens: ['eres', '¿De', 'tú?', 'dónde'],
    solutions: [['¿De', 'dónde', 'eres', 'tú?']],
    hints: ['Das Fragewort steht ganz vorn.'],
    explanation: '{es|¿De dónde eres?} – das Fragewort steht vorn, dann die Verbform. {es|tú} kann am Ende stehen und betont „du“: {es|¿De dónde eres tú?} Ohne Betonung lässt man es weg.',
  }),
  short(L, 8, {
    title: 'Verneinen mit no',
    goal: 'Einen Satz mit {es|ser} verneinen.',
    grammarIds: [GRAMMAR.fragen, GRAMMAR.ser],
    prompt: 'Elena ist nicht aus Deutschland. Schreibe den Satz auf Spanisch. Beginne mit {es|Elena}.',
    hints: ['{es|no} steht direkt vor der Verbform.'],
    explanation: '{es|no} steht direkt vor dem Verb: {es|Elena no es de Alemania.} Ein zweites Wort für „nicht“ nach dem Verb gibt es nicht. Auch {es|Elena no es alemana.} ist richtig.',
    answer: {
      accepted: ['Elena no es de Alemania'],
      variants: [{ text: 'Elena no es alemana', note: 'Auch richtig: mit dem Adjektiv {es|alemana} statt {es|de Alemania}.' }],
      knownWrong: [
        { text: 'Elena es no de Alemania', message: '{es|no} steht direkt vor dem Verb: {es|no es}.' },
        { text: 'Elena no soy de Alemania', message: 'Die Verbform muss zu {es|Elena} passen: {es|es}, nicht {es|soy}.' },
      ],
    },
  }),
  write(L, 9, {
    title: 'Meine Vorstellung für die Gruppe',
    goal: 'Sich in vier bis fünf einfachen Sätzen vorstellen.',
    grammarIds: [GRAMMAR.ser, GRAMMAR.fragen],
    vocabIds: [vocabId('saludos', 4), vocabId('palabras', 4), vocabId('personas', 2)],
    prompt: 'Schreibe vier bis fünf kurze Sätze, mit denen du dich der Kursgruppe vorstellst. Dein Entwurf wird automatisch lokal gespeichert, du kannst jederzeit weiterschreiben.',
    brief: {
      addressee: 'Die anderen Teilnehmenden im Spanischkurs',
      purpose: 'Du stellst dich kurz vor und stellst eine Frage an die Gruppe.',
      info: [
        'Dein Name (mit {es|me llamo})',
        'Woher du kommst (mit {es|soy de})',
        'Dass du {es|estudiante} bist – oder ein anderer Beruf, den du schon kennst',
        'Eine Frage an die Gruppe, z. B. {es|¿Y vosotros?}',
      ],
    },
    sample: {
      es: '¡Hola! Me llamo Lukas. Soy de Alemania, de Hamburgo. Soy estudiante. ¿Y vosotros? ¿De dónde sois?',
      de: 'Hallo! Ich heiße Lukas. Ich bin aus Deutschland, aus Hamburg. Ich bin Student. Und ihr? Woher seid ihr?',
    },
    checklist: [
      'Ich habe meinen Namen genannt ({es|me llamo …}).',
      'Ich habe gesagt, woher ich komme ({es|soy de …}).',
      'Ich habe die Formen von {es|ser} passend zur Person gewählt.',
      'Meine Fragen beginnen mit {es|¿} und enden mit {es|?}.',
      'Ich habe auf die Akzente geachtet ({es|tú, dónde, sí}).',
    ],
    explanation: 'Hier gibt es keine automatische Note. Vergleiche deinen Text mit der Musterantwort und hake die Checkliste ehrlich ab – das ist deine Selbsteinschätzung, kein Test.',
  }),
  speak(L, 10, {
    title: 'Mich laut vorstellen',
    goal: 'Die eigene Vorstellung mündlich üben.',
    grammarIds: [GRAMMAR.ser],
    prompt: 'Stelle dich laut vor, als wärst du neu im Kurs. Sprich ohne abzulesen; schaue danach in den Mustertext.',
    role: 'Du bist neu im Spanischkurs und sprichst zur Gruppe.',
    cues: ['{es|me llamo …}', '{es|soy de …}', '{es|soy estudiante}', '{es|¿Y tú? ¿Cómo te llamas?}'],
    sample: {
      es: 'Hola, me llamo Lukas. Soy de Alemania. Soy estudiante. ¿Y tú? ¿Cómo te llamas?',
      de: 'Hallo, ich heiße Lukas. Ich bin aus Deutschland. Ich bin Student. Und du? Wie heißt du?',
    },
    checklist: [
      'Ich habe laut gesprochen und nicht nur gelesen.',
      'Ich habe die Sätze danach ohne Ablesen noch einmal versucht.',
      'Ich habe meine Fassung mit dem Mustertext verglichen.',
    ],
    explanation: 'Das ist eine Selbstübung: Die App nimmt nichts auf und bewertet keine Aussprache. Sprechen festigt die Wendungen, die du schreibst – mehr Hör- und Sprechmaterial folgt in einer späteren Sitzung.',
  }),
];

export const lesson01: Lesson = {
  id: lessonId(L),
  number: L,
  title: 'Ankommen und sich vorstellen',
  level: 'A1',
  variety: 'es-ES',
  revision: 1,
  situation: 'Erster Tag im Spanischkurs: Du lernst die Lehrerin und eine Mitstudentin kennen und stellst dich vor.',
  goals: [
    'Ich kann sagen, wie ich heiße, und nach dem Namen fragen.',
    'Ich kann sagen, woher ich komme, und danach fragen.',
    'Ich kann mich der Gruppe in wenigen Sätzen vorstellen.',
  ],
  recommended: 'Keine Vorkenntnisse nötig.',
  focus: ['Pronomen und ser', 'me llamo als feste Wendung', 'einfache Fragen und Verneinung mit no'],
  estimatedMinutes: 40,
  textId: textId(L),
  vocabIds: vocabL01.map((v) => v.id),
  grammarIds: [GRAMMAR.ser, GRAMMAR.fragen],
  exerciseIds: exercises.map((e) => e.id),
  rights: RIGHTS,
  review: review(),
};

export const exercisesL01 = exercises;
export { exId };
