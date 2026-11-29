import './style.css';

const COLS = 5;
const ROWS = 7;
const BOARD_SIZE = COLS * ROWS;
const CHEST = 'treasure-chest';
const ROCKET_H = 'horizontal-rocket';
const ROCKET_V = 'vertical-rocket';
const BLOCKED = 'blocked';
const MATCHES_PER_QUIZ = 30;
const MOVE_BONUS_POINTS = 50;

const CHARACTERS = [
  'Luffy',
  'Zoro',
  'Nami',
  'Sanji',
  'Chopper',
  'Robin',
  'Usopp',
  'Franky',
  'Brook',
  'Jinbe',
  'Portgas D. Ace',
  'Trafalgar Law',
];

const CHAPTERS = [
  { id: 0, name: 'Wort-Wiese', subtitle: 'Einstieg & erste Kombos', theme: 'meadow', icon: '🌿' },
  { id: 1, name: 'Satz-Strand', subtitle: 'Eis-Felder & Spezial-Bretter', theme: 'beach', icon: '🌊' },
  { id: 2, name: 'Grammatik-Gipfel', subtitle: 'Meister-Runden & Doppel-Eis', theme: 'summit', icon: '⛰️' },
];

const LEVELS = [
  // Kapitel 1: Wort-Wiese
  {
    id: 1,
    chapter: 0,
    title: 'Erster Schritt',
    moves: 15,
    characters: ['Luffy', 'Zoro', 'Nami', 'Sanji', 'Chopper'],
    goal: { type: 'score', target: 300 },
    stars: [300, 520, 780],
    blocked: [],
    jelly: {},
  },
  {
    id: 2,
    chapter: 0,
    title: 'Crew-Sammler',
    moves: 16,
    characters: ['Luffy', 'Zoro', 'Nami', 'Sanji', 'Chopper'],
    goal: { type: 'collect', targets: { Luffy: 10, Chopper: 10 } },
    stars: [350, 620, 920],
    blocked: [],
    jelly: {},
  },
  {
    id: 3,
    chapter: 0,
    title: 'Erstes Eis',
    moves: 18,
    characters: ['Luffy', 'Zoro', 'Nami', 'Sanji', 'Chopper'],
    goal: { type: 'jelly' },
    stars: [400, 720, 1050],
    blocked: [],
    jelly: { 11: 1, 12: 1, 13: 1, 16: 1, 17: 1, 18: 1, 21: 1, 22: 1, 23: 1 },
  },
  {
    id: 4,
    chapter: 0,
    title: 'Eckenschnitt',
    moves: 18,
    characters: ['Luffy', 'Zoro', 'Nami', 'Sanji', 'Chopper', 'Robin'],
    goal: { type: 'score', target: 550 },
    stars: [550, 880, 1250],
    blocked: [0, 4, 30, 34],
    jelly: {},
  },
  {
    id: 5,
    chapter: 0,
    title: 'Wiesen-Finale',
    moves: 20,
    characters: ['Luffy', 'Zoro', 'Nami', 'Sanji', 'Chopper', 'Robin'],
    goal: { type: 'jelly' },
    stars: [520, 880, 1300],
    blocked: [0, 4, 30, 34],
    jelly: { 6: 1, 8: 1, 11: 1, 12: 2, 13: 1, 16: 2, 17: 2, 18: 2, 21: 1, 22: 1, 23: 1, 27: 1 },
  },

  // Kapitel 2: Satz-Strand
  {
    id: 6,
    chapter: 1,
    title: 'Strand-Treffen',
    moves: 18,
    characters: ['Luffy', 'Zoro', 'Nami', 'Robin', 'Usopp'],
    goal: { type: 'collect', targets: { Zoro: 12, Nami: 12 } },
    stars: [480, 820, 1180],
    blocked: [17],
    jelly: {},
  },
  {
    id: 7,
    chapter: 1,
    title: 'Sanduhr',
    moves: 20,
    characters: ['Luffy', 'Zoro', 'Nami', 'Robin', 'Usopp', 'Franky'],
    goal: { type: 'jelly' },
    stars: [580, 950, 1380],
    blocked: [15, 19],
    jelly: { 6: 1, 7: 1, 8: 1, 11: 1, 12: 2, 13: 1, 16: 1, 17: 2, 18: 1, 21: 1, 22: 2, 23: 1, 27: 1 },
  },
  {
    id: 8,
    chapter: 1,
    title: 'Punkte-Welle',
    moves: 18,
    characters: ['Luffy', 'Sanji', 'Chopper', 'Usopp', 'Franky'],
    goal: { type: 'score', target: 800 },
    stars: [800, 1200, 1650],
    blocked: [0, 4, 30, 34],
    jelly: {},
  },
  {
    id: 9,
    chapter: 1,
    title: 'Doppel-Eis',
    moves: 22,
    characters: ['Luffy', 'Zoro', 'Nami', 'Sanji', 'Franky', 'Brook'],
    goal: { type: 'jelly' },
    stars: [650, 1050, 1500],
    blocked: [0, 4, 30, 34],
    jelly: { 7: 1, 11: 2, 12: 2, 13: 2, 16: 1, 17: 2, 18: 1, 21: 2, 22: 2, 23: 2, 27: 1 },
  },
  {
    id: 10,
    chapter: 1,
    title: 'Strand-Finale',
    moves: 22,
    characters: ['Sanji', 'Robin', 'Usopp', 'Franky', 'Brook', 'Jinbe'],
    goal: { type: 'collect', targets: { Sanji: 12, Robin: 12, Usopp: 10 } },
    stars: [720, 1150, 1620],
    blocked: [0, 4, 17, 30, 34],
    jelly: {},
  },

  // Kapitel 3: Grammatik-Gipfel
  {
    id: 11,
    chapter: 2,
    title: 'Gipfel-Kreuz',
    moves: 22,
    characters: ['Luffy', 'Zoro', 'Brook', 'Jinbe', 'Portgas D. Ace'],
    goal: { type: 'jelly' },
    stars: [750, 1150, 1620],
    blocked: [0, 4, 30, 34],
    jelly: {
      2: 1, 7: 1, 10: 1, 11: 1, 12: 2, 13: 1, 14: 1,
      16: 2, 17: 2, 18: 2, 21: 1, 22: 2, 23: 1, 27: 1, 32: 1,
    },
  },
  {
    id: 12,
    chapter: 2,
    title: 'Meister-Sammler',
    moves: 22,
    characters: ['Luffy', 'Franky', 'Brook', 'Jinbe', 'Portgas D. Ace', 'Trafalgar Law'],
    goal: { type: 'collect', targets: { Luffy: 12, 'Portgas D. Ace': 12, 'Trafalgar Law': 12 } },
    stars: [800, 1250, 1750],
    blocked: [15, 19],
    jelly: {},
  },
  {
    id: 13,
    chapter: 2,
    title: 'Eis-Festung',
    moves: 24,
    characters: ['Luffy', 'Zoro', 'Chopper', 'Jinbe', 'Portgas D. Ace', 'Trafalgar Law'],
    goal: { type: 'jelly' },
    stars: [900, 1380, 1920],
    blocked: [0, 4, 30, 34],
    jelly: {
      6: 1, 7: 2, 8: 1, 11: 2, 12: 2, 13: 2, 16: 2, 17: 2, 18: 2,
      21: 2, 22: 2, 23: 2, 26: 1, 27: 2, 28: 1,
    },
  },
  {
    id: 14,
    chapter: 2,
    title: 'Punkte-Sturm',
    moves: 20,
    characters: ['Luffy', 'Nami', 'Sanji', 'Portgas D. Ace', 'Trafalgar Law'],
    goal: { type: 'score', target: 1100 },
    stars: [1100, 1600, 2200],
    blocked: [11, 13, 21, 23],
    jelly: {},
  },
  {
    id: 15,
    chapter: 2,
    title: 'Grand-Line-Krone',
    moves: 25,
    characters: ['Luffy', 'Zoro', 'Nami', 'Chopper', 'Portgas D. Ace', 'Trafalgar Law'],
    goal: { type: 'jelly' },
    stars: [1100, 1700, 2400],
    blocked: [0, 4, 30, 34],
    jelly: {
      1: 1, 2: 2, 3: 1, 6: 2, 7: 2, 8: 2, 11: 2, 12: 2, 13: 2,
      16: 2, 17: 2, 18: 2, 21: 2, 22: 2, 23: 2, 26: 1, 27: 2, 28: 1,
    },
  },
];

const bands = [
  { name: 'Volksschule', grades: [1, 2, 3, 4], classes: ['1.', '2.', '3.', '4.'] },
  { name: 'Mittelschule oder AHS-Unterstufe', grades: [5, 6, 7, 8], classes: ['1.', '2.', '3.', '4.'] },
  { name: 'AHS-Oberstufe', grades: [9, 10, 11, 12], classes: ['5.', '6.', '7.', '8.'] },
];

