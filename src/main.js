import './style.css';
import { CHARACTERS, CHAPTERS, LEVELS, bands, exercises } from './levels.js';
import { playSfx, vibrate, syncMusic } from './audio.js';

const COLS = 5;
const ROWS = 7;
const BOARD_SIZE = COLS * ROWS;
const CHEST = 'treasure-chest';
const ROCKET_H = 'horizontal-rocket';
const ROCKET_V = 'vertical-rocket';
const BLOCKED = 'blocked';
const CONCRETE_1 = 'concrete-1';
const CONCRETE_2 = 'concrete-2';
const MATCHES_PER_QUIZ = 30;
const MOVE_BONUS_POINTS = 50;
const STARTER_MOVES = 4;
const QUIZ_GOAL_PER_LEVEL = 3;

const DEFAULT_SETTINGS = {
  music: false,
  sfx: true,
  vibrate: true,
  animations: true,
  hints: true,
};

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

function loadSettings() {
  const saved = readJson('dc-settings', null);
  return {
    music: typeof saved?.music === 'boolean' ? saved.music : DEFAULT_SETTINGS.music,
    sfx: typeof saved?.sfx === 'boolean' ? saved.sfx : DEFAULT_SETTINGS.sfx,
    vibrate: typeof saved?.vibrate === 'boolean' ? saved.vibrate : DEFAULT_SETTINGS.vibrate,
    animations: typeof saved?.animations === 'boolean' ? saved.animations : DEFAULT_SETTINGS.animations,
    hints: typeof saved?.hints === 'boolean' ? saved.hints : DEFAULT_SETTINGS.hints,
  };
}

let profile = loadProfile();
let stats = loadStats();
let progress = loadProgress();
let settings = loadSettings();
let game = null;
let activeSession = 0;
let levelIntroTimer = null;
let hintTimer = null;
let swipeClickGuard = 0;

const app = document.querySelector('#app');

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function applySettingsToDom() {
  document.documentElement.classList.toggle('reduced-fx', !settings.animations);
  syncMusic(settings.music);
}

function saveSettings() {
  writeJson('dc-settings', settings);
  applySettingsToDom();
}

function saveProgress() {
  writeJson('dc-saga-progress', progress);
}

function totalStarsEarned() {
  return LEVELS.reduce((sum, lvl) => sum + (Number(progress.stars[lvl.id]) || 0), 0);
}

function getLevelConfig(levelId) {
  return LEVELS.find((lvl) => lvl.id === levelId) || LEVELS[0];
}

function beamKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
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

function isConcrete(value) {
  return value === CONCRETE_1 || value === CONCRETE_2;
}

function areNeighbors(a, b) {
  return Math.abs(a - b) === COLS || (Math.abs(a - b) === 1 && Math.floor(a / COLS) === Math.floor(b / COLS));
}

function getOrthogonalNeighbors(index) {
  const r = Math.floor(index / COLS);
  const c = index % COLS;
  const list = [];
  if (r > 0) list.push((r - 1) * COLS + c);
  if (r < ROWS - 1) list.push((r + 1) * COLS + c);
  if (c > 0) list.push(r * COLS + (c - 1));
  if (c < COLS - 1) list.push(r * COLS + (c + 1));
  return list;
}

function canSwapCell(index, board = game?.board, cages = game?.cages, iceCards = game?.iceCards) {
  if (!board) return false;
  const v = board[index];
  if (isBlocked(v) || isConcrete(v)) return false;
  if (cages?.[index] > 0) return false;
  if (iceCards?.[index] > 0) return false;
  return true;
}

function isStationaryCell(index, board = game?.board, cages = game?.cages, iceCards = game?.iceCards) {
  if (!board) return true;
  const v = board[index];
  return isBlocked(v) || isConcrete(v) || (cages?.[index] || 0) > 0 || (iceCards?.[index] || 0) > 0;
}

function hasBeamBetween(a, b, beams = game?.beams) {
  return Boolean(beams && beams.has(beamKey(a, b)));
}

function clearHintTimer() {
  if (hintTimer) {
    window.clearTimeout(hintTimer);
    hintTimer = null;
  }
  app.querySelectorAll('.tile.hint').forEach((el) => el.classList.remove('hint'));
}

function scheduleIdleHint(session = activeSession) {
  clearHintTimer();
  if (!settings.hints || !game || game.locked || game.outcome) return;
  hintTimer = window.setTimeout(() => {
    hintTimer = null;
    if (session !== activeSession || !game || game.locked || game.outcome || !settings.hints) return;
    const move = findHintMove(game.board, game.cages, game.iceCards, game.beams);
    if (!move) return;
    move.forEach((idx) => {
      app.querySelector(`[data-tile="${idx}"]`)?.classList.add('hint');
    });
  }, 4800);
}

function clearGameLifecycle() {
  activeSession++;
  if (levelIntroTimer) {
    window.clearTimeout(levelIntroTimer);
    levelIntroTimer = null;
  }
  clearHintTimer();
  document.querySelector('.grammar-overlay')?.remove();
  document.querySelector('.level-brief-overlay')?.remove();
  document.querySelector('.settings-overlay')?.remove();
  game = null;
}

function scheduleLevelIntroDismiss(session) {
  if (levelIntroTimer) window.clearTimeout(levelIntroTimer);
  levelIntroTimer = window.setTimeout(() => {
    levelIntroTimer = null;
    if (session !== activeSession || !game) return;
    game.levelIntro = false;
    app.querySelector('.level-intro')?.remove();
    scheduleIdleHint(session);
  }, 1450);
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
  app.innerHTML = `<header><a class="brand" href="#" data-home>✳ Deutsch Crush</a><div class="header-actions"><button class="icon-btn" data-open-settings aria-label="Einstellungen öffnen">⚙️</button><button class="quiet" data-edit>Profil</button></div></header>${content}<footer>Dein Lernspiel · funktioniert auch offline</footer>`;
  app.querySelector('[data-home]').onclick = (e) => {
    e.preventDefault();
    home();
  };
  app.querySelector('[data-edit]').onclick = onboarding;
  app.querySelector('[data-open-settings]').onclick = openSettings;
}

/* =========================================================
   CANDY CRUSH SETTINGS MODAL
   ========================================================= */
function openSettings() {
  document.querySelector('.settings-overlay')?.remove();
  let confirmReset = false;

  const renderModal = () => {
    let overlay = document.querySelector('.settings-overlay');
    if (!overlay) {
      document.body.insertAdjacentHTML('beforeend', '<div class="settings-overlay" data-settings-backdrop></div>');
      overlay = document.querySelector('.settings-overlay');
    }

    overlay.innerHTML = `<section class="settings-card" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div class="settings-head">
        <div>
          <div class="eyebrow">DEUTSCH CRUSH SAGA</div>
          <h2 id="settings-title">⚙️ Einstellungen</h2>
        </div>
        <button class="menu-close" data-settings-close aria-label="Einstellungen schließen">×</button>
      </div>

      <div class="settings-list">
        ${renderToggleRow('music', '🎵', 'Musik', 'Sanfte Hintergrundmelodie', settings.music)}
        ${renderToggleRow('sfx', '🔊', 'Sound-Effekte', 'Klänge bei Matches, Eis & Beton', settings.sfx)}
        ${renderToggleRow('vibrate', '📳', 'Vibration', 'Haptisches Feedback am Handy', settings.vibrate)}
        ${renderToggleRow('animations', '✨', 'Animationen & Effekte', 'Konfetti, Kombo-Banner & Partikel', settings.animations)}
        ${renderToggleRow('hints', '💡', 'Zug-Hinweis', 'Zeigt nach 5 Sek. einen möglichen Zug', settings.hints)}
      </div>

      <div class="settings-legend">
        <div class="eyebrow">HINDERNIS-LEXIKON</div>
        <div class="legend-grid">
          <div class="legend-item"><span class="legend-badge badge-concrete">🧱</span><div><strong>Beton</strong><small>Daneben matchen zum Zerbrechen</small></div></div>
          <div class="legend-item"><span class="legend-badge badge-beam">🪵</span><div><strong>Balken</strong><small>Blockiert Tausch zwischen 2 Feldern</small></div></div>
          <div class="legend-item"><span class="legend-badge badge-cage">⛓️</span><div><strong>Gitter</strong><small>Figur im Gitter durch Match befreien</small></div></div>
          <div class="legend-item"><span class="legend-badge badge-icecard">❄️</span><div><strong>Eiskarte</strong><small>Nicht vertauschbar – drumherum matchen</small></div></div>
          <div class="legend-item"><span class="legend-badge badge-jelly">🧊</span><div><strong>Eis-Feld</strong><small>Eis unter der Figur wegschmelzen</small></div></div>
          <div class="legend-item"><span class="legend-badge badge-special">🚀</span><div><strong>Rakete & Truhe</strong><small>4er = Rakete · 5er/T/L = Schatztruhe</small></div></div>
        </div>
      </div>

      <div class="settings-footer-actions">
        <button class="menu-action" data-settings-profile>👤 Profil & Schulstufe ändern</button>
        ${
          confirmReset
            ? `<button class="menu-action danger-action" data-settings-reset-confirm>⚠️ Wirklich alle 30 Level zurücksetzen?</button>`
            : `<button class="menu-action" data-settings-reset>🗑️ Level-Fortschritt zurücksetzen</button>`
        }
      </div>
    </section>`;

    const close = () => overlay.remove();
    overlay.querySelector('[data-settings-close]').onclick = close;
    overlay.onclick = (e) => {
      if (e.target === overlay) close();
    };

    overlay.querySelectorAll('[data-setting-toggle]').forEach((btn) => {
      btn.onclick = () => {
        const key = btn.dataset.settingToggle;
        settings[key] = !settings[key];
        saveSettings();
        if (key === 'sfx' && settings.sfx) playSfx('select', settings);
        if (key === 'vibrate' && settings.vibrate) vibrate(20, settings);
        if (key === 'hints') {
          if (settings.hints) scheduleIdleHint();
          else clearHintTimer();
        }
        renderModal();
      };
    });

    overlay.querySelector('[data-settings-profile]').onclick = () => {
      close();
      onboarding();
    };

    const resetBtn = overlay.querySelector('[data-settings-reset]');
    if (resetBtn) {
      resetBtn.onclick = () => {
        confirmReset = true;
        renderModal();
      };
    }

    const confirmBtn = overlay.querySelector('[data-settings-reset-confirm]');
    if (confirmBtn) {
      confirmBtn.onclick = () => {
        progress = { unlocked: 1, stars: {}, best: {} };
        saveProgress();
        close();
        sagaMap();
      };
    }
  };

  renderModal();
}

