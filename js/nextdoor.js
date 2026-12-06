/* NEXT DOOR : THE STORY CONTINUES — official MD concept shop */
const ND = {
  keyring: {
    id: 'keyring', no: '01', name: '문패 키링', kr: '문패 키링', price: 18000,
    img: 'assets/nextdoor/keyring/lineup.jpg', cartImg: 'assets/nextdoor/keyring/jaehyun.jpg',
    badge: '6종', sub: '여섯 멤버 · 여섯 개의 문', cover: true,
  },
  pouch: {
    id: 'pouch', no: '02', name: '수납 파우치', kr: '수납 파우치', price: 29000,
    img: 'assets/nextdoor/pouch/front.jpg', cartImg: 'assets/nextdoor/pouch/front.jpg',
    badge: '원 사이즈', sub: '크림 캔버스 · 블루 도어',
  },
  tumbler: {
    id: 'tumbler', no: '03', name: '텀블러', kr: '텀블러', price: 32000,
    img: 'assets/nextdoor/tumbler/front.jpg', cartImg: 'assets/nextdoor/tumbler/front.jpg',
    badge: '450 ML', sub: '콜드 & 핫 · NEXT DOOR',
  },
  travel: {
    id: 'travel', no: '04', name: '트래블 세트', kr: '트래블 세트', price: 39000,
    img: 'assets/nextdoor/travel/flat.jpg', cartImg: 'assets/nextdoor/travel/flat.jpg',
    badge: '4종 구성', sub: '스트링 파우치 · 안대 · 태그 · 홀더',
  },
};
const ORDER = ['keyring', 'pouch', 'tumbler', 'travel'];
const MEMBERS = ['SUNGHO', 'RIWOO', 'JAEHYUN', 'TAESUNG', 'LEEHAN', 'WOONHAK'];
const KR_IMG = (m) => `assets/nextdoor/keyring/${m.toLowerCase()}.jpg`;

const money = (n) => `${n.toLocaleString('en-US')} KRW`;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let cart = [];
let selectedMember = 'JAEHYUN';
let toastTimer = 0;

/* ---------------- cards ---------------- */
function card(p) {
  return `<a class="nd-card" href="#${p.id}">
    <div class="nd-card-img${p.cover ? ' is-cover' : ''}">
      <img src="${p.img}" alt="${p.name}" loading="lazy" />
      <span>${p.badge}</span>
    </div>
    <div class="nd-card-copy">
      <em>${p.no} / ${p.name.split(' ')[0]}</em>
      <h3>${p.name}</h3>
      <span>${p.kr} · ${p.sub}</span>
      <b>${money(p.price)}</b>
      <i>보기 →</i>
    </div>
  </a>`;
}
function renderCards() {
  const html = ORDER.map((id) => card(ND[id])).join('');
  const home = $('#nd-home-grid');
  const shop = $('#nd-shop-grid');
  if (home) home.innerHTML = html;
  if (shop) shop.innerHTML = html;
}

/* ---------------- toast ---------------- */
function toast(msg) {
  const el = $('#nd-toast');
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2400);
}