const exercises = [
  { band: 0, topic: 'Rechtschreibung', q: 'Welches Wort ist richtig geschrieben?', choices: ['Fahrrad', 'Farad', 'Farrad'], answer: 0, why: '„Fahrrad“ schreibt man mit h und zwei r.' },
  { band: 0, topic: 'Grammatik', q: 'Ergänze: „___ Hund schläft.“', choices: ['Der', 'Die', 'Das'], answer: 0, why: '„Hund“ ist männlich: der Hund.' },
  { band: 0, topic: 'Rechtschreibung', q: 'Welches Wort beginnt mit einem großen Buchstaben?', choices: ['blume', 'Blume', 'bluMe'], answer: 1, why: 'Nomen schreibt man groß: die Blume.' },
  { band: 0, topic: 'Grammatik', q: 'Was ist die Mehrzahl von „Buch“?', choices: ['Bücher', 'Buchs', 'Buche'], answer: 0, why: 'Die Mehrzahl lautet „Bücher“.' },
  { band: 0, topic: 'Grammatik', q: 'Welches Wort ist das Verb? „Der Vogel singt.“', choices: ['Vogel', 'singt', 'Der'], answer: 1, why: '„Singt“ ist das Verb. Es sagt, was der Vogel tut.' },
  { band: 0, topic: 'Grammatik', q: 'Welcher Artikel passt? „___ Katze schläft.“', choices: ['Der', 'Die', 'Das'], answer: 1, why: '„Katze“ ist weiblich: die Katze.' },
  { band: 0, topic: 'Grammatik', q: 'Welches Wort ist ein Namenwort?', choices: ['springen', 'Garten', 'schnell'], answer: 1, why: '„Garten“ ist ein Namenwort. Es bezeichnet einen Ort.' },
  { band: 0, topic: 'Grammatik', q: 'Ergänze: „Ich ___ einen Ball.“', choices: ['wirft', 'werfe', 'werfen'], answer: 1, why: 'Zu „ich“ passt die Verbform „werfe“.' },
  { band: 0, topic: 'Grammatik', q: 'Wie lautet die Mehrzahl von „Haus“?', choices: ['Häuser', 'Hause', 'Häusen'], answer: 0, why: 'Die Mehrzahl von „Haus“ lautet „Häuser“.' },
  { band: 0, topic: 'Grammatik', q: 'Welches Wort ist ein Zeitwort?', choices: ['grün', 'singen', 'Stuhl'], answer: 1, why: '„Singen“ ist ein Zeitwort und beschreibt eine Tätigkeit.' },
  { band: 0, topic: 'Grammatik', q: 'Welches Fürwort passt? „Mia liest. ___ liest ein Buch.“', choices: ['Sie', 'Er', 'Es'], answer: 0, why: '„Sie“ steht hier als Fürwort für Mia.' },

  { band: 1, topic: 'Rechtschreibung', q: 'Welche Schreibweise ist korrekt?', choices: ['wiedersehen', 'widersehen', 'wiedarsehen'], answer: 0, why: '„Wiedersehen“ im Sinn von erneut sehen schreibt man mit ie.' },
  { band: 1, topic: 'Grammatik', q: 'Bestimme den Fall: „Ich helfe dem Nachbarn.“', choices: ['Nominativ', 'Dativ', 'Akkusativ'], answer: 1, why: '„helfen“ verlangt den Dativ: wem helfe ich? dem Nachbarn.' },
  { band: 1, topic: 'Rechtschreibung', q: 'Setze richtig ein: „Sie ___ den Brief.“', choices: ['liesst', 'liest', 'ließt'], answer: 1, why: 'Die 3. Person Singular von „lesen“ lautet „liest“.' },
  { band: 1, topic: 'Grammatik', q: 'Welcher Satz steht im Perfekt?', choices: ['Sie lief nach Hause.', 'Sie ist nach Hause gelaufen.', 'Sie läuft nach Hause.'], answer: 1, why: 'Das Perfekt wird mit haben oder sein und Partizip II gebildet.' },
  { band: 1, topic: 'Grammatik', q: 'Was ist das Subjekt? „Die Kinder spielen im Hof.“', choices: ['Die Kinder', 'spielen', 'im Hof'], answer: 0, why: '„Die Kinder“ führen die Handlung aus und sind das Subjekt im Nominativ.' },
  { band: 1, topic: 'Grammatik', q: 'Bestimme den Fall: „Der Lehrer lobt den Schüler.“', choices: ['Nominativ', 'Akkusativ', 'Dativ'], answer: 1, why: 'Wen lobt der Lehrer? Den Schüler. Das ist der Akkusativ.' },
  { band: 1, topic: 'Grammatik', q: 'Welche Wortart ist „freundliche“ in „die freundliche Nachbarin“?', choices: ['Verb', 'Adjektiv', 'Nomen'], answer: 1, why: '„Freundliche“ beschreibt die Nachbarin und ist ein Adjektiv.' },
  { band: 1, topic: 'Grammatik', q: 'Was ist das Prädikat? „Die Kinder haben laut gelacht.“', choices: ['Die Kinder', 'haben gelacht', 'laut'], answer: 1, why: 'Das Prädikat besteht hier aus den Verbteilen „haben gelacht“.' },
  { band: 1, topic: 'Grammatik', q: 'Ergänze: „Ich bleibe zu Hause, ___ ich krank bin.“', choices: ['aber', 'weil', 'oder'], answer: 1, why: '„Weil“ leitet hier den Grund ein.' },
  { band: 1, topic: 'Grammatik', q: 'Welcher Satz enthält einen Nebensatz?', choices: ['Ich gehe nach Hause, weil es spät ist.', 'Es ist spät.', 'Spät ist es.'], answer: 0, why: '„Weil es spät ist“ ist ein Nebensatz; das Verb steht am Ende.' },
  { band: 1, topic: 'Grammatik', q: 'Ergänze den passenden Fall: „Ich helfe ___ Freundin.“', choices: ['die', 'der', 'den'], answer: 1, why: '„Helfen“ verlangt den Dativ: der Freundin.' },

  { band: 2, topic: 'Rechtschreibung', q: 'Welche Zeichensetzung stimmt?', choices: ['Wenn es regnet, bleiben wir drinnen.', 'Wenn es regnet bleiben, wir drinnen.', 'Wenn, es regnet bleiben wir drinnen.'], answer: 0, why: 'Ein vorangestellter Nebensatz wird durch ein Komma abgetrennt.' },
  { band: 2, topic: 'Grammatik', q: 'Bestimme den Nebensatz: „…, obwohl sie müde war.“', choices: ['Kausalsatz', 'Konzessivsatz', 'Finalsatz'], answer: 1, why: '„Obwohl“ leitet einen konzessiven Nebensatz ein.' },
  { band: 2, topic: 'Rechtschreibung', q: 'Welche Form ist korrekt?', choices: ['im Allgemeinen', 'im allgemeinen', 'Im allgemeinen'], answer: 0, why: 'Die feste Wendung „im Allgemeinen“ schreibt das substantivierte Adjektiv groß.' },
  { band: 2, topic: 'Grammatik', q: 'Welche Wortart hat „sorgfältig“ in „Sie arbeitet sorgfältig“?', choices: ['Adjektiv', 'Adverb', 'Konjunktion'], answer: 1, why: 'Hier bestimmt „sorgfältig“ das Verb „arbeitet“ näher und wird adverbial verwendet.' },
  { band: 2, topic: 'Grammatik', q: 'Welcher Satz enthält einen Relativsatz?', choices: ['Das Buch, das dort liegt, gehört mir.', 'Ich lese ein spannendes Buch.', 'Das Buch liegt dort.'], answer: 0, why: '„Das dort liegt“ bezieht sich auf „Buch“ und ist der Relativsatz.' },
  { band: 2, topic: 'Grammatik', q: 'Welcher Satz steht im Passiv?', choices: ['Der Hausmeister öffnet die Tür.', 'Die Tür wird geöffnet.', 'Die Tür ist offen.'], answer: 1, why: 'Im Passiv steht hier „wird geöffnet“; die Handlung steht im Vordergrund.' },
  { band: 2, topic: 'Grammatik', q: 'Welcher Satz verwendet den Konjunktiv II?', choices: ['Wenn ich Zeit hätte, käme ich mit.', 'Ich hatte Zeit und kam mit.', 'Ich habe Zeit.'], answer: 0, why: '„Hätte“ und „käme“ sind Formen des Konjunktivs II.' },
  { band: 2, topic: 'Grammatik', q: 'Was leitet „obwohl“ ein?', choices: ['einen konzessiven Nebensatz', 'einen Kausalsatz', 'einen Temporalsatz'], answer: 0, why: '„Obwohl“ leitet einen konzessiven Nebensatz ein und drückt einen Gegensatz aus.' },
  { band: 2, topic: 'Grammatik', q: 'Wo steht das Verb in einem deutschen Nebensatz meistens?', choices: ['Am Ende des Nebensatzes', 'Immer an erster Stelle', 'Es gibt dort kein Verb'], answer: 0, why: 'In einem gewöhnlichen Nebensatz steht das finite Verb meistens am Ende.' },
  { band: 2, topic: 'Grammatik', q: 'Welcher Satz verwendet Konjunktiv I in indirekter Rede?', choices: ['Sie sagt, sie sei müde.', 'Sie ist müde.', 'Sie war müde.'], answer: 0, why: '„Sei“ ist die Konjunktiv-I-Form von „sein“.' },
  { band: 2, topic: 'Grammatik', q: 'Wo steht das Komma richtig?', choices: ['Ich glaube, dass er heute kommt.', 'Ich glaube dass, er heute kommt.', 'Ich, glaube dass er heute kommt.'], answer: 0, why: 'Vor dem mit „dass“ eingeleiteten Nebensatz steht ein Komma.' },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode failures.
  }
}