function renderToggleRow(key, icon, title, subtitle, value) {
  return `<div class="setting-row">
    <div class="setting-info">
      <span class="setting-icon" aria-hidden="true">${icon}</span>
      <div>
        <strong>${title}</strong>
        <small>${subtitle}</small>
      </div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked="${value}"
      aria-label="${title}"
      class="toggle-switch ${value ? 'on' : ''}"
      data-setting-toggle="${key}"
    ><span></span></button>
  </div>`;
}

/* =========================================================
   ONBOARDING & HOME
   ========================================================= */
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
        <button class="primary" data-map>Level-Karte (6 Welten) <span>→</span></button>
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
    <h2>6 Welten · 30 Saga-Level</h2>
    <p>Meistere Eis-Felder, Beton-Blöcke, Balken, Gitter und gefrorene Eiskarten – mit Grammatik- &amp; Rechtschreibaufgaben zur ${profile.grade}. Schulstufe.</p>
    <div class="tags">
      <span>🧱 Beton</span>
      <span>🪵 Balken</span>
      <span>⛓️ Gitter</span>
      <span>❄️ Eiskarten</span>
      <span>✎ Grammatik &amp; Rechtschreibung</span>
    </div>
  </section>
  <section class="boardcard">
    <div>
      <div class="eyebrow">SAGA-ABENTEUER</div>
      <h2>Sammle Sterne auf deiner Reise.</h2>
      <p>Kombiniere Figuren, zünde Raketen und hol dir über das Deutsch-Quiz +5 Extrazüge.</p>
    </div>
    <div class="mini">⭐ ⭐ ⭐<br>🧱 ⛓️ ❄️<br>🗺️ 🚀 🏆</div>
  </section>`);

  app.querySelector('[data-map]').onclick = () => sagaMap();
  app.querySelector('[data-play-current]').onclick = () => startLevel(currentLvl.id);
}

/* =========================================================
   GOAL HELPERS
   ========================================================= */
function countLevelObstacles(cfg) {
  return (
    Object.keys(cfg.jelly || {}).length +
    Object.keys(cfg.concrete || {}).length +
    Object.keys(cfg.cages || {}).length +
    Object.keys(cfg.iceCards || {}).length
  );
}

function goalSummaryText(level) {
  const { goal } = level;
  if (goal.type === 'score') return `Erreiche ${goal.target} Punkte`;
  if (goal.type === 'jelly') return `Entferne alle ${Object.keys(level.jelly || {}).length} Eis-Felder`;
  if (goal.type === 'concrete') return `Zerstöre alle ${Object.keys(level.concrete || {}).length} Beton-Blöcke`;
  if (goal.type === 'cages') return `Befreie alle ${Object.keys(level.cages || {}).length} Gitter-Felder`;
  if (goal.type === 'iceCards') return `Taue alle ${Object.keys(level.iceCards || {}).length} Eiskarten auf`;
  if (goal.type === 'obstacles') return `Räume alle ${countLevelObstacles(level)} Hindernisse ab`;
  const parts = Object.entries(goal.targets).map(([name, count]) => `${count}× ${name}`);
  return `Sammle ${parts.join(' & ')}`;
}

function goalIconBadge(level) {
  const t = level.goal.type;
  if (t === 'score') return '🎯';
  if (t === 'jelly') return '🧊';
  if (t === 'concrete') return '🧱';
  if (t === 'cages') return '⛓️';
  if (t === 'iceCards') return '❄️';
  if (t === 'obstacles') return '💥';
  return '⭐';
}

function renderStarsMarkup(earned = 0, sizeClass = '') {
  return `<span class="star-row ${sizeClass}" aria-label="${earned} von 3 Sternen">${[1, 2, 3]
    .map((n) => `<span class="star ${earned >= n ? 'earned' : ''}" style="--star-idx:${n}">★</span>`)
    .join('')}</span>`;
}

function obstacleChipsForLevel(level) {
  const chips = [];
  if (Object.keys(level.concrete || {}).length) chips.push('🧱 Beton');
  if ((level.beams || []).length) chips.push('🪵 Balken');
  if (Object.keys(level.cages || {}).length) chips.push('⛓️ Gitter');
  if (Object.keys(level.iceCards || {}).length) chips.push('❄️ Eiskarten');
  if (Object.keys(level.jelly || {}).length) chips.push('🧊 Eis-Felder');
  return chips;
}

/* =========================================================
   CANDY CRUSH SAGA MAP (6 WELTEN · 30 LEVEL)
   ========================================================= */
function sagaMap() {
  clearGameLifecycle();
  if (!profile) return onboarding();
  const earnedStars = totalStarsEarned();
  const maxStars = LEVELS.length * 3;
  const positions = [24, 52, 76, 52, 24];

  const worldPillsHtml = CHAPTERS.map((ch) => {
    const firstLevel = ch.id * 5 + 1;
    const unlocked = progress.unlocked >= firstLevel;
    return `<button class="world-pill theme-${ch.theme} ${unlocked ? '' : 'locked'}" data-jump-chapter="${ch.id}" aria-label="Zu Welt ${ch.id + 1}: ${esc(ch.name)}">${ch.icon} ${ch.id + 1}</button>`;
  }).join('');

  const chaptersHtml = CHAPTERS.map((chapter) => {
    const chapterLevels = LEVELS.filter((l) => l.chapter === chapter.id);
    const chapterStars = chapterLevels.reduce((s, l) => s + (Number(progress.stars[l.id]) || 0), 0);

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

    return `<section class="saga-chapter theme-${chapter.theme}" id="chapter-${chapter.id}">
      <div class="chapter-banner">
        <div>
          <div class="eyebrow">WELT ${chapter.id + 1}</div>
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
        <div class="saga-title">6 Welten</div>
        <div class="saga-topbar-right">
          <div class="saga-star-bank">★ ${earnedStars}/${maxStars}</div>
          <button class="icon-btn saga-gear" data-saga-settings aria-label="Einstellungen">⚙️</button>
        </div>
      </div>
      <div class="world-jump-bar" aria-label="Welten-Auswahl">${worldPillsHtml}</div>
      <div class="saga-scroll">
        ${chaptersHtml}
      </div>
    </section>`,
    'map-screen'
  );

  app.querySelector('[data-saga-home]').onclick = home;
  app.querySelector('[data-saga-settings]').onclick = openSettings;
  app.querySelectorAll('[data-jump-chapter]').forEach((btn) => {
    btn.onclick = () => {
      const target = document.getElementById(`chapter-${btn.dataset.jumpChapter}`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  });
  app.querySelectorAll('[data-level-node]').forEach((btn) => {
    btn.onclick = () => {
      playSfx('select', settings);
      openLevelBrief(Number(btn.dataset.levelNode));
    };
  });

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
  const obstacleChips = obstacleChipsForLevel(level);

  document.querySelector('.level-brief-overlay')?.remove();
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="level-brief-overlay" data-brief-backdrop>
      <section class="level-brief-card theme-${chapter.theme}" role="dialog" aria-modal="true" aria-labelledby="brief-title">
        <button class="brief-close" data-brief-close aria-label="Schließen">×</button>
        <div class="brief-ribbon">LEVEL ${level.id}</div>
        <h2 id="brief-title">${esc(level.title)}</h2>
        <div class="brief-chapter">${chapter.icon} Welt ${chapter.id + 1} · ${esc(chapter.name)}</div>
        <div class="brief-stars">${renderStarsMarkup(earned, 'big-stars')}</div>

        <div class="brief-goal-box">
          <div class="brief-goal-label">DEIN ZIEL</div>
          ${
            level.goal.type === 'collect'
              ? `<div class="brief-collect-row">${Object.entries(level.goal.targets)
                  .map(([name, count]) => {
                    const idx = CHARACTERS.indexOf(name);
                    return `<div class="brief-collect-item"><span class="mini-sprite sprite-bg-${idx} char-${idx}" aria-hidden="true"></span><strong>${count}×</strong><span>${esc(name)}</span></div>`;
                  })
                  .join('')}</div>`
              : `<div class="brief-goal-main"><span>${goalIconBadge(level)}</span> <strong>${esc(goalSummaryText(level))}</strong></div>`
          }
          <div class="brief-learn-req">📚 Lern-Ziel: <strong>${QUIZ_GOAL_PER_LEVEL} richtige Grammatik-Aufgaben</strong> · jede richtige Antwort = +2 bis +3 Züge!</div>
          ${
            obstacleChips.length
              ? `<div class="brief-obstacles">${obstacleChips.map((c) => `<span>${c}</span>`).join('')}</div>`
              : ''
          }
        </div>

        <div class="brief-meta-row">
          <div><span>Start-Züge</span><strong>${level.id === 1 ? 5 : STARTER_MOVES}</strong></div>
          <div><span>Lern-Ziel</span><strong>${QUIZ_GOAL_PER_LEVEL} ✓</strong></div>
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
    playSfx('swap', settings);
    startLevel(level.id);
  };
}

/* =========================================================
   BOARD GENERATION & OBSTACLE LOGIC
   ========================================================= */
function randomFruit(palette = game?.characters ?? LEVELS[0].characters) {
  return palette[Math.floor(Math.random() * palette.length)];
}

function createBoard(palette, blockedList = [], concreteMap = {}, cages = [], iceCards = [], beams = new Set()) {
  const blockedSet = new Set(blockedList);

  for (let attempt = 0; attempt < 2500; attempt++) {
    const board = Array.from({ length: BOARD_SIZE }, (_, idx) => {
      if (blockedSet.has(idx)) return BLOCKED;
      if (concreteMap[idx] === 2) return CONCRETE_2;
      if (concreteMap[idx] === 1) return CONCRETE_1;
      return randomFruit(palette);
    });
    if (findMatches(board).size === 0 && hasLegalMove(board, cages, iceCards, beams)) return board;
  }

  // Deterministic fallback avoiding initial matches while respecting all blockers
  const board = Array.from({ length: BOARD_SIZE }, (_, idx) => {
    if (blockedSet.has(idx)) return BLOCKED;
    if (concreteMap[idx] === 2) return CONCRETE_2;
    if (concreteMap[idx] === 1) return CONCRETE_1;
    const r = Math.floor(idx / COLS);
    const c = idx % COLS;
    return palette[(r * 2 + c) % palette.length];
  });

  if (!hasLegalMove(board, cages, iceCards, beams)) {
    for (let r = 0; r < ROWS - 2; r++) {
      for (let c = 0; c < COLS - 1; c++) {
        const a = r * COLS + c;
        const b = (r + 1) * COLS + c;
        const d = (r + 2) * COLS + c;
        const e = (r + 1) * COLS + (c + 1);
        if (
          canSwapCell(b, board, cages, iceCards) &&
          canSwapCell(e, board, cages, iceCards) &&
          !hasBeamBetween(b, e, beams) &&
          !isBlocked(board[a]) &&
          !isConcrete(board[a]) &&
          !isBlocked(board[d]) &&
          !isConcrete(board[d])
        ) {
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

function reshufflePlayableBoard() {
  const movableIndices = [];
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (!isStationaryCell(i, game.board, game.cages, game.iceCards) && !isSpecial(game.board[i])) {
      movableIndices.push(i);
    }
  }

  for (let attempt = 0; attempt < 500; attempt++) {
    const candidate = [...game.board];
    for (const idx of movableIndices) {
      candidate[idx] = randomFruit(game.characters);
    }
    if (findMatches(candidate).size === 0 && hasLegalMove(candidate, game.cages, game.iceCards, game.beams)) {
      return candidate;
    }
  }

  const fallback = [...game.board];
  for (const idx of movableIndices) {
    fallback[idx] = randomFruit(game.characters);
  }
  return fallback;
}

function startLevel(levelId = progress.unlocked) {
  if (!profile) return onboarding();
  clearGameLifecycle();
  const session = activeSession;
  const levelConfig = getLevelConfig(levelId);
  const blockedSet = new Set(levelConfig.blocked || []);
  const concreteMap = levelConfig.concrete || {};

  const jelly = Array.from({ length: BOARD_SIZE }, (_, idx) =>
    blockedSet.has(idx) || concreteMap[idx] ? 0 : Number(levelConfig.jelly?.[idx]) || 0
  );
  const cages = Array.from({ length: BOARD_SIZE }, (_, idx) =>
    blockedSet.has(idx) || concreteMap[idx] ? 0 : Number(levelConfig.cages?.[idx]) || 0
  );
  const iceCards = Array.from({ length: BOARD_SIZE }, (_, idx) =>
    blockedSet.has(idx) || concreteMap[idx] || cages[idx] ? 0 : Number(levelConfig.iceCards?.[idx]) || 0
  );
  const beams = new Set((levelConfig.beams || []).map(([a, b]) => beamKey(a, b)));

  const collected = {};
  if (levelConfig.goal.type === 'collect') {
    for (const name of Object.keys(levelConfig.goal.targets)) collected[name] = 0;
  }

  const board = createBoard(levelConfig.characters, levelConfig.blocked || [], concreteMap, cages, iceCards, beams);

  game = {
    levelId: levelConfig.id,
    config: levelConfig,
    score: 0,
    moves: levelConfig.id === 1 ? 5 : STARTER_MOVES,
    quizCorrectInLevel: 0,
    board,
    characters: levelConfig.characters,
    jelly,
    cages,
    iceCards,
    beams,
    collected,
    selected: null,
    levelIntro: true,
    matchesSinceQuiz: 0,
    outcome: null, // null | 'won' | 'lost' | 'gate'
    earnedStars: 0,
    moveBonus: 0,
    locked: false,
    falling: new Set(),
    notice: `Starte mit ${levelConfig.id === 1 ? 5 : STARTER_MOVES} Zügen · löse Aufgaben für mehr Züge!`,
  };

  renderGame();
  scheduleLevelIntroDismiss(session);
}

/* =========================================================
   GOAL COUNTERS & HUD
   ========================================================= */
function remainingJellyCount(state = game) {
  return state ? state.jelly.reduce((c, v) => c + (v > 0 ? 1 : 0), 0) : 0;
}

function remainingConcreteCount(state = game) {
  return state ? state.board.reduce((c, v) => c + (isConcrete(v) ? 1 : 0), 0) : 0;
}

function remainingCageCount(state = game) {
  return state ? state.cages.reduce((c, v) => c + (v > 0 ? 1 : 0), 0) : 0;
}

function remainingIceCardCount(state = game) {
  return state ? state.iceCards.reduce((c, v) => c + (v > 0 ? 1 : 0), 0) : 0;
}

function remainingAllObstaclesCount(state = game) {
  return (
    remainingJellyCount(state) +
    remainingConcreteCount(state) +
    remainingCageCount(state) +
    remainingIceCardCount(state)
  );
}

function isGoalComplete(state = game) {
  if (!state) return false;
  const { goal } = state.config;
  if (goal.type === 'score') return state.score >= goal.target;
  if (goal.type === 'jelly') return remainingJellyCount(state) === 0;
  if (goal.type === 'concrete') return remainingConcreteCount(state) === 0;
  if (goal.type === 'cages') return remainingCageCount(state) === 0;
  if (goal.type === 'iceCards') return remainingIceCardCount(state) === 0;
  if (goal.type === 'obstacles') return remainingAllObstaclesCount(state) === 0;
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
    return `<div class="goal-chip ${done ? 'goal-done' : ''}"><span>🎯</span><strong>${state.score}/${goal.target}</strong></div>`;
  }
  if (goal.type === 'jelly') {
    const left = remainingJellyCount(state);
    return `<div class="goal-chip ${left === 0 ? 'goal-done' : ''}"><span>🧊</span><strong>${left === 0 ? '✓ Frei!' : `${left} Eis`}</strong></div>`;
  }
  if (goal.type === 'concrete') {
    const left = remainingConcreteCount(state);
    return `<div class="goal-chip ${left === 0 ? 'goal-done' : ''}"><span>🧱</span><strong>${left === 0 ? '✓ Frei!' : `${left} Beton`}</strong></div>`;
  }
  if (goal.type === 'cages') {
    const left = remainingCageCount(state);
    return `<div class="goal-chip ${left === 0 ? 'goal-done' : ''}"><span>⛓️</span><strong>${left === 0 ? '✓ Frei!' : `${left} Gitter`}</strong></div>`;
  }
  if (goal.type === 'iceCards') {
    const left = remainingIceCardCount(state);
    return `<div class="goal-chip ${left === 0 ? 'goal-done' : ''}"><span>❄️</span><strong>${left === 0 ? '✓ Frei!' : `${left} Eiskarten`}</strong></div>`;
  }
  if (goal.type === 'obstacles') {
    const chips = [];
    const c = remainingConcreteCount(state);
    const g = remainingCageCount(state);
    const ic = remainingIceCardCount(state);
    const j = remainingJellyCount(state);
    if (c > 0) chips.push(`<span class="goal-chip"><span>🧱</span><strong>${c}</strong></span>`);
    if (g > 0) chips.push(`<span class="goal-chip"><span>⛓️</span><strong>${g}</strong></span>`);
    if (ic > 0) chips.push(`<span class="goal-chip"><span>❄️</span><strong>${ic}</strong></span>`);
    if (j > 0) chips.push(`<span class="goal-chip"><span>🧊</span><strong>${j}</strong></span>`);
    if (!chips.length) return `<div class="goal-chip goal-done"><span>💥</span><strong>✓ Frei!</strong></div>`;
    return `<div class="goal-collect-hud">${chips.join('')}</div>`;
  }
  return `<div class="goal-collect-hud">${Object.entries(goal.targets)
    .map(([name, need]) => {
      const idx = CHARACTERS.indexOf(name);
      const left = Math.max(0, need - (state.collected[name] || 0));
      return `<span class="goal-chip ${left === 0 ? 'goal-done' : ''}"><span class="hud-sprite sprite-bg-${idx} char-${idx}" aria-hidden="true"></span><strong>${left === 0 ? '✓' : left}</strong></span>`;
    })
    .join('')}</div>`;
}

/* =========================================================
   VISUAL EFFECTS & JUICY ANIMATIONS
   ========================================================= */
function getFxLayer() {
  return app.querySelector('.fx-layer');
}

function tileCenterInFx(index) {
  const layer = getFxLayer();
  const tile = app.querySelector(`[data-tile="${index}"]`);
  if (!layer || !tile) return null;
  const lr = layer.getBoundingClientRect();
  const tr = tile.getBoundingClientRect();
  return { x: tr.left - lr.left + tr.width / 2, y: tr.top - lr.top + tr.height / 2, w: tr.width, h: tr.height };
}

function spawnBurst(indices, kind = 'match') {
  if (!settings.animations) return;
  const layer = getFxLayer();
  if (!layer) return;

  const palettes = {
    match: ['#ff6b81', '#ffd32a', '#2ed573', '#1e90ff', '#ffa502'],
    ice: ['#e0faff', '#7ee8fa', '#48dbfb', '#ffffff'],
    concrete: ['#b5b0a6', '#857f75', '#615b53', '#d6d1c7'],
    cage: ['#cfd8dc', '#78909c', '#ffd54f', '#eceff1'],
    special: ['#ffeaa7', '#fdcb6e', '#ff7675', '#ffffff'],
  };
  const colors = palettes[kind] || palettes.match;
  const perTile = indices.length > 8 ? 3 : 6;

  for (const idx of indices) {
    const pos = tileCenterInFx(idx);
    if (!pos) continue;
    for (let i = 0; i < perTile; i++) {
      const p = document.createElement('span');
      p.className = `fx-particle fx-${kind}`;
      const angle = (Math.PI * 2 * i) / perTile + (Math.random() - 0.5) * 0.6;
      const dist = 20 + Math.random() * 34;
      p.style.left = `${pos.x}px`;
      p.style.top = `${pos.y}px`;
      p.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
      p.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist)}px`);
      p.style.background = colors[i % colors.length];
      layer.appendChild(p);
      window.setTimeout(() => p.remove(), 580);
    }
  }
}

