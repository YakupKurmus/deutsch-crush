import './style.css';

const COLS = 5;
const ROWS = 7;
const BOARD_SIZE = COLS * ROWS;
const CHEST = 'treasure-chest';
const ROCKET_H = 'horizontal-rocket';
const ROCKET_V = 'vertical-rocket';
const MATCHES_PER_QUIZ = 30;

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

let profile = loadProfile();
let stats = loadStats();
let game = null;
let activeSession = 0;
let levelIntroTimer = null;
let swipeClickGuard = 0;

const app = document.querySelector('#app');

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function figurePoolForLevel(level) {
  return CHARACTERS.slice(0, Math.min(CHARACTERS.length, 5 + level));
}

function isSpecial(value) {
  return value === CHEST || value === ROCKET_H || value === ROCKET_V;
}

function isRocket(value) {
  return value === ROCKET_H || value === ROCKET_V;
}

function clearGameLifecycle() {
  activeSession++;
  if (levelIntroTimer) {
    window.clearTimeout(levelIntroTimer);
    levelIntroTimer = null;
  }
  document.querySelector('.grammar-overlay')?.remove();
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

function shell(content) {
  const isGame = content.includes('class="match-area"');
  app.classList.toggle('game-screen', isGame);
  if (!isGame) {
    document.querySelector('.grammar-overlay')?.remove();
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
  shell(`<section class="hero">
    <div>
      <div class="eyebrow">DEIN DEUTSCH-ABENTEUER</div>
      <h1>Servus, ${esc(profile.name)} <span>✦</span></h1>
      <p>${b.name} · ${profile.grade}. Schulstufe</p>
      <button class="primary" data-play>Spiel starten <span>→</span></button>
    </div>
    <div class="hero-mark">Aa</div>
  </section>
  <section class="stats">
    <div><strong>${stats.done}</strong><span>Übungen</span></div>
    <div><strong>${stats.correct}</strong><span>Richtig</span></div>
    <div><strong>${stats.streak} ✦</strong><span>Serie</span></div>
  </section>
  <section class="lesson">
    <div class="eyebrow">DEINE LERNWELT</div>
    <h2>Grammatik &amp; Rechtschreibung</h2>
    <p>Aufgaben passend zur ${profile.grade}. Schulstufe. Jede Antwort bringt dich im Spiel weiter.</p>
    <div class="tags">
      <span>✎ Grammatik</span>
      <span>✓ Rechtschreibung</span>
      <span>↗ Anpassender Schwierigkeitsgrad</span>
    </div>
  </section>
  <section class="boardcard">
    <div>
      <div class="eyebrow">MATCH &amp; LERN</div>
      <h2>Richtige Antwort, süßer Zug.</h2>
      <p>Löse Aufgaben im Match-3-Spiel, um neue Level und Züge freizuschalten.</p>
    </div>
    <div class="mini">🍓 🍋 🍇<br>🍋 🍇 🍓<br>🍇 🍓 🍋</div>
  </section>`);
  app.querySelector('[data-play]').onclick = startGame;
}

function randomFruit(palette = game?.characters ?? figurePoolForLevel(0)) {
  return palette[Math.floor(Math.random() * palette.length)];
}

function createBoard(palette = game?.characters ?? figurePoolForLevel(0)) {
  for (let attempt = 0; attempt < 2000; attempt++) {
    const board = Array.from({ length: BOARD_SIZE }, () => randomFruit(palette));
    if (findMatches(board).size === 0 && hasLegalMove(board)) return board;
  }
  const board = Array.from(
    { length: BOARD_SIZE },
    (_, index) => palette[(Math.floor(index / COLS) * 2 + (index % COLS)) % palette.length]
  );
  board[0] = palette[0];
  board[COLS] = palette[1];
  board[2 * COLS] = palette[0];
  board[COLS + 1] = palette[0];
  return board;
}

function startGame() {
  if (!profile) return onboarding();
  clearGameLifecycle();
  const session = activeSession;
  const characters = figurePoolForLevel(0);
  game = {
    score: 0,
    level: 0,
    moves: 12,
    board: null,
    characters,
    selected: null,
    levelIntro: true,
    matchesSinceQuiz: 0,
    awaitingShuffle: false,
    locked: false,
    falling: new Set(),
    notice: 'Wähle eine Figur und dann ein Nachbarfeld.',
  };
  game.board = createBoard(characters);
  renderGame();
  scheduleLevelIntroDismiss(session);
}

function renderGame(note = '') {
  if (!game) return;
  const remainingMatches = Math.max(0, MATCHES_PER_QUIZ - game.matchesSinceQuiz);
  const popupTitle = game.moves <= 0 ? 'Keine Züge mehr übrig.' : 'Kein möglicher Zug mehr.';
  const popupBody =
    game.moves <= 0
      ? 'Löse 3 Deutschfragen, um im nächsten Level weiterzuspielen!'
      : 'Möchtest du die Spielfiguren über ein kurzes Quiz neu mischen?';

  shell(`${
    game.levelIntro
      ? `<div class="level-intro"><div class="level-banner"><span>DEUTSCH CRUSH</span><strong>LEVEL ${game.level + 1}</strong><small>${game.characters.length} Figurentypen · ein Matchzug ist möglich</small></div></div>`
      : ''
  }<section class="match-area">
    <div class="game-topbar">
      <button class="game-menu-button" data-menu-toggle aria-label="Spielmenü öffnen" aria-expanded="false"><span aria-hidden="true">☰</span></button>
      <div class="game-hud" aria-label="Spielstand">
        <span class="hud-pill">Lv. ${game.level + 1}</span>
        <span class="hud-pill">⭐ ${game.score}</span>
        <span class="hud-pill ${game.moves <= 3 ? 'hud-low' : ''}">↔ ${game.moves}</span>
      </div>
    </div>

    <div class="game-menu-backdrop" data-menu-backdrop hidden>
      <nav class="game-menu-panel" aria-label="Spielmenü">
        <div class="game-menu-top">
          <div>
            <div class="eyebrow">DEUTSCH CRUSH</div>
            <strong>${esc(profile.name)}</strong>
            <small>${profile.grade}. Schulstufe · Level ${game.level + 1} · ${game.characters.length} Figuren</small>
          </div>
          <button class="menu-close" data-menu-close aria-label="Menü schließen">×</button>
        </div>
        <div class="game-menu-stats">
          <div><strong>⭐ ${game.score}</strong><span>Punkte</span></div>
          <div><strong>↔ ${game.moves}</strong><span>Züge</span></div>
        </div>
        <div class="menu-progress">Noch ${remainingMatches} Match${remainingMatches === 1 ? '' : 'es'} bis zum Bonusquiz</div>
        <button class="menu-action menu-mix" data-menu-shuffle ${game.moves <= 0 || game.locked ? 'disabled' : ''}>Mischen · Deutschquiz · 1 Zug</button>
        <button class="menu-action" data-menu-home>← Übersicht</button>
        <button class="menu-action" data-menu-edit>Profil bearbeiten</button>
      </nav>
    </div>

    ${
      game.awaitingShuffle
        ? `<div class="moves-popup">
            <section class="moves-popup-card" role="dialog" aria-modal="true" aria-labelledby="moves-title">
              <div class="eyebrow">RUNDE BEENDET</div>
              <h2 id="moves-title">${popupTitle}</h2>
              <p>${popupBody}</p>
              <div class="moves-popup-actions">
                <button class="primary" data-moves-shuffle>${game.moves <= 0 ? 'Weiter · Deutschquiz starten' : 'Ja, neu mischen · Deutschquiz'}</button>
                <button class="quiet" data-moves-home>Zur Übersicht</button>
              </div>
            </section>
          </div>`
        : ''
    }

    <div class="board-stage">
      <div class="gameboard" aria-label="Spielfeld mit 5 Spalten und 7 Reihen">
        ${game.board
          .map((fruit, i) => {
            const sprite = CHARACTERS.indexOf(fruit);
            const isChest = fruit === CHEST;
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
            return `<button class="tile ${game.selected === i ? 'selected' : ''} ${game.falling?.has(i) ? 'falling' : ''} ${isChest ? 'chest-tile' : ''}" data-tile="${i}" style="--fall-row:${Math.floor(i / COLS)}" aria-label="${label} in Reihe ${Math.floor(i / COLS) + 1}, Spalte ${(i % COLS) + 1}" ${game.locked ? 'disabled' : ''}>${inner}</button>`;
          })
          .join('')}
      </div>
    </div>
    <div class="game-notice" aria-live="polite">${esc(note || game.notice || 'Wähle eine Figur und dann ein Nachbarfeld.')}</div>
  </section>`);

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
  app.querySelector('[data-menu-edit]').onclick = onboarding;
  app.querySelector('[data-menu-shuffle]').onclick = () => {
    if (!game || game.moves <= 0 || game.locked) return;
    closeMenu();
    game.locked = true;
    startGrammarChallenge('shuffle');
  };
  app.querySelector('[data-moves-shuffle]')?.addEventListener('click', () => {
    if (!game) return;
    game.locked = true;
    startGrammarChallenge('shuffle');
  });
  app.querySelector('[data-moves-home]')?.addEventListener('click', home);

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
    if (game.moves <= 0 || game.locked) return;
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
      while (c < COLS && !isSpecial(value) && board[r * COLS + c] === value) c++;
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
      while (r < ROWS && !isSpecial(value) && board[r * COLS + c] === value) r++;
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
      index: preferred !== null && longLine.cells.includes(preferred) ? preferred : longLine.cells[Math.floor(longLine.cells.length / 2)],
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
    const removed = new Set();
    for (let r = 0; r < ROWS; r++) {
      if (matches.has(r * COLS + c)) removed.add(r);
    }
    if (!removed.size) continue;

    const remaining = [];
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!removed.has(r)) remaining.push({ fruit: board[r * COLS + c], from: r });
    }
    let r = ROWS - 1;
    for (const piece of remaining) {
      board[r * COLS + c] = piece.fruit;
      if (piece.from !== r) falling.add(r * COLS + c);
      r--;
    }
    while (r >= 0) {
      board[r * COLS + c] = randomFruit();
      falling.add(r * COLS + c);
      r--;
    }
  }
}