function loadProfile() {
  const saved = readJson('dc-profile', null);
  if (
    !saved ||
    typeof saved.name !== 'string' ||
    !saved.name.trim() ||
    !bands[saved.band] ||
    !bands[saved.band].grades.includes(Number(saved.grade))
  ) {
    return null;
  }
  return { name: saved.name.trim(), band: Number(saved.band), grade: Number(saved.grade) };
}

function loadStats() {
  const saved = readJson('dc-stats', null);
  return {
    done: Number(saved?.done) || 0,
    correct: Number(saved?.correct) || 0,
    streak: Number(saved?.streak) || 0,
  };
}

function loadProgress() {
  const saved = readJson('dc-saga-progress', null);
  const unlocked = Math.max(1, Math.min(LEVELS.length, Number(saved?.unlocked) || 1));
  const stars = saved?.stars && typeof saved.stars === 'object' ? saved.stars : {};
  const best = saved?.best && typeof saved.best === 'object' ? saved.best : {};
  return { unlocked, stars, best };
}

let profile = loadProfile();
let stats = loadStats();
let progress = loadProgress();
let game = null;
let activeSession = 0;
let levelIntroTimer = null;
let swipeClickGuard = 0;

const app = document.querySelector('#app');

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function saveProgress() {
  writeJson('dc-saga-progress', progress);
}

function totalStarsEarned() {
  return LEVELS.reduce((sum, lvl) => sum + (Number(progress.stars[lvl.id]) || 0), 0);
}

function getLevelConfig(levelId) {
  return LEVELS.find((lvl) => lvl.id === levelId) || LEVELS[0];
}

function isSpecial(value) {
  return value === CHEST || value === ROCKET_H || value === ROCKET_V;
}

function isRocket(value) {
  return value === ROCKET_H || value === ROCKET_V;
}

function isBlocked(value) {
  return value === BLOCKED;
}

function clearGameLifecycle() {
  activeSession++;
  if (levelIntroTimer) {
    window.clearTimeout(levelIntroTimer);
    levelIntroTimer = null;
  }
  document.querySelector('.grammar-overlay')?.remove();
  document.querySelector('.level-brief-overlay')?.remove();
  game = null;
}

function scheduleLevelIntroDismiss(session) {
  if (levelIntroTimer) window.clearTimeout(levelIntroTimer);
  levelIntroTimer = window.setTimeout(() => {
    levelIntroTimer = null;
    if (session !== activeSession || !game) return;
    game.levelIntro = false;
    app.querySelector('.level-intro')?.remove();
  }, 1500);
}

function shell(content, screenClass = '') {
  app.classList.toggle('game-screen', screenClass === 'game-screen');
  app.classList.toggle('map-screen', screenClass === 'map-screen');
  if (screenClass !== 'game-screen') {
    document.querySelector('.grammar-overlay')?.remove();
  }
  if (screenClass !== 'map-screen') {
    document.querySelector('.level-brief-overlay')?.remove();
  }
  app.innerHTML = `<header><a class="brand" href="#" data-home>✳ Deutsch Crush</a><button class="quiet" data-edit>Profil bearbeiten</button></header>${content}<footer>Dein Lernspiel · funktioniert auch offline</footer>`;
  app.querySelector('[data-home]').onclick = (e) => {
    e.preventDefault();
    home();
  };
  app.querySelector('[data-edit]').onclick = onboarding;
}

function onboarding() {
  clearGameLifecycle();
  shell(`<section class="setup">
    <div class="eyebrow">DEIN LERNABENTEUER</div>
    <h1>Hallo! Wie dürfen wir dich nennen?</h1>
    <p>Dein Profil und Lernfortschritt bleiben auf diesem Gerät.</p>
    <form id="profileForm">
      <label>Vorname oder Spitzname
        <input name="name" maxlength="32" required value="${esc(profile?.name || '')}" placeholder="Zum Beispiel Alex">
      </label>
      <label>Schulstufe auswählen
        <select name="band" id="band" required>
          <option value="">Kategorie wählen</option>
          ${bands.map((b, i) => `<option value="${i}" ${profile?.band === i ? 'selected' : ''}>${b.name}</option>`).join('')}
        </select>
      </label>
      <div id="gradeWrap"></div>
      <button class="primary" type="submit">Los geht’s <span>→</span></button>
    </form>
    <small>Du kannst Name und Schulstufe später jederzeit ändern.</small>
  </section>`);

  const bandSelect = app.querySelector('#band');
  const wrap = app.querySelector('#gradeWrap');

  function renderGrades() {
    const selectedBand = bandSelect.value === '' ? null : bands[Number(bandSelect.value)];
    wrap.innerHTML = selectedBand
      ? `<label>Deine Schulstufe
          <select name="grade" required>
            ${selectedBand.grades
              .map(
                (g, j) =>
                  `<option value="${g}" ${profile?.grade === g ? 'selected' : ''}>${g}. Schulstufe · ${selectedBand.classes[j]} Klasse</option>`
              )
              .join('')}
          </select>
        </label>`
      : '';
  }

  bandSelect.onchange = renderGrades;
  renderGrades();

  app.querySelector('#profileForm').onsubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const bandRaw = String(data.get('band') || '');
    const bandIndex = bandRaw === '' ? -1 : Number(bandRaw);
    const grade = Number(data.get('grade'));

    if (!name) {
      form.elements.name.value = '';
      form.elements.name.focus();
      return;
    }
    if (!bands[bandIndex] || !bands[bandIndex].grades.includes(grade)) return;

    profile = { name, band: bandIndex, grade };
    writeJson('dc-profile', profile);
    home();
  };
}

function home() {
  clearGameLifecycle();
  if (!profile) return onboarding();
  const b = bands[profile.band];
  const currentLvl = getLevelConfig(progress.unlocked);
  const earnedStars = totalStarsEarned();
  const maxStars = LEVELS.length * 3;

  shell(`<section class="hero">
    <div>
      <div class="eyebrow">DEIN DEUTSCH-ABENTEUER</div>
      <h1>Servus, ${esc(profile.name)} <span>✦</span></h1>
      <p>${b.name} · ${profile.grade}. Schulstufe</p>
      <div class="hero-actions">
        <button class="primary" data-map>Level-Karte <span>→</span></button>
        <button class="secondary-btn" data-play-current>Level ${currentLvl.id} spielen ▶</button>
      </div>
    </div>
    <div class="hero-mark">Aa</div>
  </section>
  <section class="stats">
    <div><strong>★ ${earnedStars}/${maxStars}</strong><span>Sterne</span></div>
    <div><strong>${stats.correct}/${stats.done}</strong><span>Quiz richtig</span></div>
    <div><strong>${stats.streak} ✦</strong><span>Serie</span></div>
  </section>
  <section class="lesson">
    <div class="eyebrow">DEINE LERNWELT</div>
    <h2>Grammatik &amp; Rechtschreibung</h2>
    <p>15 handgemachte Saga-Level mit Punkte-, Sammel- und Eis-Zielen – dazu Deutsch-Aufgaben passend zur ${profile.grade}. Schulstufe.</p>
    <div class="tags">
      <span>🗺 3 Kapitel · 15 Level</span>
      <span>✎ Grammatik</span>
      <span>✓ Rechtschreibung</span>
    </div>
  </section>
  <section class="boardcard">
    <div>
      <div class="eyebrow">SAGA-ABENTEUER</div>
      <h2>Sammle Sterne auf deiner Reise.</h2>
      <p>Knacke Eis-Felder, sammle Figuren und hol dir mit dem Deutsch-Quiz +5 Extrazüge.</p>
    </div>
    <div class="mini">⭐ ⭐ ⭐<br>🧊 🍓 🚀<br>🗺️ ✨ 🏆</div>
  </section>`);

  app.querySelector('[data-map]').onclick = () => sagaMap();
  app.querySelector('[data-play-current]').onclick = () => startLevel(currentLvl.id);
}