function spawnFloatText(index, text, tone = 'score') {
  if (!settings.animations) return;
  const layer = getFxLayer();
  const pos = tileCenterInFx(index);
  if (!layer || !pos) return;

  const el = document.createElement('span');
  el.className = `fx-float tone-${tone}`;
  el.textContent = text;
  el.style.left = `${pos.x}px`;
  el.style.top = `${pos.y}px`;
  layer.appendChild(el);
  window.setTimeout(() => el.remove(), 900);
}

function spawnComboCallout(text) {
  if (!settings.animations) return;
  const stage = app.querySelector('.board-stage');
  if (!stage) return;
  stage.querySelector('.combo-callout')?.remove();
  const el = document.createElement('div');
  el.className = 'combo-callout';
  el.textContent = text;
  stage.appendChild(el);
  window.setTimeout(() => el.remove(), 1050);
}

function spawnRocketFlash(index, axis) {
  if (!settings.animations) return;
  const layer = getFxLayer();
  const pos = tileCenterInFx(index);
  if (!layer || !pos) return;
  const el = document.createElement('div');
  el.className = `fx-beam fx-beam-${axis}`;
  if (axis === 'horizontal') {
    el.style.top = `${pos.y}px`;
  } else {
    el.style.left = `${pos.x}px`;
  }
  layer.appendChild(el);
  window.setTimeout(() => el.remove(), 460);
}

