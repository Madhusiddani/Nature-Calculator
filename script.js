/* ============================================================
   NaturaCalc Pro — Complete Vanilla JavaScript
   © 2024 NaturaCalc Pro | Portfolio Edition
   ============================================================ */

'use strict';

/* ============================================================
   GLOBAL STATE & STORAGE HELPERS
   ============================================================ */
const STATE = {
  theme: 'nature',
  calcMemory: 0,
  calcHistory: [],
  calcExpression: '',
  calcResult: '0',
  calcDeg: true,
  calcWaitingForOperand: false,
  calcLastInput: '',
  pomodoroMode: 'focus',
  pomodoroActive: false,
  pomodoroTime: 25 * 60,
  pomodoroTotal: 25 * 60,
  pomodoroInterval: null,
  pomodoroSessions: 0,
  pomodoroFocusMinutes: 0,
  pomodoroStreak: 0,
  swActive: false,
  swTime: 0,
  swInterval: null,
  swLaps: [],
  cdActive: false,
  cdTime: 0,
  cdTotal: 0,
  cdInterval: null,
  todos: [],
  todoFilter: 'all',
  notes: [],
  studyLog: [],
  dailyGoal: 8,
  calendarDate: new Date(),
  selectedCalDate: null,
  plannerEvents: {},
  currentFormulaTab: 'math',
  currentConverterCat: 'length',
  musicPlaying: false,
  musicShuffled: false,
  musicLooped: false,
  musicMuted: false,
  musicVolume: 70,
  currentPlaylist: 'rain',
  currentTrackIndex: 0,
  audioCtx: null,
  audioSource: null,
  audioElement: null,
  focusModeActive: false,
  focusInterval: null,
  focusSeconds: 0,
};

const LS = {
  get: (key, fallback = null) => {
    try { const v = localStorage.getItem('nc_' + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  },
  set: (key, val) => {
    try { localStorage.setItem('nc_' + key, JSON.stringify(val)); } catch {}
  },
};

const loadFromStorage = () => {
  STATE.theme              = LS.get('theme', 'nature');
  STATE.calcMemory         = LS.get('calcMemory', 0);
  STATE.calcHistory        = LS.get('calcHistory', []);
  STATE.todos              = LS.get('todos', []);
  STATE.notes              = LS.get('notes', []);
  STATE.studyLog           = LS.get('studyLog', []);
  STATE.dailyGoal          = LS.get('dailyGoal', 8);
  STATE.plannerEvents      = LS.get('plannerEvents', {});
  STATE.pomodoroSessions   = LS.get('pomodoroSessions', 0);
  STATE.pomodoroStreak     = LS.get('pomodoroStreak', 0);
  STATE.pomodoroFocusMinutes = LS.get('pomodoroFocusMinutes', 0);
};

/* ============================================================
   UTILITY HELPERS
   ============================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const showToast = (msg, duration = 2500) => {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timeout);
  t._timeout = setTimeout(() => t.classList.remove('show'), duration);
};

const formatTime = (secs) => {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
};

const formatMs = (ms) => {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(cs).padStart(3,'0')}`;
};

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

const weekKey = () => {
  const d = new Date();
  const jan1 = new Date(d.getFullYear(), 0, 1);
  return `${d.getFullYear()}-W${Math.ceil(((d - jan1) / 86400000 + jan1.getDay() + 1) / 7)}`;
};

const monthKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}`;
};

/* ============================================================
   BACKGROUND ANIMATIONS
   ============================================================ */
const LEAF_EMOJIS = ['🍃','🍀','🌿','🍂','🌱','🍁','☘️','🌾'];

const initBackground = () => {
  const container = $('#leavesContainer');
  for (let i = 0; i < 18; i++) {
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    leaf.textContent = LEAF_EMOJIS[Math.floor(Math.random() * LEAF_EMOJIS.length)];
    leaf.style.cssText = `
      left: ${Math.random() * 100}%;
      font-size: ${0.8 + Math.random() * 1.2}rem;
      animation-duration: ${8 + Math.random() * 14}s;
      animation-delay: ${Math.random() * -20}s;
    `;
    container.appendChild(leaf);
  }

  const particles = $('#particlesContainer');
  for (let i = 0; i < 25; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${20 + Math.random() * 60}%;
      animation-duration: ${4 + Math.random() * 8}s;
      animation-delay: ${Math.random() * -12}s;
      width: ${2 + Math.random() * 4}px;
      height: ${2 + Math.random() * 4}px;
      opacity: 0;
    `;
    particles.appendChild(p);
  }
};

/* ============================================================
   CLOCK & GREETING
   ============================================================ */
const GREETINGS = {
  morning:   { msg: 'Good Morning!',   icon: '🌅', hours: [5, 12] },
  afternoon: { msg: 'Good Afternoon!', icon: '☀️', hours: [12, 17] },
  evening:   { msg: 'Good Evening!',   icon: '🌆', hours: [17, 21] },
  night:     { msg: 'Good Night!',     icon: '🌙', hours: [21, 5] },
};

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

const updateClock = () => {
  const now = new Date();
  const h = String(now.getHours()).padStart(2,'0');
  const m = String(now.getMinutes()).padStart(2,'0');
  const s = String(now.getSeconds()).padStart(2,'0');

  $('#clockDisplay').textContent = `${h}:${m}:${s}`;
  $('#clockDate').textContent = `${MONTHS[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  $('#clockDay').textContent = DAYS[now.getDay()];
  $('#greetingDate').textContent = `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;

  const hour = now.getHours();
  let greet;
  if (hour >= 5 && hour < 12)       greet = GREETINGS.morning;
  else if (hour >= 12 && hour < 17) greet = GREETINGS.afternoon;
  else if (hour >= 17 && hour < 21) greet = GREETINGS.evening;
  else                               greet = GREETINGS.night;

  $('#greetingMsg').textContent  = greet.msg;
  $('#greetingIcon').textContent = greet.icon;

  if (STATE.focusModeActive) {
    $('#focusClock').textContent = `${h}:${m}:${s}`;
  }
};

/* ============================================================
   NAVIGATION — PANEL SWITCHING
   ============================================================ */
const switchPanel = (panelId) => {
  $$('.panel').forEach(p => p.classList.remove('active'));
  $$('.nav-item').forEach(n => n.classList.remove('active'));
  const panel = $(`#panel-${panelId}`);
  const navBtn = $(`#nav-${panelId}`);
  if (panel) panel.classList.add('active');
  if (navBtn) navBtn.classList.add('active');

  if (panelId === 'calendar') renderCalendar();
  if (panelId === 'tracker')  updateTrackerUI();
};

const initNavigation = () => {
  $$('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      switchPanel(btn.dataset.panel);
    });
  });
};

/* ============================================================
   THEME SWITCHER
   ============================================================ */
const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  STATE.theme = theme;
  LS.set('theme', theme);
  $$('.theme-btn').forEach(b => b.classList.toggle('active', b.dataset.theme === theme));
};

const initTheme = () => {
  $$('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
  });
  applyTheme(STATE.theme);
};

/* ============================================================
   MOTIVATIONAL QUOTES
   ============================================================ */