function goalSummaryText(level) {
  if (level.goal.type === 'score') return `Erreiche ${level.goal.target} Punkte`;
  if (level.goal.type === 'jelly') {
    const count = Object.keys(level.jelly).length;
    return `Entferne alle ${count} Eis-Felder`;
  }
  const parts = Object.entries(level.goal.targets).map(([name, count]) => `${count}× ${name}`);
  return `Sammle ${parts.join(' & ')}`;
}

function goalIconBadge(level) {
  if (level.goal.type === 'score') return '🎯';
  if (level.goal.type === 'jelly') return '🧊';
  return '⭐';
}

function renderStarsMarkup(earned = 0, sizeClass = '') {
  return `<span class="star-row ${sizeClass}" aria-label="${earned} von 3 Sternen">${[1, 2, 3]
    .map((n) => `<span class="star ${earned >= n ? 'earned' : ''}">★</span>`)
    .join('')}</span>`;
}

function sagaMap() {
  clearGameLifecycle();
  if (!profile) return onboarding();
  const earnedStars = totalStarsEarned();
  const maxStars = LEVELS.length * 3;
  // Winding S-curve horizontal positions (percentage of map width)
  const positions = [24, 52, 76, 52, 24];

  const chaptersHtml = CHAPTERS.map((chapter) => {
    const chapterLevels = LEVELS.filter((l) => l.chapter === chapter.id);
    const chapterStars = chapterLevels.reduce((s, l) => s + (Number(progress.stars[l.id]) || 0), 0);

    // Build smooth SVG path connecting the 5 level nodes in this chapter
    const stepY = 108;
    const padTop = 64;
    const padBottom = 86;
    const svgHeight = padTop + padBottom + stepY * (chapterLevels.length - 1);
    const pts = chapterLevels.map((_, idx) => ({
      x: positions[idx % positions.length],
      y: padTop + idx * stepY,
    }));

    let pathD = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const midY = (a.y + b.y) / 2;
      pathD += ` C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
    }

    const nodesHtml = chapterLevels
      .map((level, idx) => {
        const isUnlocked = level.id <= progress.unlocked;
        const isCurrent = level.id === progress.unlocked;
        const stars = Number(progress.stars[level.id]) || 0;
        const isCompleted = stars > 0;
        const pos = pts[idx];
        const stateClass = isCurrent ? 'current' : isCompleted ? 'completed' : isUnlocked ? 'unlocked' : 'locked';

        return `<div class="saga-node-wrap" style="left:${pos.x}%;top:${pos.y}px">
          ${isCurrent ? `<div class="saga-avatar-tag" aria-hidden="true">${esc(profile.name.slice(0, 10))}</div>` : ''}
          <button
            class="saga-node ${stateClass}"
            data-level-node="${level.id}"
            ${!isUnlocked ? 'disabled' : ''}
            aria-label="Level ${level.id}: ${esc(level.title)}${!isUnlocked ? ' (gesperrt)' : `, ${stars} von 3 Sternen`}"
          >
            ${!isUnlocked ? '<span class="node-lock" aria-hidden="true">🔒</span>' : `<span class="node-num">${level.id}</span>`}
          </button>
          <div class="saga-node-meta">
            ${isUnlocked ? renderStarsMarkup(stars, 'mini-stars') : ''}
            <span class="node-title">${esc(level.title)}</span>
          </div>
        </div>`;
      })
      .join('');

    return `<section class="saga-chapter theme-${chapter.theme}">
      <div class="chapter-banner">
        <div>
          <div class="eyebrow">KAPITEL ${chapter.id + 1}</div>
          <h2>${chapter.icon} ${esc(chapter.name)}</h2>
          <p>${esc(chapter.subtitle)}</p>
        </div>
        <div class="chapter-stars">★ ${chapterStars}/${chapterLevels.length * 3}</div>
      </div>
      <div class="saga-road" style="height:${svgHeight}px">
        <svg class="saga-path-svg" viewBox="0 0 100 ${svgHeight}" preserveAspectRatio="none" aria-hidden="true">
          <path d="${pathD}" class="road-outline" />
          <path d="${pathD}" class="road-fill" />
          <path d="${pathD}" class="road-dashes" />
        </svg>
        ${nodesHtml}
      </div>
    </section>`;
  }).join('');

  shell(
    `<section class="saga-view">
      <div class="saga-topbar">
        <button class="saga-back" data-saga-home>← Übersicht</button>
        <div class="saga-title">Level-Karte</div>
        <div class="saga-star-bank">★ ${earnedStars}/${maxStars}</div>
      </div>
      <div class="saga-scroll">
        ${chaptersHtml}
      </div>
    </section>`,
    'map-screen'
  );

  app.querySelector('[data-saga-home]').onclick = home;
  app.querySelectorAll('[data-level-node]').forEach((btn) => {
    btn.onclick = () => {
      const levelId = Number(btn.dataset.levelNode);
      openLevelBrief(levelId);
    };
  });

  // Scroll the current unlocked level smoothly into center view
  const currentEl = app.querySelector('.saga-node.current');
  if (currentEl) {
    window.requestAnimationFrame(() => {
      currentEl.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
  }
}

function openLevelBrief(levelId) {
  const level = getLevelConfig(levelId);
  const chapter = CHAPTERS[level.chapter];
  const earned = Number(progress.stars[level.id]) || 0;
  const best = Number(progress.best[level.id]) || 0;

  document.querySelector('.level-brief-overlay')?.remove();
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="level-brief-overlay" data-brief-backdrop>
      <section class="level-brief-card theme-${chapter.theme}" role="dialog" aria-modal="true" aria-labelledby="brief-title">
        <button class="brief-close" data-brief-close aria-label="Schließen">×</button>
        <div class="brief-ribbon">LEVEL ${level.id}</div>
        <h2 id="brief-title">${esc(level.title)}</h2>
        <div class="brief-chapter">${chapter.icon} ${esc(chapter.name)}</div>
        <div class="brief-stars">${renderStarsMarkup(earned, 'big-stars')}</div>

        <div class="brief-goal-box">
          <div class="brief-goal-label">DEIN ZIEL</div>
          ${
            level.goal.type === 'collect'
              ? `<div class="brief-collect-row">${Object.entries(level.goal.targets)
                  .map(([name, count]) => {
                    const idx = CHARACTERS.indexOf(name);
                    return `<div class="brief-collect-item"><span class="mini-sprite char-${idx}" aria-hidden="true"></span><strong>${count}×</strong><span>${esc(name)}</span></div>`;
                  })
                  .join('')}</div>`
              : `<div class="brief-goal-main"><span>${goalIconBadge(level)}</span> <strong>${esc(goalSummaryText(level))}</strong></div>`
          }
        </div>

        <div class="brief-meta-row">
          <div><span>Züge</span><strong>${level.moves}</strong></div>
          <div><span>3 Sterne ab</span><strong>${level.stars[2]}</strong></div>
          <div><span>Rekord</span><strong>${best || '–'}</strong></div>
        </div>

        <button class="primary brief-play" data-brief-play>Spielen ▶</button>
      </section>
    </div>`
  );

  const overlay = document.querySelector('[data-brief-backdrop]');
  const close = () => overlay?.remove();
  overlay.querySelector('[data-brief-close]').onclick = close;
  overlay.onclick = (e) => {
    if (e.target === overlay) close();
  };
  overlay.querySelector('[data-brief-play]').onclick = () => {
    close();
    startLevel(level.id);
  };
}

function randomFruit(palette = game?.characters ?? LEVELS[0].characters) {
  return palette[Math.floor(Math.random() * palette.length)];
}

function createBoard(palette, blockedList = []) {
  const blockedSet = new Set(blockedList);

  for (let attempt = 0; attempt < 2000; attempt++) {
    const board = Array.from({ length: BOARD_SIZE }, (_, idx) => (blockedSet.has(idx) ? BLOCKED : randomFruit(palette)));
    if (findMatches(board).size === 0 && hasLegalMove(board)) return board;
  }

  // Deterministic fallback avoiding initial matches while respecting blocked cutouts
  const board = Array.from({ length: BOARD_SIZE }, (_, idx) => {
    if (blockedSet.has(idx)) return BLOCKED;
    const r = Math.floor(idx / COLS);
    const c = idx % COLS;
    return palette[(r * 2 + c) % palette.length];
  });

  // Ensure at least one valid move exists if possible
  if (!hasLegalMove(board)) {
    for (let r = 0; r < ROWS - 2; r++) {
      for (let c = 0; c < COLS - 1; c++) {
        const a = r * COLS + c;
        const b = (r + 1) * COLS + c;
        const d = (r + 2) * COLS + c;
        const e = (r + 1) * COLS + (c + 1);
        if (!blockedSet.has(a) && !blockedSet.has(b) && !blockedSet.has(d) && !blockedSet.has(e)) {
          board[a] = palette[0];
          board[b] = palette[1];
          board[d] = palette[0];
          board[e] = palette[0];
          return board;
        }
      }
    }
  }
  return board;
}

function reshufflePlayableBoard(board, palette) {
  const blockedList = [];
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (board[i] === BLOCKED) blockedList.push(i);
  }
  const fresh = createBoard(palette, blockedList);
  // Preserve any active special pieces (rockets/chests) in place
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (isSpecial(board[i])) fresh[i] = board[i];
  }
  return fresh;
}