function triggerBoardShake() {
  if (!settings.animations) return;
  const board = app.querySelector('.gameboard');
  if (!board) return;
  board.classList.remove('board-shake');
  void board.offsetWidth;
  board.classList.add('board-shake');
  window.setTimeout(() => board.classList.remove('board-shake'), 320);
}

function spawnVictoryConfetti() {
  if (!settings.animations) return;
  const popup = app.querySelector('.moves-popup');
  if (!popup) return;
  const colors = ['#ff6b81', '#ffd32a', '#2ed573', '#1e90ff', '#a55eea', '#ff9f43'];
  for (let i = 0; i < 36; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${(Math.random() * 0.7).toFixed(2)}s`;
    piece.style.animationDuration = `${(1.8 + Math.random() * 1.4).toFixed(2)}s`;
    popup.appendChild(piece);
  }
}

/* =========================================================
   RENDER GAME SCREEN
   ========================================================= */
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
        ? `<div class="level-intro"><div class="level-banner theme-${chapter.theme}"><span>${chapter.icon} WELT ${chapter.id + 1} · ${esc(chapter.name.toUpperCase())}</span><strong>LEVEL ${cfg.id}</strong><small>${esc(cfg.title)} · ${esc(goalSummaryText(cfg))}</small></div></div>`
        : ''
    }<section class="match-area theme-${chapter.theme}">
      <div class="game-topbar">
        <button class="game-menu-button" data-menu-toggle aria-label="Spielmenü öffnen" aria-expanded="false"><span aria-hidden="true">☰</span></button>

        <div class="saga-hud-center" aria-label="Level-Ziel und Fortschritt">
          <div class="saga-hud-top">
            <span class="hud-level-tag">Lv. ${cfg.id}</span>
            ${renderGoalHud(game)}
            <span class="quiz-goal-pill ${game.quizCorrectInLevel >= QUIZ_GOAL_PER_LEVEL ? 'done' : ''}" title="Richtige Grammatik-Aufgaben in diesem Level">📚 ${Math.min(game.quizCorrectInLevel, QUIZ_GOAL_PER_LEVEL)}/${QUIZ_GOAL_PER_LEVEL}${game.quizCorrectInLevel >= QUIZ_GOAL_PER_LEVEL ? ' ✓' : ''}</span>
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

        <button class="moves-badge ${game.moves <= 2 ? 'moves-low' : ''}" data-moves-earn aria-label="Verbleibende Züge: ${game.moves}. Tippen für neue Züge durch Grammatik-Aufgaben.">
          <strong>${game.moves}</strong>
          <span>Züge</span>
        </button>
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
            <div><strong>📚 ${game.quizCorrectInLevel}/${QUIZ_GOAL_PER_LEVEL}</strong><span>Aufgaben</span></div>
          </div>
          <div class="menu-progress">🔥 Wissens-Serie: ${stats.streak} · Jede richtige Aufgabe gibt +2 bis +3 Züge!</div>
          <button class="menu-action menu-mix" data-menu-earn ${game.locked || game.outcome ? 'disabled' : ''}>📚 Aufgaben lösen → +Züge &amp; 🚀</button>
          <button class="menu-action" data-menu-shuffle ${game.locked || game.outcome ? 'disabled' : ''}>🔀 Mischen · Grammatik-Aufgabe</button>
          <button class="menu-action" data-menu-settings>⚙️ Einstellungen &amp; Lexikon</button>
          <button class="menu-action" data-menu-restart>↻ Level neu starten</button>
          <button class="menu-action" data-menu-map>🗺 Level-Karte (6 Welten)</button>
          <button class="menu-action" data-menu-home>← Übersicht</button>
        </nav>
      </div>

      ${
        game.outcome === 'won'
          ? `<div class="moves-popup">
              <section class="moves-popup-card victory-card" role="dialog" aria-modal="true" aria-labelledby="outcome-title">
                <div class="brief-ribbon">LEVEL ${cfg.id} GESCHAFFT!</div>
                <div class="victory-stars">${renderStarsMarkup(game.earnedStars, 'victory-star-row')}</div>
                <h2 id="outcome-title">Schlau &amp; zuckersüß!</h2>
                <p><strong>📚 ${game.quizCorrectInLevel} richtige Aufgaben</strong> · Endstand: <strong>⭐ ${game.score} Punkte</strong>${
                  game.moveBonus > 0 ? ` (inkl. +${game.moveBonus} Restzug-Bonus)` : ''
                }</p>
                <div class="moves-popup-actions">
                  ${
                    nextLevelExists
                      ? `<button class="primary" data-next-level>Weiter zu Level ${cfg.id + 1} →</button>`
                      : `<button class="primary" data-outcome-map>Alle 30 Level gemeistert! 🏆</button>`
                  }
                  <button class="quiet" data-outcome-replay>Nochmal spielen (für 3 ★)</button>
                  <button class="quiet" data-outcome-map>Zur Level-Karte</button>
                </div>
              </section>
            </div>`
          : game.outcome === 'gate'
            ? `<div class="moves-popup">
                <section class="moves-popup-card" role="dialog" aria-modal="true" aria-labelledby="outcome-title">
                  <div class="brief-ribbon">LERN-TOR · LEVEL ${cfg.id}</div>
                  <h2 id="outcome-title">Brett geschafft! 🏆</h2>
                  <p>Löse noch <strong>${Math.max(1, QUIZ_GOAL_PER_LEVEL - game.quizCorrectInLevel)} richtige Deutsch-Aufgabe${
                    QUIZ_GOAL_PER_LEVEL - game.quizCorrectInLevel === 1 ? '' : 'n'
                  }</strong>, um deine Sterne zu sichern und <strong>Level ${Math.min(LEVELS.length, cfg.id + 1)}</strong> freizuschalten!</p>
                  <div class="moves-popup-actions">
                    <button class="primary" data-unlock-quiz>📚 Abschluss-Aufgaben lösen →</button>
                    <button class="quiet" data-outcome-map>Zur Level-Karte</button>
                  </div>
                </section>
              </div>`
            : game.outcome === 'lost'
              ? `<div class="moves-popup">
                  <section class="moves-popup-card" role="dialog" aria-modal="true" aria-labelledby="outcome-title">
                    <div class="eyebrow">ZÜGE AUFGEBRAUCHT</div>
                    <h2 id="outcome-title">Hol dir neue Züge! ⚡</h2>
                    <p>Nur durch <strong>richtig gelöste Grammatik-Aufgaben</strong> kommst du weiter:<br><strong>+2 Züge</strong> pro richtiger Antwort (<strong>+3</strong> ab 3er-Serie) &amp; <strong>Gratis 🚀 Rakete</strong> bei 3/3!</p>
                    <div class="moves-popup-actions">
                      <button class="primary" data-rescue-quiz>📚 Grammatik-Runde starten → +Züge</button>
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
              const r = Math.floor(i / COLS);
              const c = i % COLS;
              const beamRight = c < COLS - 1 && hasBeamBetween(i, i + 1);
              const beamBottom = r < ROWS - 1 && hasBeamBetween(i, i + COLS);
              const beamMarkup = `${beamRight ? '<span class="beam beam-right" aria-hidden="true"></span>' : ''}${
                beamBottom ? '<span class="beam beam-bottom" aria-hidden="true"></span>' : ''
              }`;

              if (isBlocked(fruit)) {
                return `<div class="tile blocked" aria-hidden="true">${beamMarkup}</div>`;
              }

              if (isConcrete(fruit)) {
                const layer = fruit === CONCRETE_2 ? 2 : 1;
                return `<button class="tile concrete-tile concrete-${layer}" data-tile="${i}" aria-label="Betonblock (${layer}-fach) in Reihe ${r + 1}, Spalte ${c + 1}" ${game.locked ? 'disabled' : ''}><span class="concrete-slab" aria-hidden="true"><i></i></span>${beamMarkup}</button>`;
              }

              const sprite = CHARACTERS.indexOf(fruit);
              const isChest = fruit === CHEST;
              const jellyLayer = game.jelly[i] || 0;
              const cageLayer = game.cages[i] || 0;
              const iceCardLayer = game.iceCards[i] || 0;

              const labelParts = [
                isChest
                  ? 'Schatztruhe'
                  : fruit === ROCKET_H
                    ? 'Zeilenrakete'
                    : fruit === ROCKET_V
                      ? 'Spaltenrakete'
                      : CHARACTERS[sprite],
              ];
              if (cageLayer) labelParts.push(`im ${cageLayer}-fach Gitter (nicht vertauschbar)`);
              if (iceCardLayer) labelParts.push(`als ${iceCardLayer}-fach Eiskarte (nicht vertauschbar)`);
              if (jellyLayer) labelParts.push(`auf ${jellyLayer}-fach Eis`);

              const inner = isChest
                ? '<span class="treasure-chest" aria-hidden="true"><i></i></span>'
                : isRocket(fruit)
                  ? `<span class="rocket ${fruit === ROCKET_H ? 'rocket-horizontal' : 'rocket-vertical'}" aria-hidden="true"><i></i></span>`
                  : `<span class="character char-${sprite}" aria-hidden="true"></span>`;

              const overlayMarkup = `${
                cageLayer ? `<span class="cage-overlay cage-${cageLayer}" aria-hidden="true"></span>` : ''
              }${
                iceCardLayer
                  ? `<span class="icecard-overlay icecard-${iceCardLayer}" aria-hidden="true"><i>❄️</i></span>`
                  : ''
              }`;

              const classes = [
                'tile',
                sprite >= 0 ? `tile-char-${sprite}` : '',
                jellyLayer ? `jelly-${jellyLayer}` : '',
                cageLayer ? `has-cage` : '',
                iceCardLayer ? `has-icecard` : '',
                game.selected === i ? 'selected' : '',
                game.falling?.has(i) ? 'falling' : '',
                isChest ? 'chest-tile' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return `<button class="${classes}" data-tile="${i}" style="--fall-row:${r}" aria-label="${labelParts.join(' ')} in Reihe ${r + 1}, Spalte ${c + 1}" ${game.locked ? 'disabled' : ''}>${inner}${overlayMarkup}${beamMarkup}</button>`;
            })
            .join('')}
          <div class="fx-layer" aria-hidden="true"></div>
        </div>
      </div>
      <div class="game-bottombar">
        <div class="game-notice" aria-live="polite">${esc(note || game.notice || goalSummaryText(cfg))}</div>
        <button class="earn-moves-btn ${game.moves <= 2 && !game.outcome ? 'pulse-earn' : ''}" data-earn-moves ${game.locked || game.outcome ? 'disabled' : ''}>
          <span>📚</span>
          <strong>+Züge &amp; 🚀</strong>
        </button>
      </div>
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
  app.querySelector('[data-menu-settings]').onclick = () => {
    closeMenu();
    openSettings();
  };

  const launchEarnQuiz = () => {
    if (!game || game.locked || game.outcome) return;
    closeMenu();
    game.locked = true;
    startGrammarChallenge('earn');
  };

  app.querySelector('[data-earn-moves]')?.addEventListener('click', launchEarnQuiz);
  app.querySelector('[data-moves-earn]')?.addEventListener('click', launchEarnQuiz);
  app.querySelector('[data-menu-earn]')?.addEventListener('click', launchEarnQuiz);

  app.querySelector('[data-menu-shuffle]').onclick = () => {
    if (!game || game.locked || game.outcome) return;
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
    startGrammarChallenge('earn');
  });
  app.querySelector('[data-unlock-quiz]')?.addEventListener('click', () => {
    if (!game) return;
    game.locked = true;
    startGrammarChallenge('unlock');
  });

  if (game.outcome === 'won') {
    spawnVictoryConfetti();
  }

  attachBoardInput();
  if (!game.levelIntro && !game.locked && !game.outcome) {
    scheduleIdleHint();
  }
}