const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Success is not final, failure is not fatal.", author: "Winston Churchill" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Education is the most powerful weapon.", author: "Nelson Mandela" },
  { text: "The beautiful thing about learning is that no one can take it away from you.", author: "B.B. King" },
  { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
  { text: "Great things never come from comfort zones.", author: "Unknown" },
  { text: "Dream it. Wish it. Do it.", author: "Unknown" },
  { text: "Success doesn't just find you. You have to go out and get it.", author: "Unknown" },
  { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
  { text: "Don't stop when you're tired. Stop when you're done.", author: "Unknown" },
  { text: "Wake up with determination. Go to bed with satisfaction.", author: "Unknown" },
  { text: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
  { text: "Little things make big days.", author: "Unknown" },
  { text: "It's going to be hard, but hard does not mean impossible.", author: "Unknown" },
  { text: "Don't wait for opportunity. Create it.", author: "Unknown" },
  { text: "Sometimes we're tested not to show our weaknesses, but to discover our strengths.", author: "Unknown" },
  { text: "The key to success is to focus on goals, not obstacles.", author: "Unknown" },
  { text: "Dream bigger. Do bigger.", author: "Unknown" },
  { text: "You are braver than you believe, stronger than you seem.", author: "A.A. Milne" },
  { text: "Study hard, for the well is deep and our brains are shallow.", author: "Richard Baxter" },
  { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
  { text: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi" },
  { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
];

let currentQuoteIdx = Math.floor(Math.random() * QUOTES.length);

const showQuote = (elements) => {
  const q = QUOTES[currentQuoteIdx];
  elements.forEach(({ textEl, authorEl }) => {
    if (textEl)   textEl.textContent   = `"${q.text}"`;
    if (authorEl) authorEl.textContent = `— ${q.author}`;
  });
};

const nextQuote = (elements) => {
  currentQuoteIdx = (currentQuoteIdx + 1) % QUOTES.length;
  showQuote(elements);
};

const initQuotes = () => {
  const quoteGroups = [
    { textEl: $('#quoteText'),     authorEl: $('#quoteAuthor') },
    { textEl: $('#motivateText'),  authorEl: $('#motivateAuthor') },
  ];
  showQuote(quoteGroups);
  $('#quoteRefresh').addEventListener('click', () => { nextQuote(quoteGroups); });
  $('#motivateRefresh').addEventListener('click', () => { nextQuote(quoteGroups); });
};

/* ============================================================
   SCIENTIFIC CALCULATOR
   ============================================================ */
const CalcDisplay = {
  get result()     { return $('#calcResult'); },
  get expression() { return $('#calcExpression'); },
  get memory()     { return $('#calcMemory'); },
  setResult(val, error = false) {
    const el = this.result;
    el.textContent = val;
    el.classList.toggle('calc-error', error);
    const len = String(val).length;
    el.style.fontSize = len > 18 ? '1rem' : len > 12 ? '1.4rem' : len > 8 ? '1.8rem' : '2rem';
  },
  setExpression(val) { this.expression.textContent = val; },
  setMemory(val)     { this.memory.textContent = val !== 0 ? `M: ${val}` : ''; },
};

const toRad = (x) => STATE.calcDeg ? (x * Math.PI / 180) : x;
const toDeg = (x) => STATE.calcDeg ? (x * 180 / Math.PI) : x;

const factorial = (n) => {
  n = Math.floor(Math.abs(n));
  if (n > 170) return Infinity;
  if (n <= 1)  return 1;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
};

const calcEval = (expr) => {
  // Replace display symbols with JS-safe equivalents
  let safe = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, Math.PI)
    .replace(/e(?![0-9])/g, Math.E);
  return Function('"use strict"; return (' + safe + ')')();
};

const addToHistory = (expr, result) => {
  STATE.calcHistory.unshift({ expr, result, time: new Date().toLocaleTimeString() });
  if (STATE.calcHistory.length > 50) STATE.calcHistory.pop();
  LS.set('calcHistory', STATE.calcHistory);
  renderHistory();
};

const renderHistory = () => {
  const list = $('#historyList');
  if (!list) return;
  if (STATE.calcHistory.length === 0) {
    list.innerHTML = '<div class="empty-state"><div class="es-icon">📋</div><div class="es-text">No history yet</div></div>';
    return;
  }
  list.innerHTML = STATE.calcHistory.map((h, i) =>
    `<div class="history-item" data-idx="${i}">
       <span class="h-expr">${h.expr}</span>
       <span class="h-result">${h.result}</span>
     </div>`
  ).join('');
  list.querySelectorAll('.history-item').forEach(item => {
    item.addEventListener('click', () => {
      const h = STATE.calcHistory[+item.dataset.idx];
      STATE.calcResult = String(h.result);
      STATE.calcExpression = h.expr;
      CalcDisplay.setResult(STATE.calcResult);
      CalcDisplay.setExpression(STATE.calcExpression);
    });
  });
};

const calcAction = (action) => {
  const digits = ['0','1','2','3','4','5','6','7','8','9'];
  const curResult = STATE.calcResult;

  // Digit input
  if (digits.includes(action)) {
    if (STATE.calcWaitingForOperand) {
      STATE.calcResult = action;
      STATE.calcWaitingForOperand = false;
    } else {
      STATE.calcResult = curResult === '0' ? action : curResult + action;
    }
    STATE.calcExpression += action;
    CalcDisplay.setResult(STATE.calcResult);
    CalcDisplay.setExpression(STATE.calcExpression);
    STATE.calcLastInput = 'digit';
    return;
  }

  switch (action) {

    case 'ac':
      STATE.calcResult = '0';
      STATE.calcExpression = '';
      STATE.calcWaitingForOperand = false;
      STATE.calcLastInput = '';
      CalcDisplay.setResult('0');
      CalcDisplay.setExpression('');
      break;

    case 'del':
      if (STATE.calcExpression.length > 0) {
        STATE.calcExpression = STATE.calcExpression.slice(0, -1);
        STATE.calcResult = STATE.calcExpression.slice(-1) || '0';
        CalcDisplay.setExpression(STATE.calcExpression);
        CalcDisplay.setResult(STATE.calcResult);
      }
      break;

    case 'decimal':
      if (!STATE.calcResult.includes('.')) {
        STATE.calcResult += '.';
        STATE.calcExpression += '.';
        CalcDisplay.setResult(STATE.calcResult);
        CalcDisplay.setExpression(STATE.calcExpression);
      }
      STATE.calcLastInput = 'decimal';
      break;

    case 'add':      appendOp('+'); break;
    case 'subtract': appendOp('−'); break;
    case 'multiply': appendOp('×'); break;
    case 'divide':   appendOp('÷'); break;
    case 'mod':      appendOp('%'); break;

    case 'openParen':
      STATE.calcExpression += '(';
      CalcDisplay.setExpression(STATE.calcExpression);
      break;

    case 'closeParen':
      STATE.calcExpression += ')';
      CalcDisplay.setExpression(STATE.calcExpression);
      break;

    case 'percent':
      try {
        const pval = parseFloat(curResult) / 100;
        STATE.calcResult = String(pval);
        STATE.calcExpression = String(pval);
        CalcDisplay.setResult(STATE.calcResult);
        CalcDisplay.setExpression(STATE.calcExpression);
      } catch {}
      break;

    case 'plusminus':
      if (STATE.calcResult !== '0') {
        STATE.calcResult = String(-parseFloat(STATE.calcResult));
        CalcDisplay.setResult(STATE.calcResult);
      }
      break;

    case 'equals': {
      const expr = STATE.calcExpression;
      if (!expr) break;
      try {
        let result = calcEval(expr);
        if (typeof result !== 'number' || isNaN(result)) throw new Error('Bad result');
        result = parseFloat(result.toPrecision(12));
        addToHistory(expr, result);
        STATE.calcResult = String(result);
        STATE.calcExpression = String(result);
        CalcDisplay.setResult(STATE.calcResult);
        CalcDisplay.setExpression(expr + ' =');
        STATE.calcWaitingForOperand = true;
      } catch {
        CalcDisplay.setResult('Error', true);
        STATE.calcExpression = '';
        setTimeout(() => CalcDisplay.setResult('0'), 1500);
      }
      break;
    }

    // Scientific unary ops
    case 'sin':       applyUnary(x => Math.sin(toRad(x)), 'sin'); break;
    case 'cos':       applyUnary(x => Math.cos(toRad(x)), 'cos'); break;
    case 'tan':       applyUnary(x => Math.tan(toRad(x)), 'tan'); break;
    case 'asin':      applyUnary(x => toDeg(Math.asin(x)), 'asin'); break;
    case 'acos':      applyUnary(x => toDeg(Math.acos(x)), 'acos'); break;
    case 'atan':      applyUnary(x => toDeg(Math.atan(x)), 'atan'); break;
    case 'sinh':      applyUnary(x => Math.sinh(x), 'sinh'); break;
    case 'cosh':      applyUnary(x => Math.cosh(x), 'cosh'); break;
    case 'tanh':      applyUnary(x => Math.tanh(x), 'tanh'); break;
    case 'log':       applyUnary(x => Math.log10(x), 'log'); break;
    case 'ln':        applyUnary(x => Math.log(x), 'ln'); break;
    case 'sqrt':      applyUnary(x => Math.sqrt(x), '√'); break;
    case 'cbrt':      applyUnary(x => Math.cbrt(x), '∛'); break;
    case 'square':    applyUnary(x => x * x, 'sq'); break;
    case 'cube':      applyUnary(x => x * x * x, 'cb'); break;
    case 'reciprocal':applyUnary(x => 1 / x, '1/'); break;
    case 'abs':       applyUnary(x => Math.abs(x), '|'); break;
    case 'factorial': applyUnary(x => factorial(x), 'n!'); break;
    case 'floor':     applyUnary(x => Math.floor(x), '⌊⌋'); break;
    case 'ceil':      applyUnary(x => Math.ceil(x), '⌈⌉'); break;
    case 'round':     applyUnary(x => Math.round(x), 'rnd'); break;

    case 'pow':
      STATE.calcExpression += '**';
      STATE.calcWaitingForOperand = true;
      CalcDisplay.setExpression(STATE.calcExpression + '^');
      break;

    case 'nthRoot': {
      const base = parseFloat(curResult);
      STATE.calcExpression = `Math.pow(${base}, 1/`;
      STATE.calcWaitingForOperand = true;
      CalcDisplay.setExpression(`${base}^(1/`);
      break;
    }

    case 'exp':
      STATE.calcExpression += 'e+';
      CalcDisplay.setExpression(STATE.calcExpression);
      STATE.calcWaitingForOperand = true;
      break;

    case 'pi':
      STATE.calcResult = String(Math.PI);
      STATE.calcExpression += 'π';
      CalcDisplay.setResult(STATE.calcResult);
      CalcDisplay.setExpression(STATE.calcExpression);
      STATE.calcLastInput = 'pi';
      break;

    case 'euler':
      STATE.calcResult = String(Math.E);
      STATE.calcExpression += 'e';
      CalcDisplay.setResult(STATE.calcResult);
      CalcDisplay.setExpression(STATE.calcExpression);
      break;

    case 'random': {
      const rnd = parseFloat(Math.random().toPrecision(8));
      STATE.calcResult = String(rnd);
      STATE.calcExpression = String(rnd);
      CalcDisplay.setResult(STATE.calcResult);
      CalcDisplay.setExpression(STATE.calcExpression);
      STATE.calcWaitingForOperand = true;
      break;
    }
  }
};

const appendOp = (op) => {
  const ops = ['+','−','×','÷','%'];
  const lastChar = STATE.calcExpression.slice(-1);
  if (ops.includes(lastChar)) {
    STATE.calcExpression = STATE.calcExpression.slice(0, -1) + op;
  } else {
    STATE.calcExpression += op;
    STATE.calcResult = '0';
    STATE.calcWaitingForOperand = true;
  }
  CalcDisplay.setExpression(STATE.calcExpression);
  STATE.calcLastInput = 'op';
};

const applyUnary = (fn, label) => {
  try {
    const x = parseFloat(STATE.calcResult);
    const r = fn(x);
    if (isNaN(r) || !isFinite(r)) throw new Error();
    const result = parseFloat(r.toPrecision(12));
    addToHistory(`${label}(${x})`, result);
    STATE.calcResult = String(result);
    STATE.calcExpression = String(result);
    CalcDisplay.setResult(STATE.calcResult);
    CalcDisplay.setExpression(`${label}(${x})`);
    STATE.calcWaitingForOperand = true;
  } catch {
    CalcDisplay.setResult('Error', true);
    setTimeout(() => CalcDisplay.setResult(STATE.calcResult || '0'), 1500);
  }
};

// Memory functions
const initMemory = () => {
  $('#mcBtn').addEventListener('click', () => {
    STATE.calcMemory = 0;
    LS.set('calcMemory', 0);
    CalcDisplay.setMemory(0);
    showToast('Memory cleared');
  });
  $('#mrBtn').addEventListener('click', () => {
    STATE.calcResult = String(STATE.calcMemory);
    STATE.calcExpression = String(STATE.calcMemory);
    CalcDisplay.setResult(STATE.calcResult);
    CalcDisplay.setExpression(STATE.calcExpression);
    showToast(`Memory recalled: ${STATE.calcMemory}`);
  });
  $('#mpBtn').addEventListener('click', () => {
    STATE.calcMemory += parseFloat(STATE.calcResult) || 0;
    LS.set('calcMemory', STATE.calcMemory);
    CalcDisplay.setMemory(STATE.calcMemory);
    showToast(`M+ → ${STATE.calcMemory}`);
  });
  $('#mmBtn').addEventListener('click', () => {
    STATE.calcMemory -= parseFloat(STATE.calcResult) || 0;
    LS.set('calcMemory', STATE.calcMemory);
    CalcDisplay.setMemory(STATE.calcMemory);
    showToast(`M− → ${STATE.calcMemory}`);
  });
  $('#msBtn').addEventListener('click', () => {
    STATE.calcMemory = parseFloat(STATE.calcResult) || 0;
    LS.set('calcMemory', STATE.calcMemory);
    CalcDisplay.setMemory(STATE.calcMemory);
    showToast(`MS: ${STATE.calcMemory}`);
  });
  CalcDisplay.setMemory(STATE.calcMemory);
};

const initCalculator = () => {
  // Attach button click handlers
  $$('.calc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      calcAction(btn.dataset.action);
      // Ripple
      btn.style.transform = 'scale(0.94)';
      setTimeout(() => btn.style.transform = '', 120);
    });
  });

  // DEG / RAD toggle
  $('#degRadBtn').addEventListener('click', () => {
    STATE.calcDeg = !STATE.calcDeg;
    $('#degRadBtn').textContent = STATE.calcDeg ? 'DEG' : 'RAD';
    showToast(`Mode: ${STATE.calcDeg ? 'Degrees' : 'Radians'}`);
  });

  // Copy result
  $('#copyResultBtn').addEventListener('click', () => {
    navigator.clipboard.writeText(STATE.calcResult).then(() => showToast('Result copied!'));
  });

  // History toggle
  $('#historyToggle').addEventListener('click', () => {
    const panel = $('#historyPanel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    renderHistory();
  });

  $('#clearHistory').addEventListener('click', () => {
    STATE.calcHistory = [];
    LS.set('calcHistory', []);
    renderHistory();
    showToast('History cleared');
  });

  initMemory();
  renderHistory();
};

// Keyboard support
const initKeyboard = () => {
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement.tagName;
    if (['INPUT','TEXTAREA','SELECT'].includes(tag)) return;

    const panel = $('.panel.active');
    if (!panel || panel.id !== 'panel-calculator') return;

    const key = e.key;
    if (e.ctrlKey && key === 'h') { e.preventDefault(); $('#historyToggle').click(); return; }
    if (e.ctrlKey && key === 'c') { return; } // allow native copy

    const keyMap = {
      '0':'0','1':'1','2':'2','3':'3','4':'4','5':'5','6':'6','7':'7','8':'8','9':'9',
      '+':'add','-':'subtract','*':'multiply','/':'divide','%':'mod','.':'decimal',
      'Enter':'equals','=':'equals','Backspace':'del','Escape':'ac',
      '(':'openParen',')':'closeParen',
    };
    if (keyMap[key]) {
      e.preventDefault();
      calcAction(keyMap[key]);
      // Highlight corresponding button
      const btn = $$(`.calc-btn[data-action="${keyMap[key]}"]`)[0];
      if (btn) {
        btn.style.transform = 'scale(0.9)';
        setTimeout(() => btn.style.transform = '', 150);
      }
    }
  });
};