function rocketClear(board, indices) {
  const clear = new Set(indices);
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const index of [...clear]) {
      if (board[index] === ROCKET_H) {
        const row = Math.floor(index / COLS);
        for (let c = 0; c < COLS; c++) {
          if (!clear.has(row * COLS + c)) {
            clear.add(row * COLS + c);
            expanded = true;
          }
        }
      }
      if (board[index] === ROCKET_V) {
        const col = index % COLS;
        for (let r = 0; r < ROWS; r++) {
          if (!clear.has(r * COLS + col)) {
            clear.add(r * COLS + col);
            expanded = true;
          }
        }
      }
    }
  }
  return clear;
}

async function resolveMatchSequence(initialMatches, initialSpecial = null, clearLabel = 'Match', session = activeSession) {
  let pending = new Set(initialMatches);
  let pendingPoints = pending.size * 10;
  let cascade = 0;

  if (initialSpecial) {
    game.board[initialSpecial.index] = initialSpecial.type;
    pending.delete(initialSpecial.index);
  }

  while (pending.size && cascade < 50) {
    if (session !== activeSession || !game) return;
    await animateTiles([...pending], 'match');
    if (session !== activeSession || !game) return;

    game.score += pendingPoints;
    const falling = new Set();
    clearAndDrop(game.board, pending, falling);
    game.falling = falling;
    game.notice = `${cascade ? 'Kettenreaktion' : clearLabel}: +${pendingPoints} Punkte`;
    renderGame();

    await new Promise((resolve) => setTimeout(resolve, 680));
    if (session !== activeSession || !game) return;

    game.matchesSinceQuiz++;
    if (game.matchesSinceQuiz >= MATCHES_PER_QUIZ) {
      await startGrammarChallenge('matches');
      if (session !== activeSession || !game) return;
    }

    const lines = matchLines(game.board);
    if (!lines.length) {
      pending.clear();
      break;
    }

    pending = new Set(lines.flatMap((line) => line.cells));
    pendingPoints = pending.size * 10;
    const special = specialForMatch(lines, pending, null);
    if (special) {
      game.board[special.index] = special.type;
      pending.delete(special.index);
    }
    cascade++;
  }

  if (session !== activeSession || !game) return;

  if (pending.size) {
    game.board = createBoard();
    game.falling = new Set(Array.from({ length: BOARD_SIZE }, (_, index) => index));
  }

  game.awaitingShuffle = game.moves <= 0 || !hasLegalMove(game.board);
  game.locked = game.awaitingShuffle;
  game.notice = game.awaitingShuffle
    ? 'Keine Züge mehr verfügbar.'
    : cascade
      ? `Kettenreaktion abgeschlossen · ${cascade} Folge-Match${cascade === 1 ? '' : 'es'}!`
      : 'Zug abgeschlossen.';
  renderGame();
}