/* =========================================================
   INPUT HANDLING
   ========================================================= */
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

    if (!canSwapCell(start.index)) {
      rejectLockedTile(start.index);
      return;
    }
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

/* =========================================================
   MATCHING, DROPPING, OBSTACLE HITS & COMBOS
   ========================================================= */
function matchLines(board) {
  const lines = [];
  for (let r = 0; r < ROWS; r++) {
    let c = 0;
    while (c < COLS) {
      const start = c;
      const value = board[r * COLS + c];
      while (c < COLS && !isBlocked(value) && !isConcrete(value) && !isSpecial(value) && board[r * COLS + c] === value) c++;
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
      while (r < ROWS && !isBlocked(value) && !isConcrete(value) && !isSpecial(value) && board[r * COLS + c] === value) r++;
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
  const canPlace = (idx) => !game || (game.cages[idx] === 0 && game.iceCards[idx] === 0);

  const longLine = lines.find((line) => line.cells.length >= 5);
  if (longLine) {
    const idx =
      preferred !== null && longLine.cells.includes(preferred) && canPlace(preferred)
        ? preferred
        : longLine.cells.find(canPlace) ?? longLine.cells[Math.floor(longLine.cells.length / 2)];
    if (canPlace(idx)) return { index: idx, type: CHEST };
  }

  for (const horizontal of lines.filter((line) => line.axis === 'horizontal')) {
    for (const vertical of lines.filter((line) => line.axis === 'vertical')) {
      const cross = horizontal.cells.find((index) => vertical.cells.includes(index));
      const shape = new Set([...horizontal.cells, ...vertical.cells]);
      if (cross !== undefined && shape.size >= 5) {
        const idx = preferred !== null && shape.has(preferred) && canPlace(preferred) ? preferred : cross;
        if (canPlace(idx)) return { index: idx, type: CHEST };
      }
    }
  }

  const four = lines.find((line) => line.cells.length === 4);
  if (four) {
    const idx =
      preferred !== null && four.cells.includes(preferred) && canPlace(preferred)
        ? preferred
        : four.cells.find(canPlace) ?? four.cells[1];
    if (canPlace(idx)) return { index: idx, type: four.axis === 'horizontal' ? ROCKET_H : ROCKET_V };
  }
  return null;
}

function clearAndDrop(board, removable, falling) {
  for (let c = 0; c < COLS; c++) {
    const openRows = [];
    for (let r = ROWS - 1; r >= 0; r--) {
      const idx = r * COLS + c;
      if (!isStationaryCell(idx, board, game.cages, game.iceCards)) {
        openRows.push(r);
      }
    }

    let hadRemoval = false;
    const surviving = [];
    for (const r of openRows) {
      const idx = r * COLS + c;
      if (removable.has(idx)) {
        hadRemoval = true;
      } else {
        surviving.push({ fruit: board[idx], from: r });
      }
    }
    if (!hadRemoval) continue;

    let ptr = 0;
    for (const r of openRows) {
      const idx = r * COLS + c;
      if (ptr < surviving.length) {
        board[idx] = surviving[ptr].fruit;
        if (surviving[ptr].from !== r) falling.add(idx);
        ptr++;
      } else {
        board[idx] = randomFruit();
        falling.add(idx);
      }
    }
  }
}

function rocketClear(board, indices) {
  const clear = new Set(indices.filter((idx) => !isBlocked(board[idx])));
  const firedRockets = [];
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const index of [...clear]) {
      if (board[index] === ROCKET_H) {
        if (!firedRockets.some((r) => r.index === index)) firedRockets.push({ index, axis: 'horizontal' });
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
        if (!firedRockets.some((r) => r.index === index)) firedRockets.push({ index, axis: 'vertical' });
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
  return { clear, firedRockets };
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
  playSfx('win', settings);
  vibrate([40, 40, 80], settings);
}

async function resolveMatchSequence(
  initialMatches,
  initialSpecial = null,
  clearLabel = 'Match',
  session = activeSession,
  isDirectBlast = false
) {
  clearHintTimer();
  let pending = new Set([...initialMatches].filter((idx) => !isBlocked(game.board[idx])));
  let cascade = 0;
  let prevStars = computeStars(game.score, game.config.stars, false);

  if (initialSpecial) {
    if (game.jelly[initialSpecial.index] > 0) game.jelly[initialSpecial.index]--;
    const f = game.board[initialSpecial.index];
    if (game.collected && Object.prototype.hasOwnProperty.call(game.collected, f)) {
      game.collected[f]++;
    }
    game.board[initialSpecial.index] = initialSpecial.type;
    pending.delete(initialSpecial.index);
  }

  while (pending.size && cascade < 50) {
    if (session !== activeSession || !game) return;

    const removable = new Set();
    const concreteHits = [];
    const cageHits = [];
    const iceCardHits = [];
    const jellyHits = [];
    const directNormalMatches = [];

    for (const idx of pending) {
      const val = game.board[idx];
      if (isBlocked(val)) continue;

      if (isConcrete(val)) {
        concreteHits.push(idx);
        continue;
      }

      if (game.cages[idx] > 0) {
        cageHits.push(idx);
        continue;
      }

      if (game.iceCards[idx] > 0) {
        iceCardHits.push(idx);
        continue;
      }

      removable.add(idx);
      directNormalMatches.push(idx);
    }

    // Normal match splash: orthogonally adjacent Beton & Eiskarten take 1 hit!
    if (!isDirectBlast || cascade > 0) {
      const splashVisited = new Set();
      for (const idx of directNormalMatches) {
        for (const n of getOrthogonalNeighbors(idx)) {
          if (pending.has(n) || splashVisited.has(n)) continue;
          splashVisited.add(n);
          if (isConcrete(game.board[n])) {
            concreteHits.push(n);
          } else if (game.iceCards[n] > 0) {
            iceCardHits.push(n);
          }
        }
      }
    }

    const animTargets = [...removable];
    if (animTargets.length) {
      spawnBurst(animTargets, isDirectBlast && cascade === 0 ? 'special' : 'match');
      playSfx(isDirectBlast && cascade === 0 ? 'rocket' : 'match', settings, cascade);
      vibrate(cascade >= 1 ? [18, 20, 24] : 16, settings);
      await animateTiles(animTargets, 'match');
      if (session !== activeSession || !game) return;
    }

    // Apply effects to removable cells
    for (const idx of removable) {
      const fruit = game.board[idx];
      if (game.jelly[idx] > 0) {
        game.jelly[idx]--;
        jellyHits.push(idx);
      }
      if (game.collected && Object.prototype.hasOwnProperty.call(game.collected, fruit)) {
        game.collected[fruit]++;
      }
    }

    // Apply Beton hits
    for (const idx of concreteHits) {
      if (game.board[idx] === CONCRETE_2) {
        game.board[idx] = CONCRETE_1;
      } else if (game.board[idx] === CONCRETE_1) {
        game.board[idx] = randomFruit(); // temporary placeholder, immediately replaced by clearAndDrop
        removable.add(idx);
      }
    }

    // Apply Gitter hits
    for (const idx of cageHits) {
      if (game.cages[idx] > 0) game.cages[idx]--;
    }

    // Apply Eiskarte hits
    for (const idx of iceCardHits) {
      if (game.iceCards[idx] > 0) game.iceCards[idx]--;
    }

    if (concreteHits.length) {
      spawnBurst(concreteHits, 'concrete');
      playSfx('concrete', settings);
      triggerBoardShake();
    }
    if (cageHits.length) {
      spawnBurst(cageHits, 'cage');
      playSfx('cage', settings);
    }
    if (iceCardHits.length || jellyHits.length) {
      spawnBurst([...iceCardHits, ...jellyHits], 'ice');
      playSfx('ice', settings);
    }

    const cascadeMultiplier = 1 + cascade * 0.25;
    const rawPts =
      removable.size * 15 +
      jellyHits.length * 20 +
      concreteHits.length * 30 +
      cageHits.length * 25 +
      iceCardHits.length * 25;
    const pendingPoints = Math.max(15, Math.round(rawPts * cascadeMultiplier));
    game.score += pendingPoints;

    const nowStars = computeStars(game.score, game.config.stars, false);
    if (nowStars > prevStars) {
      playSfx('star', settings);
      prevStars = nowStars;
    }

    const anchorIdx = animTargets[0] ?? concreteHits[0] ?? cageHits[0] ?? iceCardHits[0];
    const falling = new Set();
    if (removable.size) {
      clearAndDrop(game.board, removable, falling);
    }
    game.falling = falling;

    const statusBits = [];
    if (concreteHits.length) statusBits.push('Beton geknackt!');
    if (cageHits.length) statusBits.push('Gitter gelöst!');
    if (iceCardHits.length) statusBits.push('Eiskarte aufgetaut!');
    if (jellyHits.length) statusBits.push('Eis geschmolzen!');

    game.notice = statusBits.length
      ? `${statusBits[0]} +${pendingPoints} Punkte`
      : `${cascade ? 'Kettenreaktion' : clearLabel}: +${pendingPoints} Punkte`;
    renderGame();

    if (anchorIdx !== undefined) {
      spawnFloatText(anchorIdx, `+${pendingPoints}`, cascade >= 1 ? 'combo' : 'score');
    }

    // Candy Crush Saga Combo Callouts!
    if (cascade === 1 || pending.size === 4) spawnComboCallout('Süß! ✦');
    else if (cascade === 2 || pending.size >= 5) spawnComboCallout('Köstlich! ✨');
    else if (cascade === 3) spawnComboCallout('Fantastisch! 🌟');
    else if (cascade >= 4) spawnComboCallout('Göttlich! 👑');

    await new Promise((resolve) => setTimeout(resolve, 520));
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
      if (game.jelly[special.index] > 0) game.jelly[special.index]--;
      const f = game.board[special.index];
      if (game.collected && Object.prototype.hasOwnProperty.call(game.collected, f)) {
        game.collected[f]++;
      }
      game.board[special.index] = special.type;
      pending.delete(special.index);
    }
    cascade++;
  }

  if (session !== activeSession || !game) return;

  if (isGoalComplete(game)) {
    if (game.quizCorrectInLevel >= QUIZ_GOAL_PER_LEVEL) {
      finishLevelWin();
      game.notice = `Level ${game.levelId} geschafft!`;
      renderGame();
      return;
    }
    game.outcome = 'gate';
    game.locked = true;
    const missing = QUIZ_GOAL_PER_LEVEL - game.quizCorrectInLevel;
    game.notice = `Brett geschafft! Noch ${missing} richtige Grammatik-Aufgabe${missing === 1 ? '' : 'n'} zum Weiterkommen!`;
    renderGame();
    return;
  }

  if (game.moves <= 0) {
    game.outcome = 'lost';
    game.locked = true;
    game.notice = 'Züge leer! Löse Grammatik-Aufgaben für neue Züge!';
    renderGame();
    return;
  }

  if (!hasLegalMove(game.board, game.cages, game.iceCards, game.beams)) {
    game.board = reshufflePlayableBoard();
    game.falling = new Set(
      game.board
        .map((_, idx) => (!isStationaryCell(idx, game.board, game.cages, game.iceCards) ? idx : -1))
        .filter((idx) => idx >= 0)
    );
    game.locked = false;
    game.notice = 'Kein Zug auf dem Brett – automatisch neu gemischt!';
    renderGame();
    return;
  }

  game.locked = false;
  game.notice = cascade ? `Tolle Kettenreaktion · ${cascade + 1}× Kombo!` : goalSummaryText(game.config);
  renderGame();
}

async function rejectLockedTile(index) {
  if (!game) return;
  const session = activeSession;
  playSfx('locked', settings);
  vibrate([15, 25, 15], settings);

  if (isConcrete(game.board[index])) {
    game.notice = 'Betonblock – daneben matchen, um ihn zu zerbrechen!';
  } else if (game.iceCards[index] > 0) {
    game.notice = 'Eiskarte ist eingefroren und lässt sich nicht vertauschen!';
  } else if (game.cages[index] > 0) {
    game.notice = 'Im Gitter gefangen – kombiniere Nachbarfiguren, um es zu lösen!';
  }
  const noticeEl = app.querySelector('.game-notice');
  if (noticeEl) noticeEl.textContent = game.notice;
  await animateTiles([index], 'locked');
  if (session !== activeSession || !game) return;
}

async function swap(i) {
  if (!game || game.moves <= 0 || game.locked || game.outcome || isBlocked(game.board[i])) return;
  const session = activeSession;
  clearHintTimer();

  if (!canSwapCell(i)) {
    game.selected = null;
    await rejectLockedTile(i);
    renderGame();
    return;
  }

  if (game.selected === null) {
    game.selected = i;
    playSfx('select', settings);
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

  if (!areNeighbors(a, b)) {
    playSfx('wrong', settings);
    game.notice = 'Das Feld liegt nicht direkt daneben.';
    await animateTiles([a, b], 'wrong');
    if (session !== activeSession || !game) return;
    renderGame();
    return;
  }

  if (hasBeamBetween(a, b)) {
    playSfx('locked', settings);
    vibrate([20, 25, 20], settings);
    game.notice = 'Ein Balken blockiert diesen Tausch!';
    await animateTiles([a, b], 'locked');
    if (session !== activeSession || !game) return;
    renderGame();
    return;
  }

  const first = game.board[a];
  const second = game.board[b];

  if (first === CHEST && second === CHEST) {
    game.moves--;
    game.locked = true;
    playSfx('chest', settings);
    triggerBoardShake();
    spawnComboCallout('Göttlich! 👑');
    game.notice = 'Schatztruhen-Kombo! Das ganze Spielfeld wird abgeräumt!';
    renderGame();
    await resolveMatchSequence(
      new Set(game.board.map((v, idx) => (!isBlocked(v) ? idx : -1)).filter((idx) => idx >= 0)),
      null,
      'Schatztruhen-Kombo',
      session,
      true
    );
    return;
  }

  if (first === CHEST || second === CHEST) {
    const target = first === CHEST ? second : first;
    const chestIndex = first === CHEST ? a : b;
    const targets = game.board.flatMap((value, index) =>
      !isBlocked(value) && !isConcrete(value) && (value === target || index === chestIndex) ? [index] : []
    );
    const { clear, firedRockets } = rocketClear(game.board, targets);
    game.moves--;
    game.locked = true;
    playSfx('chest', settings);
    spawnComboCallout('Fantastisch! 🌟');
    firedRockets.forEach((r) => spawnRocketFlash(r.index, r.axis));
    game.notice = 'Die Schatztruhe sammelt alle gleichen Figuren!';
    renderGame();
    await resolveMatchSequence(clear, null, 'Schatztruhe', session, true);
    return;
  }

  if (isRocket(first) || isRocket(second)) {
    const board = [...game.board];
    [board[a], board[b]] = [board[b], board[a]];

    let result;
    if (isRocket(first) && isRocket(second)) {
      const row = Math.floor(b / COLS);
      const col = b % COLS;
      const cross = [];
      for (let c = 0; c < COLS; c++) cross.push(row * COLS + c);
      for (let r = 0; r < ROWS; r++) cross.push(r * COLS + col);
      result = rocketClear(board, [a, b, ...cross]);
    } else {
      const rocketPos = isRocket(first) ? b : a;
      result = rocketClear(board, [rocketPos]);
    }

    game.locked = true;
    playSfx('rocket', settings);
    await animateTiles([a, b], 'swap');
    if (session !== activeSession || !game) return;
    game.board = board;
    game.moves--;
    game.notice = isRocket(first) && isRocket(second) ? 'Raketen-Kombo!' : 'Rakete gezündet!';
    renderGame();
    result.firedRockets.forEach((r) => spawnRocketFlash(r.index, r.axis));
    triggerBoardShake();
    await resolveMatchSequence(result.clear, null, 'Rakete', session, true);
    return;
  }

  const board = [...game.board];
  [board[a], board[b]] = [board[b], board[a]];
  const lines = matchLines(board);
  const matches = findMatches(board);

  if (!matches.size) {
    playSfx('wrong', settings);
    vibrate(14, settings);
    game.notice = 'Noch kein Dreier-Match – probier einen anderen Tausch.';
    await animateTiles([a, b], 'wrong');
    if (session !== activeSession || !game) return;
    renderGame();
    return;
  }

  const special = specialForMatch(lines, matches, b);
  game.locked = true;
  playSfx('swap', settings);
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
    session,
    false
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
    const horiz = Math.abs(dx) >= Math.abs(dy);
    const tiltSign = horiz ? Math.sign(dx || 1) : -Math.sign(dy || 1);
    const rotAxis = horiz ? 'rotateY' : 'rotateX';
    let frames;

    if (kind === 'match') {
      frames = [
        { transform: 'perspective(650px) translate3d(0,0,0) rotateX(0deg) rotateY(0deg) scale(1)', opacity: 1, filter: 'brightness(1)' },
        { transform: 'perspective(650px) translate3d(0,-4px,42px) rotateX(-16deg) rotateY(22deg) scale(1.22)', opacity: 1, filter: 'brightness(1.75)', offset: 0.42 },
        { transform: 'perspective(650px) translate3d(0,0,12px) rotateX(28deg) rotateY(170deg) scale(0.1)', opacity: 0, filter: 'brightness(2.1)' },
      ];
    } else if (kind === 'locked') {
      frames = [
        { transform: 'perspective(650px) translate3d(0,0,0) rotateY(0deg)' },
        { transform: 'perspective(650px) translate3d(-5px,0,10px) rotateY(-22deg)', offset: 0.22 },
        { transform: 'perspective(650px) translate3d(5px,0,10px) rotateY(22deg)', offset: 0.5 },
        { transform: 'perspective(650px) translate3d(-3px,0,4px) rotateY(-12deg)', offset: 0.76 },
        { transform: 'perspective(650px) translate3d(0,0,0) rotateY(0deg)' },
      ];
    } else if (kind === 'wrong') {
      frames = neighbors
        ? [
            { transform: 'perspective(650px) translate3d(0,0,0) rotateX(0deg) rotateY(0deg) scale(1)' },
            { transform: `perspective(650px) translate3d(${dx * 0.48}px,${dy * 0.48}px,${index === 0 ? 22 : -10}px) ${rotAxis}(${tiltSign * 22}deg) scale(${index === 0 ? 1.08 : 0.96})`, offset: 0.48 },
            { transform: `perspective(650px) translate3d(${dx * -0.08}px,${dy * -0.08}px,4px) ${rotAxis}(${-tiltSign * 8}deg) scale(0.98)`, offset: 0.78 },
            { transform: 'perspective(650px) translate3d(0,0,0) rotateX(0deg) rotateY(0deg) scale(1)' },
          ]
        : [
            { transform: 'perspective(650px) translate3d(0,0,0) rotateY(0deg)' },
            { transform: 'perspective(650px) translate3d(-6px,0,8px) rotateY(-18deg)', offset: 0.25 },
            { transform: 'perspective(650px) translate3d(6px,0,8px) rotateY(18deg)', offset: 0.7 },
            { transform: 'perspective(650px) translate3d(0,0,0) rotateY(0deg)' },
          ];
    } else {
      const zPeak = index === 0 ? 36 : -18;
      const scalePeak = index === 0 ? 1.12 : 0.92;
      frames = [
        { transform: 'perspective(700px) translate3d(0,0,0) rotateX(0deg) rotateY(0deg) scale(1)' },
        { transform: `perspective(700px) translate3d(${dx * 0.52}px,${dy * 0.52}px,${zPeak}px) ${rotAxis}(${tiltSign * 24}deg) scale(${scalePeak})`, offset: 0.5 },
        { transform: `perspective(700px) translate3d(${dx}px,${dy}px,0) rotateX(0deg) rotateY(0deg) scale(1)` },
      ];
    }

    return tile
      .animate(frames, {
        duration: kind === 'wrong' ? 380 : kind === 'locked' ? 320 : kind === 'match' ? 340 : 230,
        easing:
          kind === 'wrong' || kind === 'locked'
            ? 'cubic-bezier(.22,.85,.32,1)'
            : kind === 'match'
              ? 'cubic-bezier(.38,0,.78,1)'
              : 'cubic-bezier(.25,.8,.25,1)',
        fill: kind === 'swap' ? 'forwards' : 'none',
      })
      .finished.catch(() => {});
  });

  return Promise.all(motions);
}

function findHintMove(board, cages = [], iceCards = [], beams = new Set()) {
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (!canSwapCell(i, board, cages, iceCards)) continue;
    for (const j of [i + 1, i + COLS]) {
      if (j >= BOARD_SIZE || (j === i + 1 && Math.floor(i / COLS) !== Math.floor(j / COLS))) continue;
      if (!canSwapCell(j, board, cages, iceCards)) continue;
      if (hasBeamBetween(i, j, beams)) continue;
      if (isSpecial(board[i]) || isSpecial(board[j])) return [i, j];
      const swapped = [...board];
      [swapped[i], swapped[j]] = [swapped[j], swapped[i]];
      if (findMatches(swapped).size) return [i, j];
    }
  }
  return null;
}

