import type { Lesson, LessonPart, TextDoc } from '../../domain/content-types.ts';
import { GRAMMAR, RIGHTS, choice, exId, gap, lessonId, opt, order, review, short, speak, textId, vocabId, write } from '../builders.ts';
import { vocabL01 } from '../vocab/l01.ts';

const L = 1;

export const textL01: TextDoc = {
  id: textId(L),
  lessonId: lessonId(L),
  revision: 2,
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
      es: 'Soy de España, de Valencia. Mucho gusto, Lukas. Ella se llama Elena. Elena, ¿de dónde eres?',
      de: 'Ich bin aus Spanien, aus Valencia. Freut mich, Lukas. Sie heißt Elena. Elena, woher bist du?',
    },
    {
      speaker: 'Elena',
      es: 'Mucho gusto, Lukas. Soy italiana. Y tú, ¿eres alemán?',
      de: 'Freut mich, Lukas. Ich bin Italienerin. Und du, bist du Deutscher?',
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
    explanation: 'Im Dialog begrüßt die Lehrerin Marta die Gruppe, Lukas nennt Namen und Herkunft, Elena ihre Herkunft; ihren Namen sagt Marta. Solche Wendungen brauchst du in jedem Kennenlerngespräch.',
    options: [
      opt('a', 'Eine Lehrerin begrüßt zwei Teilnehmende im Sprachkurs und alle stellen sich vor.', 'Richtig: Marta ist die Lehrerin; Lukas und Elena sagen, woher sie kommen, und lernen sich dabei kennen.', true),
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
    explanation: '{es|Yo soy, tú eres, él/ella es}: {es|ser} ist unregelmäßig und wird als Ganzes gelernt. Die Verbform zeigt schon die Person, deshalb steht das Pronomen oft nur zur Betonung (bei {es|es} nennst du dazu, wer gemeint ist).',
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
    tokens: ['eres?', '¿De', 'dónde'],
    solutions: [['¿De', 'dónde', 'eres?']],
    hints: ['Das Fragewort steht ganz vorn.'],
    explanation: '{es|¿De dónde eres?} – die Wendung {es|de dónde} steht vorn, dann die Verbform. Das Pronomen {es|tú} lässt man weg; es kommt meist nur zur Betonung dazu: {es|¿De dónde eres tú?}',
    revision: 2,
    resetsProgressSince: 2,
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
        { text: 'Elena no es alemán', message: 'Elena ist eine Frau: Das Adjektiv wird weiblich, {es|alemana}. Oder du sagst {es|de Alemania}.' },
      ],
    },
  }),
  write(L, 9, {
    title: 'Meine Vorstellung für die Gruppe',
    goal: 'Sich in vier bis sechs einfachen Sätzen vorstellen.',
    grammarIds: [GRAMMAR.ser, GRAMMAR.fragen],
    vocabIds: [vocabId('saludos', 4), vocabId('palabras', 4), vocabId('personas', 2)],
    prompt: 'Schreibe vier bis sechs kurze Sätze, mit denen du dich der Kursgruppe vorstellst. Dein Entwurf wird automatisch lokal gespeichert, du kannst jederzeit weiterschreiben.',
    revision: 2,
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
    prompt: 'Stelle dich laut vor, als wärst du neu im Kurs, und frage am Ende die Gruppe. Sprich ohne abzulesen; schaue danach in den Mustertext.',
    revision: 2,
    role: 'Du bist neu im Spanischkurs und sprichst zur Gruppe.',
    cues: ['{es|me llamo …}', '{es|soy de …}', '{es|soy estudiante}', '{es|¿Y vosotros? ¿De dónde sois?}'],
    sample: {
      es: 'Hola, me llamo Lukas. Soy de Alemania. Soy estudiante. ¿Y vosotros? ¿De dónde sois?',
      de: 'Hallo, ich heiße Lukas. Ich bin aus Deutschland. Ich bin Student. Und ihr? Woher seid ihr?',
    },
    checklist: [
      'Ich habe laut gesprochen und nicht nur gelesen.',
      'Ich habe die Sätze danach ohne Ablesen noch einmal versucht.',
      'Ich habe meine Fassung mit dem Mustertext verglichen.',
    ],
    explanation: 'Das ist eine Selbstübung: Die App nimmt nichts auf und bewertet keine Aussprache. Mehr Hör- und Sprechmaterial ist für später im Kurs geplant.',
  }),
  choice(L, 11, {
    title: 'Check: Sie oder du?',
    goal: 'Erkennen, dass {es|usted} dieselbe Verbform wie {es|él/ella} braucht.',
    grammarIds: [GRAMMAR.ser],
    vocabIds: [vocabId('pronombres', 4), vocabId('verbos', 1)],
    prompt: 'Du sprichst eine fremde, ältere Person höflich mit „Sie“ an: „Woher sind Sie?“ Welche Frage ist richtig?',
    explanation: '{es|usted} ist höflich, das Verb steht aber in der dritten Person wie bei {es|él/ella}: {es|es}. So fragst du: {es|¿De dónde es usted?}',
    options: [
      opt('a', '{es|¿De dónde eres usted?}', 'Falsch: {es|eres} gehört zu {es|tú} (du), nicht zu {es|usted}.'),
      opt('b', '{es|¿De dónde es usted?}', 'Richtig: {es|usted} verlangt dieselbe Form wie {es|él/ella}.', true),
      opt('c', '{es|¿De dónde soy usted?}', 'Falsch: {es|soy} gehört zu {es|yo} (ich).'),
    ],
  }),
  choice(L, 12, {
    title: 'Check: wir, ihr oder sie?',
    goal: 'Aus der Sprechsituation die richtige Plural-Form von {es|ser} wählen.',
    grammarIds: [GRAMMAR.ser],
    vocabIds: [vocabId('pronombres', 5), vocabId('personas', 2)],
    prompt: 'Elena und Lukas stellen sich gemeinsam der Gruppe vor und sprechen über sich beide. Welche Aussage passt?',
    explanation: '„Wir“ = {es|nosotros} → {es|somos}; „ihr“ = {es|vosotros} → {es|sois}; „sie“ = {es|ellos} → {es|son}. Entscheidend ist, wer spricht und über wen.',
    options: [
      opt('a', '{es|Son estudiantes.}', 'Falsch: {es|son} sagt „sie sind“ – über andere, nicht über sich selbst.'),
      opt('b', '{es|Sois estudiantes.}', 'Falsch: {es|sois} heißt „ihr seid“ und spricht die Gruppe an.'),
      opt('c', '{es|Somos estudiantes.}', 'Richtig: Wer sich selbst mitmeint, sagt „wir“: {es|somos}.', true),
    ],
  }),
];