function areNeighbors(a, b) {
  return Math.abs(a - b) === COLS || (Math.abs(a - b) === 1 && Math.floor(a / COLS) === Math.floor(b / COLS));
}

async function swap(i) {
  if (!game || game.moves <= 0 || game.locked) return;
  const session = activeSession;

  if (game.selected === null) {
    game.selected = i;
    game.notice = 'Jetzt wähle ein direkt angrenzendes Feld.';
    renderGame();
    return;
  }

  if (game.selected === i) {
    game.selected = null;
    game.notice = 'Auswahl aufgehoben.';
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
    game.notice = 'Das Feld liegt nicht direkt daneben. Versuch es noch einmal.';
    await animateTiles([a, b], 'wrong');
    if (session !== activeSession || !game) return;
    renderGame();
    return;
  }

  if (first === CHEST && second === CHEST) {
    game.moves--;
    game.locked = true;
    game.notice = 'Schatztruhen-Kombo! Das ganze Feld wird abgeräumt.';
    renderGame();
    await resolveMatchSequence(
      new Set(Array.from({ length: BOARD_SIZE }, (_, index) => index)),
      null,
      'Schatztruhen-Kombo',
      session
    );
    return;
  }

  if (first === CHEST || second === CHEST) {
    const target = first === CHEST ? second : first;
    const chestIndex = first === CHEST ? a : b;
    const clear = new Set(game.board.flatMap((value, index) => (value === target || index === chestIndex ? [index] : [])));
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
    game.notice = 'Noch kein Dreier-Match. Die Figuren springen zurück – probier einen anderen Tausch.';
    await animateTiles([a, b], 'wrong');
    if (session !== activeSession || !game) return;
    renderGame();
    return;
  }

  const special = specialForMatch(lines, matches, b);
  if (special) board[special.index] = special.type;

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
        duration: kind === 'wrong' ? 380 : kind === 'match' ? 360 : 210,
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
    for (const j of [i + 1, i + COLS]) {
      if (j >= BOARD_SIZE || (j === i + 1 && Math.floor(i / COLS) !== Math.floor(j / COLS))) continue;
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
  let unseen = shuffleArray(allForBand.filter((item) => !asked.has(item.q)));
  const selected = unseen.slice(0, count);

  if (selected.length < count) {
    // Pool exhausted: start a fresh cycle without repeating questions already chosen for this quiz.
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
    if (mode === 'matches') {
      game.matchesSinceQuiz = 0;
    } else {
      finishShuffleChallenge(game.moves <= 0, session);
    }
    return Promise.resolve();
  }

  const state = {
    session,
    mode,
    advanceLevel: mode === 'shuffle' && game.moves <= 0,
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

function finishShuffleChallenge(advanceLevel, session) {
  if (session !== activeSession || !game) return;
  if (advanceLevel) {
    game.level++;
    game.characters = figurePoolForLevel(game.level);
  }
  game.moves = game.moves <= 1 ? 12 : game.moves - 1;
  game.board = createBoard(game.characters);
  game.falling = new Set(Array.from({ length: BOARD_SIZE }, (_, index) => index));
  game.awaitingShuffle = false;
  game.locked = false;
  game.levelIntro = advanceLevel;
  game.notice = advanceLevel
    ? 'Neues Level! Mehr Figurentypen sind jetzt dabei.'
    : 'Das Spielfeld wurde gemischt. Viel Erfolg!';
  renderGame();
  if (advanceLevel) {
    scheduleLevelIntroDismiss(session);
  }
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
    state.mode === 'matches'
      ? `MATCH-BONUS · ${item.topic.toUpperCase()}`
      : `${state.advanceLevel ? 'NÄCHSTES LEVEL' : 'MISCHEN FREISCHALTEN'} · ${item.topic.toUpperCase()}`;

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
      if (state.mode === 'matches') {
        game.matchesSinceQuiz = 0;
        renderGame();
        state.resolve();
      } else {
        finishShuffleChallenge(state.advanceLevel, state.session);
        state.resolve();
      }
    };
    nextBtn.focus();
  }
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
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