function hasLegalMove(board, cages = [], iceCards = [], beams = new Set()) {
  return findHintMove(board, cages, iceCards, beams) !== null;
}

/* =========================================================
   QUIZ CHALLENGE
   ========================================================= */
function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestion(raw) {
  const correctText = raw.choices[raw.answer];
  if (raw.kind === 'truefalse') {
    return { ...raw, choices: [...raw.choices], answer: raw.answer };
  }
  const indexed = raw.choices.map((text, idx) => ({ text, isCorrect: idx === raw.answer }));
  const shuffled = shuffleArray(indexed);
  return {
    ...raw,
    choices: shuffled.map((x) => x.text),
    answer: shuffled.findIndex((x) => x.isCorrect),
    correctText,
  };
}

function pickQuizQuestions(band, count = 3, excludeSet = new Set()) {
  const historyKey = `dc-quiz-asked-${band}`;
  const allForBand = exercises.filter((item) => item.band === band);
  if (!allForBand.length) return [];

  const asked = new Set(readJson(historyKey, []));
  const unseen = shuffleArray(allForBand.filter((item) => !asked.has(item.q) && !excludeSet.has(item.q)));
  const selected = unseen.slice(0, count);

  if (selected.length < count) {
    writeJson(historyKey, []);
    const pickedSet = new Set([...excludeSet, ...selected.map((item) => item.q)]);
    const refill = shuffleArray(allForBand.filter((item) => !pickedSet.has(item.q)));
    selected.push(...refill.slice(0, count - selected.length));
  }

  return selected.map(prepareQuestion);
}

