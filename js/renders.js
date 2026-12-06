/**
 * 四色무대 렌더页面
 * - 与 3D 舞台同页、共用同一个 Conductor（BGM 与 124 BPM 节拍）
 * - 打开时暂停 3D 渲染，닫기后恢复，保证灯光效果流畅
 * - 图像上叠加由节拍驱动的光束 / 频闪 Canvas
 */
import { THEMES } from './themes.js';

const IMAGES = {
  gold: 'assets/renders/gold.jpg',
  white: 'assets/renders/white.jpg',
  blue: 'assets/renders/blue.jpg',
  red: 'assets/renders/red.jpg',
};

const view = document.getElementById('renders-view');
const imgA = document.getElementById('render-a');
const imgB = document.getElementById('render-b');
const blurEl = document.getElementById('renders-blur');
const canvas = document.getElementById('renders-fx');
const ctx = canvas.getContext('2d');
const cards = [...document.querySelectorAll('.r-card')];
const nameEl = document.getElementById('r-name');
const zhEl = document.getElementById('r-zh');
const tagEl = document.getElementById('r-tag');
const indexEl = document.getElementById('r-index');
const dots = [...document.querySelectorAll('#r-dots i')];
const tip = document.getElementById('renders-tip');

const btnOpen = document.getElementById('btn-renders');
const btnClose = document.getElementById('r-close');
const btnBgm = document.getElementById('r-bgm');
const bgmLabel = document.getElementById('r-bgm-label');
const btnFx = document.getElementById('r-fx');
const btnAuto = document.getElementById('r-auto');
const btnFull = document.getElementById('r-full');
const vol = document.getElementById('r-vol');
const volVal = document.getElementById('r-vol-val');

let bnb = null;
let opened = false;
let current = -1;
let initialized = false;
let activeLayer = 0;
let fxRaf = null;
let fxMode = 2; // 2 = 律动, 3 = 爆闪, 0 = 닫기
let auto = false;
let lastAutoBeat = 0;
let palette = { primary: [255, 255, 255], secondary: [255, 255, 255] };
let dpr = 1;

const FX_LABEL = { 2: '조명 · 리듬', 3: '조명 · 스트로브', 0: '조명 · 끔' };
const layers = [imgA, imgB];

const rgbOf = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------------- 图像与主题 ---------------- */
function preload() {
  Object.values(IMAGES).forEach((src) => {
    const im = new Image();
    im.src = src;
  });
}

function swapImage(id) {
  const src = IMAGES[id];
  if (!src) return;
  const next = layers[1 - activeLayer];
  const prev = layers[activeLayer];
  blurEl.style.backgroundImage = `url('${src}')`;

  const reveal = () => {
    next.classList.add('is-active');
    prev.classList.remove('is-active');
    activeLayer = 1 - activeLayer;
  };

  if (next.dataset.src === src && next.complete && next.naturalWidth) {
    reveal();
    return;
  }
  next.dataset.src = src;
  next.alt = `${id} stage render`;
  next.onload = reveal;
  next.onerror = () => {
    next.onload = null;
    // 失败也切换，避免卡在旧图
    reveal();
  };
  next.src = src;
}

function applyTheme(index, syncStage = false) {
  const theme = THEMES[index];
  if (!theme) return;
  const changed = current !== index;
  current = index;

  nameEl.textContent = theme.en;
  zhEl.textContent = theme.zh;
  tagEl.textContent = theme.tag;
  indexEl.textContent = `${theme.index} / 04`;
  cards.forEach((card, i) => card.classList.toggle('is-active', i === index));

  view.style.setProperty('--accent', theme.accent);
  view.style.setProperty('--accent-2', theme.accent2);
  palette = {
    primary: rgbOf(theme.colors.primary),
    secondary: rgbOf(theme.colors.secondary),
  };

  if (changed || !initialized) {
    swapImage(theme.id);
    initialized = true;
  }

  if (syncStage && bnb) {
    bnb.switchTheme(index);
  }
}

/* ---------------- 灯光 Canvas ---------------- */
function resizeFx() {
  dpr = Math.min(window.devicePixelRatio || 1, 1.6);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
}

