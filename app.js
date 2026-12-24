/* =========================================================================
   Science & EVS Playground — Class 4 (Modular Chapter Architecture)
   CBSE / NCERT aligned • Dynamic randomized quizzes • Interactive Science Lab
   ========================================================================= */

const STORE_KEY = 'science_playground_c4_v1';
const DEFAULT_KID_NAME = 'Vidvaan';
const DIFF_LABELS = { easy: 'Easy', medium: 'Moderate', challenge: 'Hard' };

const CHAPTERS = window.SCIENCE_CHAPTERS || [];

function defaultState() {
  const topics = {};
  CHAPTERS.forEach(ch => { topics[ch.id] = { answered: 0, correct: 0 }; });
  return {
    profileSet: false,
    kidName: DEFAULT_KID_NAME,
    avatar: '🦁',
    sound: true,
    stars: 0,
    streak: 0,
    bestStreak: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    topics,
    history: [],
    missedBank: []
  };
}

let state = loadState();
let homeDiff = 'easy';
let homeCount = 10;

let quiz = {
  topic: 'mixed',
  diff: 'easy',
  questions: [],
  idx: 0,
  score: 0,
  sessionStreak: 0,
  sessionBestStreak: 0,
  wrongQuestions: [],
  answered: false,
  isRetry: false
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const mergedTopics = defaultState().topics;
    Object.entries(parsed.topics || {}).forEach(([k, v]) => { mergedTopics[k] = v; });
    return { ...defaultState(), ...parsed, topics: mergedTopics };
  } catch (_) {
    return defaultState();
  }
}

function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
}

const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function normText(s) {
  return String(s || '').trim().toLowerCase().replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ');
}

function answersMatch(userRaw, q) {
  const u = normText(userRaw);
  if (!u) return false;
  if (u === normText(q.answer)) return true;
  if (Array.isArray(q.altAnswers) && q.altAnswers.some(a => normText(a) === u)) return true;
  return false;
}

// ───────────────────── SOUND & CONFETTI ─────────────────────
let audioCtx = null;
function playTone(type) {
  if (!state.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const notes = type === 'ok' ? [523.25, 659.25, 783.99] : type === 'fanfare' ? [523.25, 659.25, 783.99, 1046.5] : [250, 200];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type === 'no' ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.26);
    });
  } catch (_) {}
}

function toggleSound() {
  state.sound = !state.sound;
  saveState();
  document.getElementById('soundToggleBtn').textContent = state.sound ? '🔊' : '🔇';
}

function launchConfetti(burst = 45) {
  const cv = document.getElementById('confettiCanvas');
  if (!cv) return;
  cv.width = window.innerWidth;
  cv.height = window.innerHeight;
  const ctx = cv.getContext('2d');
  const colors = ['#0d9488', '#10b981', '#f59e0b', '#0284c7', '#f43f5e', '#fde047'];
  const pieces = Array.from({ length: burst }, () => ({
    x: Math.random() * cv.width, y: -10 - Math.random() * 50,
    w: 7 + Math.random() * 7, h: 5 + Math.random() * 5,
    vx: -2 + Math.random() * 4, vy: 3 + Math.random() * 4.5,
    rot: Math.random() * 360, vr: -6 + Math.random() * 12,
    c: pick(colors), life: 85 + Math.random() * 40
  }));
  let frame = 0;
  function tick() {
    frame++;
    ctx.clearRect(0, 0, cv.width, cv.height);
    pieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.rot += p.vr; p.life--;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 30));
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
    });
    if (frame < 130 && pieces.some(p => p.life > 0)) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, cv.width, cv.height);
  }
  requestAnimationFrame(tick);
}

// ───────────────────── CHAPTER BANK BUILDER ─────────────────────
function getChapterById(id) {
  return CHAPTERS.find(c => c.id === id);
}

function buildQuestionPool(chapterId, diff) {
  let raw = [];
  if (chapterId === 'mixed') {
    CHAPTERS.forEach(ch => {
      ch.questions.forEach(q => raw.push({ ...q, topic: ch.id, topicTitle: ch.title, labTarget: ch.labTarget }));
    });
  } else {
    const ch = getChapterById(chapterId);
    if (ch) {
      ch.questions.forEach(q => raw.push({ ...q, topic: ch.id, topicTitle: ch.title, labTarget: ch.labTarget }));
    }
  }
  const exact = raw.filter(q => q.diff === diff);
  const others = raw.filter(q => q.diff !== diff);
  return { exact, others };
}

function generateQuestionSet(chapterId, diff, count) {
  const { exact, others } = buildQuestionPool(chapterId, diff);
  const chosen = [...shuffle(exact)];
  if (chosen.length < count) {
    chosen.push(...shuffle(others).slice(0, count - chosen.length));
  }
  return shuffle(chosen.slice(0, count)).map(q => ({
    ...q,
    options: q.format === 'mcq' && Array.isArray(q.options) ? (q.options.length === 2 ? q.options : shuffle(q.options)) : []
  }));
}

// ───────────────────── HOME & CHAPTER CARDS ─────────────────────
function renderChapterCards() {
  const grid = document.getElementById('chapterGrid');
  const cardsHtml = CHAPTERS.map(ch => {
    const info = state.topics[ch.id] || { answered: 0, correct: 0 };
    const accTxt = info.answered ? `Accuracy: ${Math.round((info.correct / info.answered) * 100)}% (${info.correct}/${info.answered})` : 'Not played yet';
    return `<div class="topic-card" style="border-top-color:${ch.color};">
      <div class="topic-icon">${ch.icon}</div>
      <h3>${ch.title}</h3>
      <p>${ch.shortDesc}</p>
      <div class="topic-meta">${accTxt}</div>
      <div class="topic-btns">
        <button type="button" class="btn ${ch.btnClass}" onclick="launchChapter('${ch.id}')">Practice</button>
        <button type="button" class="btn btn-ghost" onclick="openLab('${ch.labTarget}')">Science Lab</button>
      </div>
    </div>`;
  }).join('');

  const missedCount = (state.missedBank || []).length;
  const mixCard = `<div class="topic-card" style="border-top-color:#10b981;">
    <div class="topic-icon">🎲</div>
    <h3>Mixed EVS Quiz</h3>
    <p>A fun surprise mix from all ${CHAPTERS.length} chapters — fresh shuffled questions every time!</p>
    <div class="topic-meta">Mistake Bank: ${missedCount}</div>
    <div class="topic-btns">
      <button type="button" class="btn btn-mix" onclick="launchChapter('mixed')">Start Mix</button>
      <button type="button" class="btn btn-ghost" ${missedCount === 0 ? 'disabled' : ''} onclick="startMistakeRetry()">Retry Mistakes</button>
    </div>
  </div>`;

  grid.innerHTML = cardsHtml + mixCard;

  // Populate Worksheet chapter selector dynamically
  const wsSel = document.getElementById('wsTopic');
  if (wsSel && !wsSel.dataset.ready) {
    wsSel.innerHTML = `<option value="mixed">Mixed (All Chapters)</option>` +
      CHAPTERS.map(ch => `<option value="${ch.id}">${ch.icon} ${ch.title}</option>`).join('');
    wsSel.dataset.ready = '1';
  }
}

function updateQuickQuizBtnLabel() {
  const btn = document.getElementById('homeQuickQuizBtn');
  if (btn) btn.textContent = `🚀 Quick ${homeCount}-Q ${DIFF_LABELS[homeDiff] || homeDiff} Quiz`;
}

// ───────────────────── NAVIGATION & PROFILE ─────────────────────
function switchView(view) {
  if (view === 'quiz' && (!quiz.questions || quiz.questions.length === 0)) {
    quiz = {
      topic: 'mixed', diff: homeDiff,
      questions: generateQuestionSet('mixed', homeDiff, homeCount),
      idx: 0, score: 0, sessionStreak: 0, sessionBestStreak: 0, wrongQuestions: [], answered: false, isRetry: false
    };
    document.getElementById('quizCard').classList.remove('hidden');
    document.getElementById('quizResultCard').classList.add('hidden');
    document.getElementById('quizTopicBadge').textContent = '🎲 Mixed Quiz';
    syncQuizDiffChips();
    renderCurrentQuestion();
  }
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.toggle('active', t.dataset.view === view));
  const el = document.getElementById(`view-${view}`);
  if (el) el.classList.add('active');
  window.scrollTo({ top: 0 });
  if (view === 'home') refreshHeaderAndHome();
  if (view === 'progress') renderProgress();
  if (view === 'worksheet' && !document.getElementById('worksheetSheet').innerHTML.trim()) generateWorksheet();
}

function openLab(labName) {
  switchView('learn');
  switchLab(labName);
}

function switchLab(labName) {
  document.querySelectorAll('.lab-tab').forEach(t => t.classList.toggle('active', t.dataset.lab === labName));
  document.querySelectorAll('.lab-panel').forEach(p => p.classList.toggle('active', p.id === `lab-${labName}`));
}

function openWelcomeModal() {
  document.getElementById('kidNameInput').value = state.kidName || DEFAULT_KID_NAME;
  document.querySelectorAll('.avatar-btn').forEach(b => b.classList.toggle('selected', b.dataset.avatar === state.avatar));
  document.getElementById('welcomeModal').classList.remove('hidden');
  setTimeout(() => document.getElementById('kidNameInput').focus(), 40);
}