function spawnRewardPowerup() {
  if (!game) return null;
  const candidates = [];
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (!isStationaryCell(i, game.board, game.cages, game.iceCards) && !isSpecial(game.board[i])) {
      candidates.push(i);
    }
  }
  if (!candidates.length) return null;
  const idx = candidates[Math.floor(Math.random() * candidates.length)];
  const type = stats.streak >= 6 ? CHEST : Math.random() < 0.5 ? ROCKET_H : ROCKET_V;
  game.board[idx] = type;
  return { idx, type };
}

function startGrammarChallenge(mode) {
  if (!game || !profile) return Promise.resolve();
  clearHintTimer();
  const session = activeSession;
  const targetCorrect =
    mode === 'unlock'
      ? Math.max(1, QUIZ_GOAL_PER_LEVEL - game.quizCorrectInLevel)
      : mode === 'shuffle'
        ? 1
        : 3;
  const questions = pickQuizQuestions(profile.band, mode === 'unlock' ? targetCorrect : 3);

  if (!questions.length) {
    finishQuizReward({ mode, session, correctCount: 0, earnedMoves: 0, totalAsked: 0 });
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
    correctCount: 0,
    earnedMoves: 0,
    lastMovesGain: 0,
    lastPointsGain: 0,
    resolve: null,
  };

  return new Promise((resolve) => {
    state.resolve = resolve;
    renderGrammarChallenge(state);
  });
}

