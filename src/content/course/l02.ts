import type { Lesson, LessonPart, TextDoc } from '../../domain/content-types.ts';
import { GRAMMAR, RIGHTS, choice, exId, gap, lessonId, opt, order, review, short, speak, textId, vocabId, write } from '../builders.ts';
import { vocabL02 } from '../vocab/l02.ts';

const L = 2;

export const textL02: TextDoc = {
  id: textId(L),
  lessonId: lessonId(L),
  revision: 2,
  kind: 'anzeige',
  titleEs: 'Habitaciones A y B',
  titleDe: 'Zwei Zimmeranzeigen',
  intro: 'Zwei kurze Zimmeranzeigen für Studierende und eine Nachfrage von Ana. Die Preise stehen hier nur als Ziffern; die Zahlen 1–12 folgen in Lektion 3, größere Zahlen (wie die Preise) später.',
  blocks: [
    {
      heading: 'Habitación A – Madrid',
      es: 'La habitación es grande y tranquila. Hay una cama, un armario y una mesa.',
      de: 'Das Zimmer ist groß und ruhig. Es gibt ein Bett, einen Schrank und einen Tisch.',
    },
    {
      es: 'La habitación está cerca de la universidad. La cocina y el baño están al lado de la habitación. 450 €.',
      de: 'Das Zimmer ist in der Nähe der Universität. Die Küche und das Bad sind neben dem Zimmer. 450 €.',
    },
    {
      heading: 'Habitación B – Valencia',
      es: 'La habitación es pequeña y barata, pero está lejos de la universidad. Hay una cama y una silla, pero no hay mesa.',
      de: 'Das Zimmer ist klein und günstig, aber weit von der Universität entfernt. Es gibt ein Bett und einen Stuhl, aber keinen Tisch.',
    },
    {
      es: 'El baño está en la habitación. 280 €.',
      de: 'Das Bad ist im Zimmer. 280 €.',
    },
    {
      speaker: 'Ana',
      es: '¿Cómo es la habitación A, Lukas? ¿Y dónde está?',
      de: 'Wie ist Zimmer A, Lukas? Und wo ist es?',
    },
    {
      speaker: 'Lukas',
      es: 'Es grande y tranquila. Está cerca de la universidad.',
      de: 'Es ist groß und ruhig. Es ist in der Nähe der Universität.',
    },
  ],
};