/* ============================================================
   POMODORO TIMER
   ============================================================ */
const POMO_SETTINGS = {
  focus: { label: 'Focus Time',   minutes: 25 },
  short: { label: 'Short Break',  minutes: 5  },
  long:  { label: 'Long Break',   minutes: 15 },
};

const beep = (freq = 440, dur = 0.8, vol = 0.3) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    osc.type = 'sine';
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {}
};

const playCompletionSound = () => {
  [440, 550, 660, 880].forEach((f, i) => setTimeout(() => beep(f, 0.4, 0.2), i * 200));
};

const updatePomoUI = () => {
  const secs = STATE.pomodoroTime;
  const total = STATE.pomodoroTotal;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  $('#pomoTime').textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  $('#pomoLabel').textContent = POMO_SETTINGS[STATE.pomodoroMode].label;

  const circumference = 534; // 2πr ≈ 2 × π × 85
  const offset = circumference - (secs / total) * circumference;
  $('#pomoProgress').style.strokeDashoffset = offset;

  $('#pomoSessions').textContent = STATE.pomodoroSessions;
  $('#pomoFocusTime').textContent = STATE.pomodoroFocusMinutes + 'm';
  $('#pomoStreak').textContent = STATE.pomodoroStreak + '🔥';

  // Update page title
  if (STATE.pomodoroActive) {
    document.title = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')} — NaturaCalc Pro`;
  } else {
    document.title = 'NaturaCalc Pro — Your Ultimate Student Study Companion';
  }
};

const pomodoroTick = () => {
  if (STATE.pomodoroTime <= 0) {
    clearInterval(STATE.pomodoroInterval);
    STATE.pomodoroActive = false;
    playCompletionSound();

    if (STATE.pomodoroMode === 'focus') {
      STATE.pomodoroSessions++;
      STATE.pomodoroFocusMinutes += POMO_SETTINGS.focus.minutes;
      STATE.pomodoroStreak++;
      LS.set('pomodoroSessions', STATE.pomodoroSessions);
      LS.set('pomodoroFocusMinutes', STATE.pomodoroFocusMinutes);
      LS.set('pomodoroStreak', STATE.pomodoroStreak);
      updateQuickStats();
      showToast('🎉 Focus session complete! Take a break.');
      setPomoMode('short');
    } else {
      showToast('Break over! Ready to focus?');
      setPomoMode('focus');
    }

    $('#pomoStart').innerHTML = '<i class="fas fa-play"></i> Start';
    return;
  }
  STATE.pomodoroTime--;
  if (STATE.pomodoroMode === 'focus') STATE.pomodoroFocusMinutes = Math.max(0, STATE.pomodoroFocusMinutes);
  updatePomoUI();
};

const setPomoMode = (mode) => {
  STATE.pomodoroMode = mode;
  clearInterval(STATE.pomodoroInterval);
  STATE.pomodoroActive = false;
  STATE.pomodoroTime  = POMO_SETTINGS[mode].minutes * 60;
  STATE.pomodoroTotal = STATE.pomodoroTime;
  $$('.pomo-tab').forEach(t => t.classList.toggle('active', t.dataset.mode === mode));
  $('#pomoStart').innerHTML = '<i class="fas fa-play"></i> Start';
  updatePomoUI();
};

const initPomodoro = () => {
  setPomoMode('focus');

  $$('.pomo-tab').forEach(tab => {
    tab.addEventListener('click', () => setPomoMode(tab.dataset.mode));
  });

  $('#pomoStart').addEventListener('click', () => {
    if (STATE.pomodoroActive) {
      clearInterval(STATE.pomodoroInterval);
      STATE.pomodoroActive = false;
      $('#pomoStart').innerHTML = '<i class="fas fa-play"></i> Resume';
    } else {
      STATE.pomodoroActive = true;
      STATE.pomodoroInterval = setInterval(pomodoroTick, 1000);
      $('#pomoStart').innerHTML = '<i class="fas fa-pause"></i> Pause';
    }
  });

  $('#pomoReset').addEventListener('click', () => {
    clearInterval(STATE.pomodoroInterval);
    STATE.pomodoroActive = false;
    setPomoMode(STATE.pomodoroMode);
  });

  $('#pomoSkip').addEventListener('click', () => {
    clearInterval(STATE.pomodoroInterval);
    STATE.pomodoroActive = false;
    const modes = ['focus','short','long'];
    const next = modes[(modes.indexOf(STATE.pomodoroMode) + 1) % modes.length];
    setPomoMode(next);
    showToast(`Skipped to ${POMO_SETTINGS[next].label}`);
  });
};

/* ============================================================
   STUDY MUSIC PLAYER
   ============================================================ */