/* ---------------- routing ---------------- */
function showPage(name) {
  const pages = $$('.nd-page');
  const target = document.getElementById(`nd-${name}`);
  if (!target) return;
  pages.forEach((p) => p.classList.toggle('is-on', p === target));
  $$('.nd-nav a').forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${name}`));
  window.scrollTo(0, 0);
}
function route() {
  const name = (location.hash || '#home').replace('#', '');
  if (['home', 'shop', 'keyring', 'pouch', 'tumbler', 'travel', 'about'].includes(name)) showPage(name);
  else showPage('home');
}

/* ---------------- keyring members ---------------- */
function setMember(name) {
  selectedMember = name;
  $$('#nd-members button').forEach((b) => b.classList.toggle('is-on', b.dataset.member === name));
  const label = $('#nd-kr-member');
  if (label) label.textContent = name;
  const main = $('#nd-kr-main');
  if (main) {
    main.src = KR_IMG(name);
    main.alt = `DOOR KEYRING ${name}`;
  }
  $$('.nd-gallery[data-gallery="keyring"] .nd-thumbs button').forEach((b) => b.classList.remove('is-on'));
}

/* ---------------- gallery ---------------- */
function bindGalleries() {
  $$('.nd-gallery').forEach((gallery) => {
    const main = $('.nd-product-main img', gallery);
    const thumbs = $$('.nd-thumbs button', gallery);
    if (!main) return;
    thumbs.forEach((b) => {
      b.addEventListener('click', () => {
        main.src = b.dataset.img;
        thumbs.forEach((x) => x.classList.toggle('is-on', x === b));
      });
    });
  });
}

/* ---------------- cart ---------------- */
function itemData(item) {
  const p = ND[item.id];
  const img = item.id === 'keyring' ? KR_IMG(item.member) : p.cartImg;
  return { p, img };
}
function cartQty() { return cart.reduce((n, i) => n + i.qty, 0); }
function cartSum() { return cart.reduce((n, i) => n + i.qty * ND[i.id].price, 0); }
function renderCart() {
  const count = $('#nd-bag-count');
  if (count) count.textContent = cartQty();
  const list = $('#nd-cart-items');
  const total = $('#nd-cart-total');
  if (total) total.textContent = money(cartSum());
  if (!list) return;
  if (!cart.length) {
    list.innerHTML = '<div class="nd-cart-empty">가방이 비어 있습니다.<br />네 가지 작은 것들이 당신이 "옆집"을 집으로 가져갈 때까지 기다리고 있습니다. </div>';
    return;
  }
  list.innerHTML = cart.map((item, i) => {
    const { p, img } = itemData(item);
    return `<div class="nd-cart-item">
      <img src="${img}" alt="${p.name}" />
      <div>
        <h4>${p.name}</h4>
        ${item.member ? `<div class="mem">MEMBER · ${item.member}</div>` : ''}
        <div class="pr">${money(p.price)}</div>
        <div class="ci-row">
          <div class="ci-qty">
            <button type="button" data-ci="-1" data-i="${i}">−</button>
            <span>${item.qty}</span>
            <button type="button" data-ci="1" data-i="${i}">+</button>
          </div>
          <button type="button" class="ci-del" data-del="${i}">REMOVE</button>
        </div>
      </div>
    </div>`;
  }).join('');
  $$('[data-ci]', list).forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.i);
    cart[i].qty += Number(b.dataset.ci);
    if (cart[i].qty <= 0) cart.splice(i, 1);
    renderCart();
  }));
  $$('[data-del]', list).forEach((b) => b.addEventListener('click', () => {
    cart.splice(Number(b.dataset.del), 1);
    renderCart();
  }));
}
function addToCart(id, member, qty) {
  const found = cart.find((i) => i.id === id && i.member === member);
  if (found) found.qty += qty;
  else cart.push({ id, member, qty });
  renderCart();
  const p = ND[id];
  toast(`${p.name}${member ? ` · ${member}` : ''} × ${qty} BAG에 담았습니다`);
  openCart();
}
function openCart() {
  $('#nd-cart').classList.add('is-on');
  $('#nd-cart').setAttribute('aria-hidden', 'false');
  $('#nd-scrim').classList.add('is-on');
  renderCart();
}
function closeCart() {
  $('#nd-cart').classList.remove('is-on');
  $('#nd-cart').setAttribute('aria-hidden', 'true');
  $('#nd-scrim').classList.remove('is-on');
}

/* ---------------- events ---------------- */
function bind() {
  renderCards();
  bindGalleries();

  $('#nd-members')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-member]');
    if (b) setMember(b.dataset.member);
  });

  $$('.nd-qty').forEach((q) => {
    const val = $('.nd-qty-val', q);
    $$('button', q).forEach((b) => {
      b.addEventListener('click', () => {
        let n = Number(val.textContent) + Number(b.dataset.q);
        n = Math.max(1, Math.min(6, n));
        val.textContent = n;
      });
    });
  });

  $$('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.add;
      const info = btn.closest('.nd-info');
      const val = info ? $('.nd-qty-val', info) : null;
      const qty = val ? Math.max(1, Number(val.textContent) || 1) : 1;
      addToCart(id, id === 'keyring' ? selectedMember : null, qty);
      if (val) val.textContent = '1';
    });
  });

  $('#nd-bag')?.addEventListener('click', openCart);
  $('#nd-cart-close')?.addEventListener('click', closeCart);
  $('#nd-scrim')?.addEventListener('click', closeCart);
  $('#nd-checkout')?.addEventListener('click', () => toast('DEMO STORE · 결제과정은 결제와 연결되지 않습니다.'));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#nd-cart').classList.contains('is-on')) closeCart();
  });

  window.addEventListener('hashchange', route);

  setMember(selectedMember);
  renderCart();
  route();
}

bind();