function drawFx(now) {
  if (!opened) return;
  if (!bnb || !bnb.conductor) {
    fxRaf = requestAnimationFrame(drawFx);
    return;
  }
  const c = bnb.conductor;
  const beat = c.beat;
  const frac = c.frac;
  const step = c.step;
  const kick = Math.pow(1 - frac, 2.4);
  const w = window.innerWidth;
  const h = window.innerHeight;

  // 底部节拍灯
  const active = Math.floor(beat) % 4;
  dots.forEach((d, i) => d.classList.toggle('on', i === active));

  // 자동 순회
  if (auto && beat - lastAutoBeat > 16) {
    lastAutoBeat = beat;
    applyTheme((current + 1) % THEMES.length, true);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (fxMode === 0) {
    fxRaf = requestAnimationFrame(drawFx);
    return;
  }

  ctx.globalCompositeOperation = 'lighter';

  // 顶部主光晕
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.18, 0, w * 0.5, h * 0.18, w * 0.58);
  glow.addColorStop(0, rgba(palette.secondary, 0.05 + 0.06 * kick));
  glow.addColorStop(0.45, rgba(palette.primary, 0.025 + 0.04 * kick));
  glow.addColorStop(1, rgba(palette.primary, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h * 0.8);

  // 光束
  const beams = 9;
  const flickBase = 0.82 + 0.18 * Math.sin(now * 0.0012);
  for (let i = 0; i < beams; i++) {
    const t = i / (beams - 1);
    const x = w * (0.10 + 0.80 * t);
    const dir = (t - 0.5) * 1.35;
    const phase = i * 1.73;
    const flick = 0.55 + 0.45 * Math.sin(beat * Math.PI * 2 + phase);
    const spread = w * (0.08 + 0.075 * Math.abs(dir)) * (1 + 0.25 * kick);
    const length = h * (0.86 + 0.12 * Math.sin(phase + beat * 0.4));
    const alpha =
      (0.018 + 0.045 * kick) *
      flick *
      flickBase *
      (0.65 + 0.55 * Math.abs(dir));

    const g = ctx.createLinearGradient(x, -h * 0.08, x + dir * w * 0.32, length);
    g.addColorStop(0, rgba(palette.secondary, alpha * 1.25));
    g.addColorStop(0.35, rgba(palette.primary, alpha));
    g.addColorStop(1, rgba(palette.primary, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.008, -10);
    ctx.lineTo(x + w * 0.008, -10);
    ctx.lineTo(x + dir * w * 0.32 + spread, length);
    ctx.lineTo(x + dir * w * 0.32 - spread, length);
    ctx.closePath();
    ctx.fill();
  }

  // 舞台地面的反光
  const floor = ctx.createRadialGradient(w * 0.5, h * 0.9, 0, w * 0.5, h * 0.9, w * 0.55);
  floor.addColorStop(0, rgba(palette.primary, 0.05 + 0.08 * kick));
  floor.addColorStop(1, rgba(palette.primary, 0));
  ctx.fillStyle = floor;
  ctx.fillRect(0, h * 0.55, w, h * 0.45);

  // 频闪
  const flashBase = fxMode === 3 ? 0.1 : 0.018;
  const flash = Math.pow(1 - frac, fxMode === 3 ? 4.0 : 10.0) * flashBase;
  if (flash > 0.004 && (fxMode === 3 ? step % 2 === 0 : true)) {
    ctx.fillStyle = rgba([255, 255, 255], flash);
    ctx.fillRect(0, 0, w, h);
  }
  if (fxMode === 3 && step % 4 === 0) {
    ctx.fillStyle = rgba(palette.primary, 0.035 * (1 - frac));
    ctx.fillRect(0, 0, w, h);
  }

  ctx.globalCompositeOperation = 'source-over';
  fxRaf = requestAnimationFrame(drawFx);
}

function startFx() {
  stopFx();
  resizeFx();
  lastAutoBeat = bnb.conductor.beat;
  fxRaf = requestAnimationFrame(drawFx);
}

function stopFx() {
  if (fxRaf) cancelAnimationFrame(fxRaf);
  fxRaf = null;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

/* ---------------- 打开 / 닫기 ---------------- */
function openRenders() {
  if (!bnb || opened) return;
  window.__SEATMAP?.close?.();
  window.__MERCH?.close?.();
  opened = true;
  applyTheme(bnb.getThemeIndex(), false);
  bnb.setStagePaused(true);
  view.classList.add('is-open');
  view.setAttribute('aria-hidden', 'false');
  if (location.hash !== '#renders') {
    history.replaceState(null, '', `${location.pathname}${location.search}#renders`);
  }
  updateBgmUI(bnb.getAudio());
  vol.value = String(Math.round((bnb.conductor.volume || 0.6) * 100));
  volVal.textContent = vol.value;
  startFx();
}

function closeRenders() {
  if (!opened) return;
  opened = false;
  view.classList.remove('is-open');
  view.setAttribute('aria-hidden', 'true');
  if (bnb) bnb.setStagePaused(false);
  stopFx();
  history.replaceState(null, '', `${location.pathname}${location.search}`);
}

/* ---------------- BGM / 控制 ---------------- */
function updateBgmUI(on) {
  btnBgm.classList.toggle('is-on', on);
  bgmLabel.textContent = on ? 'BGM 켜짐' : 'BGM 켜기';
  tip.classList.toggle('is-off', on);
}

function bind() {
  btnOpen?.addEventListener('click', openRenders);
  btnClose.addEventListener('click', closeRenders);

  btnBgm.addEventListener('click', async () => {
    if (!bnb) return;
    await bnb.setAudio(!bnb.getAudio());
    updateBgmUI(bnb.getAudio());
  });
  document.addEventListener('bnb:audio', (e) => updateBgmUI(e.detail.on));

  vol.addEventListener('input', () => {
    volVal.textContent = vol.value;
    if (bnb) bnb.setVolume(Number(vol.value) / 100);
  });

  btnFx.addEventListener('click', () => {
    fxMode = fxMode === 2 ? 3 : fxMode === 3 ? 0 : 2;
    btnFx.textContent = FX_LABEL[fxMode];
    btnFx.classList.toggle('is-on', fxMode !== 0);
    lastAutoBeat = bnb ? bnb.conductor.beat : 0;
  });
  btnFx.classList.add('is-on');

  btnAuto.addEventListener('click', () => {
    auto = !auto;
    btnAuto.classList.toggle('is-on', auto);
    if (bnb) lastAutoBeat = bnb.conductor.beat;
  });

  btnFull.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      if (!bnb) return;
      applyTheme(Number(card.dataset.index), true);
      lastAutoBeat = bnb.conductor.beat;
    });
  });

  document.addEventListener('bnb:theme', (e) => {
    applyTheme(e.detail.index, false);
  });

  window.addEventListener('keydown', (e) => {
    if (!opened) {
      const merchOpen = document.getElementById('merch-view')?.classList.contains('is-open');
      const seatOpen = document.getElementById('seatmap-view')?.classList.contains('is-open');
      if (merchOpen || seatOpen) return;
      if (e.key === 'v' || e.key === 'V') openRenders();
      return;
    }
    if (e.key === 'Escape') closeRenders();
    if (e.key === 'v' || e.key === 'V') closeRenders();
    if (e.key === 'f' || e.key === 'F') btnFull.click();
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && bnb) {
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      applyTheme((current + dir + THEMES.length) % THEMES.length, true);
      lastAutoBeat = bnb.conductor.beat;
    }
  });

  window.addEventListener('resize', () => {
    if (opened) resizeFx();
  });
}

/* ---------------- 启动 ---------------- */
function waitForStage() {
  bnb = window.__BNB;
  if (!bnb || !bnb.conductor) {
    setTimeout(waitForStage, 120);
    return;
  }
  preload();
  bind();
  applyTheme(bnb.getThemeIndex(), false);
  updateBgmUI(bnb.getAudio());
  vol.value = String(Math.round((bnb.conductor.volume || 0.6) * 100));
  volVal.textContent = vol.value;
  window.__RENDERS = { open: openRenders, close: closeRenders, isOpen: () => opened };
  if (location.hash === '#renders') {
    setTimeout(openRenders, 500);
  }
}

waitForStage();