// Online audio URLs (free, publicly available ambient audio streams)
const PLAYLISTS = {
  rain: {
    label: 'Rain',
    icon: '🌧️',
    tracks: [
      { name: 'Gentle Rain', url: 'https://www.soundjay.com/nature/sounds/rain-03.mp3' },
      { name: 'Heavy Rain',  url: 'https://www.soundjay.com/nature/sounds/rain-06.mp3' },
      { name: 'Rain on Roof',url: 'https://www.soundjay.com/nature/sounds/rain-01.mp3' },
    ],
  },
  forest: {
    label: 'Forest',
    icon: '🌲',
    tracks: [
      { name: 'Birds & Stream',   url: 'https://www.soundjay.com/nature/sounds/birds-1.mp3' },
      { name: 'Morning Forest',   url: 'https://www.soundjay.com/nature/sounds/crickets-1.mp3' },
      { name: 'Wind in Trees',    url: 'https://www.soundjay.com/nature/sounds/wind-in-trees-01.mp3' },
    ],
  },
  ocean: {
    label: 'Ocean',
    icon: '🌊',
    tracks: [
      { name: 'Ocean Waves',      url: 'https://www.soundjay.com/nature/sounds/ocean-wave-1.mp3' },
      { name: 'Beach Surf',       url: 'https://www.soundjay.com/nature/sounds/ocean-wave-2.mp3' },
      { name: 'Calm Sea',         url: 'https://www.soundjay.com/nature/sounds/ocean-wave-3.mp3' },
    ],
  },
  lofi: {
    label: 'Lo-Fi',
    icon: '🎵',
    tracks: [
      { name: 'Lo-Fi Beat 1',     url: 'https://www.bensound.com/bensound-music/bensound-acousticbreeze.mp3' },
      { name: 'Chill Vibes',      url: 'https://www.bensound.com/bensound-music/bensound-sunny.mp3' },
      { name: 'Study Beats',      url: 'https://www.bensound.com/bensound-music/bensound-ukulele.mp3' },
    ],
  },
  piano: {
    label: 'Piano',
    icon: '🎹',
    tracks: [
      { name: 'Piano Calm',       url: 'https://www.bensound.com/bensound-music/bensound-memories.mp3' },
      { name: 'Piano Relax',      url: 'https://www.bensound.com/bensound-music/bensound-romantic.mp3' },
      { name: 'Piano Study',      url: 'https://www.bensound.com/bensound-music/bensound-creativeminds.mp3' },
    ],
  },
  nature: {
    label: 'Nature',
    icon: '🦋',
    tracks: [
      { name: 'Crickets Night',   url: 'https://www.soundjay.com/nature/sounds/crickets-1.mp3' },
      { name: 'River Stream',     url: 'https://www.soundjay.com/nature/sounds/river-1.mp3' },
      { name: 'Wind & Birds',     url: 'https://www.soundjay.com/nature/sounds/wind-chimes-1.mp3' },
    ],
  },
  whitenoise: {
    label: 'White Noise',
    icon: '📻',
    tracks: [
      { name: 'White Noise',      url: 'https://www.soundjay.com/misc/sounds/white-noise-1.mp3' },
      { name: 'Fan Sound',        url: 'https://www.soundjay.com/misc/sounds/white-noise-2.mp3' },
      { name: 'Static Calm',      url: 'https://www.soundjay.com/misc/sounds/white-noise-3.mp3' },
    ],
  },
};

// Fallback: generate audio using Web Audio API (oscillator-based ambient)
const generateAmbient = (type) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'whitenoise') {
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    } else if (type === 'brownnoise') {
      let last = 0;
      for (let i = 0; i < bufferSize; i++) {
        const w = Math.random() * 2 - 1;
        data[i] = (last + 0.02 * w) / 1.02;
        last = data[i];
        data[i] *= 3.5;
      }
    } else {
      // Rain-like noise
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.5;
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = ctx.createGain();
    gain.gain.value = STATE.musicVolume / 100 * 0.5;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    STATE.audioSource = source;
    STATE.audioCtx = ctx;
  } catch {}
};

let musicProgressInterval = null;

const updateMusicProgress = () => {
  const el = $('#musicProgressFill');
  if (!el) return;
  const audio = STATE.audioElement;
  if (audio && audio.duration) {
    el.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
  }
};

const loadTrack = (playlistKey, trackIndex) => {
  STATE.currentPlaylist    = playlistKey;
  STATE.currentTrackIndex  = trackIndex;
  const playlist = PLAYLISTS[playlistKey];
  const track    = playlist.tracks[trackIndex];

  $('#trackName').textContent     = track.name;
  $('#trackCategory').textContent = playlist.label;

  // Stop existing audio
  if (STATE.audioElement) {
    STATE.audioElement.pause();
    STATE.audioElement = null;
  }
  if (STATE.audioSource) {
    try { STATE.audioSource.stop(); } catch {}
    STATE.audioSource = null;
  }
  clearInterval(musicProgressInterval);
  $('#musicProgressFill').style.width = '0%';

  // Create new audio element
  const audio = new Audio();
  audio.crossOrigin = 'anonymous';
  audio.volume = STATE.musicMuted ? 0 : STATE.musicVolume / 100;
  audio.loop = STATE.musicLooped;
  audio.src  = track.url;

  audio.addEventListener('ended', () => {
    if (!STATE.musicLooped) playNextTrack();
  });

  audio.addEventListener('error', () => {
    // Fallback to generated sound
    showToast('⚠️ Stream unavailable — using generated audio');
    generateAmbient('whitenoise');
    $('#albumVinyl').classList.add('spinning');
    $('#albumWaves').classList.add('active');
  });

  audio.addEventListener('canplay', () => {
    musicProgressInterval = setInterval(updateMusicProgress, 500);
  });

  STATE.audioElement = audio;

  if (STATE.musicPlaying) {
    audio.play().catch(() => {
      showToast('⚠️ Tap play to start audio (browser policy)');
    });
    $('#albumVinyl').classList.add('spinning');
    $('#albumWaves').classList.add('active');
  }

  renderTrackList();
};

const playNextTrack = () => {
  const tracks = PLAYLISTS[STATE.currentPlaylist].tracks;
  let next;
  if (STATE.musicShuffled) {
    next = Math.floor(Math.random() * tracks.length);
  } else {
    next = (STATE.currentTrackIndex + 1) % tracks.length;
  }
  loadTrack(STATE.currentPlaylist, next);
};

const playPrevTrack = () => {
  const tracks = PLAYLISTS[STATE.currentPlaylist].tracks;
  const prev = (STATE.currentTrackIndex - 1 + tracks.length) % tracks.length;
  loadTrack(STATE.currentPlaylist, prev);
};

const renderTrackList = () => {
  const list = $('#trackList');
  const playlist = PLAYLISTS[STATE.currentPlaylist];
  list.innerHTML = playlist.tracks.map((t, i) =>
    `<div class="track-item ${i === STATE.currentTrackIndex ? 'active' : ''}" data-idx="${i}">
       <span class="track-num">${i + 1}</span>
       <i class="fas fa-music"></i>
       <span>${t.name}</span>
     </div>`
  ).join('');
  list.querySelectorAll('.track-item').forEach(item => {
    item.addEventListener('click', () => {
      loadTrack(STATE.currentPlaylist, +item.dataset.idx);
      if (!STATE.musicPlaying) {
        STATE.musicPlaying = true;
        if (STATE.audioElement) {
          STATE.audioElement.play().catch(() => {});
          $('#albumVinyl').classList.add('spinning');
          $('#albumWaves').classList.add('active');
        }
        $('#mcPlayIcon').className = 'fas fa-pause';
      }
    });
  });
};

