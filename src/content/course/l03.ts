import type { Lesson, TextDoc } from '../../domain/content-types.ts';
import { GRAMMAR, RIGHTS, choice, gap, lessonId, opt, order, review, short, speak, textId, vocabId, write } from '../builders.ts';
import { vocabL03 } from '../vocab/l03.ts';

const L = 3;

export const textL03: TextDoc = {
  id: textId(L),
  lessonId: lessonId(L),
  revision: 1,
  kind: 'tagesuebersicht',
  titleEs: 'Un martes con Lukas',
  titleDe: 'Ein Dienstag mit Lukas',
  intro: 'Lukas’ Tagesübersicht und ein kurzer Nachrichtenwechsel mit Elena: Beide suchen eine Uhrzeit für ein Treffen.',
  blocks: [
    {
      heading: 'Martes',
      es: 'Hoy es martes. Por la mañana estudio español en la universidad. A las doce y media como en la universidad. Por la tarde trabajo. A las siete y cuarto hablo con Ana.',
      de: 'Heute ist Dienstag. Morgens lerne ich Spanisch in der Universität. Um halb eins esse ich in der Universität. Nachmittags arbeite ich. Um Viertel nach sieben spreche ich mit Ana.',
    },
    {
      es: 'Ana vive en Valencia. Por la mañana trabaja y por la tarde estudia. Ana habla español y alemán.',
      de: 'Ana wohnt in Valencia. Morgens arbeitet sie und nachmittags lernt sie. Ana spricht Spanisch und Deutsch.',
    },
    {
      heading: 'Elena y Lukas',
      speaker: 'Elena',
      es: 'Hola, Lukas. ¿Quedamos hoy? Yo estudio por la mañana, pero por la tarde no trabajo.',
      de: 'Hallo, Lukas. Treffen wir uns heute? Ich lerne morgens, aber nachmittags arbeite ich nicht.',
    },
    { speaker: 'Lukas', es: 'Vale. ¿A qué hora?', de: 'Okay. Um wie viel Uhr?' },
    { speaker: 'Elena', es: '¿A las seis?', de: 'Um sechs?' },
    {
      speaker: 'Lukas',
      es: 'No, a las seis trabajo. ¿Quedamos a las ocho?',
      de: 'Nein, um sechs arbeite ich. Treffen wir uns um acht?',
    },
    { speaker: 'Elena', es: 'Vale, a las ocho. ¿Dónde?', de: 'Okay, um acht. Wo?' },
    { speaker: 'Lukas', es: 'En la universidad. ¿Vale?', de: 'In der Universität. Okay?' },
    { speaker: 'Elena', es: '¡Vale! A las ocho en la universidad.', de: 'Okay! Um acht in der Universität.' },
  ],
};

