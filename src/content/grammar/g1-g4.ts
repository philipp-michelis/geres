import type { GrammarArticle } from '../../domain/content-types.ts';
import { GRAMMAR, RIGHTS, exId, lessonId, review } from '../builders.ts';

export const grammarSer: GrammarArticle = {
  id: GRAMMAR.ser,
  revision: 1,
  title: 'Pronomen und ser',
  summary: 'Mit {es|ser} sagst du, wer jemand ist, woher er kommt und was er beruflich ist.',
  level: 'A1',
  lessonIds: [lessonId(1), lessonId(2)],
  exerciseIds: [exId(1, 3), exId(1, 4), exId(1, 8)],
  rights: RIGHTS,
  review: review(),
  blocks: [
    {
      type: 'p',
      text: 'Mit {es|ser} nennst du **wer** jemand ist, **woher** er kommt und **was** er ist (Beruf, Nationalität). Das Verb ist unregelmäßig, du lernst die sechs Formen als Ganzes.',
    },
    {
      type: 'table',
      caption: 'Personalpronomen und ser (Präsens)',
      head: ['Person', 'Pronomen', 'ser', 'Beispiel'],
      rows: [
        ['ich', '{es|yo}', '{es|soy}', '{es|Soy Lukas.}'],
        ['du', '{es|tú}', '{es|eres}', '{es|¿Eres alemán?}'],
        ['er / sie / Sie (höflich)', '{es|él / ella / usted}', '{es|es}', '{es|Ella es italiana.}'],
        ['wir', '{es|nosotros / nosotras}', '{es|somos}', '{es|Somos estudiantes.}'],
        ['ihr', '{es|vosotros / vosotras}', '{es|sois}', '{es|¿Sois de España?}'],
        ['sie / Sie (Mehrzahl)', '{es|ellos / ellas / ustedes}', '{es|son}', '{es|Ellos son de Italia.}'],
      ],
    },
    {
      type: 'rule',
      title: 'Das Pronomen lässt du meist weg',
      text: 'Die Verbform zeigt schon die Person: {es|Soy de Alemania.} Das Pronomen steht meist nur zur Betonung oder im Gegensatz: {es|Yo soy de Alemania, ¿y tú?}',
    },
    {
      type: 'examples',
      title: 'Identität, Herkunft, Beruf',
      items: [
        { es: 'Soy Lukas.', de: 'Ich bin Lukas.' },
        { es: 'Soy de Hamburgo.', de: 'Ich bin aus Hamburg.', note: 'Herkunft mit {es|de}.' },
        { es: 'Marta es profesora.', de: 'Marta ist Lehrerin.', note: 'Berufe stehen nach {es|ser} ohne Artikel.' },
        { es: 'Elena es italiana.', de: 'Elena ist Italienerin.', note: 'Nationalitäten sind Adjektive und werden klein geschrieben.' },
      ],
    },
    {
      type: 'contrast',
      title: 'Du oder Sie?',
      items: [
        { es: '¿De dónde eres?', de: 'Woher bist du?', note: 'Du-Form, {es|tú}.' },
        { es: '¿De dónde es usted?', de: 'Woher sind Sie?', note: 'Höflich, {es|usted}: das Verb steht wie bei {es|él/ella}.' },
      ],
    },
    {
      type: 'p',
      text: '{es|ustedes} ist in der Regel die höfliche Mehrzahl („Sie“). Für „ihr“ sagt man in Spanien meist {es|vosotros}; in Lateinamerika ersetzt {es|ustedes} zusätzlich {es|vosotros}. Beides ist üblich; geres arbeitet zunächst mit dem europäischen Spanisch.',
    },
    {
      type: 'rule',
      title: 'me llamo – eine feste Wendung',
      text: '„Ich heiße Lukas“ sagst du mit {es|Me llamo Lukas.}, „Wie heißt du?“ mit {es|¿Cómo te llamas?}, „sie heißt Elena“ mit {es|Se llama Elena.} Diese Formen gehören zu einem Verb, das später erklärt wird – lerne sie jetzt als Ganzes. Du kannst auch einfach {es|Soy Lukas.} sagen.',
    },
    {
      type: 'warn',
      text: 'Achte auf die Akzente: {es|tú} (du) ≠ {es|tu} (dein), {es|él} (er) ≠ {es|el} (der), {es|sí} (ja) ≠ {es|si} (wenn).',
    },
  ],
};