const initMusic = () => {
  // Playlist tabs
  const tabsContainer = $('#playlistTabs');
  Object.entries(PLAYLISTS).forEach(([key, pl]) => {
    const btn = document.createElement('button');
    btn.className = `playlist-tab ${key === STATE.currentPlaylist ? 'active' : ''}`;
    btn.textContent = `${pl.icon} ${pl.label}`;
    btn.addEventListener('click', () => {
      STATE.currentPlaylist = key;
      $$('.playlist-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadTrack(key, 0);
    });
    tabsContainer.appendChild(btn);
  });

  // Controls
  $('#mcPlay').addEventListener('click', () => {
    STATE.musicPlaying = !STATE.musicPlaying;
    if (STATE.musicPlaying) {
      $('#mcPlayIcon').className = 'fas fa-pause';
      if (STATE.audioElement) {
        STATE.audioElement.play().catch(() => showToast('⚠️ Click play again to start audio'));
      } else {
        loadTrack(STATE.currentPlaylist, STATE.currentTrackIndex);
        STATE.audioElement?.play().catch(() => {});
      }
      $('#albumVinyl').classList.add('spinning');
      $('#albumWaves').classList.add('active');
    } else {
      $('#mcPlayIcon').className = 'fas fa-play';
      if (STATE.audioElement) STATE.audioElement.pause();
      $('#albumVinyl').classList.remove('spinning');
      $('#albumWaves').classList.remove('active');
    }
  });

  $('#mcNext').addEventListener('click', playNextTrack);
  $('#mcPrev').addEventListener('click', playPrevTrack);

  $('#mcShuffle').addEventListener('click', () => {
    STATE.musicShuffled = !STATE.musicShuffled;
    $('#mcShuffle').classList.toggle('active', STATE.musicShuffled);
    showToast(`Shuffle ${STATE.musicShuffled ? 'ON' : 'OFF'}`);
  });

  $('#mcLoop').addEventListener('click', () => {
    STATE.musicLooped = !STATE.musicLooped;
    if (STATE.audioElement) STATE.audioElement.loop = STATE.musicLooped;
    $('#mcLoop').classList.toggle('active', STATE.musicLooped);
    showToast(`Loop ${STATE.musicLooped ? 'ON' : 'OFF'}`);
  });

  $('#mcMute').addEventListener('click', () => {
    STATE.musicMuted = !STATE.musicMuted;
    if (STATE.audioElement) STATE.audioElement.volume = STATE.musicMuted ? 0 : STATE.musicVolume / 100;
    $('#mcMute').querySelector('i').className = STATE.musicMuted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
    showToast(`Audio ${STATE.musicMuted ? 'muted' : 'unmuted'}`);
  });

  $('#volumeSlider').addEventListener('input', (e) => {
    STATE.musicVolume = +e.target.value;
    if (STATE.audioElement && !STATE.musicMuted) STATE.audioElement.volume = STATE.musicVolume / 100;
  });

  // Load first track
  loadTrack(STATE.currentPlaylist, 0);
};

/* ============================================================
   STOPWATCH
   ============================================================ */
let swStartTime = 0;
let swElapsed  = 0;
let swLapTime  = 0;
let swLapCount = 0;

const renderLaps = () => {
  const container = $('#swLaps');
  if (STATE.swLaps.length === 0) {
    container.innerHTML = '';
    return;
  }
  container.innerHTML = STATE.swLaps.map((lap, i) =>
    `<div class="sw-lap-item">
       <span class="lap-num">Lap ${i + 1}</span>
       <span>${formatMs(lap.total)}</span>
       <span class="lap-diff">+${formatMs(lap.diff)}</span>
     </div>`
  ).join('');
};

const initStopwatch = () => {
  const display = $('#swDisplay');
  let running = false;
  let startTs = 0;
  let accum   = 0;
  let lapAccum = 0;

  const update = () => {
    const elapsed = accum + (Date.now() - startTs);
    display.textContent = formatMs(elapsed);
  };

  $('#swStart').addEventListener('click', () => {
    if (!running) {
      running = true;
      startTs = Date.now();
      STATE.swInterval = setInterval(update, 17);
      $('#swStart').innerHTML = '<i class="fas fa-pause"></i> Pause';
    } else {
      running = false;
      clearInterval(STATE.swInterval);
      accum += Date.now() - startTs;
      lapAccum = accum;
      $('#swStart').innerHTML = '<i class="fas fa-play"></i> Resume';
    }
  });

  $('#swReset').addEventListener('click', () => {
    running = false;
    clearInterval(STATE.swInterval);
    accum = 0; lapAccum = 0; startTs = 0;
    STATE.swLaps = [];
    display.textContent = '00:00:00.000';
    $('#swStart').innerHTML = '<i class="fas fa-play"></i> Start';
    renderLaps();
  });

  $('#swLap').addEventListener('click', () => {
    if (!running) return;
    const now   = accum + (Date.now() - startTs);
    const diff  = now - lapAccum;
    lapAccum = now;
    STATE.swLaps.push({ total: now, diff });
    renderLaps();
  });
};

/* ============================================================
   COUNTDOWN TIMER
   ============================================================ */
const initCountdown = () => {
  let running = false;
  let endTime = 0;

  const display = $('#cdDisplay');
  const startBtn = $('#cdStart');

  const setTime = (seconds) => {
    STATE.cdTime = seconds;
    STATE.cdTotal = seconds;
    display.textContent = formatTime(seconds);
    running = false;
    clearInterval(STATE.cdInterval);
    startBtn.innerHTML = '<i class="fas fa-play"></i> Start';
  };

  $$('.cd-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.cd-preset').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      setTime(+btn.dataset.minutes * 60);
    });
  });

  $('#cdSet').addEventListener('click', () => {
    const h = parseInt($('#cdHours').value) || 0;
    const m = parseInt($('#cdMinutes').value) || 0;
    const s = parseInt($('#cdSeconds').value) || 0;
    setTime(h * 3600 + m * 60 + s);
    $$('.cd-preset').forEach(b => b.classList.remove('active'));
  });

  startBtn.addEventListener('click', () => {
    if (!STATE.cdTime) return;
    if (!running) {
      running = true;
      endTime = Date.now() + STATE.cdTime * 1000;
      STATE.cdInterval = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
        STATE.cdTime = remaining;
        display.textContent = formatTime(remaining);
        if (remaining <= 0) {
          clearInterval(STATE.cdInterval);
          running = false;
          playCompletionSound();
          display.textContent = '⏰ Done!';
          startBtn.innerHTML = '<i class="fas fa-play"></i> Start';
          showToast('⏰ Countdown complete!');
        }
      }, 250);
      startBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
    } else {
      running = false;
      clearInterval(STATE.cdInterval);
      STATE.cdTime = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      startBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
    }
  });

  $('#cdReset').addEventListener('click', () => {
    running = false;
    clearInterval(STATE.cdInterval);
    setTime(STATE.cdTotal || 0);
  });
};

/* ============================================================
   TODO LIST
   ============================================================ */
const saveTodos = () => LS.set('todos', STATE.todos);

const renderTodos = () => {
  const list = $('#todoList');
  let filtered = STATE.todos;
  if (STATE.todoFilter === 'active') filtered = STATE.todos.filter(t => !t.done);
  if (STATE.todoFilter === 'done')   filtered = STATE.todos.filter(t => t.done);

  const total = STATE.todos.length;
  const done  = STATE.todos.filter(t => t.done).length;
  $('#todoCount').textContent = `${total} tasks — ${done} done`;

  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="es-icon">✅</div><div class="es-text">No tasks here!</div></div>`;
    return;
  }

  list.innerHTML = filtered.map((todo, i) =>
    `<div class="todo-item ${todo.done ? 'done' : ''}" data-id="${todo.id}">
       <div class="todo-check ${todo.done ? 'checked' : ''}" data-action="toggle" data-id="${todo.id}"></div>
       <span class="todo-text">${escHtml(todo.text)}</span>
       <span class="todo-priority priority-${todo.priority}">${todo.priority}</span>
       <button class="todo-del" data-id="${todo.id}"><i class="fas fa-trash"></i></button>
     </div>`
  ).join('');

  list.querySelectorAll('.todo-check').forEach(el => {
    el.addEventListener('click', () => toggleTodo(el.dataset.id));
  });
  list.querySelectorAll('.todo-del').forEach(el => {
    el.addEventListener('click', () => deleteTodo(el.dataset.id));
  });

  updateQuickStats();
};

const escHtml = (s) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

const addTodo = () => {
  const input    = $('#todoInput');
  const priority = $('#todoPriority').value;
  const text = input.value.trim();
  if (!text) return;
  STATE.todos.push({ id: Date.now().toString(), text, done: false, priority, created: new Date().toISOString() });
  saveTodos();
  renderTodos();
  input.value = '';
  showToast('Task added!');
};

const toggleTodo = (id) => {
  const todo = STATE.todos.find(t => t.id === id);
  if (todo) { todo.done = !todo.done; saveTodos(); renderTodos(); }
};

const deleteTodo = (id) => {
  STATE.todos = STATE.todos.filter(t => t.id !== id);
  saveTodos();
  renderTodos();
  showToast('Task deleted');
};

const initTodo = () => {
  $('#todoAdd').addEventListener('click', addTodo);
  $('#todoInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') addTodo(); });

  $$('.todo-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.todo-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      STATE.todoFilter = btn.dataset.filter;
      renderTodos();
    });
  });

  $('#todoClearDone').addEventListener('click', () => {
    STATE.todos = STATE.todos.filter(t => !t.done);
    saveTodos();
    renderTodos();
    showToast('Completed tasks cleared');
  });

  renderTodos();
};

/* ============================================================
   STICKY NOTES
   ============================================================ */
const NOTE_COLORS = ['note-yellow','note-green','note-blue','note-pink','note-purple','note-orange'];

const saveNotes = () => LS.set('notes', STATE.notes);

const renderNotes = () => {
  const grid = $('#notesGrid');
  if (STATE.notes.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="es-icon">📝</div><div class="es-text">No notes yet. Click "+ New Note" to add one.</div></div>`;
    updateQuickStats();
    return;
  }
  grid.innerHTML = STATE.notes.map(note =>
    `<div class="note-card ${note.color}" data-id="${note.id}">
       <div class="note-header">
         <input class="note-title" value="${escHtml(note.title)}" placeholder="Title..." maxlength="40" data-id="${note.id}" />
         <button class="note-del" data-id="${note.id}"><i class="fas fa-times"></i></button>
       </div>
       <textarea class="note-body" placeholder="Write something..." data-id="${note.id}">${escHtml(note.body)}</textarea>
       <div class="note-footer">${new Date(note.updated).toLocaleDateString()}</div>
     </div>`
  ).join('');

  grid.querySelectorAll('.note-title').forEach(el => {
    el.addEventListener('input', (e) => {
      const n = STATE.notes.find(n => n.id === e.target.dataset.id);
      if (n) { n.title = e.target.value; n.updated = Date.now(); saveNotes(); }
    });
  });
  grid.querySelectorAll('.note-body').forEach(el => {
    el.addEventListener('input', (e) => {
      const n = STATE.notes.find(n => n.id === e.target.dataset.id);
      if (n) { n.body = e.target.value; n.updated = Date.now(); saveNotes(); }
    });
  });
  grid.querySelectorAll('.note-del').forEach(el => {
    el.addEventListener('click', (e) => {
      STATE.notes = STATE.notes.filter(n => n.id !== e.target.closest('.note-del').dataset.id);
      saveNotes();
      renderNotes();
      showToast('Note deleted');
    });
  });

  updateQuickStats();
};

const addNote = () => {
  const color = NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
  STATE.notes.unshift({ id: Date.now().toString(), title: '', body: '', color, updated: Date.now() });
  saveNotes();
  renderNotes();
};