const parts: LessonPart[] = [
  {
    key: 'dialog',
    title: 'Der Dialog: sich vorstellen',
    purpose: 'Du verstehst, wie sich Menschen im Spanischkurs vorstellen, und sagst selbst, wie du heißt.',
    explain: [
      { type: 'p', text: 'Lies zuerst den Dialog (Reiter „Text“). Für den Anfang genügen drei feste Wendungen, die du als Ganzes lernst:' },
      {
        type: 'examples',
        items: [
          { es: 'Me llamo Lukas.', de: 'Ich heiße Lukas.' },
          { es: '¿Cómo te llamas?', de: 'Wie heißt du?' },
          { es: 'Ella se llama Elena.', de: 'Sie heißt Elena.' },
        ],
      },
      { type: 'p', text: 'Wie diese Formen gebildet werden, erklärt eine spätere Lektion. Du kannst dich auch einfach mit {es|Soy Lukas.} vorstellen.' },
    ],
    vocabIds: [vocabId('saludos', 1), vocabId('saludos', 2), vocabId('saludos', 3), vocabId('saludos', 4), vocabId('saludos', 5), vocabId('saludos', 6), vocabId('palabras', 1), vocabId('palabras', 3), vocabId('paises', 1), vocabId('paises', 2), vocabId('paises', 3)],
    exerciseIds: [exId(L, 1), exId(L, 2), exId(L, 5)],
    checkCount: 0,
  },
  {
    key: 'ich-du-er',
    title: 'ich, du, er/sie: soy, eres, es',
    purpose: 'Du sagst, wer du bist und woher du kommst, und sprichst über eine andere Person.',
    explain: [
      { type: 'p', text: 'Mit {es|ser} nennst du, **wer** jemand ist, **woher** er kommt und **was** er ist. Das Verb ist unregelmäßig. Zuerst lernst du nur die drei Formen für eine Person:' },
      {
        type: 'table',
        head: ['Person', 'Pronomen', 'ser', 'Beispiel'],
        rows: [
          ['ich', '{es|yo}', '{es|soy}', '{es|Soy Lukas.}'],
          ['du', '{es|tú}', '{es|eres}', '{es|¿Eres alemán?}'],
          ['er / sie / Sie (höflich)', '{es|él / ella / usted}', '{es|es}', '{es|Ella es italiana.}'],
        ],
      },
      { type: 'rule', title: 'Das Pronomen lässt du meist weg', text: 'Die Verbform zeigt schon die Person: {es|Soy de Alemania.} Das Pronomen steht meist nur zur Betonung: {es|Yo soy de Alemania, ¿y tú?} Bei {es|es} (er/sie) nennst du dazu, wer gemeint ist: {es|Marta es profesora.}' },
      {
        type: 'examples',
        items: [
          { es: 'Soy de Hamburgo.', de: 'Ich bin aus Hamburg.', note: 'Herkunft mit {es|de}.' },
          { es: 'Marta es profesora.', de: 'Marta ist Lehrerin.', note: 'Berufe stehen nach {es|ser} ohne Artikel.' },
        ],
      },
      { type: 'warn', text: 'Nationalitäten richten sich nach der Person: {es|alemán} (Mann), {es|alemana} (Frau). Sie werden klein geschrieben.' },
      {
        type: 'contrast',
        title: 'Du oder Sie?',
        items: [
          { es: '¿De dónde eres?', de: 'Woher bist du?', note: 'Du-Form, {es|tú}.' },
          { es: '¿De dónde es usted?', de: 'Woher sind Sie?', note: 'Höflich, {es|usted}: das Verb steht wie bei {es|él/ella}.' },
        ],
      },
    ],
    grammarIds: [GRAMMAR.ser],
    vocabIds: [vocabId('pronombres', 1), vocabId('pronombres', 2), vocabId('pronombres', 3), vocabId('pronombres', 4), vocabId('verbos', 1), vocabId('palabras', 4), vocabId('preguntas', 1), vocabId('personas', 1), vocabId('personas', 2), vocabId('nacionalidades', 1), vocabId('nacionalidades', 2), vocabId('nacionalidades', 3)],
    exerciseIds: [exId(L, 3), exId(L, 11)],
    checkCount: 1,
  },
  {
    key: 'wir-ihr-sie',
    title: 'wir, ihr, sie: somos, sois, son',
    purpose: 'Du sprichst über mehrere Personen: über dich und andere, über die Gruppe.',
    explain: [
      { type: 'p', text: 'Die drei Formen für mehrere Personen:' },
      {
        type: 'table',
        head: ['Person', 'Pronomen', 'ser', 'Beispiel'],
        rows: [
          ['wir', '{es|nosotros / nosotras}', '{es|somos}', '{es|Somos estudiantes.}'],
          ['ihr', '{es|vosotros / vosotras}', '{es|sois}', '{es|¿Sois de España?}'],
          ['sie / Sie (Mehrzahl)', '{es|ellos / ellas / ustedes}', '{es|son}', '{es|Ellos son de Italia.}'],
        ],
      },
      { type: 'p', text: '{es|ustedes} ist in der Regel die höfliche Mehrzahl („Sie“). Für „ihr“ sagt man in Spanien meist {es|vosotros}; in Lateinamerika ersetzt {es|ustedes} zusätzlich {es|vosotros}. Beides ist üblich; geres arbeitet zunächst mit dem europäischen Spanisch.' },
    ],
    grammarIds: [GRAMMAR.ser],
    vocabIds: [vocabId('pronombres', 5), vocabId('pronombres', 6), vocabId('pronombres', 7)],
    exerciseIds: [exId(L, 4), exId(L, 12)],
    checkCount: 1,
  },
  {
    key: 'fragen-verneinen',
    title: 'Fragen stellen und verneinen',
    purpose: 'Du fragst nach Name und Herkunft und sagst, was nicht stimmt.',
    explain: [
      { type: 'p', text: 'Spanische Fragen werden von {es|¿ … ?} eingerahmt: Das umgekehrte Fragezeichen {es|¿} steht am Anfang, {es|?} am Ende.' },
      {
        type: 'examples',
        items: [
          { es: '¿Cómo te llamas?', de: 'Wie heißt du?' },
          { es: '¿De dónde eres?', de: 'Woher bist du?' },
          { es: '¿Eres alemán?', de: 'Bist du Deutscher?', note: 'Ja/Nein-Frage: Die Wortstellung bleibt, die Betonung steigt.' },
        ],
      },
      { type: 'warn', text: 'Fragewörter tragen immer einen Akzent: {es|cómo}, {es|dónde}, {es|quién}.' },
      { type: 'rule', title: 'Verneinung mit no', text: '{es|no} steht direkt vor dem Verb: {es|No soy de Berlín.} In der Antwort kommt es zweimal vor: {es|No, no soy de Berlín.} – das erste {es|no} heißt „nein“, das zweite verneint das Verb.' },
    ],
    grammarIds: [GRAMMAR.fragen],
    vocabIds: [vocabId('palabras', 2), vocabId('preguntas', 2)],
    exerciseIds: [exId(L, 6), exId(L, 7), exId(L, 8)],
    checkCount: 0,
  },
  {
    key: 'abschluss',
    title: 'Abschluss: dich vorstellen',
    purpose: 'Du stellst dich schriftlich und mündlich vor, mit allem, was du bisher kannst.',
    explain: [
      { type: 'p', text: 'Nimm den Dialog als Vorbild: Name ({es|me llamo}), Herkunft ({es|soy de}), ein Beruf oder {es|soy estudiante} und eine Frage an die Gruppe. Vergleiche danach mit der Musterantwort.' },
    ],
    vocabIds: [],
    exerciseIds: [exId(L, 9), exId(L, 10)],
    checkCount: 0,
  },
];

export const lesson01: Lesson = {
  id: lessonId(L),
  number: L,
  title: 'Ankommen und sich vorstellen',
  level: 'A1',
  variety: 'es-ES',
  revision: 2,
  situation: 'Erster Tag im Spanischkurs: Du lernst die Lehrerin und eine Mitstudentin kennen und stellst dich vor.',
  goals: [
    'Ich kann sagen, wie ich heiße, und nach dem Namen fragen.',
    'Ich kann sagen, woher ich komme, und danach fragen.',
    'Ich kann mich der Gruppe in wenigen Sätzen vorstellen.',
  ],
  recommended: 'Keine Vorkenntnisse nötig.',
  focus: ['Pronomen und ser', 'me llamo als feste Wendung', 'einfache Fragen und Verneinung mit no'],
  estimatedMinutes: 45,
  textId: textId(L),
  vocabIds: vocabL01.map((v) => v.id),
  grammarIds: [GRAMMAR.ser, GRAMMAR.fragen],
  parts,
  exerciseIds: parts.flatMap((p) => p.exerciseIds),
  rights: RIGHTS,
  review: review(),
};

export const exercisesL01 = exercises;
export { exId };