function refreshHeaderAndHome() {
  const name = state.kidName || DEFAULT_KID_NAME;
  document.getElementById('hdrKidName').textContent = name;
  document.getElementById('hdrAvatar').textContent = state.avatar;
  document.getElementById('heroAvatar').textContent = state.avatar;
  document.getElementById('hdrStars').textContent = state.stars;
  document.getElementById('hdrStreak').textContent = state.streak;
  document.getElementById('heroGreeting').textContent = `Hi ${name}! Ready to discover Science? 🚀`;
  document.getElementById('progHeading').textContent = `🏆 ${name}'s Science Badges & Progress`;
  document.getElementById('soundToggleBtn').textContent = state.sound ? '🔊' : '🔇';
  renderChapterCards();
  updateQuickQuizBtnLabel();
}

// ───────────────────── LAB 1: FRICTION CAR RACE ─────────────────────
const SURFACES = {
  ice: { label: 'Smooth Ice', friction: 'Very LOW friction', factor: 0.96, note: 'Ice is super slippery — very little friction slows the car down, so it zooms FAR!' },
  wood: { label: 'Wood Floor', friction: 'LOW–MEDIUM friction', factor: 0.72, note: 'Smooth wood gives gentle friction, so the car travels a nice medium distance.' },
  grass: { label: 'Grass Field', friction: 'HIGH friction', factor: 0.44, note: 'Blades of grass rub against the wheels, creating high friction and slowing the car quickly!' },
  sand: { label: 'Sandpaper', friction: 'VERY HIGH friction', factor: 0.24, note: 'Sandpaper is very rough — strong friction resists motion and stops the car fastest!' }
};
let curSurface = 'ice';

function setSurface(s) {
  curSurface = s;
  document.querySelectorAll('#surfaceChips .chip').forEach(b => b.classList.toggle('active', b.dataset.surf === s));
  const track = document.getElementById('trackSurface');
  track.className = `track-surface surf-${s}`;
  resetToyCar();
}

function resetToyCar() {
  document.getElementById('toyCar').style.left = '16px';
  document.getElementById('frictionResult').innerHTML = `Surface: <strong>${SURFACES[curSurface].label}</strong> (${SURFACES[curSurface].friction}). Click <strong>Push the Car!</strong>`;
}

const frictionScores = { ice: 0, wood: 0, grass: 0, sand: 0 };
function renderFrictionBars() {
  const el = document.getElementById('frictionBars');
  if (!el) return;
  const cols = { ice: '#0284c7', wood: '#d97706', grass: '#16a34a', sand: '#ea580c' };
  const names = { ice: '🧊 Smooth Ice', wood: '🪵 Wood Floor', grass: '🌿 Grass', sand: '🏖️ Sandpaper' };
  el.innerHTML = Object.keys(SURFACES).map(k => `
    <div class="race-row">
      <span>${names[k]}</span>
      <div class="race-track"><div class="race-fill" style="width:${frictionScores[k]}%; background:${cols[k]};"></div></div>
      <span>${frictionScores[k] ? frictionScores[k] + ' cm' : '—'}</span>
    </div>`).join('');
}

function pushToyCar() {
  const push = Number(document.getElementById('pushStrength').value);
  const info = SURFACES[curSurface];
  const distPct = Math.min(92, Math.max(8, Math.round(push * 10 * info.factor)));
  frictionScores[curSurface] = Math.max(frictionScores[curSurface], distPct);
  const trackW = document.getElementById('trackSurface').clientWidth || 700;
  const maxLeft = Math.max(40, trackW - 76);
  const targetPx = Math.round(16 + (distPct / 100) * (maxLeft - 16));
  const car = document.getElementById('toyCar');
  car.style.left = '16px';
  requestAnimationFrame(() => {
    setTimeout(() => { car.style.left = `${targetPx}px`; }, 40);
  });
  document.getElementById('frictionResult').innerHTML =
    `Distance: <strong>${distPct} cm</strong> on <strong>${info.label}</strong> (${info.friction}) with Push <strong>${push}/10</strong>!<br>${info.note}`;
  renderFrictionBars();
  playTone('ok');
}

// Interactive Magnet Flip & Float/Sink
let magnetSamePole = false;
function flipTestMagnet() {
  magnetSamePole = !magnetSamePole;
  const play = document.getElementById('magnetPlay');
  const right = document.getElementById('magRight');
  const eff = document.getElementById('magEffect');
  const cap = document.getElementById('magCaption');
  if (magnetSamePole) {
    right.innerHTML = '<span class="m-n">N</span><span class="m-s">S</span>';
    play.className = 'magnet-play mag-repel';
    eff.textContent = '💥';
    cap.innerHTML = 'Like poles (<strong>N–N</strong>) face each other → <strong>REPEL (Push Apart)!</strong>';
    playTone('no');
  } else {
    right.innerHTML = '<span class="m-s">S</span><span class="m-n">N</span>';
    play.className = 'magnet-play mag-attract';
    eff.textContent = '🤝';
    cap.innerHTML = 'Unlike poles (<strong>N–S</strong>) face each other → <strong>ATTRACT (Pull Together)!</strong>';
    playTone('ok');
  }
}

const FLOAT_ITEMS = {
  wood: { ico: '🪵', floats: true, note: 'Wood FLOATS — buoyant push holds it up!' },
  stone: { ico: '🪨', floats: false, note: 'Stone SINKS — heavier than the water it pushes aside!' },
  duck: { ico: '🦆', floats: true, note: 'Rubber duck FLOATS — full of light air inside!' },
  coin: { ico: '🪙', floats: false, note: 'Metal coin SINKS — gravity pulls it straight down!' },
  ship: { ico: '🚢', floats: true, note: 'Ship FLOATS — wide hollow shape creates HUGE buoyant force!' }
};
function testFloat(key) {
  const it = FLOAT_ITEMS[key];
  const obj = document.getElementById('waterObj');
  const lbl = document.getElementById('waterLbl');
  obj.textContent = it.ico;
  obj.classList.toggle('sink', !it.floats);
  lbl.textContent = it.note;
  playTone(it.floats ? 'ok' : 'no');
}

// Mini Sort Game: Renewable vs Non-Renewable
const SORT_BANK = [
  { label: '☀️ Sunlight', isRenew: true, why: 'The Sun shines every day — never runs out!' },
  { label: '🪨 Coal', isRenew: false, why: 'Coal takes millions of years to form underground.' },
  { label: '💨 Wind', isRenew: true, why: 'Moving air is clean and always available!' },
  { label: '⛽ Petrol', isRenew: false, why: 'Petrol is a limited fossil fuel that causes smoke.' },
  { label: '💧 Flowing Water', isRenew: true, why: 'Rivers keep flowing via the water cycle!' },
  { label: '🔥 LPG / Natural Gas', isRenew: false, why: 'Limited underground fuel — save it!' },
  { label: '🍎 Food / Crops', isRenew: true, why: 'Plants grow again every season!' },
  { label: '🔋 Single-Use Battery', isRenew: false, why: 'Runs out once used — rechargeable is better!' }
];
let sortIdx = 0; let sortRight = 0; let sortTotal = 0;
function renderSortPrompt() {
  document.getElementById('sortPrompt').textContent = SORT_BANK[sortIdx % SORT_BANK.length].label;
  document.getElementById('sortScoreBadge').textContent = `Score: ${sortRight} / ${sortTotal}`;
}
function answerSortGame(pickRenew) {
  const cur = SORT_BANK[sortIdx % SORT_BANK.length];
  sortTotal++;
  const ok = pickRenew === cur.isRenew;
  if (ok) { sortRight++; playTone('ok'); } else { playTone('no'); }
  document.getElementById('sortFeedback').innerHTML = ok
    ? `✅ <strong>Correct!</strong> ${cur.why}`
    : `❌ Not quite — ${cur.label} is <strong>${cur.isRenew ? 'Renewable' : 'Non-Renewable'}</strong>. ${cur.why}`;
  sortIdx++;
  renderSortPrompt();
}

// Flip-to-Reveal Quick Note Cards
const FLIP_CARDS = [
  { q: 'Why do car tyres have grooves?', a: 'Grooves increase friction so tyres grip the road and don’t slip!' },
  { q: 'What is the difference between Contact & Non-Contact force?', a: 'Contact forces need touching (Friction, Muscular); Non-contact work from a distance (Gravity, Magnetic)!' },
  { q: 'Why does a giant metal ship float?', a: 'Its wide hollow shape pushes lots of water aside, creating strong buoyant force upward!' },
  { q: 'What is the Golden Rule of Energy?', a: 'Energy cannot be created or destroyed — it only changes from one form to another!' },
  { q: 'What energy change happens in a TV?', a: 'Electrical energy changes into Light (pictures) and Sound (audio)!' },
  { q: 'Why are Solar & Wind better than Coal?', a: 'They are clean, renewable (never run out), and do not pollute the air!' }
];
function buildFlipCards() {
  const el = document.getElementById('flipCardsGrid');
  if (!el) return;
  el.innerHTML = FLIP_CARDS.map((c, i) => `
    <div class="flip-card" id="fcard${i}" onclick="toggleFlipCard(${i})">
      <div class="fc-body">${c.q}</div>
      <small>Tap to reveal answer 👆</small>
    </div>`).join('');
}
function toggleFlipCard(i) {
  const el = document.getElementById(`fcard${i}`);
  const isFlipped = el.classList.toggle('flipped');
  el.querySelector('.fc-body').textContent = isFlipped ? FLIP_CARDS[i].a : FLIP_CARDS[i].q;
  el.querySelector('small').textContent = isFlipped ? 'Tap to hide ↺' : 'Tap to reveal answer 👆';
  playTone('ok');
}

