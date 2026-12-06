/**
 * BBNEXDO 周边商店
 * - HELLO NEIGHBOR 毛绒盲盒
 * - 与 3D 舞台 / 渲染图共用同一条 BGM
 */
const CHARS = [
  { id: 'white' },
  { id: 'green' },
  { id: 'calico' },
  { id: 'otter' },
  { id: 'dog' },
  { id: 'black' },
];
const IMG = 'assets/merch/chars/';
const PRICE = { single: 30000, case: 180000 };
const MODE_CN = { single: '1박스', case: '6개입 박스' };


const view = document.getElementById('merch-view');
const scrollEl = document.getElementById('merch-scroll');
const btnOpen = document.getElementById('btn-merch');
const btnOpenRenders = document.getElementById('r-merch');
const btnClose = document.getElementById('m-close');
const bgmBtn = document.getElementById('m-bgm');
const bgmLabel = document.getElementById('m-bgm-label');
const bgmTip = document.getElementById('m-bgm-tip');
const lineup = document.getElementById('m-lineup');
const lineup2 = document.getElementById('m-lineup2');
const mainImg = document.getElementById('m-main-img');
const thumbs = [...document.querySelectorAll('#m-thumbs button')];
const modeBtns = [...document.querySelectorAll('#m-mode button')];
const qtyEl = document.getElementById('m-qty');
const qtyBtns = [...document.querySelectorAll('.m-qty button')];
const addBtn = document.getElementById('m-add');
const drawBtn = document.getElementById('m-draw');
const heroDraw = document.getElementById('m-hero-draw');
const cartBtn = document.getElementById('m-cart-btn');
const cartCount = document.getElementById('m-cart-count');
const cartEl = document.getElementById('m-cart');
const cartClose = document.getElementById('m-cart-close');
const cartList = document.getElementById('m-cart-list');
const cartTotal = document.getElementById('m-cart-total');
const checkout = document.getElementById('m-checkout');
const scrim = document.getElementById('m-scrim');
const posterModal = document.getElementById('m-poster-modal');
const posterImg = document.getElementById('m-poster-img');
const posterClose = document.getElementById('m-poster-close');
const drawModal = document.getElementById('m-draw-modal');
const drawClose = document.getElementById('m-draw-close');
const closeDraw = document.getElementById('m-close-draw');
const drawStage = document.getElementById('m-draw-stage');
const revealImg = document.getElementById('m-reveal-img');
const drawTip = document.getElementById('m-draw-tip');
const openBox = document.getElementById('m-open-box');
const addDraw = document.getElementById('m-add-draw');
const toastEl = document.getElementById('m-toast');

let bnb = null;
let opened = false;
let selectedMode = 'single';
let qty = 1;
let cart = [];
let currentDraw = null;
let toastTimer = 0;

const money = (n) => `${n.toLocaleString('en-US')} KRW`;

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2400);
}

/* ---------------- 六位邻居 ---------------- */
function dollCard(c) {
  return `<article class="m-doll">
    <img src="${IMG}${c.id}.jpg" alt="BBNEXDO 봉제 인형" loading="lazy" />
  </article>`;
}
function renderLineup() {
  const html = CHARS.map(dollCard).join('');
  if (lineup) lineup.innerHTML = html;
  if (lineup2) lineup2.innerHTML = html;
}

/* ---------------- 视图 ---------------- */
function setActiveView(id, navName = 'list') {
  document.querySelectorAll('.m-view').forEach((v) => v.classList.toggle('is-active', v.id === id));
  document.querySelectorAll('.m-nav button').forEach((b) => b.classList.toggle('is-active', b.dataset.nav === navName));
  if (scrollEl) scrollEl.scrollTop = 0;
}
function showView(name) {
  if (name === 'poster') return openPoster();
  const map = { landing: 'm-landing', list: 'm-list', detail: 'm-detail' };
  const id = map[name];
  if (!id) return;
  setActiveView(id, name === 'detail' ? 'list' : name);
}

/* ---------------- BGM ---------------- */
function syncBgm(on) {
  bgmBtn.classList.toggle('is-on', on);
  bgmLabel.textContent = on ? 'BGM 재생 중' : 'BGM 켜기';
  bgmTip?.classList.toggle('is-off', on);
}
async function toggleBgm() {
  if (!bnb) return;
  await bnb.setAudio(!bnb.getAudio());
  syncBgm(bnb.getAudio());
}