function finishQuizReward(state) {
  const { mode, session, correctCount, earnedMoves } = state;
  if (session !== activeSession || !game) return;

  if (mode === 'unlock') {
    if (game.quizCorrectInLevel >= QUIZ_GOAL_PER_LEVEL) {
      finishLevelWin();
      game.notice = `Level ${game.levelId} mit Grammatik-Power gemeistert!`;
    } else {
      game.outcome = 'gate';
      game.locked = true;
    }
    renderGame();
    return;
  }

  if (mode === 'matches') {
    game.matchesSinceQuiz = 0;
    if (earnedMoves > 0) game.moves += earnedMoves;
    const bonus = correctCount >= 3 ? spawnRewardPowerup() : null;
    if (bonus) {
      game.notice = `3/3 Perfekt! +${earnedMoves} Züge & gratis ${bonus.type === CHEST ? '💎 Schatztruhe' : '🚀 Rakete'}!`;
    } else if (earnedMoves > 0) {
      game.notice = `Bonus-Quiz: +${earnedMoves} Züge verdient!`;
    }
    renderGame();
    if (bonus) {
      spawnBurst([bonus.idx], 'special');
      spawnComboCallout(bonus.type === CHEST ? '💎 Schatztruhe!' : '🚀 Rakete!');
    }
    return;
  }

  if (mode === 'shuffle') {
    if (correctCount === 0) {
      game.locked = game.moves <= 0;
      game.notice = 'Zum Mischen brauchst du mindestens 1 richtige Antwort!';
      renderGame();
      return;
    }
    game.board = reshufflePlayableBoard();
    game.falling = new Set(
      game.board
        .map((_, idx) => (!isStationaryCell(idx, game.board, game.cages, game.iceCards) ? idx : -1))
        .filter((idx) => idx >= 0)
    );
    if (earnedMoves > 0) game.moves += earnedMoves;
    const bonus = correctCount >= 3 ? spawnRewardPowerup() : null;
    game.outcome = null;
    game.locked = false;
    game.notice = bonus
      ? `3/3 Perfekt! Neu gemischt, +${earnedMoves} Züge & ${bonus.type === CHEST ? '💎 Schatztruhe' : '🚀 Rakete'}!`
      : `Neu gemischt & +${earnedMoves} Züge verdient!`;
    renderGame();
    if (bonus) {
      spawnBurst([bonus.idx], 'special');
      spawnComboCallout(bonus.type === CHEST ? '💎 Schatztruhe!' : '🚀 Rakete!');
    }
    return;
  }

  // 'earn' mode: ONLY correct answers grant moves!
  if (earnedMoves === 0) {
    if (game.moves <= 0) {
      game.outcome = 'lost';
      game.locked = true;
      game.notice = '0 richtige Antworten – löse mindestens 1 Aufgabe für neue Züge!';
    } else {
      game.locked = false;
      game.notice = 'Keine neuen Züge – probier es gleich nochmal!';
    }
    renderGame();
    return;
  }

  game.moves += earnedMoves;
  game.outcome = null;
  game.locked = false;
  if (!hasLegalMove(game.board, game.cages, game.iceCards, game.beams)) {
    game.board = reshufflePlayableBoard();
  }
  const bonus = correctCount >= 3 ? spawnRewardPowerup() : null;
  playSfx(bonus ? 'chest' : 'star', settings);
  game.notice = bonus
    ? `3/3 Perfekt! +${earnedMoves} Züge & gratis ${bonus.type === CHEST ? '💎 Schatztruhe' : '🚀 Rakete'}!`
    : `+${earnedMoves} Züge durch Grammatik verdient!`;
  renderGame();
  if (bonus) {
    spawnBurst([bonus.idx], 'special');
    spawnComboCallout(bonus.type === CHEST ? '🎁 3/3 · Schatztruhe!' : '🎁 3/3 · Rakete!');
  }
}

function renderQuestionPrompt(item, state) {
  if (item.kind === 'fill' && item.q.includes('___')) {
    const parts = item.q.split('___');
    const filledWord = state.answered ? item.choices[state.chosenIndex] : '_____';
    const slotCls = state.answered
      ? state.wasCorrect
        ? 'gap-slot filled-good'
        : 'gap-slot filled-bad'
      : 'gap-slot';
    return `${esc(parts[0])}<span class="${slotCls}">${esc(filledWord)}</span>${esc(parts.slice(1).join('___'))}`;
  }
  return esc(item.q);
}

function kindBadgeLabel(kind) {
  if (kind === 'fill') return '🧩 SATZ-LÜCKE';
  if (kind === 'truefalse') return '⚡ RICHTIG ODER FALSCH?';
  if (kind === 'fix') return '🔍 FEHLER-DETEKTIV';
  return '🎯 GRAMMATIK-CHALLENGE';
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

  const isUnlock = state.mode === 'unlock';
  const remainingForUnlock = Math.max(0, QUIZ_GOAL_PER_LEVEL - game.quizCorrectInLevel);
  const modeTitle = isUnlock
    ? `🏆 LEVEL-TOR · NOCH ${remainingForUnlock} RICHTIG`
    : state.mode === 'shuffle'
      ? `🔀 MISCHEN & ZÜGE VERDIENEN`
      : `⚡ ZÜGE VERDIENEN · 3/3 = 🚀`;

  const streakBadge =
    stats.streak >= 3
      ? `<span class="quiz-streak-pill hot">🔥 ${stats.streak}er-Serie · +3 Züge!</span>`
      : stats.streak > 0
        ? `<span class="quiz-streak-pill">🔥 Serie: ${stats.streak}</span>`
        : `<span class="quiz-streak-pill">+2 Züge / richtig</span>`;

  const progressDots = isUnlock
    ? `<div class="quiz-progress-text">Lern-Ziel: <strong>${Math.min(game.quizCorrectInLevel, QUIZ_GOAL_PER_LEVEL)} / ${QUIZ_GOAL_PER_LEVEL} ✓</strong></div>`
    : `<div class="quiz-dots">${state.questions
        .map((_, idx) => {
          const cls = idx < state.index ? 'done' : idx === state.index ? 'active' : '';
          return `<span class="q-dot ${cls}"></span>`;
        })
        .join('')} <small>Frage ${state.index + 1}/${state.questions.length}</small></div>`;

  const isTrueFalse = item.kind === 'truefalse';
  const doneRound = isUnlock
    ? remainingForUnlock === 0
    : state.index === state.questions.length - 1;

  overlay.innerHTML = `<section class="grammar-dialog" role="dialog" aria-modal="true" aria-labelledby="grammar-title">
    <div class="grammar-dialog-inner">
      <div class="quiz-top-strip">
        <span class="quiz-mode-chip">${esc(modeTitle)}</span>
        ${streakBadge}
      </div>

      <div class="challenge-progress">
        ${progressDots}
        <span class="quiz-topic-chip">${kindBadgeLabel(item.kind)} · ${esc(item.topic)}</span>
      </div>

      <h2 id="grammar-title" class="quiz-prompt">${renderQuestionPrompt(item, state)}</h2>

      <div class="answers ${isTrueFalse ? 'answers-tf' : ''}">
        ${item.choices
          .map((choice, index) => {
            let cls = 'answer';
            if (isTrueFalse) cls += index === 0 ? ' tf-true' : ' tf-false';
            if (state.answered) {
              if (index === item.answer) cls += ' correct';
              else if (index === state.chosenIndex) cls += ' wrong';
            }
            const prefix = isTrueFalse ? (index === 0 ? '✓ ' : '✗ ') : '';
            return `<button class="${cls}" data-challenge-answer="${index}" ${state.answered ? 'disabled' : ''}>${prefix}${esc(choice)}</button>`;
          })
          .join('')}
      </div>

      ${
        state.answered
          ? `<div class="explain ${state.wasCorrect ? 'good' : 'bad'}">
              <strong>${
                state.wasCorrect
                  ? `Super richtig! +${state.lastPointsGain} Punkte${
                      !isUnlock ? ` · +${state.lastMovesGain} Züge` : ' · Lern-Ziel +1 ✓'
                    }`
                  : `Noch nicht ganz – richtig ist: „${esc(item.choices[item.answer])}“`
              }</strong>
              <p>${esc(item.why)}</p>
            </div>
            <button class="primary challenge-next" data-challenge-next>${
              doneRound
                ? isUnlock
                  ? 'Level abschließen 🏆'
                  : state.earnedMoves > 0
                    ? `Weiter (+${state.earnedMoves} Züge) →`
                    : 'Zurück zum Spiel →'
                : 'Nächste Aufgabe →'
            }</button>`
          : ''
      }

      ${
        isUnlock
          ? `<button class="quiet quiz-abort" data-quiz-abort>Abbrechen &amp; zur Level-Karte</button>`
          : ''
      }
    </div>
  </section>`;

  overlay.querySelector('[data-quiz-abort]')?.addEventListener('click', () => {
    overlay.remove();
    state.resolve();
    sagaMap();
  });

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

        if (correct) {
          const movesGain = stats.streak >= 3 ? 3 : 2;
          const ptsGain = stats.streak >= 3 ? 35 : 25;
          state.correctCount++;
          state.earnedMoves += movesGain;
          state.lastMovesGain = movesGain;
          state.lastPointsGain = ptsGain;
          game.quizCorrectInLevel++;
          game.score += ptsGain;
          playSfx('star', settings);
          vibrate(22, settings);
        } else {
          state.lastMovesGain = 0;
          state.lastPointsGain = 0;
          playSfx('wrong', settings);
          vibrate([15, 25, 15], settings);
          // In unlock mode, wrong answers do not count — append a fresh question so player must solve required tasks!
          if (isUnlock) {
            const seenInRound = new Set(state.questions.map((q) => q.q));
            const extra = pickQuizQuestions(profile.band, 1, seenInRound);
            if (extra.length) state.questions.push(extra[0]);
          }
        }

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
      if (!doneRound && state.index < state.questions.length - 1) {
        state.index++;
        state.answered = false;
        state.chosenIndex = null;
        renderGrammarChallenge(state);
        return;
      }
      overlay.remove();
      finishQuizReward(state);
      state.resolve();
    };
    nextBtn.focus();
  }
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const settingsEl = document.querySelector('[data-settings-backdrop]');
  if (settingsEl) {
    settingsEl.remove();
    return;
  }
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

applySettingsToDom();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              newWorker.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });
      })
      .catch(() => {});
  });
}

profile ? home() : onboarding();