const exercises = [
  choice(L, 1, {
    title: 'Wann und wo?',
    goal: 'Uhrzeit und Treffpunkt im Nachrichtenwechsel finden.',
    textId: textId(L),
    grammarIds: [GRAMMAR.zahlen],
    prompt: 'Wann und wo treffen sich Elena und Lukas am Ende?',
    hints: ['Lies die letzten beiden Nachrichten.'],
    explanation: 'Elena schlägt {es|a las seis} vor, Lukas lehnt ab und schlägt {es|a las ocho} vor. Am Ende steht {es|A las ocho en la universidad.} Die Uhrzeit folgt immer nach {es|a las}.',
    options: [
      opt('a', 'Um sechs Uhr in der Universität', 'Um sechs arbeitet Lukas – dieser Vorschlag wird abgelehnt.'),
      opt('b', 'Um acht Uhr in der Universität', 'Richtig: {es|A las ocho en la universidad.}', true),
      opt('c', 'Um halb eins in der Universität', 'Um halb eins ({es|doce y media}) isst Lukas; das ist keine Verabredung.'),
      opt('d', 'Um Viertel nach sieben', 'Um Viertel nach sieben spricht Lukas mit Ana.'),
    ],
  }),
  choice(L, 2, {
    title: 'Warum nicht um sechs?',
    goal: 'Eine Begründung im Text erkennen.',
    textId: textId(L),
    grammarIds: [GRAMMAR.fragen],
    prompt: 'Warum passt Lukas ein Treffen um sechs Uhr nicht?',
    explanation: 'Lukas schreibt {es|No, a las seis trabajo.} Das erste {es|No} heißt „nein“, danach nennt er den Grund: {es|a las seis trabajo} („um sechs arbeite ich“).',
    options: [
      opt('a', 'Lukas arbeitet um sechs.', 'Richtig: {es|a las seis trabajo}.', true),
      opt('b', 'Elena lernt um sechs.', 'Davon steht nichts im Text; Elena sagt nur, dass sie um acht nicht lernt.'),
      opt('c', 'Lukas spricht mit Ana.', 'Mit Ana spricht er laut Plan erst um Viertel nach sieben.'),
      opt('d', 'Es ist schon zu spät.', 'Sechs Uhr ist nur ein Vorschlag, keine aktuelle Uhrzeit.'),
    ],
  }),
  gap(L, 3, {
    title: 'Präsens auf -ar',
    goal: 'Die Endungen regelmäßiger {es|-ar}-Verben einsetzen.',
    grammarIds: [GRAMMAR.praesens],
    vocabIds: [vocabId('verbos', 4), vocabId('verbos', 5), vocabId('verbos', 6)],
    prompt: 'Setze die passende Form des Verbs in Klammern ein.',
    template: 'Yo [[1]] español (estudiar). Tú [[2]] en la universidad (trabajar). Ana [[3]] alemán (hablar).',
    hints: ['Endungen bei {es|-ar}: {es|-o, -as, -a, -amos, -áis, -an}.'],
    explanation: 'Stamm + Endung: {es|estudi-o}, {es|trabaj-as}, {es|habl-a}. Das Pronomen ({es|yo}, {es|tú}) steht nur zur Betonung; die Endung zeigt die Person.',
    gaps: [
      { id: '1', answer: { accepted: ['estudio'] } },
      { id: '2', answer: { accepted: ['trabajas'] } },
      { id: '3', answer: { accepted: ['habla'] } },
    ],
  }),
  gap(L, 4, {
    title: 'Präsens auf -er und -ir',
    goal: 'Die Endungen von {es|-er}- und {es|-ir}-Verben einsetzen.',
    grammarIds: [GRAMMAR.praesens],
    vocabIds: [vocabId('verbos', 7), vocabId('verbos', 9), vocabId('verbos', 10)],
    prompt: 'Setze die passende Form des Verbs in Klammern ein.',
    template: 'Nosotros [[1]] a las doce (comer). Ana y Elena [[2]] en Valencia (vivir). Yo [[3]] en español (escribir).',
    hints: ['{es|-er}: {es|-o, -es, -e, -emos, -éis, -en}; {es|-ir}: {es|-o, -es, -e, -imos, -ís, -en}.'],
    explanation: '{es|nosotros} + {es|comer} → {es|comemos}; {es|ellas} + {es|vivir} → {es|viven}; {es|yo} + {es|escribir} → {es|escribo}. Bei {es|-er} und {es|-ir} sind nur {es|nosotros} und {es|vosotros} verschieden.',
    gaps: [
      { id: '1', answer: { accepted: ['comemos'] } },
      { id: '2', answer: { accepted: ['viven'] } },
      { id: '3', answer: { accepted: ['escribo'] } },
    ],
  }),
  short(L, 5, {
    title: 'Heute nicht',
    goal: 'Einen Satz mit konjugiertem Verb verneinen.',
    grammarIds: [GRAMMAR.fragen, GRAMMAR.praesens],
    vocabIds: [vocabId('tiempo', 6), vocabId('verbos', 5)],
    prompt: 'Sage auf Spanisch: „Heute arbeite ich nicht.“',
    hints: ['{es|no} steht direkt vor dem konjugierten Verb.'],
    explanation: '{es|Hoy no trabajo.} – die Verneinung steht direkt vor der Verbform. Die Zeitangabe {es|hoy} kann vorn oder hinten stehen: {es|No trabajo hoy.}',
    answer: {
      accepted: ['Hoy no trabajo'],
      variants: [
        { text: 'No trabajo hoy', note: 'Auch richtig: die Zeitangabe steht hinten.' },
        { text: 'Yo no trabajo hoy', note: 'Mit {es|yo} ist der Satz richtig, klingt aber betonter („ich“ im Gegensatz zu anderen).' },
        { text: 'Hoy yo no trabajo', note: 'Mit {es|yo} ist der Satz richtig, klingt aber betonter.' },
      ],
      knownWrong: [
        { text: 'Hoy trabajo no', message: '{es|no} steht vor dem Verb, nicht dahinter.' },
        { text: 'Hoy no trabajar', message: 'Das Verb muss zur Person passen: {es|trabajo}, nicht der Infinitiv.' },
      ],
    },
  }),
  short(L, 6, {
    title: 'Halb vier',
    goal: 'Eine halbe Stunde richtig auf Spanisch sagen.',
    grammarIds: [GRAMMAR.zahlen],
    vocabIds: [vocabId('tiempo', 1), vocabId('preguntas', 4)],
    prompt: 'Es ist 3:30 Uhr (im Deutschen: „halb vier“). Antworte auf Spanisch auf die Frage {es|¿Qué hora es?}',
    hints: ['Nenne die volle Stunde, die schon vorbei ist, und hänge {es|y media} an.'],
    explanation: 'Im Spanischen zählt man von der vollen Stunde aus: 3:30 = {es|Son las tres y media}. Das deutsche „halb vier“ meint dieselbe Uhrzeit, wird aber von der kommenden Stunde aus gebildet.',
    answer: {
      accepted: ['Son las tres y media'],
      variants: [{ text: 'Las tres y media', note: 'Als Kurzantwort ebenfalls richtig.' }],
      knownWrong: [
        { text: 'Son las cuatro y media', message: 'Das wäre 4:30. {es|y media} wird an die schon erreichte Stunde gehängt: 3:30 = {es|las tres y media}.' },
        { text: 'Es las tres y media', message: 'Ab zwei Uhr steht {es|son las} (Mehrzahl); nur bei eins heißt es {es|es la una}.' },
      ],
    },
  }),
  short(L, 7, {
    title: 'Ein Uhr fünfzehn',
    goal: 'Die Sonderform bei „ein Uhr“ anwenden.',
    grammarIds: [GRAMMAR.zahlen],
    vocabIds: [vocabId('tiempo', 2), vocabId('numeros', 1)],
    prompt: 'Es ist 1:15 Uhr. Antworte auf Spanisch auf die Frage {es|¿Qué hora es?}',
    hints: ['Bei eins steht das Verb in der Einzahl.'],
    explanation: 'Bei „ein Uhr“ steht {es|es la una} (Einzahl), ab zwei Uhr {es|son las…}. Also: {es|Es la una y cuarto.}',
    answer: {
      accepted: ['Es la una y cuarto'],
      variants: [{ text: 'La una y cuarto', note: 'Als Kurzantwort ebenfalls richtig.' }],
      knownWrong: [{ text: 'Son las una y cuarto', message: 'Bei eins steht die Einzahl: {es|Es la una y cuarto}.' }],
    },
  }),
  order(L, 8, {
    title: 'Nach der Uhrzeit fragen',
    goal: 'Die Frage nach dem Zeitpunkt eines Treffens bilden.',
    grammarIds: [GRAMMAR.fragen, GRAMMAR.zahlen],
    prompt: 'Ordne die Wörter zu der Frage: „Um wie viel Uhr treffen wir uns?“',
    tokens: ['quedamos?', 'hora', '¿A', 'qué'],
    solutions: [['¿A', 'qué', 'hora', 'quedamos?']],
    explanation: '{es|¿A qué hora …?} fragt nach dem Zeitpunkt; das Verb folgt: {es|¿A qué hora quedamos?} Antwort: {es|A las ocho.}',
  }),
  gap(L, 9, {
    title: 'y oder menos?',
    goal: 'Viertelstunden und halbe Stunden richtig bilden.',
    grammarIds: [GRAMMAR.zahlen],
    vocabIds: [vocabId('tiempo', 1), vocabId('tiempo', 2), vocabId('tiempo', 3)],
    prompt: 'Setze {es|y} oder {es|menos} ein. Die Uhrzeit steht in Klammern.',
    template: 'Son las siete [[1]] cuarto (6:45). Es la una [[2]] cuarto (1:15). Son las tres [[3]] media (3:30).',
    hints: ['Vor der vollen Stunde: {es|menos}. Nach der vollen Stunde: {es|y}.'],
    explanation: '{es|menos cuarto} zieht ein Viertel von der kommenden Stunde ab: 6:45 = {es|las siete menos cuarto}. {es|y cuarto} und {es|y media} zählen ab der vollen Stunde dazu.',
    gaps: [
      { id: '1', answer: { accepted: ['menos'] } },
      { id: '2', answer: { accepted: ['y'] } },
      { id: '3', answer: { accepted: ['y'] } },
    ],
  }),
  write(L, 10, {
    title: 'Einen Termin vereinbaren',
    goal: 'Eine Nachricht schreiben, die einen Termin vorschlägt, ablehnt und neu festlegt.',
    grammarIds: [GRAMMAR.praesens, GRAMMAR.zahlen, GRAMMAR.fragen],
    vocabIds: [vocabId('verbos', 11), vocabId('preguntas', 5), vocabId('palabras', 7)],
    prompt: 'Schreibe eine kurze Nachricht an eine Mitstudentin oder einen Mitstudenten: Du schlägst ein Treffen vor, lehnst eine Uhrzeit ab und nennst eine andere. Dein Entwurf wird automatisch lokal gespeichert.',
    brief: {
      addressee: 'Eine Mitstudentin oder ein Mitstudent aus dem Kurs',
      purpose: 'Ihr verabredet euch für heute; eine Uhrzeit passt dir nicht, eine andere schon.',
      info: [
        'Begrüßung, z. B. {es|Hola, Elena.}',
        'Vorschlag mit {es|¿Quedamos …?} und Uhrzeit ({es|a las …})',
        'Eine Uhrzeit ablehnen und kurz begründen, z. B. {es|A las seis trabajo.}',
        'Eine andere Uhrzeit und einen Ort nennen ({es|en la universidad})',
      ],
    },
    sample: {
      es: 'Hola, Elena. ¿Quedamos hoy? A las seis trabajo, pero a las ocho no trabajo. ¿Quedamos a las ocho en la universidad? ¿Vale?',
      de: 'Hallo, Elena. Treffen wir uns heute? Um sechs arbeite ich, aber um acht arbeite ich nicht. Treffen wir uns um acht in der Universität? Okay?',
    },
    checklist: [
      'Ich habe einen Termin mit {es|¿Quedamos …?} vorgeschlagen.',
      'Ich habe die Uhrzeit mit {es|a las …} angegeben.',
      'Ich habe etwas verneint ({es|no} direkt vor dem Verb).',
      'Die Verbformen passen zur Person ({es|trabajo}, {es|estudias}, {es|quedamos}).',
      'Ich habe einen Ort genannt.',
    ],
    explanation: 'Hier gibt es keine automatische Note. Vergleiche deine Nachricht mit der Musterantwort und gehe die Checkliste ehrlich durch.',
  }),
  speak(L, 11, {
    title: 'Ein Treffen am Telefon vereinbaren',
    goal: 'Einen Termin mündlich vorschlagen und festlegen.',
    grammarIds: [GRAMMAR.praesens, GRAMMAR.zahlen],
    prompt: 'Rufe in Gedanken eine Mitstudentin an und vereinbare ein Treffen. Sprich laut und schaue danach in den Mustertext.',
    role: 'Du rufst eine Mitstudentin an und vereinbarst ein Treffen.',
    cues: ['{es|¿Quedamos …?}', '{es|A las … estudio / trabajo}', '{es|… no …}', '{es|¿Quedamos a las …? ¿Vale?}'],
    sample: {
      es: 'Hola, Elena. ¿Quedamos hoy? A las seis estudio, pero a las ocho no estudio. ¿Quedamos a las ocho? ¿Vale?',
      de: 'Hallo, Elena. Treffen wir uns heute? Um sechs lerne ich, aber um acht lerne ich nicht. Treffen wir uns um acht? Okay?',
    },
    checklist: [
      'Ich habe laut gesprochen und nicht nur gelesen.',
      'Ich habe die Uhrzeiten mit {es|a las …} gesagt.',
      'Ich habe meine Fassung mit dem Mustertext verglichen.',
    ],
    explanation: 'Selbstübung ohne Aufnahme und ohne automatische Bewertung. Übe vor allem, Uhrzeiten flüssig mit {es|a las …} zu sagen.',
  }),
];

