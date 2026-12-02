'use strict';

const STORAGE_KEY = 'rdm:options';
const MIN_OPTIONS = 2;
const SPIN_MS = 4400;
const TAU = Math.PI * 2;
const COLORS = ['#FF6B6B', '#FFA94D', '#FFD43B', '#69DB7C', '#38D9A9', '#4DABF7', '#748FFC', '#DA77F2'];
const DEFAULT_OPTIONS = ['Nasi Goreng', 'Mie Ayam', 'Soto', 'Sate', 'Bakso'];

const PRESETS = {
  makan: { name: 'Makan Siang', options: ['Nasi Goreng', 'Mie Ayam', 'Soto Ayam', 'Sate Ayam', 'Bakso', 'Gado-gado', 'Nasi Padang'] },
  ngopi: { name: 'Ngopi Sore', options: ['Kopi Susu', 'Americano', 'Latte', 'Cappuccino', 'Teh Tarik', 'Matcha'] },
  liburan: { name: 'Liburan', options: ['Pantai', 'Pegunungan', 'Yogyakarta', 'Bali', 'Bandung', 'Labuan Bajo'] }
};

const ICON_X = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const el = {
  controls: $('#controls'),
  form: $('#option-form'),
  input: $('#option-input'),
  error: $('#option-error'),
  list: $('#option-list'),
  listEmpty: $('#list-empty'),
  badge: $('#count-badge'),
  btnClear: $('#btn-clear'),
  wheel: $('#wheel'),
  canvas: $('#wheel-canvas'),
  empty: $('#wheel-empty'),
  emptyTitle: $('#empty-title'),
  pointer: $('#pointer'),
  btnSpin: $('#btn-spin'),
  spinLabel: $('#spin-label'),
  spinHint: $('#spin-hint'),
  dialog: $('#result-dialog'),
  resultName: $('#result-name'),
  confetti: $('#confetti'),
  toast: $('#toast'),
  toastText: $('#toast-text'),
  toastUndo: $('#toast-undo')
};

const state = { options: [], rotation: 0, spinning: false, lastAddedId: null, winnerId: null };
let nextId = 1;
let toastTimer;
let undoHandler = null;

const rand = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const randomInt = (max) => Math.floor(rand() * max);
const mod = (value, base) => ((value % base) + base) % base;
const easeOutQuart = (t) => 1 - (1 - t) ** 4;
const makeOption = (text) => ({ id: nextId++, text });

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, (char) => map[char]);
}

function colorFor(index, total) {
  let slot = index % COLORS.length;
  if (index === total - 1 && total > 1 && slot === 0) slot = 4;
  return COLORS[slot];
}

function loadOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      return saved.filter((text) => typeof text === 'string' && text.trim()).map(makeOption);
    }
  } catch {
    console.warn('Data tersimpan tidak bisa dibaca, memakai daftar contoh.');
  }
  return DEFAULT_OPTIONS.map(makeOption);
}

function saveOptions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.options.map((option) => option.text)));
  } catch {
    console.warn('Data gagal disimpan ke browser.');
  }
}

function renderList() {
  const total = state.options.length;

  el.list.innerHTML = state.options.map((option, index) => `
    <li class="option-item${option.id === state.lastAddedId ? ' is-new' : ''}" data-id="${option.id}">
      <span class="dot" style="background:${colorFor(index, total)}"></span>
      <span class="option-text">${escapeHtml(option.text)}</span>
      <button type="button" class="icon-btn" data-remove="${option.id}" aria-label="Hapus ${escapeHtml(option.text)}">${ICON_X}</button>
    </li>`).join('');

  if (state.lastAddedId !== null && el.list.lastElementChild) {
    el.list.lastElementChild.scrollIntoView({ block: 'nearest' });
  }
  state.lastAddedId = null;

  el.badge.textContent = `${total} pilihan`;
  el.listEmpty.hidden = total > 0;
}

function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let end = text.length;
  while (end > 1 && ctx.measureText(`${text.slice(0, end)}…`).width > maxWidth) end--;
  return `${text.slice(0, end).trimEnd()}…`;
}