export const grammarFragen: GrammarArticle = {
  id: GRAMMAR.fragen,
  revision: 2,
  title: 'Fragen und Negation',
  summary: 'Fragen erkennst du an {es|¿ … ?} und am Fragewort; verneint wird mit {es|no} direkt vor dem Verb.',
  level: 'A1',
  lessonIds: [lessonId(1), lessonId(3)],
  exerciseIds: [exId(1, 6), exId(1, 7), exId(1, 8), exId(3, 5), exId(3, 8)],
  rights: RIGHTS,
  review: review(),
  blocks: [
    {
      type: 'p',
      text: 'Spanische Fragen werden von {es|¿ … ?} eingerahmt: Das umgekehrte Fragezeichen {es|¿} steht am Anfang, {es|?} am Ende. Das gilt ebenso für Ausrufe mit {es|¡ … !}.',
    },
    {
      type: 'rule',
      title: 'Ja/Nein-Fragen',
      text: 'Die Wortstellung bleibt wie im Aussagesatz, nur die Betonung steigt: {es|Eres alemán.} wird zu {es|¿Eres alemán?} Das Subjekt darf auch hinten stehen.',
    },
    {
      type: 'examples',
      items: [
        { es: '¿Eres alemán?', de: 'Bist du Deutscher?' },
        { es: '¿Es italiana Elena?', de: 'Ist Elena Italienerin?', note: 'Das Subjekt steht hinten.' },
        { es: '¿Quedamos a las ocho?', de: 'Treffen wir uns um acht?' },
      ],
    },
    {
      type: 'table',
      caption: 'Fragewörter in diesem Modul',
      head: ['Fragewort', 'Bedeutung', 'Beispiel'],
      rows: [
        ['{es|¿cómo?}', 'wie', '{es|¿Cómo te llamas?}'],
        ['{es|¿de dónde?}', 'woher', '{es|¿De dónde eres?}'],
        ['{es|¿quién?}', 'wer', '{es|¿Quién es ella?}'],
        ['{es|¿qué?}', 'was', '{es|¿Qué hay en la habitación?}'],
        ['{es|¿dónde?}', 'wo', '{es|¿Dónde está la cocina?}'],
        ['{es|¿a qué hora?}', 'um wie viel Uhr', '{es|¿A qué hora quedamos?}'],
      ],
    },
    {
      type: 'p',
      text: 'In Lektion 1 brauchst du nur {es|¿cómo?}, {es|¿de dónde?} und {es|¿quién?}. {es|¿Qué?}, {es|¿dónde?} und {es|¿a qué hora?} samt den Beispielen mit Zimmer und Uhrzeit gehören zu den Lektionen 2 und 3 – sie stehen hier schon für später.',
    },
    {
      type: 'warn',
      text: 'Fragewörter tragen immer einen Akzent: {es|qué}, {es|cómo}, {es|dónde}, {es|quién}. Ohne Akzent sind es andere Wörter ({es|que} = dass, {es|como} = wie/als oder „ich esse“).',
    },
    {
      type: 'rule',
      title: 'Verneinung mit no',
      text: '{es|no} steht direkt vor dem Verb: {es|No soy de Berlín.} Das Deutsche stellt „nicht“ oft hinter das Verb; im Spanischen gibt es nur {es|no} davor. In der Antwort kommt es zweimal vor: {es|No, no soy de Berlín.} – das erste {es|no} heißt „nein“, das zweite verneint das Verb.',
    },
    {
      type: 'examples',
      items: [
        { es: 'No soy de Berlín.', de: 'Ich bin nicht aus Berlin.' },
        { es: 'Hoy no trabajo.', de: 'Heute arbeite ich nicht.' },
        { es: 'Por la tarde no trabajo.', de: 'Nachmittags arbeite ich nicht.' },
      ],
    },
    { type: 'p', text: 'Weitere Verneinungswörter folgen in späteren Lektionen.' },
  ],
};