const exercises = [
  choice(L, 1, {
    title: 'Was gibt es in Zimmer A?',
    goal: 'Eine Anzeige genau lesen und die Ausstattung herausfinden.',
    textId: textId(L),
    grammarIds: [GRAMMAR.hayEstar],
    prompt: 'Lies die Anzeige «Habitación A – Madrid». Welcher Satz nennt genau die Möbel von Zimmer A?',
    hints: ['Suche das Wort {es|hay}: Es führt die Aufzählung an.'],
    explanation: 'Nach {es|hay} folgt, was es im Zimmer gibt. In Anzeige A sind das {es|una cama, un armario y una mesa}. Die Stuhl-Variante gehört zu Anzeige B.',
    options: [
      opt('a', '{es|Hay una cama, un armario y una mesa.}', 'Richtig: Genau diese drei Dinge nennt Anzeige A.', true),
      opt('b', '{es|Hay una cama y una silla.}', 'Das ist die Ausstattung von Zimmer B.'),
      opt('c', '{es|Hay una cama, un armario y una silla.}', 'In Anzeige A steht {es|una mesa}, nicht {es|una silla}.'),
      opt('d', '{es|No hay cama.}', 'In beiden Zimmern gibt es ein Bett.'),
    ],
  }),
  choice(L, 2, {
    title: 'A oder B?',
    goal: 'Informationen aus zwei Anzeigen vergleichen.',
    textId: textId(L),
    prompt: 'Welches Zimmer ist weiter von der Universität entfernt?',
    explanation: 'Zimmer A liegt {es|cerca de la universidad}, Zimmer B {es|lejos de la universidad}. {es|cerca} und {es|lejos} sind Gegensätze.',
    options: [
      opt('a', 'Zimmer A', 'Zimmer A ist {es|cerca de la universidad} – also nah.'),
      opt('b', 'Zimmer B', 'Richtig: Anzeige B sagt {es|está lejos de la universidad}.', true),
      opt('c', 'Beide gleich weit', 'Die Anzeigen nennen unterschiedliche Entfernungen: {es|cerca} und {es|lejos}.'),
      opt('d', 'Das steht nicht im Text', 'Beide Anzeigen geben die Lage an.'),
    ],
  }),
  gap(L, 3, {
    title: 'Bestimmter Artikel',
    goal: 'El und la richtig zu Nomen setzen.',
    grammarIds: [GRAMMAR.artikel],
    vocabIds: [vocabId('articulos', 1)],
    prompt: 'Setze {es|el} oder {es|la} ein.',
    template: '[[1]] cama es grande. [[2]] armario es pequeño. [[3]] universidad está cerca.',
    hints: ['Wörter auf {es|-o} sind meist männlich, auf {es|-a} und {es|-dad} weiblich.'],
    explanation: '{es|La cama} und {es|la universidad} sind weiblich, {es|el armario} ist männlich. Das Geschlecht muss man mit jedem Nomen lernen; Endungen helfen oft ({es|-o} meist männlich, {es|-a} und {es|-dad} weiblich).',
    gaps: [
      { id: '1', answer: { accepted: ['La'] } },
      { id: '2', answer: { accepted: ['El'] } },
      { id: '3', answer: { accepted: ['La'] } },
    ],
  }),
  gap(L, 4, {
    title: 'hay oder está?',
    goal: 'Existenz ({es|hay}) und Ort ({es|está}) unterscheiden.',
    grammarIds: [GRAMMAR.hayEstar],
    vocabIds: [vocabId('verbos', 2), vocabId('verbos', 3)],
    prompt: 'Setze {es|hay} oder {es|está} ein.',
    template: 'En la habitación [[1]] una mesa. La mesa [[2]] al lado de la cama.',
    hints: ['{es|hay}: etwas Unbestimmtes („{es|una mesa}“). {es|está}: wo sich etwas Bestimmtes befindet („la mesa“).'],
    explanation: '{es|Hay una mesa} sagt, dass es einen Tisch gibt (unbestimmt, mit {es|una}). {es|La mesa está al lado de la cama} sagt, wo der bestimmte Tisch ist. Achte auf den Akzent: {es|esta} ohne Akzent heißt „diese“.',
    gaps: [
      { id: '1', answer: { accepted: ['hay'] } },
      { id: '2', answer: { accepted: ['está'] } },
    ],
  }),
  short(L, 5, {
    title: 'Plural mit Artikel',
    goal: 'Die Mehrzahl eines Nomens mit dem passenden Artikel bilden.',
    grammarIds: [GRAMMAR.plural, GRAMMAR.artikel],
    vocabIds: [vocabId('habitacion', 5)],
    prompt: 'Bilde die Mehrzahl mit bestimmtem Artikel: {es|la silla}',
    hints: ['Endet das Nomen auf einen Vokal, kommt {es|-s} dazu.'],
    explanation: '{es|La silla} → {es|las sillas}: Artikel UND Nomen stehen im Plural ({es|la → las}, Nomen auf Vokal + {es|-s}).',
    answer: {
      accepted: ['las sillas'],
      nearMisses: [{ text: 'sillas', message: 'Das Nomen stimmt – der Artikel gehört dazu: {es|las sillas}.' }],
      knownWrong: [
        { text: 'las silla', message: 'Auch das Nomen steht im Plural: {es|sillas}.' },
        { text: 'los sillas', message: '{es|silla} ist weiblich, der Plural-Artikel heißt {es|las}.' },
      ],
    },
  }),
  gap(L, 6, {
    title: 'Adjektive angleichen',
    goal: 'Adjektive an Geschlecht und Zahl des Nomens anpassen.',
    grammarIds: [GRAMMAR.plural],
    vocabIds: [vocabId('adjetivos', 1), vocabId('adjetivos', 2), vocabId('adjetivos', 4)],
    prompt: 'Setze das Adjektiv in Klammern in der richtigen Form ein.',
    template: 'La habitación es [[1]] (pequeño). Los armarios son [[2]] (grande). Las mesas son [[3]] (barato).',
    hints: ['{es|grande} hat nur eine Form für männlich und weiblich; im Plural kommt {es|-s} dazu.'],
    explanation: '{es|La habitación} ist weiblich → {es|pequeña}. {es|Los armarios} ist männlich Plural, {es|grande} endet auf {es|-e} → {es|grandes}. {es|Las mesas} ist weiblich Plural → {es|baratas}.',
    gaps: [
      { id: '1', answer: { accepted: ['pequeña'] } },
      { id: '2', answer: { accepted: ['grandes'] } },
      { id: '3', answer: { accepted: ['baratas'] } },
    ],
  }),
  choice(L, 7, {
    title: 'Wo ist die Küche?',
    goal: 'Für eine Ortsangabe {es|estar} statt {es|ser} oder {es|hay} wählen.',
    skill: 'grammatik',
    grammarIds: [GRAMMAR.hayEstar],
    prompt: 'Welcher Satz sagt richtig, wo die Küche ist?',
    explanation: 'Wo sich etwas Bestimmtes befindet, sagst du mit {es|estar}: {es|La cocina está al lado de la habitación.} Mit {es|ser} beschreibst du dagegen Eigenschaften ({es|La cocina es grande.}), und {es|hay} sagt nur, dass es etwas gibt.',
    options: [
      opt('a', '{es|La cocina es al lado de la habitación.}', 'Für die Lage eines Gegenstands brauchst du {es|estar}, nicht {es|ser}.'),
      opt('b', '{es|La cocina está al lado de la habitación.}', 'Richtig: {es|estar} gibt den Ort eines bestimmten Dinges an.', true),
      opt('c', '{es|La cocina hay al lado de la habitación.}', '{es|hay} passt nicht zu einem bestimmten Subjekt wie {es|la cocina}; es sagt nur, dass etwas existiert.'),
    ],
  }),
  order(L, 8, {
    title: 'Lage beschreiben',
    goal: 'Einen Satz mit {es|estar} und einer Ortsangabe bilden.',
    grammarIds: [GRAMMAR.hayEstar, GRAMMAR.artikel],
    prompt: 'Ordne die Wörter zu einem Satz: „Die Küche ist neben dem Zimmer.“',
    tokens: ['al', 'habitación.', 'está', 'La', 'de', 'cocina', 'lado', 'la'],
    solutions: [['La', 'cocina', 'está', 'al', 'lado', 'de', 'la', 'habitación.']],
    explanation: 'Subjekt ({es|La cocina}), Verb ({es|está}), dann die Ortsangabe {es|al lado de la habitación}. Die Wendung {es|al lado de} bleibt zusammen.',
  }),
  short(L, 9, {
    title: 'Es gibt keinen Tisch',
    goal: 'Mit {es|no hay} sagen, dass etwas fehlt.',
    grammarIds: [GRAMMAR.hayEstar, GRAMMAR.fragen],
    prompt: 'Sage auf Spanisch, dass es in Zimmer B keinen Tisch gibt.',
    hints: ['Nach {es|hay} steht kein bestimmter Artikel.'],
    explanation: '{es|No hay mesa.} – verneinte Existenz mit {es|no hay}, direkt gefolgt vom Nomen ohne Artikel. Mit {es|estar} würde der Satz etwas anderes sagen.',
    answer: {
      accepted: ['No hay mesa'],
      variants: [
        { text: 'En la habitación B no hay mesa', note: 'Mit Ortsangabe vorne – ebenfalls richtig.' },
        { text: 'En la habitación no hay mesa', note: 'Ebenfalls richtig.' },
        { text: 'No hay mesa en la habitación B', note: 'Mit nachgestellter Ortsangabe – ebenfalls richtig.' },
        { text: 'No hay mesa en la habitación', note: 'Mit nachgestellter Ortsangabe – ebenfalls richtig.' },
        { text: 'No hay una mesa', note: 'Auch möglich. Bei „keinen Tisch“ sagt man meist ohne Artikel: {es|No hay mesa.}' },
        { text: 'En la habitación B no hay una mesa', note: 'Auch möglich. Meist sagt man ohne Artikel: {es|no hay mesa}.' },
        { text: 'En la habitación no hay una mesa', note: 'Auch möglich. Meist sagt man ohne Artikel: {es|no hay mesa}.' },
        { text: 'No hay una mesa en la habitación B', note: 'Auch möglich. Meist sagt man ohne Artikel: {es|no hay mesa}.' },
        { text: 'No hay una mesa en la habitación', note: 'Auch möglich. Meist sagt man ohne Artikel: {es|no hay mesa}.' },
      ],
      knownWrong: [
        { text: 'No está mesa', message: 'Für „es gibt (nicht)“ brauchst du {es|hay}, nicht {es|estar}.' },
        { text: 'No hay la mesa', message: 'Nach {es|hay} steht kein bestimmter Artikel: {es|no hay mesa}.' },
      ],
    },
  }),
  write(L, 10, {
    title: 'Ein Zimmer beschreiben',
    goal: 'Ein Zimmer und seine Lage in einfachen Sätzen beschreiben.',
    grammarIds: [GRAMMAR.hayEstar, GRAMMAR.artikel, GRAMMAR.plural],
    vocabIds: [vocabId('habitacion', 1), vocabId('lugar', 2), vocabId('lugar', 4)],
    prompt: 'Beschreibe ein Zimmer (dein eigenes oder ein ausgedachtes) in fünf bis sechs Sätzen – ähnlich wie in den Anzeigen. Dein Entwurf wird automatisch lokal gespeichert.',
    brief: {
      addressee: 'Eine Freundin oder ein Freund, die oder der ein Zimmer sucht',
      purpose: 'Du beschreibst das Zimmer und sagst, wo es liegt.',
      info: [
        'Wie ist das Zimmer? (z. B. {es|grande}, {es|tranquila}, {es|barata})',
        'Was gibt es im Zimmer? (mit {es|hay})',
        'Wo liegt es? (mit {es|está cerca de}, {es|lejos de} oder {es|al lado de})',
      ],
    },
    sample: {
      es: 'La habitación es pequeña y tranquila. Hay una cama, una mesa y un armario. No hay silla. La habitación está cerca de la universidad. El baño está al lado de la cocina.',
      de: 'Das Zimmer ist klein und ruhig. Es gibt ein Bett, einen Tisch und einen Schrank. Es gibt keinen Stuhl. Das Zimmer ist in der Nähe der Universität. Das Bad ist neben der Küche.',
    },
    checklist: [
      'Ich habe das Zimmer mit {es|es} + Adjektiv beschrieben.',
      'Ich habe mit {es|hay} gesagt, was es gibt – ohne bestimmten Artikel.',
      'Ich habe mit {es|está} gesagt, wo etwas ist.',
      'Artikel und Adjektive passen zu Geschlecht und Zahl.',
      'Ich habe mindestens eine Ortsangabe ({es|cerca de}, {es|lejos de}, {es|al lado de}) benutzt.',
    ],
    explanation: 'Hier gibt es keine automatische Note. Vergleiche deinen Text mit der Musterantwort und gehe die Checkliste ehrlich durch – das ist deine Selbsteinschätzung.',
  }),
  speak(L, 11, {
    title: 'Das Zimmer am Telefon beschreiben',
    goal: 'Ein Zimmer und seine Lage mündlich beschreiben.',
    grammarIds: [GRAMMAR.hayEstar],
    prompt: 'Beschreibe laut ein Zimmer, als würdest du mit einer Freundin telefonieren. Sprich in ganzen Sätzen und schaue danach in den Mustertext.',
    role: 'Du erzählst einer Freundin am Telefon von dem Zimmer, das du gefunden hast.',
    cues: ['{es|La habitación es …}', '{es|Hay …}', '{es|Está cerca de … / lejos de … / al lado de …}'],
    sample: {
      es: 'La habitación es grande y barata. Hay una cama, un armario y una mesa. La habitación está cerca de la universidad.',
      de: 'Das Zimmer ist groß und günstig. Es gibt ein Bett, einen Schrank und einen Tisch. Das Zimmer ist in der Nähe der Universität.',
    },
    checklist: [
      'Ich habe laut gesprochen und nicht nur gelesen.',
      'Ich habe {es|es}, {es|hay} und {es|está} jeweils passend benutzt.',
      'Ich habe meine Fassung mit dem Mustertext verglichen.',
    ],
    explanation: 'Selbstübung ohne Aufnahme und ohne automatische Bewertung: Du prüfst selbst, ob du die drei Muster {es|es}, {es|hay} und {es|está} flüssig benutzt.',
  }),
  choice(L, 12, {
    title: 'Check: un oder una?',
    goal: 'Den unbestimmten Artikel zum Geschlecht des Nomens wählen.',
    grammarIds: [GRAMMAR.artikel],
    vocabIds: [vocabId('articulos', 2), vocabId('habitacion', 2)],
    prompt: 'Du erwähnst zum ersten Mal ein Bett ({es|la cama}). Welche Form ist richtig?',
    explanation: '{es|cama} ist weiblich, deshalb {es|una cama} („ein Bett“). {es|un} gehört zu männlichen Nomen wie {es|un armario}.',
    options: [
      opt('a', '{es|un cama}', 'Falsch: {es|un} ist männlich, {es|cama} aber weiblich.'),
      opt('b', '{es|una cama}', 'Richtig: weibliches Nomen → {es|una}.', true),
      opt('c', '{es|el cama}', 'Falsch: {es|el} ist männlich und bestimmt – du erwähnst das Bett zum ersten Mal und {es|cama} ist weiblich.'),
    ],
  }),
  choice(L, 13, {
    title: 'Check: Plural von habitación',
    goal: 'Den Plural eines Nomens auf Konsonant mit Artikel bilden.',
    grammarIds: [GRAMMAR.plural],
    vocabIds: [vocabId('habitacion', 1)],
    prompt: 'Wie heißt die Mehrzahl von {es|la habitación}?',
    explanation: 'Nomen auf Konsonant bekommen {es|-es}: {es|la habitación} → {es|las habitaciones}. Bei Wörtern auf {es|-ción} entfällt der Akzent im Plural; Artikel und Nomen stehen beide im Plural.',
    options: [
      opt('a', '{es|las habitación}', 'Falsch: Auch das Nomen steht im Plural – {es|habitaciones}.'),
      opt('b', '{es|los habitaciones}', 'Falsch: {es|habitación} ist weiblich, der Plural-Artikel heißt {es|las}.'),
      opt('c', '{es|las habitaciones}', 'Richtig: {es|-es} nach Konsonant, Artikel {es|las}.', true),
    ],
  }),
];