function drawWheel() {
  const size = el.wheel.clientWidth;
  if (!size) return;

  const dpr = window.devicePixelRatio || 1;
  const ctx = el.canvas.getContext('2d');
  el.canvas.width = el.canvas.height = Math.round(size * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);

  const total = state.options.length;
  const center = size / 2;
  const outer = center - 1;

  if (total < MIN_OPTIONS) {
    ctx.beginPath();
    ctx.arc(center, center, outer - 2.5, 0, TAU);
    ctx.fillStyle = '#ecebff';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#5b4bff';
    ctx.stroke();
    return;
  }

  const rim = Math.max(10, size * 0.032);
  const inner = outer - rim;
  const segment = TAU / total;

  ctx.beginPath();
  ctx.arc(center, center, outer, 0, TAU);
  ctx.fillStyle = '#4636e0';
  ctx.fill();

  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * TAU;
    ctx.beginPath();
    ctx.arc(center + Math.cos(angle) * (inner + rim / 2), center + Math.sin(angle) * (inner + rim / 2), Math.max(1.6, rim * 0.17), 0, TAU);
    ctx.fillStyle = i % 2 ? '#ffc93c' : '#ffffff';
    ctx.fill();
  }

  state.options.forEach((option, index) => {
    const start = -Math.PI / 2 + index * segment;
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, inner, start, start + segment);
    ctx.closePath();
    ctx.fillStyle = colorFor(index, total);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.stroke();
  });

  const hubRadius = size * 0.09;
  const maxWidth = inner - hubRadius - 28;
  const fontSize = Math.max(9, Math.min(size * 0.05, inner * 0.72 * segment * 0.55));

  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1f2233';

  state.options.forEach((option, index) => {
    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(-Math.PI / 2 + (index + 0.5) * segment);
    ctx.fillText(fitText(ctx, option.text, maxWidth), inner - 16, 0);
    ctx.restore();
  });
}

function applyRotation(degrees, blur = 0) {
  el.canvas.style.transform = `rotate(${degrees}deg)`;
  el.canvas.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '';
}

function renderWheel() {
  const total = state.options.length;
  const ready = total >= MIN_OPTIONS;

  state.rotation = 0;
  applyRotation(0);
  el.empty.hidden = ready;
  if (!ready) el.emptyTitle.textContent = total === 0 ? 'Belum Ada Pilihan' : 'Pilihan Belum Cukup';
  el.canvas.setAttribute('aria-label', ready
    ? `Roda pilihan berisi ${total} opsi: ${state.options.map((option) => option.text).join(', ')}`
    : 'Roda pilihan belum berisi cukup opsi');
  drawWheel();
}

function renderControls() {
  const total = state.options.length;
  const ready = total >= MIN_OPTIONS;

  el.controls.disabled = state.spinning;
  el.btnClear.disabled = state.spinning || total === 0;
  el.btnSpin.disabled = state.spinning || !ready;
  el.btnSpin.classList.toggle('is-spinning', state.spinning);
  el.spinLabel.textContent = state.spinning ? 'Memutar...' : 'ACAK';

  if (state.spinning) el.spinHint.textContent = 'Roda sedang berputar...';
  else el.spinHint.textContent = ready ? 'Tekan ACAK untuk memutar roda' : 'Tambahkan minimal 2 pilihan untuk mulai';
}

function render() {
  renderList();
  renderWheel();
  renderControls();
  saveOptions();
}

function showToast(message, onUndo = null) {
  el.toastText.textContent = message;
  el.toastUndo.hidden = !onUndo;
  undoHandler = onUndo;
  el.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 5000);
}

function hideToast() {
  el.toast.classList.remove('show');
  undoHandler = null;
}

function replaceOptions(texts, message) {
  const snapshot = state.options;
  state.options = texts.map(makeOption);
  render();
  showToast(message, () => {
    state.options = snapshot;
    render();
  });
}

function addOption(text) {
  const option = makeOption(text);
  state.options.push(option);
  state.lastAddedId = option.id;
  render();
}

function removeOption(id, withUndo = false) {
  const item = el.list.querySelector(`[data-id="${id}"]`);
  if (item && item.classList.contains('is-leaving')) return;

  const removed = state.options.find((option) => option.id === id);
  const snapshot = state.options;
  const commit = () => {
    state.options = state.options.filter((option) => option.id !== id);
    render();
    if (withUndo && removed) {
      showToast(`"${removed.text}" dihapus dari daftar`, () => {
        state.options = snapshot;
        render();
      });
    }
  };

  if (item && !reduceMotion.matches) {
    item.classList.add('is-leaving');
    setTimeout(commit, 180);
  } else {
    commit();
  }
}

function setError(visible) {
  el.error.hidden = !visible;
  el.input.setAttribute('aria-invalid', visible);
}

function indexAtPointer(rotation, total) {
  return Math.floor(mod(-rotation, 360) / (360 / total));
}

function tickPointer() {
  if (reduceMotion.matches || !el.pointer.animate) return;
  el.pointer.animate(
    [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-16deg)', offset: 0.4 }, { transform: 'rotate(0deg)' }],
    { duration: 140, easing: 'ease-out' }
  );
}