// ───────────────────── LAB 2: FORCE TYPES EXPLORER ─────────────────────
const FORCE_DEMOS = [
  { id: 'muscular', icon: '💪', title: 'Muscular Force', desc: 'Used when our muscles push, pull, lift, or kick! Examples: kicking a football, lifting a school bag, cycling.', svg: '<div style="font-size:74px;">⚽💪</div>' },
  { id: 'gravity', icon: '🍎', title: 'Gravitational Force', desc: 'Earth pulls every object downward toward its centre! Examples: falling apples, rain falling, jumping and landing back down.', svg: '<div style="font-size:74px;">🍎⬇️</div>' },
  { id: 'friction', icon: '🛞', title: 'Frictional Force', desc: 'Acts between two touching surfaces to slow down motion! Rough surfaces = MORE friction; smooth surfaces = LESS friction.', svg: '<div style="font-size:74px;">🚲🛑</div>' },
  { id: 'magnet', icon: '🧲', title: 'Magnetic Force', desc: 'Acts WITHOUT touching! Magnets pull iron & steel. Unlike poles (N–S) attract; like poles (N–N / S–S) repel!', svg: '<div style="font-size:74px;">🧲📎</div>' },
  { id: 'elastic', icon: '🏹', title: 'Elastic Force', desc: 'Stretched or squeezed objects snap back to their shape! Examples: rubber band, trampoline, bow & arrow, springs.', svg: '<div style="font-size:74px;">🏹🎯</div>' },
  { id: 'buoyant', icon: '🚢', title: 'Buoyant Force', desc: 'The upward push of water that helps objects float! Examples: wooden boats, giant ships, rubber ducks floating in a tub.', svg: '<div style="font-size:74px;">🚢🌊</div>' }
];

function buildForceExplorer() {
  document.getElementById('forceExplorerGrid').innerHTML = FORCE_DEMOS.map((f, i) =>
    `<button type="button" class="fexp-btn ${i === 0 ? 'active' : ''}" onclick="showForceDemo('${f.id}', this)">${f.icon} ${f.title}</button>`
  ).join('');
  showForceDemo(FORCE_DEMOS[0].id);
}

function showForceDemo(id, btn) {
  if (btn) {
    document.querySelectorAll('.fexp-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const f = FORCE_DEMOS.find(x => x.id === id) || FORCE_DEMOS[0];
  document.getElementById('forceDemoSvg').innerHTML = f.svg;
  document.getElementById('forceDemoText').innerHTML = `<h4>${f.icon} ${f.title}</h4><p>${f.desc}</p>`;

  // Show ONLY the interactive playground belonging to the clicked force!
  document.querySelectorAll('.force-play').forEach(el => el.classList.add('hidden'));
  const target = document.getElementById(`fp-${f.id}`);
  if (target) target.classList.remove('hidden');

  if (f.id === 'muscular') setMuscularMode(curMuscMode);
  if (f.id === 'gravity') setGravityMode(curGravMode);
  if (f.id === 'friction') updateCycleFriction();
  if (f.id === 'elastic') updateBowPreview();
}

// ── FUNNY CARTOON SOUNDS (Web Audio) ──
function playFunnySound(kind) {
  if (!state.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.connect(g); g.connect(audioCtx.destination);
    if (kind === 'boing') {
      // Funny balloon snap + comic boing-bonk!
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.34);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.46);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.62);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.64);
      osc.start(now); osc.stop(now + 0.65);
    } else if (kind === 'whoosh') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.35);
      g.gain.setValueAtTime(0.1, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.start(now); osc.stop(now + 0.38);
    } else if (kind === 'thud') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.22);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now); osc.stop(now + 0.25);
    }
  } catch (_) {}
}

// ── 1. MUSCULAR FORCE: PULL (TIED ROPE), PUSH TRUCK (FLUSH BEHIND) & PULLEY (FULL ROPE) ──
let curMuscMode = 'pull';
let muscAnimFrame = null;

function setMuscularMode(mode) {
  curMuscMode = mode;
  if (muscAnimFrame) { cancelAnimationFrame(muscAnimFrame); muscAnimFrame = null; }
  document.querySelectorAll('[data-musc]').forEach(b => b.classList.toggle('active', b.dataset.musc === mode));
  const sc = document.getElementById('muscularScene');

  if (mode === 'pull') {
    sc.innerHTML = `<div class="anim-label">Pulling Heavy Weight With a Rope!</div>
      <svg viewBox="0 0 640 165" class="scene-svg" aria-label="Person pulling heavy crate with rope">
        <rect x="0" y="128" width="640" height="37" fill="#bbf7d0"/>
        <line x1="0" y1="128" x2="640" y2="128" stroke="#22c55e" stroke-width="3"/>
        <!-- Ground guide arrow -->
        <text x="315" y="150" text-anchor="middle" font-size="12" font-weight="700" fill="#166534">← PULL FORCE →</text>
        <!-- Rope tied from hands (x=162) right into knot on crate -->
        <line id="pullRope" x1="162" y1="93" x2="430" y2="98" stroke="#92400e" stroke-width="4.5" stroke-linecap="round"/>
        <line id="pullRopeHi" x1="162" y1="93" x2="430" y2="98" stroke="#d97706" stroke-width="1.6" stroke-dasharray="6 5" stroke-linecap="round"/>
        <!-- Heavy wooden crate weight tied with rope -->
        <g id="pullCrate" transform="translate(430, 68)">
          <rect x="0" y="0" width="84" height="60" rx="6" fill="#d97706" stroke="#78350f" stroke-width="3"/>
          <line x1="0" y1="20" x2="84" y2="20" stroke="#92400e" stroke-width="2"/>
          <line x1="0" y1="40" x2="84" y2="40" stroke="#92400e" stroke-width="2"/>
          <!-- Rope wrapped around crate & knot -->
          <rect x="2" y="25" width="80" height="10" rx="3" fill="none" stroke="#92400e" stroke-width="4"/>
          <circle cx="0" cy="30" r="6" fill="#b45309" stroke="#78350f" stroke-width="2"/>
          <text x="42" y="34" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="14" font-weight="700" fill="#fff">50 kg</text>
          <!-- Motion dust (hidden initially) -->
          <g id="pullDust" opacity="0">
            <circle cx="94" cy="54" r="5" fill="#cbd5e1"/><circle cx="106" cy="49" r="7" fill="#e2e8f0"/>
          </g>
        </g>
        <!-- Person leaning back pulling the rope -->
        <g id="pullPerson">
          <line x1="126" y1="99" x2="106" y2="128" stroke="#1e293b" stroke-width="6.5" stroke-linecap="round"/>
          <line x1="132" y1="99" x2="146" y2="128" stroke="#1e293b" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M126 99 L114 68 L131 64 L138 97 Z" fill="#0284c7"/>
          <circle cx="118" cy="52" r="13" fill="#fdba74" stroke="#92400e" stroke-width="1.5"/>
          <path d="M105 49 Q118 35 131 49 Z" fill="#1e293b"/>
          <circle cx="124" cy="51" r="1.8" fill="#1e293b"/>
          <!-- Arms holding rope tightly -->
          <line x1="124" y1="74" x2="162" y2="93" stroke="#fdba74" stroke-width="5.5" stroke-linecap="round"/>
          <line x1="131" y1="78" x2="155" y2="93" stroke="#f59e0b" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="162" cy="93" r="4" fill="#fdba74" stroke="#92400e" stroke-width="1.2"/>
        </g>
      </svg>`;
    document.getElementById('muscularCap').innerHTML = 'Rope is tied to the heavy <strong>50 kg weight</strong> — tap <strong>Apply Muscular Force!</strong> to pull it closer!';
  } else if (mode === 'push') {
    sc.innerHTML = `<div class="anim-label">Pushing Heavy Truck From Right Behind!</div>
      <svg viewBox="0 0 640 165" class="scene-svg" aria-label="Person directly behind heavy truck pushing it">
        <rect x="0" y="128" width="640" height="37" fill="#cbd5e1"/>
        <line x1="0" y1="128" x2="640" y2="128" stroke="#64748b" stroke-width="3"/>
        <line x1="0" y1="146" x2="640" y2="146" stroke="#f8fafc" stroke-width="3" stroke-dasharray="18 16"/>
        <!-- Combined unit: Person palms pressed RIGHT AGAINST rear edge of truck! -->
        <g id="pushUnit" transform="translate(80, 0)">
          <!-- Effort lines behind person -->
          <g id="pushLines" opacity="0" stroke="#0284c7" stroke-width="2.5" stroke-linecap="round">
            <line x1="4" y1="72" x2="20" y2="72"/><line x1="0" y1="86" x2="18" y2="86"/><line x1="8" y1="100" x2="22" y2="100"/>
          </g>
          <!-- Person leaning forward with hands touching truck back at x=86 -->
          <line x1="50" y1="98" x2="36" y2="128" stroke="#1e293b" stroke-width="6.5" stroke-linecap="round"/>
          <line x1="58" y1="98" x2="68" y2="128" stroke="#1e293b" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M50 98 L62 67 L78 72 L66 100 Z" fill="#ef4444"/>
          <circle cx="71" cy="54" r="12.5" fill="#fdba74" stroke="#92400e" stroke-width="1.5"/>
          <path d="M59 50 Q71 36 83 50 Z" fill="#1e293b"/>
          <circle cx="77" cy="53" r="1.8" fill="#1e293b"/>
          <!-- Both arms straight forward, palms flush on back wall of truck (x=86)! -->
          <line x1="70" y1="74" x2="86" y2="76" stroke="#fdba74" stroke-width="5.5" stroke-linecap="round"/>
          <line x1="68" y1="82" x2="86" y2="86" stroke="#f59e0b" stroke-width="5.5" stroke-linecap="round"/>
          <rect x="83" y="72" width="5" height="18" rx="2" fill="#fdba74"/>
          <!-- Heavy Cargo Truck starting at x=87 (touching person's palms!) -->
          <rect x="87" y="48" width="122" height="62" rx="6" fill="#0284c7" stroke="#0c4a6e" stroke-width="2.5"/>
          <rect x="97" y="59" width="102" height="40" rx="4" fill="#38bdf8" opacity="0.45"/>
          <text x="148" y="84" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="14" font-weight="700" fill="#fff">HEAVY TRUCK</text>
          <!-- Truck Cab -->
          <path d="M209 64 L244 64 Q256 64 260 78 L266 94 L266 110 L209 110 Z" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>
          <path d="M217 71 L240 71 Q247 71 250 82 L252 88 L217 88 Z" fill="#bae6fd" stroke="#0369a1" stroke-width="1.5"/>
          <!-- Rear Bumper touching right next to feet -->
          <rect x="84" y="106" width="184" height="6" rx="2" fill="#334155"/>
          <!-- Wheels -->
          <g id="wBack" transform="translate(128, 114)">
            <circle cx="0" cy="0" r="14" fill="#1e293b"/><circle cx="0" cy="0" r="6" fill="#cbd5e1"/>
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#475569" stroke-width="2"/>
          </g>
          <g id="wFront" transform="translate(234, 114)">
            <circle cx="0" cy="0" r="14" fill="#1e293b"/><circle cx="0" cy="0" r="6" fill="#cbd5e1"/>
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#475569" stroke-width="2"/>
          </g>
        </g>
      </svg>`;
    document.getElementById('muscularCap').innerHTML = 'Person stands <strong>right behind the truck</strong> with hands touching it — tap <strong>Apply Muscular Force!</strong>';
  } else {
    sc.innerHTML = `<div class="anim-label">Pulling Water Bucket UP With a Pulley!</div>
      <svg viewBox="0 0 640 165" class="scene-svg" aria-label="Person pulling water bucket over pulley wheel with rope">
        <rect x="0" y="128" width="640" height="37" fill="#bbf7d0"/>
        <line x1="0" y1="128" x2="640" y2="128" stroke="#22c55e" stroke-width="3"/>
        <!-- Overhead wooden frame & beam -->
        <rect x="313" y="20" width="14" height="26" fill="#78350f"/>
        <rect x="230" y="12" width="180" height="12" rx="4" fill="#92400e"/>
        <!-- Rope over top of wheel + left line down to hand + right line down to bucket handle -->
        <path d="M298 48 A22 22 0 0 1 342 48" fill="none" stroke="#b45309" stroke-width="4.5"/>
        <line id="pulRopeL" x1="298" y1="48" x2="298" y2="70" stroke="#b45309" stroke-width="4.5"/>
        <line id="pulRopeR" x1="342" y1="48" x2="342" y2="100" stroke="#b45309" stroke-width="4.5"/>
        <!-- Grooved Pulley Wheel -->
        <g id="pulWheel" transform="translate(320, 48)">
          <circle cx="0" cy="0" r="21" fill="#64748b" stroke="#334155" stroke-width="3"/>
          <circle cx="0" cy="0" r="14" fill="#cbd5e1"/>
          <line x1="-13" y1="0" x2="13" y2="0" stroke="#475569" stroke-width="2.5"/>
          <line x1="0" y1="-13" x2="0" y2="13" stroke="#475569" stroke-width="2.5"/>
          <circle cx="0" cy="0" r="5" fill="#1e293b"/>
        </g>
        <!-- Water Bucket / Basket tied directly to right rope! -->
        <g id="pulBucket" transform="translate(342, 100)">
          <!-- Handle bail meeting rope at (0,0) -->
          <path d="M-16 14 Q0 -14 16 14" fill="none" stroke="#475569" stroke-width="3"/>
          <circle cx="0" cy="0" r="3.5" fill="#78350f"/>
          <!-- Bucket body -->
          <polygon points="-18,14 18,14 14,42 -14,42" fill="#0ea5e9" stroke="#0369a1" stroke-width="2.5"/>
          <ellipse cx="0" cy="14" rx="18" ry="4" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
          <ellipse cx="0" cy="16" rx="14" ry="2.5" fill="#bae6fd"/>
        </g>
        <!-- Person standing on left pulling the rope downward -->
        <g id="pulPerson">
          <line x1="252" y1="100" x2="242" y2="128" stroke="#1e293b" stroke-width="6.5" stroke-linecap="round"/>
          <line x1="258" y1="100" x2="270" y2="128" stroke="#1e293b" stroke-width="6.5" stroke-linecap="round"/>
          <rect x="244" y="68" width="22" height="34" rx="8" fill="#10b981"/>
          <circle cx="255" cy="53" r="12.5" fill="#fdba74" stroke="#92400e" stroke-width="1.5"/>
          <path d="M243 49 Q255 35 267 49 Z" fill="#1e293b"/>
          <circle cx="261" cy="52" r="1.8" fill="#1e293b"/>
          <!-- Pulling arm connected straight to left rope hand position -->
          <line id="pulArm" x1="262" y1="74" x2="298" y2="70" stroke="#fdba74" stroke-width="5.5" stroke-linecap="round"/>
          <circle id="pulHand" cx="298" cy="70" r="4.5" fill="#fdba74" stroke="#92400e" stroke-width="1.2"/>
        </g>
      </svg>`;
    document.getElementById('muscularCap').innerHTML = 'Continuous rope goes from hand → over the pulley wheel → tied to the bucket! Tap <strong>Apply Muscular Force!</strong>';
  }
}