/* ---------------- 쇼핑백 ---------------- */
function cartQty() {
  return cart.reduce((n, i) => n + i.qty, 0);
}
function itemUnit(item) {
  return item.variant === 'case' ? PRICE.case : PRICE.single;
}
function cartSum() {
  return cart.reduce((n, i) => n + i.qty * itemUnit(i), 0);
}
function itemLabel(item) {
  return MODE_CN[item.variant] || '1박스';
}
function itemName() {
  return 'HELLO NEIGHBOR 블라인드 박스';
}
function itemImg() {
  return 'assets/merch/box.png';
}
function updateCart() {
  cartCount.textContent = cartQty();
  if (cartTotal) cartTotal.textContent = money(cartSum());
  if (!cartList) return;
  if (!cart.length) {
    cartList.innerHTML = '<div class="m-cart-empty">쇼핑백이 비어 있습니다.<br>굿즈 하나가 문을 두드리게 해 보세요.</div>';
    return;
  }
  cartList.innerHTML = cart
    .map(
      (item, i) => `<div class="m-cart-item">
        <img src="${itemImg(item)}" alt="${itemName(item)}" />
        <div>
          <b>${itemName(item)}</b>
          <span>${itemLabel(item)} · ${money(itemUnit(item))}</span>
          <em>${money(item.qty * itemUnit(item))}</em>
          <div class="m-ci-qty">
            <button type="button" data-ci="-1" data-i="${i}">−</button>
            <span>${item.qty}</span>
            <button type="button" data-ci="1" data-i="${i}">+</button>
          </div>
        </div>
        <button class="m-ci-del" type="button" data-del="${i}">삭제</button>
      </div>`
    )
    .join('');
  cartList.querySelectorAll('[data-ci]').forEach((b) => {
    b.addEventListener('click', () => {
      const i = Number(b.dataset.i);
      cart[i].qty += Number(b.dataset.ci);
      if (cart[i].qty <= 0) cart.splice(i, 1);
      updateCart();
    });
  });
  cartList.querySelectorAll('[data-del]').forEach((b) => {
    b.addEventListener('click', () => {
      cart.splice(Number(b.dataset.del), 1);
      updateCart();
    });
  });
}
function addToCart(id, variant, count = 1, silent = false) {
  const found = cart.find((i) => i.id === id && i.variant === variant);
  if (found) found.qty += count;
  else cart.push({ id, variant, qty: count });
  updateCart();
  if (!silent) {
    const label = MODE_CN[variant] || '1박스';
    toast(`${label} × ${count} 쇼핑백에 담았습니다`);
    openCart();
  }
}
function openCart() {
  cartEl.classList.add('is-open');
  scrim.classList.add('is-open');
  cartEl.setAttribute('aria-hidden', 'false');
  updateCart();
}
function closeCart() {
  cartEl.classList.remove('is-open');
  scrim.classList.remove('is-open');
  cartEl.setAttribute('aria-hidden', 'true');
}

/* ---------------- 抽盲盒 ---------------- */
function resetDraw() {
  currentDraw = null;
  drawStage.classList.remove('is-open');
  addDraw.disabled = true;
  openBox.textContent = '블라인드 박스 열기';
  drawTip.textContent = '모든 박스는 알 수 없는 만남입니다.';
}
function playDraw() {
  if (drawStage.classList.contains('is-open')) {
    resetDraw();
    setTimeout(playDraw, 180);
    return;
  }
  const c = CHARS[Math.floor(Math.random() * CHARS.length)];
  currentDraw = c;
  revealImg.src = `${IMG}${c.id}.jpg`;
  revealImg.alt = 'BBNEXDO 봉제인형';
  drawStage.classList.add('is-open');
  addDraw.disabled = false;
  openBox.textContent = '한 번 더 뽑기';
  drawTip.textContent = '이웃을 만났습니다.';
}
function openDraw() {
  resetDraw();
  drawModal.classList.add('is-open');
  drawModal.setAttribute('aria-hidden', 'false');
}
function closeDrawModal() {
  drawModal.classList.remove('is-open');
  drawModal.setAttribute('aria-hidden', 'true');
}