function startLevel(levelId = progress.unlocked) {
  if (!profile) return onboarding();
  clearGameLifecycle();
  const session = activeSession;
  const levelConfig = getLevelConfig(levelId);
  const blockedSet = new Set(levelConfig.blocked);
  const jelly = Array.from({ length: BOARD_SIZE }, (_, idx) =>
    blockedSet.has(idx) ? 0 : Number(levelConfig.jelly[idx]) || 0
  );
  const collected = {};
  if (levelConfig.goal.type === 'collect') {
    for (const name of Object.keys(levelConfig.goal.targets)) collected[name] = 0;
  }

  game = {
    levelId: levelConfig.id,
    config: levelConfig,
    score: 0,
    moves: levelConfig.moves,
    board: createBoard(levelConfig.characters, levelConfig.blocked),
    characters: levelConfig.characters,
    jelly,
    collected,
    selected: null,
    levelIntro: true,
    matchesSinceQuiz: 0,
    outcome: null, // null | 'won' | 'lost'
    earnedStars: 0,
    moveBonus: 0,
    locked: false,
    falling: new Set(),
    notice: goalSummaryText(levelConfig),
  };

  renderGame();
  scheduleLevelIntroDismiss(session);
}

function remainingJellyCount(state = game) {
  if (!state) return 0;
  return state.jelly.reduce((count, v) => count + (v > 0 ? 1 : 0), 0);
}

function isGoalComplete(state = game) {
  if (!state) return false;
  const { goal } = state.config;
  if (goal.type === 'score') return state.score >= goal.target;
  if (goal.type === 'jelly') return remainingJellyCount(state) === 0;
  if (goal.type === 'collect') {
    return Object.entries(goal.targets).every(([name, need]) => (state.collected[name] || 0) >= need);
  }
  return false;
}

function computeStars(score, thresholds, won = false) {
  let count = 0;
  if (score >= thresholds[0]) count = 1;
  if (score >= thresholds[1]) count = 2;
  if (score >= thresholds[2]) count = 3;
  return won ? Math.max(1, count) : count;
}

function renderGoalHud(state) {
  const { goal } = state.config;
  if (goal.type === 'score') {
    const done = state.score >= goal.target;
    return `<div class="goal-chip ${done ? 'goal-done' : ''}"><span>🎯</span><strong>${state.score} / ${goal.target}</strong></div>`;
  }
  if (goal.type === 'jelly') {
    const left = remainingJellyCount(state);
    return `<div class="goal-chip ${left === 0 ? 'goal-done' : ''}"><span>🧊</span><strong>${left === 0 ? '✓ Frei!' : `${left} Eis`}</strong></div>`;
  }
  return `<div class="goal-collect-hud">${Object.entries(goal.targets)
    .map(([name, need]) => {
      const idx = CHARACTERS.indexOf(name);
      const left = Math.max(0, need - (state.collected[name] || 0));
      return `<span class="goal-chip ${left === 0 ? 'goal-done' : ''}"><span class="hud-sprite char-${idx}" aria-hidden="true"></span><strong>${left === 0 ? '✓' : left}</strong></span>`;
    })
    .join('')}</div>`;
}