function triggerMuscularAction() {
  if (muscAnimFrame) { cancelAnimationFrame(muscAnimFrame); muscAnimFrame = null; }
  playTone('ok');
  const start = performance.now();
  const dur = 950;
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  if (curMuscMode === 'pull') {
    const crate = document.getElementById('pullCrate');
    const rope = document.getElementById('pullRope');
    const ropeHi = document.getElementById('pullRopeHi');
    const dust = document.getElementById('pullDust');
    if (!crate || !rope) return;
    const fromX = 430, toX = 215;
    document.getElementById('muscularCap').innerHTML = '💪 Pulling the rope… sliding the heavy <strong>50 kg weight</strong> closer!';
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const x = fromX + (toX - fromX) * easeOut(p);
      crate.setAttribute('transform', `translate(${x.toFixed(1)}, 68)`);
      rope.setAttribute('x2', x.toFixed(1));
      ropeHi.setAttribute('x2', x.toFixed(1));
      dust.setAttribute('opacity', p < 0.9 ? '0.85' : '0');
      if (p < 1) muscAnimFrame = requestAnimationFrame(step);
      else document.getElementById('muscularCap').innerHTML = '✅ <strong>PULLED!</strong> Pulling the tied rope slid the 50 kg weight toward the person!';
    };
    muscAnimFrame = requestAnimationFrame(step);
  } else if (curMuscMode === 'push') {
    const unit = document.getElementById('pushUnit');
    const wB = document.getElementById('wBack');
    const wF = document.getElementById('wFront');
    const lines = document.getElementById('pushLines');
    if (!unit) return;
    const fromX = 80, toX = 285;
    document.getElementById('muscularCap').innerHTML = '💪 Pushing right behind the truck — both move forward together!';
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const x = fromX + (toX - fromX) * easeOut(p);
      const deg = p * 540;
      unit.setAttribute('transform', `translate(${x.toFixed(1)}, 0)`);
      wB.setAttribute('transform', `translate(128, 114) rotate(${deg.toFixed(1)})`);
      wF.setAttribute('transform', `translate(234, 114) rotate(${deg.toFixed(1)})`);
      lines.setAttribute('opacity', p < 0.95 ? '1' : '0');
      if (p < 1) muscAnimFrame = requestAnimationFrame(step);
      else document.getElementById('muscularCap').innerHTML = '✅ <strong>PUSHED!</strong> Applying Muscular Force right behind the truck rolled it forward!';
    };
    muscAnimFrame = requestAnimationFrame(step);
  } else {
    const ropeL = document.getElementById('pulRopeL');
    const ropeR = document.getElementById('pulRopeR');
    const bucket = document.getElementById('pulBucket');
    const wheel = document.getElementById('pulWheel');
    const arm = document.getElementById('pulArm');
    const hand = document.getElementById('pulHand');
    if (!ropeL || !bucket) return;
    document.getElementById('muscularCap').innerHTML = '💪 Pulling the rope <strong>DOWN</strong> lifts the bucket <strong>UP</strong>!';
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const e = easeOut(p);
      const handY = 70 + e * 44;   // hand pulls down from 70 -> 114
      const buckY = 100 - e * 32;  // bucket lifts cleanly up below pulley wheel!
      ropeL.setAttribute('y2', handY.toFixed(1));
      ropeR.setAttribute('y2', buckY.toFixed(1));
      bucket.setAttribute('transform', `translate(342, ${buckY.toFixed(1)})`);
      wheel.setAttribute('transform', `translate(320, 48) rotate(${(-e * 180).toFixed(1)})`);
      arm.setAttribute('y2', handY.toFixed(1));
      hand.setAttribute('cy', handY.toFixed(1));
      if (p < 1) muscAnimFrame = requestAnimationFrame(step);
      else document.getElementById('muscularCap').innerHTML = '✅ <strong>LIFTED!</strong> Pulling the rope DOWN smoothly lifted the water bucket UP over the pulley!';
    };
    muscAnimFrame = requestAnimationFrame(step);
  }
}