/* ---------------- 海报 ---------------- */
function openPoster(src = 'assets/merch/series-poster.jpg?v=6') {
  if (posterImg) posterImg.src = src;
  posterModal.classList.add('is-open');
  posterModal.setAttribute('aria-hidden', 'false');
}
function closePoster() {
  posterModal.classList.remove('is-open');
  posterModal.setAttribute('aria-hidden', 'true');
}

/* ---------------- 打开 / 닫기 ---------------- */
function openMerch() {
  if (!bnb || opened) return;
  opened = true;
  window.__SEATMAP?.close?.();
  window.__RENDERS?.close?.();
  bnb.setStagePaused(true);
  view.classList.add('is-open');
  view.setAttribute('aria-hidden', 'false');
  if (location.hash !== '#merch') {
    history.replaceState(null, '', `${location.pathname}${location.search}#merch`);
  }
  renderLineup();
  updateCart();
  syncBgm(bnb.getAudio());
  showView('landing');
  if (scrollEl) scrollEl.scrollTop = 0;
}
function closeMerch() {
  if (!opened) return;
  opened = false;
  view.classList.remove('is-open');
  view.setAttribute('aria-hidden', 'true');
  bnb?.setStagePaused(false);
  closeCart();
  closePoster();
  closeDrawModal();
  history.replaceState(null, '', `${location.pathname}${location.search}`);
}

/* ---------------- 事件 ---------------- */
function bind() {
  btnOpen?.addEventListener('click', openMerch);
  btnOpenRenders?.addEventListener('click', openMerch);
  btnClose.addEventListener('click', closeMerch);

  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => showView(el.dataset.nav));
  });

  bgmBtn.addEventListener('click', toggleBgm);
  document.addEventListener('bnb:audio', (e) => syncBgm(e.detail.on));

  thumbs.forEach((b) => {
    b.addEventListener('click', () => {
      mainImg.src = b.dataset.src;
      thumbs.forEach((x) => x.classList.toggle('is-active', x === b));
    });
  });
  modeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      selectedMode = b.dataset.mode;
      modeBtns.forEach((x) => x.classList.toggle('is-active', x === b));
    });
  });
  qtyBtns.forEach((b) => {
    b.addEventListener('click', () => {
      qty = Math.max(1, Math.min(6, qty + Number(b.dataset.q)));
      qtyEl.textContent = qty;
    });
  });
  addBtn.addEventListener('click', () => addToCart('plush', selectedMode, qty));
  drawBtn.addEventListener('click', openDraw);
  heroDraw?.addEventListener('click', openDraw);

  cartBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  scrim.addEventListener('click', closeCart);
  checkout.addEventListener('click', () => toast('데모 스토어: 결제 과정이 결제와 연결되지 않습니다.'));

  drawClose.addEventListener('click', closeDrawModal);
  closeDraw.addEventListener('click', closeDrawModal);
  openBox.addEventListener('click', playDraw);
  addDraw.addEventListener('click', () => {
    if (!currentDraw) return;
    addToCart('plush', 'single', 1, true);
    toast('블라인드박스를 쇼핑백에 담았습니다');
  });
  drawModal.addEventListener('click', (e) => {
    if (e.target === drawModal) closeDrawModal();
  });

  posterClose.addEventListener('click', closePoster);
  posterModal.addEventListener('click', (e) => {
    if (e.target === posterModal) closePoster();
  });

  window.addEventListener('keydown', (e) => {
    if (!opened) return;
    if (e.key === 'Escape') {
      if (drawModal.classList.contains('is-open')) return closeDrawModal();
      if (posterModal.classList.contains('is-open')) return closePoster();
      if (cartEl.classList.contains('is-open')) return closeCart();
      return closeMerch();
    }
  });
}

/* ---------------- 启动 ---------------- */
function init() {
  bnb = window.__BNB;
  if (!bnb || !bnb.conductor) {
    setTimeout(init, 120);
    return;
  }
  renderLineup();
  updateCart();
  syncBgm(bnb.getAudio());
  bind();
  window.__MERCH = { open: openMerch, close: closeMerch, isOpen: () => opened };
  if (location.hash === '#merch') setTimeout(openMerch, 500);
}

init();