function renderGame(note = '') {
  if (!game) return;
  const cfg = game.config;
  const chapter = CHAPTERS[cfg.chapter];
  const remainingMatches = Math.max(0, MATCHES_PER_QUIZ - game.matchesSinceQuiz);
  const maxThreshold = cfg.stars[2];
  const pct = Math.min(100, Math.round((game.score / maxThreshold) * 100));
  const liveStars = computeStars(game.score, cfg.stars, game.outcome === 'won');
  const nextLevelExists = cfg.id < LEVELS.length;

  shell(
    `${
      game.levelIntro
        ? `<div class="level-intro"><div class="level-banner theme-${chapter.theme}"><span>${chapter.icon} ${esc(chapter.name.toUpperCase())}</span><strong>LEVEL ${cfg.id}</strong><small>${esc(cfg.title)} · ${esc(goalSummaryText(cfg))}</small></div></div>`
        : ''
    }<section class="match-area theme-${chapter.theme}">
      <div class="game-topbar">
        <button class="game-menu-button" data-menu-toggle aria-label="Spielmenü öffnen" aria-expanded="false"><span aria-hidden="true">☰</span></button>

        <div class="saga-hud-center" aria-label="Level-Ziel und Fortschritt">
          <div class="saga-hud-top">
            <span class="hud-level-tag">Lv. ${cfg.id}</span>
            ${renderGoalHud(game)}
            <span class="hud-score-mini">⭐ ${game.score}</span>
          </div>
          <div class="star-bar-wrap" aria-label="Sterne-Fortschritt: ${liveStars} von 3">
            <div class="star-bar-track">
              <div class="star-bar-fill" style="width:${pct}%"></div>
            </div>
            ${cfg.stars
              .map((threshold, idx) => {
                const leftPct = Math.min(98, Math.max(12, Math.round((threshold / maxThreshold) * 100)));
                return `<span class="bar-star ${liveStars > idx ? 'lit' : ''}" style="left:${leftPct}%">★</span>`;
              })
              .join('')}
          </div>
        </div>

        <div class="moves-badge ${game.moves <= 4 ? 'moves-low' : ''}" aria-label="Verbleibende Züge: ${game.moves}">
          <strong>${game.moves}</strong>
          <span>Züge</span>
        </div>
      </div>

      <div class="game-menu-backdrop" data-menu-backdrop hidden>
        <nav class="game-menu-panel" aria-label="Spielmenü">
          <div class="game-menu-top">
            <div>
              <div class="eyebrow">LEVEL ${cfg.id} · ${esc(cfg.title.toUpperCase())}</div>
              <strong>${esc(profile.name)}</strong>
              <small>${profile.grade}. Schulstufe · ${esc(goalSummaryText(cfg))}</small>
            </div>
            <button class="menu-close" data-menu-close aria-label="Menü schließen">×</button>
          </div>
          <div class="game-menu-stats">
            <div><strong>⭐ ${game.score}</strong><span>Punkte</span></div>
            <div><strong>↔ ${game.moves}</strong><span>Züge</span></div>
          </div>
          <div class="menu-progress">Noch ${remainingMatches} Match${remainingMatches === 1 ? '' : 'es'} bis zum Bonusquiz</div>
          <button class="menu-action menu-mix" data-menu-shuffle ${game.moves <= 0 || game.locked || game.outcome ? 'disabled' : ''}>Mischen · Deutschquiz</button>
          <button class="menu-action" data-menu-restart>↻ Level neu starten</button>
          <button class="menu-action" data-menu-map>🗺 Level-Karte</button>
          <button class="menu-action" data-menu-home>← Übersicht</button>
          <button class="menu-action" data-menu-edit>Profil bearbeiten</button>
        </nav>
      </div>

      ${
        game.outcome === 'won'
          ? `<div class="moves-popup">
              <section class="moves-popup-card victory-card" role="dialog" aria-modal="true" aria-labelledby="outcome-title">
                <div class="brief-ribbon">LEVEL ${cfg.id} GESCHAFFT!</div>
                <div class="victory-stars">${renderStarsMarkup(game.earnedStars, 'victory-star-row')}</div>
                <h2 id="outcome-title">Zuckersüß gelöst!</h2>
                <p>Endstand: <strong>⭐ ${game.score} Punkte</strong>${
                  game.moveBonus > 0 ? ` (inkl. +${game.moveBonus} Restzug-Bonus)` : ''
                }</p>
                <div class="moves-popup-actions">
                  ${
                    nextLevelExists
                      ? `<button class="primary" data-next-level>Weiter zu Level ${cfg.id + 1} →</button>`
                      : `<button class="primary" data-outcome-map>Alle Level gemeistert! Zur Karte 🏆</button>`
                  }
                  <button class="quiet" data-outcome-replay>Nochmal spielen (für 3 ★)</button>
                  <button class="quiet" data-outcome-map>Zur Level-Karte</button>
                </div>
              </section>
            </div>`
          : game.outcome === 'lost'
            ? `<div class="moves-popup">
                <section class="moves-popup-card" role="dialog" aria-modal="true" aria-labelledby="outcome-title">
                  <div class="eyebrow">KEINE ZÜGE MEHR</div>
                  <h2 id="outcome-title">Knapp verpasst!</h2>
                  <p>Löse 3 Deutschfragen und hol dir <strong>+5 Extrazüge</strong>, um Level ${cfg.id} noch zu schaffen!</p>
                  <div class="moves-popup-actions">
                    <button class="primary" data-rescue-quiz>Deutsch-Quiz lösen · +5 Züge ✦</button>
                    <button class="quiet" data-outcome-replay>↻ Level neu starten</button>
                    <button class="quiet" data-outcome-map>Zur Level-Karte</button>
                  </div>
                </section>
              </div>`
            : ''
      }

      <div class="board-stage">
        <div class="gameboard" aria-label="Spielfeld mit 5 Spalten und 7 Reihen">
          ${game.board
            .map((fruit, i) => {
              if (isBlocked(fruit)) {
                return `<div class="tile blocked" aria-hidden="true"></div>`;
              }
              const sprite = CHARACTERS.indexOf(fruit);
              const isChest = fruit === CHEST;
              const jellyLayer = game.jelly[i] || 0;
              const label = isChest
                ? 'Schatztruhe'
                : fruit === ROCKET_H
                  ? 'Zeilenrakete'
                  : fruit === ROCKET_V
                    ? 'Spaltenrakete'
                    : CHARACTERS[sprite];
              const inner = isChest
                ? '<span class="treasure-chest" aria-hidden="true"><i></i></span>'
                : isRocket(fruit)
                  ? `<span class="rocket ${fruit === ROCKET_H ? 'rocket-horizontal' : 'rocket-vertical'}" aria-hidden="true"><i></i></span>`
                  : `<span class="character char-${sprite}" aria-hidden="true"></span>`;
              const jellyClass = jellyLayer === 2 ? 'jelly-2' : jellyLayer === 1 ? 'jelly-1' : '';
              return `<button class="tile ${jellyClass} ${game.selected === i ? 'selected' : ''} ${game.falling?.has(i) ? 'falling' : ''} ${isChest ? 'chest-tile' : ''}" data-tile="${i}" style="--fall-row:${Math.floor(i / COLS)}" aria-label="${label}${jellyLayer ? ` auf ${jellyLayer}-fach Eis` : ''} in Reihe ${Math.floor(i / COLS) + 1}, Spalte ${(i % COLS) + 1}" ${game.locked ? 'disabled' : ''}>${inner}</button>`;
            })
            .join('')}
        </div>
      </div>
      <div class="game-notice" aria-live="polite">${esc(note || game.notice || goalSummaryText(cfg))}</div>
    </section>`,
    'game-screen'
  );

  game.falling?.clear();

  const menu = app.querySelector('[data-menu-backdrop]');
  const toggle = app.querySelector('[data-menu-toggle]');
  const closeMenu = () => {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.onclick = () => {
    menu.hidden = !menu.hidden;
    toggle.setAttribute('aria-expanded', String(!menu.hidden));
  };
  app.querySelector('[data-menu-close]').onclick = closeMenu;
  menu.onclick = (event) => {
    if (event.target === menu) closeMenu();
  };
  app.querySelector('[data-menu-home]').onclick = home;
  app.querySelector('[data-menu-map]').onclick = sagaMap;
  app.querySelector('[data-menu-restart]').onclick = () => startLevel(game.levelId);
  app.querySelector('[data-menu-edit]').onclick = onboarding;
  app.querySelector('[data-menu-shuffle]').onclick = () => {
    if (!game || game.moves <= 0 || game.locked || game.outcome) return;
    closeMenu();
    game.locked = true;
    startGrammarChallenge('shuffle');
  };

  app.querySelector('[data-next-level]')?.addEventListener('click', () => startLevel(game.levelId + 1));
  app.querySelector('[data-outcome-replay]')?.addEventListener('click', () => startLevel(game.levelId));
  app.querySelectorAll('[data-outcome-map]').forEach((btn) => btn.addEventListener('click', sagaMap));
  app.querySelector('[data-rescue-quiz]')?.addEventListener('click', () => {
    if (!game) return;
    game.locked = true;
    startGrammarChallenge('rescue');
  });

  attachBoardInput();
}

function attachBoardInput() {
  const board = app.querySelector('.gameboard');
  if (!board) return;
  let gesture = null;

  board.addEventListener('pointerdown', (event) => {
    const tile = event.target.closest('[data-tile]');
    if (!tile || event.pointerType === 'mouse' || !game || game.locked) return;
    gesture = { index: Number(tile.dataset.tile), x: event.clientX, y: event.clientY };
  });

  board.addEventListener('pointerup', (event) => {
    if (!gesture || !game) return;
    const start = gesture;
    gesture = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const threshold = Math.max(20, (board.clientWidth / COLS) * 0.2);
    if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return;

    swipeClickGuard = Date.now() + 450;
    let target;
    if (Math.abs(dx) > Math.abs(dy)) {
      const col = start.index % COLS;
      if ((dx < 0 && col === 0) || (dx > 0 && col === COLS - 1)) return;
      target = start.index + (dx < 0 ? -1 : 1);
    } else {
      const row = Math.floor(start.index / COLS);
      if ((dy < 0 && row === 0) || (dy > 0 && row === ROWS - 1)) return;
      target = start.index + (dy < 0 ? -COLS : COLS);
    }
    if (isBlocked(game.board[target]) || game.moves <= 0 || game.locked) return;
    game.selected = start.index;
    swap(target);
  });

  board.addEventListener('pointercancel', () => {
    gesture = null;
  });

  app.querySelectorAll('[data-tile]').forEach((tile) => {
    tile.onclick = () => {
      if (Date.now() < swipeClickGuard) return;
      swap(Number(tile.dataset.tile));
    };
  });
}

function matchLines(board) {
  const lines = [];
  for (let r = 0; r < ROWS; r++) {
    let c = 0;
    while (c < COLS) {
      const start = c;
      const value = board[r * COLS + c];
      while (c < COLS && !isBlocked(value) && !isSpecial(value) && board[r * COLS + c] === value) c++;
      if (c - start >= 3) {
        lines.push({
          axis: 'horizontal',
          cells: Array.from({ length: c - start }, (_, offset) => r * COLS + start + offset),
        });
      }
      if (c === start) c++;
    }
  }
  for (let c = 0; c < COLS; c++) {
    let r = 0;
    while (r < ROWS) {
      const start = r;
      const value = board[r * COLS + c];
      while (r < ROWS && !isBlocked(value) && !isSpecial(value) && board[r * COLS + c] === value) r++;
      if (r - start >= 3) {
        lines.push({
          axis: 'vertical',
          cells: Array.from({ length: r - start }, (_, offset) => (start + offset) * COLS + c),
        });
      }
      if (r === start) r++;
    }
  }
  return lines;
}

function findMatches(board) {
  return new Set(matchLines(board).flatMap((line) => line.cells));
}

function specialForMatch(lines, matches, preferred) {
  const longLine = lines.find((line) => line.cells.length >= 5);
  if (longLine) {
    return {
      index:
        preferred !== null && longLine.cells.includes(preferred)
          ? preferred
          : longLine.cells[Math.floor(longLine.cells.length / 2)],
      type: CHEST,
    };
  }
  for (const horizontal of lines.filter((line) => line.axis === 'horizontal')) {
    for (const vertical of lines.filter((line) => line.axis === 'vertical')) {
      const cross = horizontal.cells.find((index) => vertical.cells.includes(index));
      const shape = new Set([...horizontal.cells, ...vertical.cells]);
      if (cross !== undefined && shape.size >= 5) {
        return {
          index: preferred !== null && shape.has(preferred) ? preferred : cross,
          type: CHEST,
        };
      }
    }
  }
  const four = lines.find((line) => line.cells.length === 4);
  if (four) {
    return {
      index: preferred !== null && four.cells.includes(preferred) ? preferred : four.cells[1],
      type: four.axis === 'horizontal' ? ROCKET_H : ROCKET_V,
    };
  }
  return null;
}

function clearAndDrop(board, matches, falling) {
  for (let c = 0; c < COLS; c++) {
    const openRows = [];
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!isBlocked(board[r * COLS + c])) openRows.push(r);
    }

    let hadRemoval = false;
    const surviving = [];
    for (const r of openRows) {
      if (matches.has(r * COLS + c)) {
        hadRemoval = true;
      } else {
        surviving.push({ fruit: board[r * COLS + c], from: r });
      }
    }
    if (!hadRemoval) continue;

    let idx = 0;
    for (const r of openRows) {
      if (idx < surviving.length) {
        board[r * COLS + c] = surviving[idx].fruit;
        if (surviving[idx].from !== r) falling.add(r * COLS + c);
        idx++;
      } else {
        board[r * COLS + c] = randomFruit();
        falling.add(r * COLS + c);
      }
    }
  }
}

function rocketClear(board, indices) {
  const clear = new Set(indices.filter((idx) => !isBlocked(board[idx])));
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const index of [...clear]) {
      if (board[index] === ROCKET_H) {
        const row = Math.floor(index / COLS);
        for (let c = 0; c < COLS; c++) {
          const target = row * COLS + c;
          if (!isBlocked(board[target]) && !clear.has(target)) {
            clear.add(target);
            expanded = true;
          }
        }
      }
      if (board[index] === ROCKET_V) {
        const col = index % COLS;
        for (let r = 0; r < ROWS; r++) {
          const target = r * COLS + col;
          if (!isBlocked(board[target]) && !clear.has(target)) {
            clear.add(target);
            expanded = true;
          }
        }
      }
    }
  }
  return clear;
}