function animateSpin(from, distance, duration, onDone) {
  const total = state.options.length;
  const startTime = performance.now();
  let lastRotation = from;
  let lastTime = startTime;
  let lastTick = 0;
  let lastIndex = indexAtPointer(from, total);

  const frame = (now) => {
    const progress = Math.min(1, (now - startTime) / duration);
    const rotation = from + distance * easeOutQuart(progress);
    const speed = (rotation - lastRotation) / Math.max(1, now - lastTime);
    const index = indexAtPointer(rotation, total);

    applyRotation(rotation, reduceMotion.matches ? 0 : Math.min(2.2, speed * 1.1));

    if (index !== lastIndex) {
      lastIndex = index;
      if (now - lastTick > 70) {
        tickPointer();
        lastTick = now;
      }
    }

    lastRotation = rotation;
    lastTime = now;

    if (progress < 1) {
      requestAnimationFrame(frame);
      return;
    }

    state.rotation = mod(rotation, 360);
    applyRotation(state.rotation);
    onDone();
  };

  requestAnimationFrame(frame);
}

function spin() {
  const total = state.options.length;
  if (state.spinning || total < MIN_OPTIONS) return;

  const winner = randomInt(total);
  const segment = 360 / total;
  const target = winner * segment + segment * (0.15 + rand() * 0.7);
  const delta = mod(-target - mod(state.rotation, 360), 360);
  const turns = reduceMotion.matches ? 0 : 3 + randomInt(3);

  state.spinning = true;
  state.winnerId = state.options[winner].id;
  renderControls();

  animateSpin(state.rotation, turns * 360 + delta, reduceMotion.matches ? 500 : SPIN_MS, () => {
    state.spinning = false;
    renderControls();
    showResult(state.options[winner].text);
  });
}

function launchConfetti() {
  el.confetti.innerHTML = '';
  if (reduceMotion.matches) return;

  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 42; i++) {
    const piece = document.createElement('i');
    piece.style.cssText = [
      `left:${rand() * 100}%`,
      `width:${6 + rand() * 5}px`,
      `height:${10 + rand() * 6}px`,
      `background:${COLORS[i % COLORS.length]}`,
      `--drift:${(rand() - 0.5) * 120}px`,
      `--delay:${rand() * 0.5}s`,
      `--dur:${1.8 + rand() * 1.4}s`
    ].join(';');
    fragment.appendChild(piece);
  }
  el.confetti.appendChild(fragment);
}

function showResult(text) {
  el.resultName.textContent = text;
  el.dialog.showModal();
  launchConfetti();
}

function handleSubmit(event) {
  event.preventDefault();

  const text = el.input.value.replace(/\s+/g, ' ').trim();
  if (!text) {
    setError(true);
    el.input.focus();
    return;
  }

  addOption(text);
  el.input.value = '';
  el.input.focus();
}

function init() {
  state.options = loadOptions();
  $('#year').textContent = new Date().getFullYear();

  el.form.addEventListener('submit', handleSubmit);
  el.input.addEventListener('input', () => setError(false));

  el.list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove]');
    if (button) removeOption(Number(button.dataset.remove));
  });

  el.btnClear.addEventListener('click', () => replaceOptions([], 'Semua pilihan dihapus'));

  $$('[data-preset]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const preset = PRESETS[chip.dataset.preset];
      replaceOptions(preset.options, `Daftar diganti dengan inspirasi ${preset.name}`);
    });
  });

  $$('[data-nav]').forEach((link) => {
    link.addEventListener('click', () => {
      $$('[data-nav]').forEach((item) => item.classList.toggle('is-active', item === link));
      if (link.getAttribute('href') === '#options-card') el.input.focus({ preventScroll: true });
    });
  });

  el.btnSpin.addEventListener('click', spin);

  el.dialog.addEventListener('click', (event) => {
    if (event.target === el.dialog) el.dialog.close();
  });
  el.dialog.addEventListener('close', () => {
    el.confetti.innerHTML = '';
  });
  $('#btn-close').addEventListener('click', () => el.dialog.close());
  $('#btn-again').addEventListener('click', () => {
    el.dialog.close();
    spin();
  });
  $('#btn-remove').addEventListener('click', () => {
    el.dialog.close();
    removeOption(state.winnerId, true);
  });

  el.toastUndo.addEventListener('click', () => {
    if (undoHandler) undoHandler();
    hideToast();
  });

  new ResizeObserver(drawWheel).observe(el.wheel);
  if (document.fonts) document.fonts.ready.then(drawWheel);
  render();
}

init();