const initNotes = () => {
  $('#addNoteBtn').addEventListener('click', addNote);
  renderNotes();
};

/* ============================================================
   FORMULA BOOK
   ============================================================ */
const FORMULAS = {
  math: {
    label: '🔢 Mathematics',
    sections: [
      {
        title: 'Algebra',
        items: [
          { name: 'Quadratic Formula',      eq: 'x = (−b ± √(b²−4ac)) / 2a' },
          { name: 'Sum of GP',              eq: 'S = a(1 − rⁿ) / (1 − r)' },
          { name: 'Sum of AP',              eq: 'S = n/2 × (2a + (n−1)d)' },
          { name: 'Binomial Theorem',       eq: '(a+b)ⁿ = Σ C(n,k) aⁿ⁻ᵏ bᵏ' },
          { name: 'Distance Formula',       eq: 'd = √((x₂−x₁)² + (y₂−y₁)²)' },
          { name: 'Midpoint Formula',       eq: 'M = ((x₁+x₂)/2, (y₁+y₂)/2)' },
          { name: 'Slope',                  eq: 'm = (y₂−y₁) / (x₂−x₁)' },
          { name: 'Line Equation',          eq: 'y = mx + c' },
        ],
      },
      {
        title: 'Trigonometry',
        items: [
          { name: 'Pythagoras',             eq: 'a² + b² = c²' },
          { name: 'sin²θ + cos²θ',         eq: '= 1' },
          { name: '1 + tan²θ',             eq: '= sec²θ' },
          { name: 'sin(A±B)',               eq: 'sinA·cosB ± cosA·sinB' },
          { name: 'cos(A±B)',               eq: 'cosA·cosB ∓ sinA·sinB' },
          { name: 'tan(A+B)',               eq: '(tanA + tanB) / (1 − tanA·tanB)' },
          { name: 'Sine Rule',              eq: 'a/sinA = b/sinB = c/sinC' },
          { name: 'Cosine Rule',            eq: 'a² = b² + c² − 2bc·cosA' },
        ],
      },
      {
        title: 'Calculus',
        items: [
          { name: 'Derivative of xⁿ',      eq: 'd/dx (xⁿ) = n·xⁿ⁻¹' },
          { name: 'Product Rule',           eq: 'd/dx(uv) = u·v\' + v·u\'' },
          { name: 'Quotient Rule',          eq: 'd/dx(u/v) = (v·u\' − u·v\') / v²' },
          { name: 'Chain Rule',             eq: 'd/dx(f(g(x))) = f\'(g(x))·g\'(x)' },
          { name: '∫xⁿ dx',               eq: '= xⁿ⁺¹/(n+1) + C' },
          { name: '∫eˣ dx',               eq: '= eˣ + C' },
          { name: '∫sin(x) dx',           eq: '= −cos(x) + C' },
          { name: '∫cos(x) dx',           eq: '= sin(x) + C' },
        ],
      },
    ],
  },
  physics: {
    label: '⚡ Physics',
    sections: [
      {
        title: 'Mechanics',
        items: [
          { name: "Newton's 2nd Law",       eq: 'F = ma' },
          { name: 'Kinetic Energy',         eq: 'KE = ½mv²' },
          { name: 'Potential Energy',       eq: 'PE = mgh' },
          { name: 'Work Done',              eq: 'W = F·d·cosθ' },
          { name: 'Power',                  eq: 'P = W/t = F·v' },
          { name: 'Momentum',               eq: 'p = mv' },
          { name: 'Impulse',                eq: 'J = F·Δt = Δp' },
          { name: 'Centripetal Force',      eq: 'F = mv²/r' },
          { name: 'Escape Velocity',        eq: 'v = √(2GM/R)' },
        ],
      },
      {
        title: 'Waves & Light',
        items: [
          { name: 'Wave Equation',          eq: 'v = f·λ' },
          { name: "Snell's Law",            eq: 'n₁sinθ₁ = n₂sinθ₂' },
          { name: 'Lens Formula',           eq: '1/f = 1/v + 1/u' },
          { name: 'Mirror Formula',         eq: '1/f = 1/v + 1/u' },
          { name: 'Magnification',          eq: 'm = v/u = hi/ho' },
          { name: 'Doppler Effect',         eq: 'f\' = f(v±v₀)/(v∓vs)' },
        ],
      },
      {
        title: 'Electricity',
        items: [
          { name: "Ohm's Law",              eq: 'V = IR' },
          { name: 'Power (Electric)',       eq: 'P = VI = I²R = V²/R' },
          { name: "Coulomb's Law",          eq: 'F = kq₁q₂/r²' },
          { name: 'Electric Field',         eq: 'E = F/q = kQ/r²' },
          { name: 'Capacitance',            eq: 'C = Q/V' },
          { name: 'Series R',               eq: 'R = R₁+R₂+R₃' },
          { name: 'Parallel R',             eq: '1/R = 1/R₁+1/R₂+...' },
          { name: "Faraday's Law",          eq: 'EMF = −dΦ/dt' },
        ],
      },
    ],
  },
  chemistry: {
    label: '🧪 Chemistry',
    sections: [
      {
        title: 'Gas Laws',
        items: [
          { name: "Boyle's Law",            eq: 'P₁V₁ = P₂V₂ (T=const)' },
          { name: "Charles' Law",           eq: 'V₁/T₁ = V₂/T₂ (P=const)' },
          { name: 'Ideal Gas Law',          eq: 'PV = nRT' },
          { name: "Graham's Law",           eq: 'r₁/r₂ = √(M₂/M₁)' },
        ],
      },
      {
        title: 'Thermodynamics',
        items: [
          { name: '1st Law of TD',          eq: 'ΔU = Q − W' },
          { name: 'Gibbs Free Energy',      eq: 'ΔG = ΔH − TΔS' },
          { name: 'Enthalpy',               eq: 'ΔH = ΔU + PΔV' },
          { name: 'Entropy (ideal)',        eq: 'ΔS = Q/T' },
        ],
      },
      {
        title: 'Mole & Concentration',
        items: [
          { name: 'Moles',                  eq: 'n = m / M' },
          { name: "Avogadro's Number",      eq: 'N = n × 6.022×10²³' },
          { name: 'Molarity',               eq: 'M = n / V(L)' },
          { name: 'pH Formula',             eq: 'pH = −log[H⁺]' },
          { name: 'Henderson-H.',           eq: 'pH = pKa + log([A⁻]/[HA])' },
          { name: 'Rate Law',               eq: 'Rate = k[A]ᵐ[B]ⁿ' },
        ],
      },
    ],
  },
  stats: {
    label: '📊 Statistics',
    sections: [
      {
        title: 'Central Tendency',
        items: [
          { name: 'Mean',                   eq: 'x̄ = Σx / n' },
          { name: 'Median',                 eq: 'Middle value (sorted)' },
          { name: 'Mode',                   eq: 'Most frequent value' },
          { name: 'Weighted Mean',          eq: 'x̄ = Σ(wᵢxᵢ) / Σwᵢ' },
          { name: 'Geometric Mean',         eq: 'GM = (x₁·x₂...xₙ)^(1/n)' },
        ],
      },
      {
        title: 'Dispersion',
        items: [
          { name: 'Variance',               eq: 'σ² = Σ(xᵢ−x̄)² / n' },
          { name: 'Std Deviation',          eq: 'σ = √(σ²)' },
          { name: 'Range',                  eq: 'R = Max − Min' },
          { name: 'IQR',                    eq: 'IQR = Q₃ − Q₁' },
        ],
      },
      {
        title: 'Probability',
        items: [
          { name: 'Basic Probability',      eq: 'P(A) = favorable / total' },
          { name: "Bayes' Theorem",         eq: 'P(A|B) = P(B|A)·P(A)/P(B)' },
          { name: 'Binomial Prob.',         eq: 'P(X=k) = C(n,k)·pᵏ·(1−p)ⁿ⁻ᵏ' },
          { name: 'Normal Distribution',   eq: 'f(x) = e^(−(x−μ)²/2σ²) / (σ√2π)' },
          { name: 'Correlation Coeff.',    eq: 'r = Σ(x−x̄)(y−ȳ) / (n·σx·σy)' },
        ],
      },
    ],
  },
  geometry: {
    label: '📐 Geometry',
    sections: [
      {
        title: 'Areas',
        items: [
          { name: 'Rectangle',             eq: 'A = l × w' },
          { name: 'Triangle',              eq: 'A = ½ × b × h' },
          { name: 'Circle',                eq: 'A = πr²' },
          { name: 'Trapezoid',             eq: 'A = ½(a+b)h' },
          { name: 'Parallelogram',         eq: 'A = b × h' },
          { name: "Heron's Formula",       eq: 'A = √(s(s−a)(s−b)(s−c))' },
          { name: 'Ellipse',               eq: 'A = π·a·b' },
          { name: 'Sector',                eq: 'A = ½r²θ (θ in rad)' },
        ],
      },
      {
        title: 'Volumes',
        items: [
          { name: 'Cube',                  eq: 'V = a³' },
          { name: 'Cuboid',                eq: 'V = l·w·h' },
          { name: 'Sphere',                eq: 'V = (4/3)πr³' },
          { name: 'Cylinder',              eq: 'V = πr²h' },
          { name: 'Cone',                  eq: 'V = (1/3)πr²h' },
          { name: 'Pyramid',               eq: 'V = (1/3) × base area × h' },
        ],
      },
      {
        title: 'Perimeters & Circumference',
        items: [
          { name: 'Circle Circumference',  eq: 'C = 2πr = πd' },
          { name: 'Rectangle Perimeter',   eq: 'P = 2(l + w)' },
          { name: 'Triangle Perimeter',    eq: 'P = a + b + c' },
          { name: 'Arc Length',            eq: 'L = rθ (θ in rad)' },
        ],
      },
    ],
  },
};