function applyClearEffects(indices, specialIndex = null) {
  let crackedJelly = 0;
  const affected = new Set(indices);
  if (specialIndex !== null) affected.add(specialIndex);

  for (const idx of affected) {
    const fruit = game.board[idx];
    if (game.jelly[idx] > 0) {
      game.jelly[idx]--;
      crackedJelly++;
    }
    if (game.collected && Object.prototype.hasOwnProperty.call(game.collected, fruit)) {
      game.collected[fruit]++;
    }
  }
  return crackedJelly;
}

function finishLevelWin() {
  const moveBonus = game.moves * MOVE_BONUS_POINTS;
  game.moveBonus = moveBonus;
  game.score += moveBonus;
  const stars = computeStars(game.score, game.config.stars, true);
  game.earnedStars = stars;
  game.outcome = 'won';
  game.locked = true;

  const id = game.levelId;
  progress.stars[id] = Math.max(Number(progress.stars[id]) || 0, stars);
  progress.best[id] = Math.max(Number(progress.best[id]) || 0, game.score);
  if (id >= progress.unlocked && id < LEVELS.length) {
    progress.unlocked = id + 1;
  }
  saveProgress();
}

async function resolveMatchSequence(initialMatches, initialSpecial = null, clearLabel = 'Match', session = activeSession) {
  let pending = new Set([...initialMatches].filter((idx) => !isBlocked(game.board[idx])));
  let cascade = 0;
  let currentSpecial = initialSpecial;

  if (currentSpecial) {
    // Track character & jelly credit before replacing with special
    applyClearEffects([currentSpecial.index]);
    game.board[currentSpecial.index] = currentSpecial.type;
    pending.delete(currentSpecial.index);
  }

  while (pending.size && cascade < 50) {
    if (session !== activeSession || !game) return;
    await animateTiles([...pending], 'match');
    if (session !== activeSession || !game) return;

    const cracked = applyClearEffects(pending);
    const cascadeMultiplier = 1 + cascade * 0.25;
    const pendingPoints = Math.round((pending.size * 15 + cracked * 20) * cascadeMultiplier);
    game.score += pendingPoints;

    const falling = new Set();
    clearAndDrop(game.board, pending, falling);
    game.falling = falling;
    game.notice = cracked
      ? `${cascade ? 'Kettenreaktion' : clearLabel} · Eis geknackt! +${pendingPoints}`
      : `${cascade ? 'Kettenreaktion' : clearLabel}: +${pendingPoints} Punkte`;
    renderGame();

    await new Promise((resolve) => setTimeout(resolve, 560));
    if (session !== activeSession || !game) return;

    game.matchesSinceQuiz++;
    if (game.matchesSinceQuiz >= MATCHES_PER_QUIZ && !isGoalComplete(game)) {
      await startGrammarChallenge('matches');
      if (session !== activeSession || !game) return;
    }

    const lines = matchLines(game.board);
    if (!lines.length) {
      pending.clear();
      break;
    }

    pending = new Set(lines.flatMap((line) => line.cells));
    const special = specialForMatch(lines, pending, null);
    if (special) {
      applyClearEffects([special.index]);
      game.board[special.index] = special.type;
      pending.delete(special.index);
    }
    cascade++;
  }

  if (session !== activeSession || !game) return;

  if (isGoalComplete(game)) {
    finishLevelWin();
    game.notice = `Level ${game.levelId} geschafft!`;
    renderGame();
    return;
  }

  if (game.moves <= 0) {
    game.outcome = 'lost';
    game.locked = true;
    game.notice = 'Keine Züge mehr übrig – löse ein Deutsch-Quiz für +5 Züge!';
    renderGame();
    return;
  }

  // Candy Crush auto-reshuffle when no legal moves remain on the board
  if (!hasLegalMove(game.board)) {
    game.board = reshufflePlayableBoard(game.board, game.characters);
    game.falling = new Set(
      game.board.map((v, idx) => (!isBlocked(v) ? idx : -1)).filter((idx) => idx >= 0)
    );
    game.locked = false;
    game.notice = 'Kein Zug auf dem Brett – automatisch neu gemischt!';
    renderGame();
    return;
  }

  game.locked = false;
  game.notice = cascade
    ? `Tolle Kettenreaktion · ${cascade + 1}× Kombo!`
    : goalSummaryText(game.config);
  renderGame();
}

function areNeighbors(a, b) {
  return Math.abs(a - b) === COLS || (Math.abs(a - b) === 1 && Math.floor(a / COLS) === Math.floor(b / COLS));
}

async function swap(i) {
  if (!game || game.moves <= 0 || game.locked || game.outcome || isBlocked(game.board[i])) return;
  const session = activeSession;

  if (game.selected === null) {
    game.selected = i;
    game.notice = 'Wähle jetzt ein direkt angrenzendes Feld.';
    renderGame();
    return;
  }

  if (game.selected === i) {
    game.selected = null;
    game.notice = goalSummaryText(game.config);
    renderGame();
    return;
  }

  const a = game.selected;
  const b = i;
  game.selected = null;

  const neighbors = areNeighbors(a, b);
  const first = game.board[a];
  const second = game.board[b];

  if (!neighbors) {
    game.notice = 'Das Feld liegt nicht direkt daneben.';
    await animateTiles([a, b], 'wrong');
    if (session !== activeSession || !game) return;
    renderGame();
    return;
  }

  if (first === CHEST && second === CHEST) {
    game.moves--;
    game.locked = true;
    game.notice = 'Schatztruhen-Kombo! Das ganze Spielfeld wird abgeräumt!';
    renderGame();
    await resolveMatchSequence(
      new Set(game.board.map((v, idx) => (!isBlocked(v) ? idx : -1)).filter((idx) => idx >= 0)),
      null,
      'Schatztruhen-Kombo',
      session
    );
    return;
  }

  if (first === CHEST || second === CHEST) {
    const target = first === CHEST ? second : first;
    const chestIndex = first === CHEST ? a : b;
    const clear = new Set(
      game.board.flatMap((value, index) =>
        !isBlocked(value) && (value === target || index === chestIndex) ? [index] : []
      )
    );
    game.moves--;
    game.locked = true;
    game.notice = 'Die Schatztruhe sammelt alle gleichen Figuren!';
    renderGame();
    await resolveMatchSequence(rocketClear(game.board, [...clear]), null, 'Schatztruhe', session);
    return;
  }

  if (isRocket(first) || isRocket(second)) {
    const board = [...game.board];
    [board[a], board[b]] = [board[b], board[a]];

    let clear;
    if (isRocket(first) && isRocket(second)) {
      const row = Math.floor(b / COLS);
      const col = b % COLS;
      const cross = [];
      for (let c = 0; c < COLS; c++) cross.push(row * COLS + c);
      for (let r = 0; r < ROWS; r++) cross.push(r * COLS + col);
      clear = rocketClear(board, [a, b, ...cross]);
    } else {
      const rocketPos = isRocket(first) ? b : a;
      clear = rocketClear(board, [rocketPos]);
    }

    game.locked = true;
    await animateTiles([a, b], 'swap');
    if (session !== activeSession || !game) return;
    game.board = board;
    game.moves--;
    game.notice = isRocket(first) && isRocket(second) ? 'Raketen-Kombo!' : 'Rakete gezündet!';
    renderGame();
    await resolveMatchSequence(clear, null, 'Rakete', session);
    return;
  }

  const board = [...game.board];
  [board[a], board[b]] = [board[b], board[a]];
  const lines = matchLines(board);
  const matches = findMatches(board);

  if (!matches.size) {
    game.notice = 'Noch kein Dreier-Match – probier einen anderen Tausch.';
    await animateTiles([a, b], 'wrong');
    if (session !== activeSession || !game) return;
    renderGame();
    return;
  }

  const special = specialForMatch(lines, matches, b);
  game.locked = true;
  await animateTiles([a, b], 'swap');
  if (session !== activeSession || !game) return;

  game.board = board;
  game.moves--;
  game.notice = special?.type === CHEST ? 'Schatztruhe!' : special ? 'Rakete!' : 'Match!';
  renderGame();
  await resolveMatchSequence(
    matches,
    special,
    special?.type === CHEST ? 'Schatztruhe' : special ? 'Rakete' : 'Match',
    session
  );
}