// ── 2. GRAVITATIONAL FORCE: STONE & FALLING FRUITS/LEAVES ──
let curGravMode = 'stone';
function setGravityMode(mode) {
  curGravMode = mode;
  document.querySelectorAll('[data-grav]').forEach(b => b.classList.toggle('active', b.dataset.grav === mode));
  const sc = document.getElementById('gravityScene');
  const btn = document.getElementById('gravActionBtn');
  if (mode === 'stone') {
    sc.innerHTML = `<div class="anim-label">Throw a Stone Into the Sky!</div>
      <div class="anim-actor" style="left:28%; bottom:24px;">🧍</div>
      <div class="grav-stone" id="gStone">🪨</div>`;
    btn.textContent = '🚀 Throw Stone Up!';
    document.getElementById('gravityCap').innerHTML = 'Whatever goes UP must come <strong>DOWN</strong> — Earth’s gravity pulls it back!';
  } else {
    sc.innerHTML = `<div class="anim-label">Ripe Fruits &amp; Leaves Fall Down!</div>
      <div class="grav-tree" id="gTree">🌳</div>
      <div class="grav-leaf" id="gl1" style="left:42%;">🍎</div>
      <div class="grav-leaf" id="gl2" style="left:54%;">🍂</div>
      <div class="grav-leaf" id="gl3" style="left:48%;">🥭</div>
      <div class="grav-leaf" id="gl4" style="left:59%;">🍃</div>`;
    btn.textContent = '🌬️ Shake the Tree!';
    document.getElementById('gravityCap').innerHTML = 'Ripe fruits &amp; dry leaves fall straight to the ground due to <strong>Gravity</strong>!';
  }
}

function triggerGravityAction() {
  if (curGravMode === 'stone') {
    const s = document.getElementById('gStone');
    if (!s) return;
    s.style.bottom = '112px';
    playFunnySound('whoosh');
    document.getElementById('gravityCap').innerHTML = 'Going UP… slowing down… <strong>Gravity is pulling it back!</strong>';
    setTimeout(() => {
      s.style.bottom = '24px';
      playFunnySound('thud');
      document.getElementById('gravityCap').innerHTML = '⬇️ <strong>PLOP!</strong> Gravity pulled the stone right back down to Earth!';
    }, 680);
  } else {
    const tree = document.getElementById('gTree');
    if (tree) { tree.classList.remove('shake-tree'); void tree.offsetWidth; tree.classList.add('shake-tree'); }
    ['gl1', 'gl2', 'gl3', 'gl4'].forEach((id, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.top = '26px';
      setTimeout(() => {
        el.style.top = '114px';
        el.style.transform = `rotate(${i % 2 ? 40 : -35}deg)`;
      }, 100 + i * 110);
    });
    playFunnySound('thud');
    document.getElementById('gravityCap').innerHTML = '⬇️ Ripe fruits and leaves all fell DOWN toward the Earth because of <strong>Gravity!</strong>';
  }
}

// ── 3. FRICTIONAL FORCE: CYCLE IN SAND WITH SWEAT ──
const CYC_LEVELS = {
  1: { name: 'Smooth Road (Very Low Friction)', bg: '#94a3b8', sweat: '', face: '😁', dist: 80, msg: 'Super smooth road! Almost NO friction — cycling feels effortless! 😁' },
  2: { name: 'Wood Path (Low Friction)', bg: '#d97706', sweat: '💧', face: '🙂', dist: 64, msg: 'Easy ride with light friction!' },
  3: { name: 'Thick Grass (Medium Friction)', bg: '#22c55e', sweat: '💦', face: '😅', dist: 48, msg: 'Grass rubs the tyres — a little harder to pedal! 😅' },
  4: { name: 'Gravel & Stones (High Friction)', bg: '#a16207', sweat: '💦💦', face: '😓', dist: 32, msg: 'Lots of friction! The rider is sweating hard! 😓' },
  5: { name: 'Deep Desert Sand (VERY HIGH Friction!)', bg: '#f59e0b', sweat: '💦💦💦', face: '😫', dist: 16, msg: 'WHOA! Deep sand creates HUGE friction — cycle barely moves and rider is drenched in sweat! 😫💦' }
};
function updateCycleFriction() {
  const lvl = Number(document.getElementById('cycFricSlider').value);
  const info = CYC_LEVELS[lvl];
  document.getElementById('cycFricLabel').textContent = `${lvl} / 5 (${info.name})`;
  document.getElementById('cycleGround').style.background = info.bg;
  document.getElementById('sweatDrops').textContent = info.sweat;
  document.getElementById('riderFace').textContent = info.face;
  document.getElementById('cycleCap').innerHTML = info.msg;
}
function pedalCycle() {
  const lvl = Number(document.getElementById('cycFricSlider').value);
  const info = CYC_LEVELS[lvl];
  const wrap = document.getElementById('cyclistWrap');
  updateCycleFriction();
  wrap.style.left = '24px';
  setTimeout(() => {
    wrap.style.left = `${info.dist}%`;
  }, 50);
  playTone(lvl <= 2 ? 'ok' : 'no');
}

// ── 5. ELASTIC FORCE: BOW & ARROW (REAL SVG ARROW!) + FUNNY BALLOON SNAP ──
let bowAnimFrame = null;

function setElasticMode(mode) {
  if (bowAnimFrame) { cancelAnimationFrame(bowAnimFrame); bowAnimFrame = null; }
  document.querySelectorAll('[data-elas]').forEach(b => b.classList.toggle('active', b.dataset.elas === mode));
  document.getElementById('elasticBowWrap').classList.toggle('hidden', mode !== 'bow');
  document.getElementById('elasticBalloonWrap').classList.toggle('hidden', mode !== 'balloon');
  if (mode === 'bow') updateBowPreview();
  if (mode === 'balloon') renderBalloonPose(balStretch);
}

function updateBowPreview() {
  if (bowAnimFrame) { cancelAnimationFrame(bowAnimFrame); bowAnimFrame = null; }
  const slider = document.getElementById('bowForceSlider');
  if (!slider) return;
  const f = Number(slider.value);
  document.getElementById('bowForceLabel').textContent = f;
  // Pull back string proportionally (1 -> x=92, 10 -> x=62)
  const stringX = 95 - f * 3.1;
  const str = document.getElementById('bowString');
  const arm = document.getElementById('archerPullArm');
  const arr = document.getElementById('realArrow');
  if (str) str.setAttribute('points', `98,38 ${stringX.toFixed(1)},78 98,118`);
  if (arm) arm.setAttribute('x2', stringX.toFixed(1));
  if (arr) arr.setAttribute('transform', `translate(${stringX.toFixed(1)}, 78) rotate(0)`);
}