const parts: LessonPart[] = [
  {
    key: 'anzeigen',
    title: 'Die Zimmeranzeigen lesen',
    purpose: 'Du liest zwei Anzeigen und findest heraus, was es gibt und wo das Zimmer liegt.',
    explain: [
      { type: 'p', text: 'Lies die Anzeigen (Reiter „Text“). Zum Verstehen helfen dir zwei Wörter, die du im Schritt „hay und estar“ genauer ansiehst: {es|hay} heißt „es gibt“, {es|está} sagt, wo etwas ist.' },
      {
        type: 'examples',
        items: [
          { es: 'Hay una cama.', de: 'Es gibt ein Bett.' },
          { es: 'La habitación está cerca de la universidad.', de: 'Das Zimmer ist in der Nähe der Universität.' },
          { es: 'La habitación B está lejos de la universidad.', de: 'Zimmer B ist weit von der Universität entfernt.' },
        ],
      },
      { type: 'p', text: 'Für die Lage genügen zunächst {es|cerca de} („in der Nähe von“) und {es|lejos de} („weit entfernt von“). Die Wörter, die das Zimmer beschreiben, sieht der Schritt „Plural und Adjektive“ genauer an; hier genügt es, sie in den Anzeigen wiederzuerkennen.' },
    ],
    vocabIds: [...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => vocabId('habitacion', n)), vocabId('lugar', 2), vocabId('lugar', 3)],
    exerciseIds: [exId(L, 1), exId(L, 2)],
    checkCount: 0,
  },
  {
    key: 'artikel-genus',
    title: 'Artikel und Genus: el, la, un, una',
    purpose: 'Du wählst den richtigen Artikel, denn jedes Nomen ist männlich oder weiblich.',
    explain: [
      { type: 'p', text: 'Spanische Nomen sind männlich oder weiblich; ein sächliches Geschlecht gibt es nicht. Der Artikel zeigt das Geschlecht:' },
      {
        type: 'table',
        head: ['Artikel', 'männlich', 'weiblich'],
        rows: [
          ['bestimmt', '{es|el}', '{es|la}'],
          ['unbestimmt', '{es|un}', '{es|una}'],
        ],
      },
      {
        type: 'examples',
        title: 'Das Geschlecht stimmt nicht immer mit dem Deutschen überein',
        items: [
          { es: 'el armario', de: 'der Schrank', note: 'männlich wie im Deutschen' },
          { es: 'la mesa', de: 'der Tisch', note: 'weiblich – im Deutschen männlich' },
          { es: 'la cama', de: 'das Bett', note: 'weiblich – im Deutschen sächlich' },
          { es: 'el baño', de: 'das Bad', note: 'männlich – im Deutschen sächlich' },
        ],
      },
      { type: 'p', text: 'Lerne darum jedes Nomen mit seinem Artikel. Als Hilfe: Wörter auf {es|-o} sind meist männlich, auf {es|-a} und {es|-dad} meist weiblich.' },
    ],
    grammarIds: [GRAMMAR.artikel],
    vocabIds: [vocabId('articulos', 1), vocabId('articulos', 2)],
    exerciseIds: [exId(L, 3), exId(L, 12)],
    checkCount: 1,
  },
  {
    key: 'plural-adjektive',
    title: 'Plural und Adjektive',
    purpose: 'Du sagst „mehrere“ und beschreibst ein Zimmer mit passenden Adjektiven.',
    explain: [
      { type: 'p', text: 'Im Plural stehen Artikel und Nomen in der Mehrzahl: Nomen auf Vokal bekommen {es|-s}, Nomen auf Konsonant {es|-es}.' },
      {
        type: 'table',
        head: ['Einzahl', 'Mehrzahl', 'Regel'],
        rows: [
          ['{es|la cama}', '{es|las camas}', 'Vokal + {es|-s}'],
          ['{es|la habitación}', '{es|las habitaciones}', 'Konsonant + {es|-es}; bei {es|-ción} entfällt der Akzent'],
        ],
      },
      { type: 'p', text: 'Das Adjektiv richtet sich nach Geschlecht UND Zahl des Nomens: {es|La habitación es pequeña.} – {es|Los armarios son pequeños.} Adjektive auf {es|-e} wie {es|grande} haben für männlich und weiblich dieselbe Form.' },
      {
        type: 'table',
        head: ['Zahl', 'männlich', 'weiblich'],
        rows: [
          ['Einzahl', '{es|pequeño}', '{es|pequeña}'],
          ['Mehrzahl', '{es|pequeños}', '{es|pequeñas}'],
        ],
      },
      { type: 'warn', text: 'Das ñ in {es|pequeño} ist ein eigener Buchstabe, kein Akzent: Es darf nicht durch ein einfaches n ersetzt werden.' },
    ],
    grammarIds: [GRAMMAR.plural],
    vocabIds: [vocabId('adjetivos', 1), vocabId('adjetivos', 2), vocabId('adjetivos', 3), vocabId('adjetivos', 4), vocabId('palabras', 5)],
    exerciseIds: [exId(L, 5), exId(L, 6), exId(L, 13)],
    checkCount: 1,
  },
  {
    key: 'hay-estar',
    title: 'hay und estar: es gibt … / es ist …',
    purpose: 'Du sagst, was es in einem Zimmer gibt und wo etwas ist.',
    explain: [
      { type: 'p', text: 'Im Deutschen heißt beides oft „sein“ oder „es gibt“. Im Spanischen fragst du dich: Geht es um **Existenz** oder um **Ort**?' },
      {
        type: 'table',
        head: ['Funktion', 'Wort', 'Beispiel'],
        rows: [
          ['Existenz: „es gibt“', '{es|hay}', '{es|Hay una cama.}'],
          ['Ort eines bestimmten Dinges', '{es|estar}', '{es|La cocina está al lado de la habitación.}'],
        ],
      },
      { type: 'rule', title: 'hay', text: '{es|hay} ist unveränderlich. Danach steht der unbestimmte Artikel oder gar keiner, nicht {es|el} oder {es|la}. Verneint: {es|No hay mesa.}' },
      { type: 'rule', title: 'estar', text: '{es|estar} nennt den Ort eines bestimmten Dinges. Typische Ortsangaben: {es|en}, {es|cerca de}, {es|lejos de}, {es|al lado de}. Die Frage heißt {es|¿Dónde está …?}' },
      {
        type: 'table',
        caption: 'estar: die zwei Formen für diesen Schritt',
        head: ['Was ist gemeint?', 'Form', 'Beispiel'],
        rows: [
          ['ein Ding', '{es|está}', '{es|La cocina está al lado de la habitación.}'],
          ['mehrere Dinge', '{es|están}', '{es|La cocina y el baño están al lado de la habitación.}'],
        ],
      },
      { type: 'p', text: 'Die übrigen Formen ({es|estoy}, {es|estás}, {es|estamos}, {es|estáis}) stehen im Grammatikartikel zu {es|hay} und {es|estar}; für dieses Zimmer brauchst du {es|está} und {es|están}.' },
    ],
    grammarIds: [GRAMMAR.hayEstar],
    vocabIds: [vocabId('verbos', 2), vocabId('verbos', 3), vocabId('lugar', 1), vocabId('lugar', 4), vocabId('preguntas', 3), vocabId('preguntas', 6), vocabId('preguntas', 7)],
    exerciseIds: [exId(L, 4), exId(L, 7), exId(L, 8), exId(L, 9)],
    checkCount: 0,
  },
  {
    key: 'abschluss',
    title: 'Abschluss: ein Zimmer beschreiben',
    purpose: 'Du beschreibst ein Zimmer schriftlich und mündlich: wie es ist, was es gibt, wo es liegt.',
    explain: [
      { type: 'p', text: 'Drei Muster tragen deine Beschreibung: {es|es} + Adjektiv (wie ist es?), {es|hay} (was gibt es?) und {es|está} (wo ist es?). Die Anzeigen sind dein Vorbild.' },
    ],
    vocabIds: [],
    exerciseIds: [exId(L, 10), exId(L, 11)],
    checkCount: 0,
  },
];