const renderFormulas = (tabKey, searchTerm = '') => {
  const data = FORMULAS[tabKey];
  const content = $('#formulaContent');
  if (!data) return;

  const term = searchTerm.toLowerCase();

  const html = data.sections.map(section => {
    const filtered = section.items.filter(item =>
      !term || item.name.toLowerCase().includes(term) || item.eq.toLowerCase().includes(term)
    );
    if (filtered.length === 0) return '';
    return `
      <div class="formula-section">
        <div class="formula-cat-title" onclick="this.classList.toggle('open'); this.nextElementSibling.classList.toggle('open');">
          <span>${section.title}</span>
          <i class="fas fa-chevron-down"></i>
        </div>
        <div class="formula-items ${term ? 'open' : ''}">
          ${filtered.map(item =>
            `<div class="formula-item">
               <span class="formula-name">${item.name}</span>
               <span class="formula-eq">${item.eq}</span>
             </div>`
          ).join('')}
        </div>
      </div>`;
  }).join('');

  content.innerHTML = html || `<div class="empty-state"><div class="es-icon">🔍</div><div class="es-text">No formulas found for "${searchTerm}"</div></div>`;
};

const initFormulas = () => {
  const tabContainer = $('#formulaTabs');
  Object.entries(FORMULAS).forEach(([key, data]) => {
    const btn = document.createElement('button');
    btn.className = `formula-tab ${key === 'math' ? 'active' : ''}`;
    btn.textContent = data.label;
    btn.addEventListener('click', () => {
      STATE.currentFormulaTab = key;
      $$('.formula-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderFormulas(key, $('#formulaSearch').value);
    });
    tabContainer.appendChild(btn);
  });

  $('#formulaSearch').addEventListener('input', (e) => {
    renderFormulas(STATE.currentFormulaTab, e.target.value);
  });

  renderFormulas('math');
};

/* ============================================================
   UNIT CONVERTER
   ============================================================ */
const CONVERSIONS = {
  length: {
    label: '📏 Length',
    units: {
      'Meter (m)':          1,
      'Kilometer (km)':     1000,
      'Centimeter (cm)':    0.01,
      'Millimeter (mm)':    0.001,
      'Mile (mi)':          1609.344,
      'Yard (yd)':          0.9144,
      'Foot (ft)':          0.3048,
      'Inch (in)':          0.0254,
      'Nautical Mile':      1852,
      'Light Year (ly)':    9.461e15,
    },
  },
  weight: {
    label: '⚖️ Weight',
    units: {
      'Kilogram (kg)':      1,
      'Gram (g)':           0.001,
      'Milligram (mg)':     1e-6,
      'Pound (lb)':         0.453592,
      'Ounce (oz)':         0.0283495,
      'Tonne (t)':          1000,
      'Stone (st)':         6.35029,
    },
  },
  temperature: {
    label: '🌡️ Temperature',
    units: { 'Celsius (°C)': 'C', 'Fahrenheit (°F)': 'F', 'Kelvin (K)': 'K', 'Rankine (°R)': 'R' },
  },
  area: {
    label: '📐 Area',
    units: {
      'Square Meter (m²)':      1,
      'Square Kilometer (km²)': 1e6,
      'Square Centimeter (cm²)':1e-4,
      'Square Foot (ft²)':      0.092903,
      'Square Inch (in²)':      6.4516e-4,
      'Acre':                   4046.86,
      'Hectare (ha)':           10000,
      'Square Mile':            2.59e6,
    },
  },
  volume: {
    label: '🧪 Volume',
    units: {
      'Liter (L)':           1,
      'Milliliter (mL)':     0.001,
      'Cubic Meter (m³)':    1000,
      'Cubic Centimeter':    0.001,
      'Gallon (US gal)':     3.78541,
      'Quart (US qt)':       0.946353,
      'Pint (US pt)':        0.473176,
      'Fluid Ounce (fl oz)': 0.0295735,
      'Cup':                 0.236588,
      'Tablespoon':          0.0147868,
      'Teaspoon':            0.00492892,
    },
  },
  speed: {
    label: '💨 Speed',
    units: {
      'Meter/Second (m/s)':     1,
      'Kilometer/Hour (km/h)':  0.277778,
      'Mile/Hour (mph)':         0.44704,
      'Foot/Second (ft/s)':      0.3048,
      'Knot':                   0.514444,
      'Speed of Light (c)':     2.998e8,
    },
  },
  time: {
    label: '⏱️ Time',
    units: {
      'Second (s)':    1,
      'Minute (min)':  60,
      'Hour (hr)':     3600,
      'Day':           86400,
      'Week':          604800,
      'Month (30d)':   2592000,
      'Year (365d)':   31536000,
      'Millisecond':   0.001,
      'Microsecond':   1e-6,
      'Nanosecond':    1e-9,
    },
  },
  currency: {
    label: '💰 Currency (Static)',
    units: {
      'USD ($)':     1,
      'EUR (€)':     0.92,
      'GBP (£)':     0.79,
      'JPY (¥)':     149.5,
      'INR (₹)':     83.2,
      'CAD (C$)':    1.36,
      'AUD (A$)':    1.55,
      'CHF':         0.90,
      'CNY (¥)':     7.24,
      'KRW (₩)':     1320,
      'BRL (R$)':    4.97,
      'MXN':         17.2,
      'SGD':         1.35,
      'HKD':         7.82,
      'NOK':         10.7,
      'SEK':         10.4,
      'DKK':         6.88,
      'AED':         3.67,
      'SAR':         3.75,
      'ZAR':         18.6,
    },
  },
};

const convertTemperature = (val, from, to) => {
  const fSymbol = CONVERSIONS.temperature.units[from];
  const tSymbol = CONVERSIONS.temperature.units[to];
  // Convert to Celsius first
  let celsius;
  switch (fSymbol) {
    case 'C': celsius = val; break;
    case 'F': celsius = (val - 32) * 5/9; break;
    case 'K': celsius = val - 273.15; break;
    case 'R': celsius = (val - 491.67) * 5/9; break;
  }
  switch (tSymbol) {
    case 'C': return celsius;
    case 'F': return celsius * 9/5 + 32;
    case 'K': return celsius + 273.15;
    case 'R': return celsius * 9/5 + 491.67;
  }
};

const populateConverterUnits = (cat) => {
  const fromSel = $('#convFromUnit');
  const toSel   = $('#convToUnit');
  const units = Object.keys(CONVERSIONS[cat].units);
  fromSel.innerHTML = units.map((u,i) => `<option value="${u}" ${i===0?'selected':''}>${u}</option>`).join('');
  toSel.innerHTML   = units.map((u,i) => `<option value="${u}" ${i===1?'selected':''}>${u}</option>`).join('');
};

const doConversion = () => {
  const cat   = STATE.currentConverterCat;
  const val   = parseFloat($('#convInput').value);
  if (isNaN(val)) { $('#convOutput').value = ''; return; }
  const from  = $('#convFromUnit').value;
  const to    = $('#convToUnit').value;

  let result;
  if (cat === 'temperature') {
    result = convertTemperature(val, from, to);
  } else {
    const fromFactor = CONVERSIONS[cat].units[from];
    const toFactor   = CONVERSIONS[cat].units[to];
    result = val * (fromFactor / toFactor);
  }

  $('#convOutput').value = parseFloat(result.toPrecision(10));
};

const initConverter = () => {
  const catsContainer = $('#converterCats');
  Object.entries(CONVERSIONS).forEach(([key, data]) => {
    const btn = document.createElement('button');
    btn.className = `conv-cat-btn ${key === 'length' ? 'active' : ''}`;
    btn.textContent = data.label;
    btn.addEventListener('click', () => {
      STATE.currentConverterCat = key;
      $$('.conv-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      populateConverterUnits(key);
      doConversion();
    });
    catsContainer.appendChild(btn);
  });

  populateConverterUnits('length');

  $('#convInput').addEventListener('input', doConversion);
  $('#convFromUnit').addEventListener('change', doConversion);
  $('#convToUnit').addEventListener('change', doConversion);

  $('#convSwap').addEventListener('click', () => {
    const fromSel = $('#convFromUnit');
    const toSel   = $('#convToUnit');
    const tmpVal  = fromSel.value;
    fromSel.value = toSel.value;
    toSel.value   = tmpVal;
    const tmpInput = $('#convInput').value;
    const tmpOut   = $('#convOutput').value;
    $('#convInput').value  = tmpOut;
    $('#convOutput').value = tmpInput;
    doConversion();
  });
};

/* ============================================================
   STUDY TRACKER
   ============================================================ */
const getTodayStudyMinutes = () => {
  const today = todayKey();
  return STATE.studyLog
    .filter(s => s.dateKey === today)
    .reduce((sum, s) => sum + s.minutes, 0);
};

const getWeekStudyHours = () => {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0,0,0,0);
  return STATE.studyLog
    .filter(s => new Date(s.timestamp) >= startOfWeek)
    .reduce((sum, s) => sum + s.minutes, 0) / 60;
};

const getMonthStudyHours = () => {
  const now = new Date();
  return STATE.studyLog
    .filter(s => {
      const d = new Date(s.timestamp);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, s) => sum + s.minutes, 0) / 60;
};

const getWeeklyData = () => {
  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const now  = new Date();
  const result = days.map((d, i) => {
    const target = new Date(now);
    target.setDate(now.getDate() - now.getDay() + i);
    const dk = `${target.getFullYear()}-${target.getMonth()}-${target.getDate()}`;
    const mins = STATE.studyLog.filter(s => s.dateKey === dk).reduce((sum, s) => sum + s.minutes, 0);
    return { day: d, hours: +(mins / 60).toFixed(1) };
  });
  return result;
};

const logStudySession = () => {
  const h = parseInt($('#logHours').value) || 0;
  const m = parseInt($('#logMinutes').value) || 0;
  const subject = $('#logSubject').value.trim() || 'General Study';
  const totalMins = h * 60 + m;
  if (totalMins <= 0) { showToast('Please enter a valid duration'); return; }

  STATE.studyLog.unshift({
    id: Date.now().toString(),
    minutes: totalMins,
    subject,
    dateKey: todayKey(),
    timestamp: new Date().toISOString(),
  });
  if (STATE.studyLog.length > 200) STATE.studyLog.pop();
  LS.set('studyLog', STATE.studyLog);
  updateTrackerUI();
  showToast(`✅ Logged ${h}h ${m}m of ${subject}`);
};

const updateTrackerUI = () => {
  const todayMins  = getTodayStudyMinutes();
  const weekHours  = getWeekStudyHours();
  const monthHours = getMonthStudyHours();
  const goalMins   = STATE.dailyGoal * 60;
  const pct        = Math.min(100, Math.round((todayMins / goalMins) * 100));

  $('#todayHours').textContent  = `${Math.floor(todayMins/60)}h ${todayMins%60}m`;
  $('#weekHours').textContent   = `${weekHours.toFixed(1)}h`;
  $('#monthHours').textContent  = `${monthHours.toFixed(1)}h`;
  $('#studyStreak').textContent = calculateStreak();
  $('#goalProgress').style.width = `${pct}%`;
  $('#goalPct').textContent      = `${pct}% of daily goal (${STATE.dailyGoal}h)`;
  $('#dailyGoalInput').value     = STATE.dailyGoal;

  // Study log list
  const list = $('#studyLogList');
  const recent = STATE.studyLog.slice(0, 10);
  if (recent.length === 0) {
    list.innerHTML = '<div class="empty-state"><div class="es-icon">📚</div><div class="es-text">No sessions logged yet</div></div>';
  } else {
    list.innerHTML = recent.map(s =>
      `<div class="th-item">
         <span class="th-time">${Math.floor(s.minutes/60)}h ${s.minutes%60}m</span>
         <span>${escHtml(s.subject)}</span>
         <span class="th-subject">${new Date(s.timestamp).toLocaleDateString()}</span>
         <button class="th-del" onclick="deleteStudyLog('${s.id}')"><i class="fas fa-trash"></i></button>
       </div>`
    ).join('');
  }

  updateWeeklyChart();
};

window.deleteStudyLog = (id) => {
  STATE.studyLog = STATE.studyLog.filter(s => s.id !== id);
  LS.set('studyLog', STATE.studyLog);
  updateTrackerUI();
};

const calculateStreak = () => {
  const days = new Set(STATE.studyLog.map(s => s.dateKey));
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dk = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    if (days.has(dk)) streak++;
    else if (i > 0) break;
  }
  return streak;
};