function shootArrow() {
  if (bowAnimFrame) { cancelAnimationFrame(bowAnimFrame); bowAnimFrame = null; }
  const f = Number(document.getElementById('bowForceSlider').value);
  const str = document.getElementById('bowString');
  const arm = document.getElementById('archerPullArm');
  const arr = document.getElementById('realArrow');
  const cap = document.getElementById('bowCap');
  if (!arr || !str) return;

  // Release bowstring forward!
  const startX = 95 - f * 3.1;
  str.setAttribute('points', '98,38 98,78 98,118');
  if (arm) arm.setAttribute('x2', '92');

  // Parabolic trajectory parameters depending on pull-back force (1–10)
  let targetX, targetY, arcHeight, dur, endAngle;
  if (f <= 4) {
    // Falls short BEFORE the target board and sticks in the grass!
    targetX = 240 + f * 34;  // 274..376 (target is at x=540)
    targetY = 122;
    arcHeight = 20 + f * 8;
    dur = 780;
    endAngle = 36;
  } else if (f <= 7) {
    // Hits RIGHT ON the bullseye target board (arrowhead tip at x=540, y=80!)
    targetX = 482; // arrow tip is at +58 -> 482 + 58 = 540 (bullseye center!)
    targetY = 78 + (f - 6) * 4;
    arcHeight = 32;
    dur = 660;
    endAngle = 0;
  } else {
    // Flies high & fast visibly OVER the top of the target board (top y=44)!
    targetX = 648;
    targetY = 26 - (f - 8) * 3;
    arcHeight = 32;
    dur = 640;
    endAngle = -8;
  }

  const startY = 78;
  const startT = performance.now();
  playFunnySound('whoosh');

  const step = (now) => {
    const t = Math.min(1, (now - startT) / dur);
    const x = startX + (targetX - startX) * t;
    // Smooth parabolic arc: linear blend minus hump
    const y = startY + (targetY - startY) * t - 4 * arcHeight * t * (1 - t);
    // Compute tangent angle from small derivative
    const dx = targetX - startX;
    const dy = (targetY - startY) - 4 * arcHeight * (1 - 2 * t);
    const angle = (t < 1) ? (Math.atan2(dy, dx) * 180 / Math.PI) : endAngle;

    arr.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`);

    if (t < 1) {
      bowAnimFrame = requestAnimationFrame(step);
    } else {
      bowAnimFrame = null;
      if (f <= 4) {
        cap.innerHTML = '😮 <strong>Too Weak!</strong> Less elastic pull — the arrow fell BEFORE the target board! Try 5–7!';
        playFunnySound('thud');
      } else if (f <= 7) {
        cap.innerHTML = '🎯 <strong>BULLSEYE!! PERFECT ELASTIC FORCE!</strong> The arrow stuck right on the target board! 🎉';
        playTone('fanfare');
        launchConfetti(45);
      } else {
        cap.innerHTML = '💨 <strong>Too Strong!</strong> Extra elastic force sent the arrow FLYING OVER the target! Try 5–7!';
      }
    }
  };
  bowAnimFrame = requestAnimationFrame(step);
}

let balStretch = 0;
let balResetTimer = null;

function renderBalloonPose(level) {
  // Real anatomy coordinates: shoulders (298,81) & (342,81), hands grip balloon ends!
  const rx = 26 + level * 22;           // 26, 48, 70, 92
  const ry = 16 - level * 2.5;          // 16, 13.5, 11, 8.5 (thins as it stretches!)
  const hxL = 320 - rx;
  const hxR = 320 + rx;
  const hy = 92;

  const shape = document.getElementById('balShapeWrap');
  const ell = document.getElementById('balEllipse');
  const knot = document.getElementById('balKnot');
  const shine = document.getElementById('balShine');
  const armL = document.getElementById('balArmL');
  const armR = document.getElementById('balArmR');
  const slvL = document.getElementById('balSleeveL');
  const slvR = document.getElementById('balSleeveR');
  const handL = document.getElementById('balHandL');
  const handR = document.getElementById('balHandR');
  if (!ell || !armL || !armR) return;

  shape.setAttribute('transform', `translate(320, ${hy})`);
  ell.setAttribute('rx', rx.toFixed(1));
  ell.setAttribute('ry', ry.toFixed(1));
  knot.setAttribute('points', `${(-rx).toFixed(1)},0 ${(-rx - 7).toFixed(1)},-5 ${(-rx - 7).toFixed(1)},5`);
  shine.setAttribute('cx', (-rx * 0.32).toFixed(1));
  shine.setAttribute('rx', (rx * 0.34).toFixed(1));
  shine.setAttribute('ry', (ry * 0.24).toFixed(1));

  // Connected arms: shoulder -> elbow bend -> exact hand grip!
  const elX_L = Math.min(286, (298 + hxL) / 2 - (level === 0 ? 14 : 6));
  const elX_R = Math.max(354, (342 + hxR) / 2 + (level === 0 ? 14 : 6));
  const elY = 92 + (level === 0 ? 6 : 2);
  armL.setAttribute('d', `M298 81 Q${elX_L.toFixed(1)} ${elY} ${hxL.toFixed(1)} ${hy}`);
  armR.setAttribute('d', `M342 81 Q${elX_R.toFixed(1)} ${elY} ${hxR.toFixed(1)} ${hy}`);
  slvL.setAttribute('d', `M298 81 L${(298 + (hxL - 298) * 0.28).toFixed(1)} ${(81 + (hy - 81) * 0.35 + 3).toFixed(1)}`);
  slvR.setAttribute('d', `M342 81 L${(342 + (hxR - 342) * 0.28).toFixed(1)} ${(81 + (hy - 81) * 0.35 + 3).toFixed(1)}`);
  handL.setAttribute('cx', hxL.toFixed(1));
  handL.setAttribute('cy', hy);
  handR.setAttribute('cx', hxR.toFixed(1));
  handR.setAttribute('cy', hy);

  // Facial tension & sweat
  const mouth = document.getElementById('balMouth');
  const sweat = document.getElementById('balSweat');
  const tension = document.getElementById('balTensionLines');
  document.getElementById('balFaceNormal').setAttribute('opacity', '1');
  document.getElementById('balFaceHit').setAttribute('opacity', '0');
  document.getElementById('balBubbleSvg').setAttribute('opacity', '0');
  if (mouth) {
    mouth.setAttribute('d', level >= 2 ? 'M312 57 Q320 53 328 57' : 'M312 55 Q320 62 328 55');
  }
  if (sweat) sweat.setAttribute('opacity', level >= 2 ? '1' : '0');
  if (tension) tension.setAttribute('opacity', level >= 2 ? '0.9' : '0');
}

function stretchBalloon() {
  if (balResetTimer) { clearTimeout(balResetTimer); balResetTimer = null; }
  balStretch = Math.min(3, balStretch + 1);
  document.getElementById('balStretchCnt').textContent = balStretch;
  document.getElementById('balHeadWrap').classList.remove('shake-head');
  renderBalloonPose(balStretch);
  document.getElementById('balCap').innerHTML = balStretch === 3
    ? '⚠️ Stretched SUPER TIGHT with Elastic Force! Press <strong>Let Go!</strong> 😂'
    : `Stretched ${balStretch}/3! Both arms pull the balloon wider — stretch more or press <strong>Let Go!</strong>`;
  playTone('ok');
}

function releaseBalloon() {
  if (balResetTimer) { clearTimeout(balResetTimer); balResetTimer = null; }
  const head = document.getElementById('balHeadWrap');
  const shape = document.getElementById('balShapeWrap');
  const ell = document.getElementById('balEllipse');
  const knot = document.getElementById('balKnot');
  const shine = document.getElementById('balShine');
  const armR = document.getElementById('balArmR');
  const slvR = document.getElementById('balSleeveR');
  const handR = document.getElementById('balHandR');
  const armL = document.getElementById('balArmL');
  const slvL = document.getElementById('balSleeveL');
  const handL = document.getElementById('balHandL');

  // Right hand slips open — elastic balloon SNAPS UP right onto his face!
  armR.setAttribute('d', 'M342 81 Q395 76 428 66');
  slvR.setAttribute('d', 'M342 81 L362 78');
  handR.setAttribute('cx', '428');
  handR.setAttribute('cy', '66');

  // Left hand jerks up slightly from recoil holding the knotted tail end
  armL.setAttribute('d', 'M298 81 Q272 74 293 64');
  slvL.setAttribute('d', 'M298 81 L285 77');
  handL.setAttribute('cx', '293');
  handL.setAttribute('cy', '64');

  // Balloon whips right onto his cheek/chin (keeps dizzy X-X eyes clearly visible!)
  shape.setAttribute('transform', 'translate(320, 61) rotate(-10)');
  ell.setAttribute('rx', '21');
  ell.setAttribute('ry', '13');
  knot.setAttribute('points', '-21,0 -28,-4 -28,4');
  shine.setAttribute('cx', '-6');
  shine.setAttribute('rx', '7');
  shine.setAttribute('ry', '3');

  // Dizzy face + shake + comic bubble + funny boing sound!
  document.getElementById('balTensionLines').setAttribute('opacity', '0');
  document.getElementById('balFaceNormal').setAttribute('opacity', '0');
  document.getElementById('balFaceHit').setAttribute('opacity', '1');
  document.getElementById('balBubbleSvg').setAttribute('opacity', '1');
  head.classList.remove('shake-head'); void head.offsetWidth; head.classList.add('shake-head');
  playFunnySound('boing');
  document.getElementById('balCap').innerHTML = '😂 <strong>SNAP!!</strong> Right hand let go — elastic force whipped the balloon right onto his face!';

  balStretch = 0;
  document.getElementById('balStretchCnt').textContent = '0';

  // Relax calmly back to holding pose after kids see the funny snap
  balResetTimer = setTimeout(() => {
    renderBalloonPose(0);
    balResetTimer = null;
  }, 1500);
}

// ───────────────────── LAB 3: ENERGY TRANSFORMER ─────────────────────
const ENERGY_CHAINS = {
  sun: {
    renew: '🌱 RENEWABLE (Clean & Never Runs Out!)',
    steps: [
      { ico: '☀️', name: 'Sunlight', type: 'Solar Energy' },
      { ico: '🔲', name: 'Solar Panel', type: 'Electrical Energy' },
      { ico: '💡', name: 'Glowing Bulb', type: 'Light + Heat Energy' }
    ]
  },
  wind: {
    renew: '🌱 RENEWABLE (Clean & Never Runs Out!)',
    steps: [
      { ico: '💨', name: 'Moving Air', type: 'Wind Energy' },
      { ico: '🌬️', name: 'Wind Turbine', type: 'Mechanical Energy' },
      { ico: '🏠', name: 'Home Lights', type: 'Electrical Energy' }
    ]
  },
  water: {
    renew: '🌱 RENEWABLE (Clean & Never Runs Out!)',
    steps: [
      { ico: '🌊', name: 'Flowing River', type: 'Hydro / Water Energy' },
      { ico: '⚙️', name: 'Dam Turbine', type: 'Mechanical Energy' },
      { ico: '⚡', name: 'Power Grid', type: 'Electrical Energy' }
    ]
  },
  food: {
    renew: '🌱 RENEWABLE Living Fuel (Grows again from plants & animals!)',
    steps: [
      { ico: '🍎', name: 'Healthy Food', type: 'Chemical Energy' },
      { ico: '💪', name: 'Body Muscles', type: 'Muscular Force' },
      { ico: '🚴', name: 'Riding a Cycle', type: 'Mechanical Energy' }
    ]
  },
  battery: {
    renew: '⚠️ NON-RENEWABLE (Single-use batteries run out — rechargeable batteries help save resources!)',
    steps: [
      { ico: '🔋', name: 'Torch Battery', type: 'Chemical Energy' },
      { ico: '〰️', name: 'Wires & Switch', type: 'Electrical Energy' },
      { ico: '🔦', name: 'Torch Beam', type: 'Light (+ Heat) Energy' }
    ]
  },
  fuel: {
    renew: '⚠️ NON-RENEWABLE Fossil Fuel (Limited underground — creates smoke & pollution!)',
    steps: [
      { ico: '⛽', name: 'Petrol / Diesel', type: 'Chemical Energy' },
      { ico: '🔥', name: 'Engine Burn', type: 'Heat Energy' },
      { ico: '🚗', name: 'Moving Vehicle', type: 'Mechanical Energy' }
    ]
  },
  coal: {
    renew: '⚠️ NON-RENEWABLE Fossil Fuel (Takes millions of years to form — use less!)',
    steps: [
      { ico: '🪨', name: 'Coal', type: 'Chemical Energy' },
      { ico: '🔥', name: 'Power Plant Furnace', type: 'Heat Energy' },
      { ico: '💡', name: 'Home Electricity', type: 'Electrical Energy' }
    ]
  },
  gas: {
    renew: '⚠️ NON-RENEWABLE Fossil Fuel (Limited — turn off stove knobs after cooking!)',
    steps: [
      { ico: '🔥', name: 'LPG / Natural Gas', type: 'Chemical Energy' },
      { ico: '🍳', name: 'Gas Stove Flame', type: 'Heat + Light Energy' },
      { ico: '🍲', name: 'Cooked Meal', type: 'Thermal Transfer' }
    ]
  }
};

function selectEnergyChain(key) {
  document.querySelectorAll('#energySourceChips .chip').forEach(b => b.classList.toggle('active', b.dataset.esrc === key));
  const data = ENERGY_CHAINS[key];
  document.getElementById('energyChainStage').innerHTML = data.steps.map((st, i) => `
    <div class="chain-node"><span>${st.ico}</span><strong>${st.name}</strong><small>${st.type}</small></div>
    ${i < data.steps.length - 1 ? '<span class="chain-arrow">➜</span>' : ''}
  `).join('');
  document.getElementById('energyRenewBanner').innerHTML = `<strong>${data.renew}</strong> &mdash; Energy never disappears, it only <strong>changes form</strong>!`;
}

// ───────────────────── QUIZ FLOW ─────────────────────
function syncQuizDiffChips() {
  document.querySelectorAll('#quizDiffSwitcher .qdiff-chip').forEach(b => b.classList.toggle('active', b.dataset.qdiff === quiz.diff));
}

function switchQuizDiff(newDiff) {
  homeDiff = newDiff;
  document.querySelectorAll('#homeDiffChips .chip').forEach(x => x.classList.toggle('active', x.dataset.diff === newDiff));
  updateQuickQuizBtnLabel();
  const topic = quiz.isRetry ? 'mixed' : (quiz.topic || 'mixed');
  startQuiz(topic, newDiff, homeCount);
}

function launchChapter(chapterId) {
  startQuiz(chapterId, homeDiff, homeCount);
}

function startQuiz(topic, diff, count) {
  quiz = {
    topic, diff,
    questions: generateQuestionSet(topic, diff, count),
    idx: 0, score: 0, sessionStreak: 0, sessionBestStreak: 0, wrongQuestions: [], answered: false, isRetry: false
  };
  showQuizScreen();
}

function startMistakeRetry() {
  if (!state.missedBank || !state.missedBank.length) {
    alert('Awesome! You have no mistakes waiting to retry.');
    return;
  }
  quiz = {
    topic: 'Retry Mistakes', diff: homeDiff,
    questions: shuffle(state.missedBank).slice(0, 15),
    idx: 0, score: 0, sessionStreak: 0, sessionBestStreak: 0, wrongQuestions: [], answered: false, isRetry: true
  };
  showQuizScreen();
}

function retrySessionMistakes() {
  if (!quiz.wrongQuestions.length) return;
  quiz = {
    topic: 'Retry Mistakes', diff: quiz.diff,
    questions: [...quiz.wrongQuestions],
    idx: 0, score: 0, sessionStreak: 0, sessionBestStreak: 0, wrongQuestions: [], answered: false, isRetry: true
  };
  showQuizScreen();
}

function playAgainSameSettings() {
  startQuiz(quiz.isRetry ? 'mixed' : quiz.topic, quiz.diff, homeCount);
}

function showQuizScreen() {
  switchView('quiz');
  document.getElementById('quizCard').classList.remove('hidden');
  document.getElementById('quizResultCard').classList.add('hidden');
  const ch = getChapterById(quiz.topic);
  document.getElementById('quizTopicBadge').textContent = ch ? `${ch.icon} ${ch.title}` : (quiz.topic === 'mixed' ? '🎲 Mixed Quiz' : quiz.topic);
  syncQuizDiffChips();
  renderCurrentQuestion();
}

function renderCurrentQuestion() {
  const q = quiz.questions[quiz.idx];
  const total = quiz.questions.length;
  quiz.answered = false;

  document.getElementById('quizCounter').textContent = `Q ${quiz.idx + 1} / ${total}`;
  document.getElementById('quizScore').textContent = quiz.score;
  document.getElementById('quizProgFill').style.width = `${(quiz.idx / total) * 100}%`;
  document.getElementById('qTypeTag').textContent = `${q.topicTitle || 'EVS'} • ${q.format === 'mcq' ? (q.options.length === 2 ? 'True or False' : 'Multiple Choice') : 'Fill in the Blank'}`;
  document.getElementById('qPrompt').innerHTML = q.prompt;
  document.getElementById('qVisual').innerHTML = q.svg || '';
  document.getElementById('qFeedback').classList.add('hidden');

  const mcqWrap = document.getElementById('qMcqWrap');
  const inpForm = document.getElementById('qInputForm');

  if (q.format === 'mcq' && q.options && q.options.length) {
    mcqWrap.classList.remove('hidden');
    inpForm.classList.add('hidden');
    const letters = ['A', 'B', 'C', 'D'];
    mcqWrap.innerHTML = q.options.map((opt, i) => `
      <button type="button" class="mcq-opt" data-opt="${String(opt).replace(/"/g, '&quot;')}" onclick="submitMcqAnswer(this)">
        <span class="opt-letter">${letters[i]}</span><span>${opt}</span>
      </button>`).join('');
  } else {
    mcqWrap.classList.add('hidden');
    inpForm.classList.remove('hidden');
    const inp = document.getElementById('qBlankInput');
    inp.value = '';
    inp.disabled = false;
    document.getElementById('qCheckBtn').disabled = false;
    setTimeout(() => inp.focus(), 40);
  }
}

function submitMcqAnswer(btn) {
  if (quiz.answered) return;
  const q = quiz.questions[quiz.idx];
  const ok = answersMatch(btn.dataset.opt, q);
  document.querySelectorAll('.mcq-opt').forEach(b => {
    b.disabled = true;
    if (answersMatch(b.dataset.opt, q)) b.classList.add('correct');
    else if (b === btn && !ok) b.classList.add('wrong');
  });
  finalizeQuestion(ok);
}

function submitBlankAnswer(e) {
  e.preventDefault();
  if (quiz.answered) return;
  const inp = document.getElementById('qBlankInput');
  const val = inp.value.trim();
  if (!val) { inp.focus(); return; }
  inp.disabled = true;
  document.getElementById('qCheckBtn').disabled = true;
  finalizeQuestion(answersMatch(val, quiz.questions[quiz.idx]));
}

function finalizeQuestion(isCorrect) {
  quiz.answered = true;
  const q = quiz.questions[quiz.idx];
  const name = state.kidName || DEFAULT_KID_NAME;

  state.totalAnswered++;
  if (!state.topics[q.topic]) state.topics[q.topic] = { answered: 0, correct: 0 };
  state.topics[q.topic].answered++;

  if (isCorrect) {
    quiz.score++;
    quiz.sessionStreak++;
    quiz.sessionBestStreak = Math.max(quiz.sessionBestStreak, quiz.sessionStreak);
    state.totalCorrect++;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.stars += quiz.sessionStreak >= 3 ? 2 : 1;
    state.topics[q.topic].correct++;
    state.missedBank = (state.missedBank || []).filter(m => m.prompt !== q.prompt);
    playTone(quiz.sessionStreak >= 3 ? 'fanfare' : 'ok');
    if (quiz.sessionStreak >= 3) launchConfetti(35);
  } else {
    quiz.sessionStreak = 0;
    state.streak = 0;
    quiz.wrongQuestions.push(q);
    if (!state.missedBank.some(m => m.prompt === q.prompt)) {
      state.missedBank.unshift(q);
      if (state.missedBank.length > 30) state.missedBank.pop();
    }
    playTone('no');
  }

  saveState();
  refreshHeaderAndHome();
  document.getElementById('quizScore').textContent = quiz.score;

  // Reveal hint & explanation ONLY after answering!
  const fb = document.getElementById('qFeedback');
  fb.className = `feedback-box ${isCorrect ? 'ok' : 'no'}`;
  fb.classList.remove('hidden');
  document.getElementById('fbHead').innerHTML = isCorrect
    ? pick([`🎉 Spot on, ${name}!`, `⭐ Brilliant, ${name}!`, `🚀 Science Star!`]) + (quiz.sessionStreak >= 3 ? ` (${quiz.sessionStreak} streak! +2 ⭐)` : '')
    : `💪 Good try, ${name}! Answer: <strong>${q.answer}</strong>`;
  document.getElementById('fbHint').innerHTML = `💡 <strong>Key Concept:</strong> ${q.hint}`;
  document.getElementById('fbSteps').innerHTML = `<strong>Why?</strong><br>${q.steps}`;
  document.getElementById('qNextBtn').textContent = quiz.idx === quiz.questions.length - 1 ? 'See My Result 🏆' : 'Next Question ➡';
}

function jumpToRelevantLab() {
  const q = quiz.questions[quiz.idx];
  openLab((q && q.labTarget) || 'friction');
}

function nextQuestion() {
  if (quiz.idx < quiz.questions.length - 1) {
    quiz.idx++;
    renderCurrentQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  document.getElementById('quizCard').classList.add('hidden');
  document.getElementById('quizResultCard').classList.remove('hidden');
  document.getElementById('quizProgFill').style.width = '100%';

  const total = quiz.questions.length;
  const pct = Math.round((quiz.score / total) * 100);
  const name = state.kidName || DEFAULT_KID_NAME;

  state.history.unshift({
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    name,
    topic: quiz.topic,
    diff: DIFF_LABELS[quiz.diff] || quiz.diff,
    score: `${quiz.score}/${total}`,
    pct
  });
  if (state.history.length > 25) state.history.pop();
  saveState();

  document.getElementById('resEmoji').textContent = pct >= 90 ? '🏆' : pct >= 70 ? '🌟' : pct >= 50 ? '👍' : '💪';
  document.getElementById('resTitle').textContent = pct >= 80 ? `Super Scientist ${name}!` : pct >= 50 ? `Well done, ${name}!` : `Keep exploring, ${name}!`;
  document.getElementById('resScore').textContent = quiz.score;
  document.getElementById('resTotal').textContent = total;
  document.getElementById('resStars').textContent = quiz.score;
  document.getElementById('resPct').textContent = pct;
  document.getElementById('resStreak').textContent = quiz.sessionBestStreak;
  document.getElementById('resMsg').textContent = pct === 100
    ? 'Perfect score! Ready for the next difficulty level!'
    : quiz.wrongQuestions.length
      ? `Tap "Retry Wrong Answers" to master the ${quiz.wrongQuestions.length} tricky question(s).`
      : 'Awesome effort on this quiz!';

  document.getElementById('resRetryWrongBtn').classList.toggle('hidden', quiz.wrongQuestions.length === 0);
  if (pct >= 80) { playTone('fanfare'); launchConfetti(80); }
}

// ───────────────────── INTERACTIVE SUBMIT-TO-REVEAL WORKSHEET ─────────────────────
let currentWsQuestions = [];
let wsSubmitted = false;

function generateWorksheet() {
  const topic = document.getElementById('wsTopic').value || 'mixed';
  const diff = document.getElementById('wsDiff').value || 'easy';
  const count = Number(document.getElementById('wsCount').value) || 10;
  currentWsQuestions = generateQuestionSet(topic, diff, count);
  wsSubmitted = false;
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const ch = getChapterById(topic);
  const title = ch ? ch.title : 'Mixed Chapters (Force & Energy)';

  const itemsHtml = currentWsQuestions.map((q, i) => `
    <div class="ws-q" id="wsQ${i}">
      <div class="ws-q-row">
        <div class="ws-q-txt">${i + 1}. ${q.prompt}</div>
        <div class="ws-ans-wrap">
          ${q.format === 'mcq' && q.options.length
            ? `<select class="ws-input" id="wsInp${i}"><option value="">Choose…</option>${q.options.map(o => `<option value="${String(o).replace(/"/g, '&quot;')}">${o}</option>`).join('')}</select>`
            : `<input type="text" class="ws-input" id="wsInp${i}" placeholder="Type answer..." autocomplete="off" />`}
          <span class="ws-mark" id="wsMark${i}"></span>
        </div>
      </div>
      ${q.svg ? `<div style="margin-top:6px;">${q.svg}</div>` : ''}
      <div class="ws-fb hidden" id="wsFb${i}"></div>
    </div>`).join('');

  const keyHtml = currentWsQuestions.map((q, i) => `<div><strong>${i + 1}.</strong> ${q.answer} <span style="color:#64748b;">(${q.hint})</span></div>`).join('');

  document.getElementById('worksheetSheet').innerHTML = `
    <div class="ws-head">
      <h2>🔬 Class 4 Science / EVS Worksheet — ${title}</h2>
      <div class="ws-meta-line">
        <span>Name: <u>&nbsp;${state.kidName || DEFAULT_KID_NAME}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u></span>
        <span>Level: ${(DIFF_LABELS[diff] || diff).toUpperCase()}</span>
        <span>Date: ${today}</span>
        <span>Score: <strong id="wsScoreVal">_____</strong> / ${count}</span>
      </div>
    </div>
    <div id="wsResultBanner" class="ws-result-banner hidden no-print"></div>
    ${itemsHtml}
    <div class="ws-submit-bar no-print" id="wsSubmitBar">
      <button type="button" class="btn btn-primary btn-lg" onclick="submitWorksheet()">✅ Submit Worksheet &amp; Show Answers</button>
    </div>
    <div class="ws-key hidden" id="wsKeySection">
      <h3>✅ Answer Key &amp; Key Concepts</h3>
      <div class="ws-key-grid">${keyHtml}</div>
    </div>`;
}

function submitWorksheet() {
  if (wsSubmitted || !currentWsQuestions.length) return;
  wsSubmitted = true;
  let score = 0;

  currentWsQuestions.forEach((q, i) => {
    const inp = document.getElementById(`wsInp${i}`);
    const mark = document.getElementById(`wsMark${i}`);
    const fb = document.getElementById(`wsFb${i}`);
    const box = document.getElementById(`wsQ${i}`);
    const ok = answersMatch(inp ? inp.value : '', q);
    if (inp) inp.disabled = true;
    if (ok) {
      score++;
      box.classList.add('ws-correct');
      mark.textContent = '✅';
      fb.innerHTML = `<strong>✅ Correct!</strong> 💡 ${q.hint}`;
    } else {
      box.classList.add('ws-wrong');
      mark.textContent = '❌';
      fb.innerHTML = `<strong>Answer: ${q.answer}</strong> &bull; 💡 ${q.hint}<br>${q.steps}`;
    }
    fb.classList.remove('hidden');
  });

  const total = currentWsQuestions.length;
  const pct = Math.round((score / total) * 100);
  document.getElementById('wsScoreVal').textContent = score;
  const banner = document.getElementById('wsResultBanner');
  banner.innerHTML = `🎉 ${pct >= 80 ? `Great work, ${state.kidName}!` : `Worksheet checked, ${state.kidName}!`} &nbsp;|&nbsp; Score: <strong>${score}/${total} (${pct}%)</strong> &nbsp;|&nbsp; Hints &amp; Answer Key unlocked below!`;
  banner.classList.remove('hidden');
  document.getElementById('wsSubmitBar').classList.add('hidden');
  document.getElementById('wsKeySection').classList.remove('hidden');

  if (pct >= 80) { playTone('fanfare'); launchConfetti(60); }
  else { playTone('ok'); }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ───────────────────── PROGRESS & BADGES ─────────────────────
function renderProgress() {
  document.getElementById('prStars').textContent = state.stars;
  document.getElementById('prAnswered').textContent = state.totalAnswered;
  const acc = state.totalAnswered ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 0;
  document.getElementById('prAcc').textContent = `${acc}%`;
  document.getElementById('prBestStreak').textContent = state.bestStreak;

  document.getElementById('topicMasteryBars').innerHTML = CHAPTERS.map(ch => {
    const info = state.topics[ch.id] || { answered: 0, correct: 0 };
    const p = info.answered ? Math.round((info.correct / info.answered) * 100) : 0;
    return `<div class="m-row">
      <span>${ch.icon} ${ch.title}</span>
      <div class="m-track"><div class="m-fill" style="width:${p}%; background:${ch.color};"></div></div>
      <span>${p}% (${info.correct}/${info.answered})</span>
    </div>`;
  }).join('');

  const badges = [
    { ico: '⭐', title: 'First Discovery', desc: 'Answer 1 question right', ok: state.totalCorrect >= 1 },
    { ico: '🧲', title: 'Force Master', desc: '5+ Force questions right', ok: (state.topics.force?.correct || 0) >= 5 },
    { ico: '⚡', title: 'Energy Spark', desc: '5+ Energy questions right', ok: (state.topics.energy?.correct || 0) >= 5 },
    { ico: '🔥', title: 'Streak Explorer', desc: '5 right in a row', ok: state.bestStreak >= 5 },
    { ico: '🧪', title: 'Lab Genius', desc: '25+ questions solved', ok: state.totalAnswered >= 25 },
    { ico: '🏆', title: 'Science Champion', desc: '50+ questions solved', ok: state.totalAnswered >= 50 }
  ];
  document.getElementById('badgesGrid').innerHTML = badges.map(b => `
    <div class="badge-item ${b.ok ? 'unlocked' : ''}">
      <div class="b-ico">${b.ico}</div><strong>${b.title}</strong><small>${b.ok ? 'Unlocked! 🎉' : b.desc}</small>
    </div>`).join('');

  const tb = document.getElementById('histTableBody');
  tb.innerHTML = state.history.length
    ? state.history.map(h => `<tr><td>${h.date}</td><td>${h.name}</td><td>${h.topic}</td><td>${h.diff}</td><td><strong>${h.score}</strong></td><td>${h.pct}%</td></tr>`).join('')
    : `<tr><td colspan="6" style="text-align:center; color:#64748b; padding:18px;">No quizzes played yet — start exploring!</td></tr>`;
}

function clearProgressConfirm() {
  if (!confirm('Reset all saved stars, badges, and quiz history?')) return;
  const keepName = state.kidName;
  const keepAvatar = state.avatar;
  state = { ...defaultState(), profileSet: true, kidName: keepName, avatar: keepAvatar };
  saveState();
  refreshHeaderAndHome();
  renderProgress();
}

// ───────────────────── INIT ─────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('#homeDiffChips .chip').forEach(c => {
    c.addEventListener('click', () => {
      document.querySelectorAll('#homeDiffChips .chip').forEach(x => x.classList.remove('active'));
      c.classList.add('active');
      homeDiff = c.dataset.diff;
      updateQuickQuizBtnLabel();
    });
  });
  document.querySelectorAll('#homeCountChips .chip').forEach(c => {
    c.addEventListener('click', () => {
      document.querySelectorAll('#homeCountChips .chip').forEach(x => x.classList.remove('active'));
      c.classList.add('active');
      homeCount = Number(c.dataset.count);
      updateQuickQuizBtnLabel();
    });
  });

  let selectedAvatar = state.avatar || '🦁';
  document.querySelectorAll('.avatar-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.avatar-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedAvatar = btn.dataset.avatar;
    });
  });
  document.getElementById('saveKidBtn').addEventListener('click', () => {
    state.kidName = document.getElementById('kidNameInput').value.trim() || DEFAULT_KID_NAME;
    state.avatar = selectedAvatar;
    state.profileSet = true;
    saveState();
    document.getElementById('welcomeModal').classList.add('hidden');
    refreshHeaderAndHome();
    playTone('fanfare');
    launchConfetti(40);
  });

  buildForceExplorer();
  renderFrictionBars();
  renderSortPrompt();
  buildFlipCards();
  selectEnergyChain('sun');
  refreshHeaderAndHome();
  if (!state.profileSet) openWelcomeModal();
});