export const lesson02: Lesson = {
  id: lessonId(L),
  number: L,
  title: 'Ein Zimmer und seine Umgebung',
  level: 'A1',
  variety: 'es-ES',
  revision: 2,
  situation: 'Du suchst ein Zimmer und vergleichst zwei einfache Anzeigen: Was gibt es? Wie ist es? Wo liegt es?',
  goals: [
    'Ich kann ein Zimmer mit einfachen Adjektiven beschreiben.',
    'Ich kann sagen, was es gibt ({es|hay}) und wo etwas ist ({es|estar}).',
    'Ich kann zwei kurze Zimmeranzeigen vergleichen.',
  ],
  recommended: 'Lektion 1 (Pronomen, {es|ser}, einfache Fragen) – empfohlen, nicht verpflichtend.',
  focus: ['Artikel, Genus, Plural', 'Adjektive angleichen', 'hay, estar und ser nach Funktion', 'wenige Ortsangaben'],
  estimatedMinutes: 55,
  textId: textId(L),
  vocabIds: vocabL02.map((v) => v.id),
  grammarIds: [GRAMMAR.ser, GRAMMAR.artikel, GRAMMAR.plural, GRAMMAR.hayEstar],
  parts,
  exerciseIds: parts.flatMap((p) => p.exerciseIds),
  rights: RIGHTS,
  review: review([], ['Lernbelastung: Die Lektion ist jetzt in fünf Lernschritte gegliedert (Anzeigen lesen, Artikel/Genus, Plural/Adjektive, hay/estar, Abschluss); ob das die Belastung für Lernende ausreichend senkt, ist noch nicht erprobt.']),
};

export const exercisesL02 = exercises;