export const lesson03: Lesson = {
  id: lessonId(L),
  number: L,
  title: 'Lernen, arbeiten und sich verabreden',
  level: 'A1',
  variety: 'es-ES',
  revision: 1,
  situation: 'Du liest eine Tagesübersicht und Nachrichten, in denen zwei Personen einen Termin suchen, und vereinbarst selbst ein Treffen.',
  goals: [
    'Ich kann sagen, was ich tue und wann ich es tue.',
    'Ich kann die Uhrzeit nennen und etwas verneinen.',
    'Ich kann einen Termin vorschlagen und eine andere Uhrzeit vereinbaren.',
  ],
  recommended: 'Lektion 1 und 2 – empfohlen: {es|ser}, Fragen, {es|hay}, {es|estar}, Plural.',
  focus: ['Regelmäßiges Präsens (-ar, -er, -ir)', 'Negation mit no', 'Zahlen 1–12 und Uhrzeit', 'Tageszeiten und Wochentag'],
  estimatedMinutes: 55,
  textId: textId(L),
  vocabIds: vocabL03.map((v) => v.id),
  grammarIds: [GRAMMAR.fragen, GRAMMAR.praesens, GRAMMAR.zahlen, GRAMMAR.hayEstar],
  exerciseIds: exercises.map((e) => e.id),
  rights: RIGHTS,
  review: review([], ['Lernbelastung: Zwölf Zahlen, drei Verbklassen im Präsens, Uhrzeit und Negation in einer Lektion; ob das für Lernende angemessen ist, ist noch nicht erprobt. Mögliche Entzerrung: -ir-Verben später einführen.']),
};

export const exercisesL03 = exercises;