export const grammarArtikel: GrammarArticle = {
  id: GRAMMAR.artikel,
  revision: 1,
  title: 'Artikel und Genus',
  summary: 'Jedes Nomen ist männlich oder weiblich; das Geschlecht zeigt der Artikel – und es stimmt nicht immer mit dem Deutschen überein.',
  level: 'A1',
  lessonIds: [lessonId(2)],
  exerciseIds: [exId(2, 3), exId(2, 5), exId(2, 8)],
  rights: RIGHTS,
  review: review(),
  blocks: [
    {
      type: 'p',
      text: 'Spanische Nomen haben nur zwei Geschlechter: männlich und weiblich. Ein sächliches Geschlecht gibt es nicht. Der Artikel steht vor dem Nomen und zeigt Geschlecht und Zahl.',
    },
    {
      type: 'table',
      caption: 'Artikel',
      head: ['Artikel', 'männlich', 'weiblich'],
      rows: [
        ['bestimmt, Einzahl', '{es|el}', '{es|la}'],
        ['bestimmt, Mehrzahl', '{es|los}', '{es|las}'],
        ['unbestimmt, Einzahl', '{es|un}', '{es|una}'],
        ['unbestimmt, Mehrzahl', '{es|unos}', '{es|unas}'],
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
        { es: 'la habitación', de: 'das Zimmer', note: 'weiblich – im Deutschen sächlich' },
      ],
    },
    {
      type: 'rule',
      title: 'Hinweise aus der Endung',
      text: 'Meist männlich: Wörter auf {es|-o} ({es|el armario}). Meist weiblich: Wörter auf {es|-a} ({es|la cocina}), auf {es|-ción} ({es|la habitación}) und auf {es|-dad} ({es|la universidad}). Es gibt Ausnahmen, zum Beispiel {es|el día} (männlich trotz {es|-a}). Deshalb gilt: Lerne jedes Nomen immer mit dem Artikel.',
    },
    {
      type: 'rule',
      title: 'Bestimmt oder unbestimmt?',
      text: 'Etwas Neues oder Unbestimmtes bekommt den unbestimmten Artikel: {es|Hay una cama.} Etwas Bestimmtes, schon Bekanntes bekommt den bestimmten Artikel: {es|La cama es grande.} Berufe stehen nach {es|ser} ohne Artikel ({es|Soy profesora.}), Ländernamen meist ebenfalls ({es|Soy de España.}). Auch bei Allgemeinem steht im Spanischen der bestimmte Artikel, obwohl das Deutsche keinen hat; dazu mehr in Lektion 4.',
    },
  ],
};

export const grammarPlural: GrammarArticle = {
  id: GRAMMAR.plural,
  revision: 1,
  title: 'Plural und Adjektivangleichung',
  summary: 'Artikel, Nomen und Adjektiv stimmen in Geschlecht und Zahl überein.',
  level: 'A1',
  lessonIds: [lessonId(2)],
  exerciseIds: [exId(2, 5), exId(2, 6)],
  rights: RIGHTS,
  review: review(),
  blocks: [
    {
      type: 'p',
      text: 'Im Plural stehen Artikel und Nomen in der Mehrzahl: Nomen auf Vokal bekommen {es|-s}, Nomen auf Konsonant {es|-es}.',
    },
    {
      type: 'table',
      caption: 'Plural',
      head: ['Einzahl', 'Mehrzahl', 'Regel'],
      rows: [
        ['{es|la cama}', '{es|las camas}', 'Vokal + {es|-s}'],
        ['{es|el armario}', '{es|los armarios}', 'Vokal + {es|-s}'],
        ['{es|la habitación}', '{es|las habitaciones}', 'Konsonant + {es|-es}; bei {es|-ción} entfällt der Akzent'],
        ['{es|la universidad}', '{es|las universidades}', 'Konsonant + {es|-es}'],
      ],
    },
    {
      type: 'p',
      text: 'Das Adjektiv richtet sich nach Geschlecht UND Zahl des Nomens, auf das es sich bezieht. Nach {es|ser} steht es in der passenden Form: {es|La habitación es pequeña.} – {es|Los armarios son pequeños.}',
    },
    {
      type: 'table',
      caption: 'Adjektive angleichen',
      head: ['Zahl', 'männlich', 'weiblich'],
      rows: [
        ['Einzahl', '{es|pequeño}', '{es|pequeña}'],
        ['Mehrzahl', '{es|pequeños}', '{es|pequeñas}'],
        ['Adjektive auf -e: Einzahl', '{es|grande}', '{es|grande}'],
        ['Adjektive auf -e: Mehrzahl', '{es|grandes}', '{es|grandes}'],
      ],
    },
    {
      type: 'examples',
      items: [
        { es: 'La habitación es tranquila.', de: 'Das Zimmer ist ruhig.' },
        { es: 'Los armarios son grandes.', de: 'Die Schränke sind groß.' },
        { es: 'Las mesas son baratas.', de: 'Die Tische sind günstig.' },
        { es: 'Elena es italiana.', de: 'Elena ist Italienerin.', note: 'Auch Nationalitäten gleichen sich an: {es|italiano} – {es|italiana}.' },
      ],
    },
    {
      type: 'rule',
      title: 'Nationalitäten auf Konsonant',
      text: 'Bei Nationalitäten auf Konsonant kommt für die weibliche Form ein {es|-a} dazu, der Plural bildet sich mit {es|-es}. Bei {es|alemán} entfällt dabei der Akzent: {es|alemán} → {es|alemana} / {es|alemanes}. {es|español} hat keinen Akzent: {es|español} → {es|española} / {es|españoles}; das ñ bleibt.',
    },
    {
      type: 'p',
      text: 'Für gemischte Gruppen gilt die männliche Form: {es|nosotros} und {es|ellos} schließen Männer und Frauen ein. Das ñ in {es|pequeño} ist ein eigener Buchstabe, kein Akzent: Es darf nicht durch ein einfaches n ersetzt werden.',
    },
  ],
};