function animateTiles(indices, kind) {
  const tiles = indices.map((index) => app.querySelector(`[data-tile="${index}"]`)).filter(Boolean);
  const pair = indices.length === 2 && tiles.length === 2;
  const neighbors = pair && areNeighbors(indices[0], indices[1]);

  let stepX = 0;
  let stepY = 0;
  if (neighbors) {
    const rectA = tiles[0].getBoundingClientRect();
    const rectB = tiles[1].getBoundingClientRect();
    stepX = rectB.left - rectA.left;
    stepY = rectB.top - rectA.top;
  }

  const motions = tiles.map((tile, index) => {
    const dx = index === 0 ? stepX : -stepX;
    const dy = index === 0 ? stepY : -stepY;
    let frames;

    if (kind === 'match') {
      frames = [
        { transform: 'scale(1) rotate(0)', opacity: 1, filter: 'brightness(1)' },
        { transform: 'scale(1.22) rotate(5deg)', opacity: 1, filter: 'brightness(1.7)' },
        { transform: 'scale(.12) rotate(-12deg)', opacity: 0, filter: 'brightness(2)' },
      ];
    } else if (kind === 'wrong') {
      frames = neighbors
        ? [
            { transform: 'translate3d(0,0,0) scale(1)' },
            { transform: `translate3d(${dx * 0.45}px,${dy * 0.45}px,0) scale(1.06)`, offset: 0.5 },
            { transform: 'translate3d(0,0,0) scale(1)' },
          ]
        : [
            { transform: 'translate3d(0,0,0)' },
            { transform: 'translate3d(-6px,0,0)', offset: 0.25 },
            { transform: 'translate3d(6px,0,0)', offset: 0.7 },
            { transform: 'translate3d(0,0,0)' },
          ];
    } else {
      frames = [
        { transform: 'translate3d(0,0,0) scale(1)' },
        { transform: `translate3d(${dx}px,${dy}px,0) scale(1.06)` },
      ];
    }

    return tile
      .animate(frames, {
        duration: kind === 'wrong' ? 360 : kind === 'match' ? 330 : 200,
        easing:
          kind === 'wrong'
            ? 'cubic-bezier(.2,.8,.2,1)'
            : kind === 'match'
              ? 'cubic-bezier(.4,0,.8,1)'
              : 'cubic-bezier(.2,.7,.2,1)',
        fill: kind === 'swap' ? 'forwards' : 'none',
      })
      .finished.catch(() => {});
  });

  return Promise.all(motions);
}

function hasLegalMove(board) {
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (isBlocked(board[i])) continue;
    for (const j of [i + 1, i + COLS]) {
      if (j >= BOARD_SIZE || (j === i + 1 && Math.floor(i / COLS) !== Math.floor(j / COLS))) continue;
      if (isBlocked(board[j])) continue;
      if (isSpecial(board[i]) || isSpecial(board[j])) return true;
      const swapped = [...board];
      [swapped[i], swapped[j]] = [swapped[j], swapped[i]];
      if (findMatches(swapped).size) return true;
    }
  }
  return false;
}

function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickQuizQuestions(band, count = 3) {
  const historyKey = `dc-quiz-asked-${band}`;
  const allForBand = exercises.filter((item) => item.band === band);
  if (!allForBand.length) return [];

  const asked = new Set(readJson(historyKey, []));
  const unseen = shuffleArray(allForBand.filter((item) => !asked.has(item.q)));
  const selected = unseen.slice(0, count);

  if (selected.length < count) {
    writeJson(historyKey, []);
    const pickedSet = new Set(selected.map((item) => item.q));
    const refill = shuffleArray(allForBand.filter((item) => !pickedSet.has(item.q)));
    selected.push(...refill.slice(0, count - selected.length));
  }

  return selected;
}

function startGrammarChallenge(mode) {
  if (!game || !profile) return Promise.resolve();
  const session = activeSession;
  const questions = pickQuizQuestions(profile.band, 3);

  if (!questions.length) {
    finishQuizReward(mode, session);
    return Promise.resolve();
  }

  const state = {
    session,
    mode,
    questions,
    index: 0,
    answered: false,
    chosenIndex: null,
    wasCorrect: false,
    resolve: null,
  };

  return new Promise((resolve) => {
    state.resolve = resolve;
    renderGrammarChallenge(state);
  });
}

function finishQuizReward(mode, session) {
  if (session !== activeSession || !game) return;

  if (mode === 'matches') {
    game.matchesSinceQuiz = 0;
    renderGame();
    return;
  }

  if (mode === 'rescue') {
    game.moves += 5;
    game.outcome = null;
    game.locked = false;
    if (!hasLegalMove(game.board)) {
      game.board = reshufflePlayableBoard(game.board, game.characters);
    }
    game.notice = '+5 Extrazüge freigeschaltet! Weiter geht’s!';
    renderGame();
    return;
  }

  // Voluntary shuffle from menu
  game.board = reshufflePlayableBoard(game.board, game.characters);
  game.falling = new Set(
    game.board.map((v, idx) => (!isBlocked(v) ? idx : -1)).filter((idx) => idx >= 0)
  );
  game.locked = false;
  game.notice = 'Spielfeld neu gemischt! Viel Erfolg!';
  renderGame();
}

function renderGrammarChallenge(state) {
  if (state.session !== activeSession || !game) {
    document.querySelector('.grammar-overlay')?.remove();
    state.resolve?.();
    return;
  }

  const item = state.questions[state.index];
  let overlay = document.querySelector('.grammar-overlay');
  if (!overlay) {
    document.body.insertAdjacentHTML('beforeend', '<div class="grammar-overlay"></div>');
    overlay = document.querySelector('.grammar-overlay');
  }

  const headerLabel =
    state.mode === 'rescue'
      ? `+5 EXTRAZÜGE · ${item.topic.toUpperCase()}`
      : state.mode === 'matches'
        ? `MATCH-BONUS · ${item.topic.toUpperCase()}`
        : `MISCHEN FREISCHALTEN · ${item.topic.toUpperCase()}`;

  overlay.innerHTML = `<section class="grammar-dialog" role="dialog" aria-modal="true" aria-labelledby="grammar-title">
    <div class="grammar-dialog-inner">
      <div class="quiz-label">${esc(headerLabel)}</div>
      <div class="challenge-progress">Frage ${state.index + 1} von ${state.questions.length} <span>⭐ ${game.score} Punkte</span></div>
      <h2 id="grammar-title">${esc(item.q)}</h2>
      <div class="answers">
        ${item.choices
          .map((choice, index) => {
            let cls = 'answer';
            if (state.answered) {
              if (index === item.answer) cls += ' correct';
              else if (index === state.chosenIndex) cls += ' wrong';
            }
            return `<button class="${cls}" data-challenge-answer="${index}" ${state.answered ? 'disabled' : ''}>${esc(choice)}</button>`;
          })
          .join('')}
      </div>
      ${
        state.answered
          ? `<div class="explain ${state.wasCorrect ? 'good' : 'bad'}">
              <strong>${state.wasCorrect ? 'Richtig! +25 Punkte' : 'Die richtige Antwort: ' + esc(item.choices[item.answer])}</strong>
              <p>${esc(item.why)}</p>
            </div>
            <button class="primary challenge-next" data-challenge-next>${state.index === state.questions.length - 1 ? 'Fertig' : 'Weiter'} →</button>`
          : ''
      }
    </div>
  </section>`;

  if (!state.answered) {
    overlay.querySelectorAll('[data-challenge-answer]').forEach((button) => {
      button.onclick = () => {
        if (state.session !== activeSession || !game) return;
        const chosen = Number(button.dataset.challengeAnswer);
        const correct = chosen === item.answer;

        const historyKey = `dc-quiz-asked-${profile.band}`;
        const asked = new Set(readJson(historyKey, []));
        asked.add(item.q);
        writeJson(historyKey, [...asked]);

        state.answered = true;
        state.chosenIndex = chosen;
        state.wasCorrect = correct;

        stats.done++;
        stats.correct += Number(correct);
        stats.streak = correct ? stats.streak + 1 : 0;
        writeJson('dc-stats', stats);
        if (correct) game.score += 25;

        renderGrammarChallenge(state);
      };
    });
    overlay.querySelector('[data-challenge-answer]')?.focus();
  } else {
    const nextBtn = overlay.querySelector('[data-challenge-next]');
    nextBtn.onclick = () => {
      if (state.session !== activeSession || !game) {
        overlay.remove();
        state.resolve();
        return;
      }
      if (state.index < state.questions.length - 1) {
        state.index++;
        state.answered = false;
        state.chosenIndex = null;
        renderGrammarChallenge(state);
        return;
      }
      overlay.remove();
      finishQuizReward(state.mode, state.session);
      state.resolve();
    };
    nextBtn.focus();
  }
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const brief = document.querySelector('[data-brief-backdrop]');
  if (brief) {
    brief.remove();
    return;
  }
  const menu = app.querySelector('[data-menu-backdrop]');
  const toggle = app.querySelector('[data-menu-toggle]');
  if (menu && !menu.hidden) {
    menu.hidden = true;
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.focus();
  }
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

profile ? home() : onboarding();
