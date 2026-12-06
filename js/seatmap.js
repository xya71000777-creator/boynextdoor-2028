/**
 * 舞台좌석 배치도 overlay
 * - 与 3D 舞台共用 BGM，打开时暂停 3D 渲染
 * - 可从舞台右侧「좌석 배치」或渲染图页顶部进入
 */
const view = document.getElementById('seatmap-view');
const scrollEl = document.getElementById('sm-scroll');
const btnOpen = document.getElementById('btn-seatmap');
const btnRenders = document.getElementById('r-seatmap');
const btnClose = document.getElementById('sm-close');
const zoomBtn = document.getElementById('sm-zoom');
const zoomLabel = document.getElementById('sm-zoom-label');

let bnb = null;
let opened = false;

function setZoom(on) {
  view.classList.toggle('is-zoomed', on);
  zoomBtn.classList.toggle('is-on', on);
  zoomLabel.textContent = on ? '화면 맞춤' : '확대';
}

function openSeatmap() {
  if (!bnb || opened) return;
  opened = true;
  window.__RENDERS?.close?.();
  window.__MERCH?.close?.();
  bnb.setStagePaused(true);
  view.classList.add('is-open');
  view.setAttribute('aria-hidden', 'false');
  setZoom(false);
  if (scrollEl) scrollEl.scrollTop = 0;
  if (location.hash !== '#seatmap') {
    history.replaceState(null, '', `${location.pathname}${location.search}#seatmap`);
  }
}

function closeSeatmap() {
  if (!opened) return;
  opened = false;
  view.classList.remove('is-open');
  view.setAttribute('aria-hidden', 'true');
  bnb?.setStagePaused(false);
  setZoom(false);
  history.replaceState(null, '', `${location.pathname}${location.search}`);
}

function bind() {
  btnOpen?.addEventListener('click', openSeatmap);
  btnRenders?.addEventListener('click', openSeatmap);
  btnClose?.addEventListener('click', closeSeatmap);
  zoomBtn?.addEventListener('click', () => {
    setZoom(!view.classList.contains('is-zoomed'));
    if (scrollEl) scrollEl.scrollTop = 0;
  });
  window.addEventListener('keydown', (e) => {
    if (!opened) return;
    if (e.key === 'Escape') closeSeatmap();
  });
}

function init() {
  bnb = window.__BNB;
  if (!bnb || !bnb.conductor) {
    setTimeout(init, 120);
    return;
  }
  bind();
  window.__SEATMAP = { open: openSeatmap, close: closeSeatmap, isOpen: () => opened };
  if (location.hash === '#seatmap') setTimeout(openSeatmap, 500);
}

init();