const updateWeeklyChart = () => {
  const data = getWeeklyData();
  const maxH = Math.max(1, ...data.map(d => d.hours));

  const barsContainer   = $('#chartBars');
  const labelsContainer = $('#chartLabels');
  if (!barsContainer) return;

  barsContainer.innerHTML = data.map(d => {
    const pct = Math.round((d.hours / maxH) * 100);
    return `<div class="chart-bar-item">
      <div class="chart-bar" style="height:${pct}%" data-val="${d.hours}h"></div>
    </div>`;
  }).join('');

  labelsContainer.innerHTML = data.map(d =>
    `<div class="chart-label-item">${d.day}</div>`
  ).join('');
};

const initTracker = () => {
  $('#logStudyBtn').addEventListener('click', logStudySession);
  $('#setGoalBtn').addEventListener('click', () => {
    const goal = parseFloat($('#dailyGoalInput').value);
    if (goal > 0 && goal <= 24) {
      STATE.dailyGoal = goal;
      LS.set('dailyGoal', goal);
      updateTrackerUI();
      showToast(`Daily goal set to ${goal}h`);
    }
  });
  updateTrackerUI();
};

/* ============================================================
   QUICK STATS (right sidebar)
   ============================================================ */
const updateQuickStats = () => {
  const activeTasks = STATE.todos.filter(t => !t.done).length;
  $('#qsTasks').textContent     = activeTasks;
  $('#qsNotes').textContent     = STATE.notes.length;
  $('#qsPomodoros').textContent = STATE.pomodoroSessions;
};

/* ============================================================
   CALENDAR & PLANNER
   ============================================================ */
const renderCalendar = () => {
  const date = STATE.calendarDate;
  const year = date.getFullYear();
  const month= date.getMonth();
  const today= new Date();

  $('#calMonthYear').textContent = `${MONTHS[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const calDays = $('#calDays');
  let html = '';

  // Previous month filler
  for (let i = firstDay - 1; i >= 0; i--) {
    html += `<div class="cal-day other-month">${prevMonthDays - i}</div>`;
  }

  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dk = `${year}-${month}-${d}`;
    const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
    const isSelected = STATE.selectedCalDate === dk;
    const hasEvent = STATE.plannerEvents[dk] && STATE.plannerEvents[dk].length > 0;
    html += `<div class="cal-day ${isToday?'today':''} ${isSelected?'selected':''} ${hasEvent?'has-event':''}" data-dk="${dk}" data-d="${d}">${d}</div>`;
  }

  // Next month filler
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  for (let d = 1; d <= totalCells - firstDay - daysInMonth; d++) {
    html += `<div class="cal-day other-month">${d}</div>`;
  }

  calDays.innerHTML = html;

  calDays.querySelectorAll('.cal-day:not(.other-month)').forEach(el => {
    el.addEventListener('click', () => {
      STATE.selectedCalDate = el.dataset.dk;
      renderCalendar();
      renderPlannerList();
      const [y, m, da] = el.dataset.dk.split('-');
      $('#plannerDate').textContent = `${MONTHS[+m]} ${da}, ${y}`;
    });
  });
};

const renderPlannerList = () => {
  const dk = STATE.selectedCalDate;
  const list = $('#plannerList');
  if (!dk) { list.innerHTML = ''; return; }
  const events = STATE.plannerEvents[dk] || [];
  if (events.length === 0) {
    list.innerHTML = '<div class="empty-state" style="padding:16px"><div class="es-icon">📅</div><div class="es-text">No events for this day</div></div>';
    return;
  }
  list.innerHTML = events.map((ev, i) =>
    `<div class="planner-item">
       <span>${escHtml(ev)}</span>
       <button onclick="deletePlannerEvent('${dk}', ${i})"><i class="fas fa-trash"></i></button>
     </div>`
  ).join('');
};

window.deletePlannerEvent = (dk, idx) => {
  STATE.plannerEvents[dk].splice(idx, 1);
  LS.set('plannerEvents', STATE.plannerEvents);
  renderPlannerList();
  renderCalendar();
};

const initCalendar = () => {
  $('#calPrev').addEventListener('click', () => {
    STATE.calendarDate.setMonth(STATE.calendarDate.getMonth() - 1);
    renderCalendar();
  });
  $('#calNext').addEventListener('click', () => {
    STATE.calendarDate.setMonth(STATE.calendarDate.getMonth() + 1);
    renderCalendar();
  });
  $('#plannerAdd').addEventListener('click', () => {
    const input = $('#plannerInput');
    const text  = input.value.trim();
    if (!text || !STATE.selectedCalDate) { showToast('Please select a date and enter an event'); return; }
    if (!STATE.plannerEvents[STATE.selectedCalDate]) STATE.plannerEvents[STATE.selectedCalDate] = [];
    STATE.plannerEvents[STATE.selectedCalDate].push(text);
    LS.set('plannerEvents', STATE.plannerEvents);
    input.value = '';
    renderPlannerList();
    renderCalendar();
    showToast('Event added!');
  });
  $('#plannerInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#plannerAdd').click(); });
  renderCalendar();
};

/* ============================================================
   FOCUS MODE
   ============================================================ */
const initFocusMode = () => {
  $('#focusModeBtn').addEventListener('click', () => {
    STATE.focusModeActive = true;
    STATE.focusSeconds = 0;
    $('#focusOverlay').style.display = 'flex';
    STATE.focusInterval = setInterval(() => {
      STATE.focusSeconds++;
    }, 1000);
  });

  $('#exitFocus').addEventListener('click', () => {
    STATE.focusModeActive = false;
    clearInterval(STATE.focusInterval);
    $('#focusOverlay').style.display = 'none';
  });
};

/* ============================================================
   INIT ALL
   ============================================================ */
const init = () => {
  loadFromStorage();
  initBackground();
  updateClock();
  setInterval(updateClock, 1000);
  initTheme();
  initNavigation();
  initQuotes();
  initCalculator();
  initKeyboard();
  initPomodoro();
  initMusic();
  initStopwatch();
  initCountdown();
  initTodo();
  initNotes();
  initFormulas();
  initConverter();
  initTracker();
  initCalendar();
  initFocusMode();
  updateQuickStats();
  renderTodos();
  renderNotes();

  // Switch to calculator panel by default
  switchPanel('calculator');

  console.log('%c🌿 NaturaCalc Pro loaded successfully!', 'color:#22c55e; font-size:14px; font-weight:bold;');
};

document.addEventListener('DOMContentLoaded', init);
