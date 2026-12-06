/* =========================================================
   GLOBAL FAN COMMONS — feed / market / swap / world chat
   All data is fictional sample content for a fan concept page.
   ========================================================= */

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const LANGS = [
  { code: 'ALL', label: 'ALL' },
  { code: 'KO', label: '한국어' },
  { code: 'JA', label: '日本語' },
  { code: 'EN', label: 'EN' },
  { code: 'TH', label: 'ไทย' },
  { code: 'ES', label: 'ES' },
  { code: 'PT', label: 'PT' },
  { code: 'FR', label: 'FR' },
  { code: 'DE', label: 'DE' },
  { code: 'ID', label: 'ID' },
  { code: 'FIL', label: 'FIL' },
  { code: 'VI', label: 'VI' },
  { code: 'AR', label: 'AR' },
  { code: 'HI', label: 'HI' },
];

const COUNTRIES = [
  { cc: 'KR', name: 'South Korea', city: 'Seoul' },
  { cc: 'JP', name: 'Japan', city: 'Tokyo' },
  { cc: 'CN', name: 'China', city: 'Shanghai' },
  { cc: 'US', name: 'United States', city: 'Los Angeles' },
  { cc: 'TH', name: 'Thailand', city: 'Bangkok' },
  { cc: 'MX', name: 'Mexico', city: 'Mexico City' },
  { cc: 'BR', name: 'Brazil', city: 'São Paulo' },
  { cc: 'FR', name: 'France', city: 'Paris' },
  { cc: 'DE', name: 'Germany', city: 'Berlin' },
  { cc: 'ID', name: 'Indonesia', city: 'Jakarta' },
  { cc: 'PH', name: 'Philippines', city: 'Manila' },
  { cc: 'VN', name: 'Vietnam', city: 'Hanoi' },
  { cc: 'AE', name: 'UAE', city: 'Dubai' },
  { cc: 'IN', name: 'India', city: 'Mumbai' },
  { cc: 'GB', name: 'United Kingdom', city: 'London' },
  { cc: 'AU', name: 'Australia', city: 'Sydney' },
  { cc: 'CA', name: 'Canada', city: 'Toronto' },
  { cc: 'SG', name: 'Singapore', city: 'Singapore' },
];

const TRENDS = [
  { tag: '#SEOUL', count: '12.4k' },
  { tag: '#KNOCKKNOCK', count: '9.8k' },
  { tag: '#TRADE', count: '7.1k' },
  { tag: '#NEXTDOOR_MD', count: '5.6k' },
  { tag: '#TOKYO', count: '4.9k' },
];

const ROOMS = [
  { channel: 'seoul', city: 'SEOUL / 서울', online: 312 },
  { channel: 'tokyo', city: 'TOKYO / 도쿄', online: 248 },
  { channel: 'bangkok', city: 'BANGKOK / 방콕', online: 186 },
  { channel: 'mexico', city: 'MEXICO CITY / 멕시코시티', online: 154 },
  { channel: 'paris', city: 'PARIS / 파리', online: 97 },
  { channel: 'saopaulo', city: 'SÃO PAULO / 상파울루', online: 88 },
];

const TICKER = [
  { cc: 'KR', text: 'JAEHYUN DOOR KEYRING', price: '₩18,000', time: '1m' },
  { cc: 'JP', text: 'TAESUNG keyring → SUNGHO', price: 'SWAP', time: '4m' },
  { cc: 'TH', text: 'NEXT DOOR POUCH', price: '฿1,200', time: '9m' },
  { cc: 'MX', text: 'TUMBLER · new', price: 'MX$1,100', time: '16m' },
  { cc: 'FR', text: 'TRAVEL SET · sealed', price: '€45', time: '28m' },
  { cc: 'PH', text: 'LEEHAN keyring → SUNGHO', price: 'SWAP', time: '41m' },
];

/* ---------------- posts ---------------- */
const POSTS = [
  {
    id: 'p1', name: 'Hoon', handle: '@hoonhao', cc: 'KR', country: 'South Korea', city: 'Seoul', time: '2m', lang: 'KO',
    text: '서울 콘서트 3일 다 갔는데 마지막 날 앙코르에서 다 같이 부른 거 아직도 생각나요… 목이 다 쉬었지만 행복했어요 😭 #KNOCKKNOCK',
    zh: '首尔三场都去了。最后一天安可全场大合唱，到现在还忘不掉……嗓子全哑了，但很幸福。',
    tags: ['#SEOUL', '#KNOCKKNOCK'], image: 'assets/renders/gold.jpg', contain: false,
    likes: 328, comments: 42, reposts: 88, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Yui', handle: '@doorbell_jp', cc: 'JP', lang: 'JA', time: '1m', text: '私も最終日いました！あの合唱で泣いちゃった…', zh: '我也在最后一天！那个合唱我哭了…' },
      { name: 'Bia', handle: '@door_br', cc: 'BR', lang: 'PT', time: '30s', text: 'Que energia! Queria estar aí.', zh: '太有能量了！好想也在现场。' },
    ],
  },
  {
    id: 'p2', name: 'Yui', handle: '@doorbell_jp', cc: 'JP', country: 'Japan', city: 'Tokyo', time: '14m', lang: 'JA',
    text: '東京公演お疲れさまでした！今日のセットリスト最高でした。JAEHYUNのソロ、鳥肌… 新しく作ったトレカもらえた方いますか？',
    zh: '东京场辛苦了！今天的歌单太棒了。JAEHYUN 的 solo 起了鸡皮疙瘩……有人拿到新做的随机小卡了吗？',
    tags: ['#TOKYO', '#TRADE'], image: 'assets/nextdoor/keyring/lineup.jpg', contain: true,
    trade: { type: 'SWAP', item: 'TAESUNG keyring → SUNGHO', price: 'Tokyo meet-up' },
    likes: 192, comments: 31, reposts: 21, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Hoon', handle: '@hoonhao', cc: 'KR', lang: 'KO', time: '8m', text: '저도 TAESUNG 있어요! 서울에서 교환 가능할까요?', zh: '我也有 TAESUNG！可以在首尔스왑吗？' },
      { name: 'Mika', handle: '@bbnxd_ph', cc: 'PH', lang: 'FIL', time: '5m', text: 'May extra akong SUNGHO! Gusto mo swap?', zh: '我有多一个 SUNGHO！要换吗？' },
    ],
  },
  {
    id: 'p3', name: 'Alex', handle: '@doornextla', cc: 'US', country: 'United States', city: 'Los Angeles', time: '32m', lang: 'EN',
    text: 'Flew 11 hours for the LA show and it was worth every mile. The live band during “But Sometimes”?? I ascended. Anyone up for a photocard trade after the show?',
    zh: '飞了 11 小时来看 LA 场，每一英里都值。“But Sometimes”的现场乐队我直接升天。演出后有人想换小卡吗？',
    tags: ['#LA', '#PC'], image: 'assets/merch/product.jpg', contain: true,
    likes: 287, comments: 46, reposts: 34, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Camille', handle: '@nextdoor_paris', cc: 'FR', lang: 'FR', time: '12m', text: 'J’ai un RIWOO en double si tu veux !', zh: '我有一张重复的 RIWOO，如果你想换！' },
    ],
  },
  {
    id: 'p4', name: 'Ploy', handle: '@bbnxd_bkk', cc: 'TH', country: 'Thailand', city: 'Bangkok', time: '1h', lang: 'TH',
    text: 'คอนเสิร์ตเมื่อคืนดีมากกก 😭 ใครได้กุญแจ JAEHYUN ไปแล้วบ้าง เรามี WOONHAK ต้องการแลกเป็น TAESUNG ค่ะ #BBNEXDO',
    zh: '昨晚的演唱会太棒了😭 有人拿到 JAEHYUN 的钥匙扣了吗？我有 WOONHAK，想换成 TAESUNG。',
    tags: ['#BANGKOK', '#SWAP'], image: 'assets/nextdoor/keyring/taesung.jpg', contain: true,
    trade: { type: 'SWAP', item: 'WOONHAK keyring → TAESUNG', price: 'Bangkok meet-up' },
    likes: 143, comments: 28, reposts: 12, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Linh', handle: '@door_hanoi', cc: 'VN', lang: 'VI', time: '40m', text: 'Mình có TAESUNG nè, nhưng ở Hà Nội…', zh: '我有 TAESUNG，不过我在河内…' },
    ],
  },
  {
    id: 'p5', name: 'Mariana', handle: '@bbnxd_mx', cc: 'MX', country: 'Mexico', city: 'Mexico City', time: '2h', lang: 'ES',
    text: '¡La energía del público en CDMX fue increíble! 🇲🇽 ¿Alguien vende el pouch de NEXT DOOR? Lo he estado buscando en todas partes 😭',
    zh: '墨西哥城관객的能量太惊人了！有人出 NEXT DOOR 收纳包吗？我到处都找不到。',
    tags: ['#CDMX', '#WANTED'], image: 'assets/nextdoor/pouch/front.jpg', contain: true,
    trade: { type: 'WANTED', item: 'NEXT DOOR POUCH', price: '1,100 MXN' },
    likes: 178, comments: 22, reposts: 9, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Ploy', handle: '@bbnxd_bkk', cc: 'TH', lang: 'TH', time: '1h', text: 'เรามี pouch แต่อยู่กรุงเทพฯ ค่ะ', zh: '我有收纳包，不过我在曼谷。' },
    ],
  },
  {
    id: 'p6', name: 'Bia', handle: '@door_br', cc: 'BR', country: 'Brazil', city: 'São Paulo', time: '3h', lang: 'PT',
    text: 'Gente, alguém do Brasil indo pro show de Seul? Queria dividir um kit de photobooks e trocar cartas! Tenho JAEHYUN duplicado ✨',
    zh: '巴西有人要去首尔场吗？想拼一个 photobook 套装顺便换卡！我有重复的 JAEHYUN。',
    tags: ['#SAOPAULO', '#TRADE'], image: 'assets/nextdoor/travel/flat.jpg', contain: true,
    trade: { type: 'TRADE', item: 'JAEHYUN PC ×2', price: 'R$ 120' },
    likes: 96, comments: 17, reposts: 6, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Alex', handle: '@doornextla', cc: 'US', lang: 'EN', time: '2h', text: 'I have a RIWOO dupe if you want to trade!', zh: '我有一张重复的 RIWOO，想换吗！' },
    ],
  },
  {
    id: 'p7', name: 'Camille', handle: '@nextdoor_paris', cc: 'FR', country: 'France', city: 'Paris', time: '4h', lang: 'FR',
    text: 'Est-ce que quelqu’un a reçu le travel set ? J’hésite à l’acheter… Le design est tellement mignon 🥹',
    zh: '有人收到旅行套装了吗？我还在犹豫要不要买……设计太可爱了。',
    tags: ['#PARIS', '#TRAVELSET'], image: 'assets/nextdoor/travel/life.jpg', contain: true,
    likes: 121, comments: 19, reposts: 4, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Lena', handle: '@bbnxd_berlin', cc: 'DE', lang: 'DE', time: '3h', text: 'Ich habe es! Die Maske ist super weich.', zh: '我收到了！眼罩超级软。' },
    ],
  },
  {
    id: 'p8', name: 'Lena', handle: '@bbnxd_berlin', cc: 'DE', country: 'Germany', city: 'Berlin', time: '5h', lang: 'DE',
    text: 'Der Tumbler ist endlich da! Perfekt für die Uni. Wer hat Lust auf einen kleinen Fan-Treff in Berlin vor dem Konzert?',
    zh: '保温杯终于到了！上大学用正好。有人想在演唱会前在柏林聚个小会吗？',
    tags: ['#BERLIN', '#MEETUP'], image: 'assets/nextdoor/tumbler/life.jpg', contain: true,
    likes: 76, comments: 14, reposts: 3, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Camille', handle: '@nextdoor_paris', cc: 'FR', lang: 'FR', time: '4h', text: 'Je peux venir de Paris si c’est le week-end !', zh: '如果是周末，我可以从巴黎过去！' },
    ],
  },
  {
    id: 'p9', name: 'Raka', handle: '@door_jkt', cc: 'ID', country: 'Indonesia', city: 'Jakarta', time: '6h', lang: 'ID',
    text: 'Nonton bareng di Jakarta yuk! Aku punya 2 photocard TAESUNG buat ditukar sama RIWOO. DM ya 📩',
    zh: '雅加达一起看吧！我有两张 TAESUNG 小卡想换 RIWOO，私信我。',
    tags: ['#JAKARTA', '#PC'], image: 'assets/merch/chars/white.jpg', contain: true,
    trade: { type: 'SWAP', item: 'TAESUNG PC ×2 → RIWOO', price: 'Jakarta' },
    likes: 64, comments: 11, reposts: 2, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Mika', handle: '@bbnxd_ph', cc: 'PH', lang: 'FIL', time: '5h', text: 'Meron akong RIWOO! PM kita.', zh: '我有 RIWOO！私信你。' },
    ],
  },
  {
    id: 'p10', name: 'Mika', handle: '@bbnxd_ph', cc: 'PH', country: 'Philippines', city: 'Manila', time: '7h', lang: 'FIL',
    text: 'Manila is ready!! 🇵🇭 Sino gustong makipag-trade ng keyring? Meron akong LEEHAN, hanap ko SUNGHO. Meet up sa MoA?',
    zh: '马尼拉准备好了！有人想换钥匙扣吗？我有 LEEHAN，找 SUNGHO。MoA 面交？',
    tags: ['#MANILA', '#SWAP'], image: 'assets/nextdoor/keyring/leehan.jpg', contain: true,
    trade: { type: 'SWAP', item: 'LEEHAN keyring → SUNGHO', price: 'MoA meet-up' },
    likes: 58, comments: 9, reposts: 1, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Linh', handle: '@door_hanoi', cc: 'VN', lang: 'VI', time: '6h', text: 'Mình có SUNGHO, nhưng ở Hà Nội.', zh: '我有 SUNGHO，不过我在河内。' },
    ],
  },
  {
    id: 'p11', name: '옆집 작은 문', handle: '@nextdoor_cn', cc: 'CN', country: 'China', city: 'Shanghai', time: '9h', lang: 'KO',
    text: '상하이 공연 티켓 스텁을 아직 가지고 있어요. 그날 공연이 끝나고 비가 내렸는데, 다들 공연장 밖에서 같이 노래했어요. 정말 잊을 수 없어요. 상하이 한정 포토카드 구하시는 분 있나요?',
    zh: '', tags: ['#SHANGHAI', '#추억'], image: 'assets/renders/blue.jpg', contain: false,
    likes: 412, comments: 67, reposts: 55, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Hoon', handle: '@hoonhao', cc: 'KR', lang: 'KO', time: '8h', text: '그날 영상 봤어요. 정말 예뻤어요.', zh: '我看了那天的视频，真的很美。' },
    ],
  },
  {
    id: 'p12', name: 'Linh', handle: '@door_hanoi', cc: 'VN', country: 'Vietnam', city: 'Hanoi', time: '11h', lang: 'VI',
    text: 'Có ai ở Hà Nội muốn đổi keyring WOONHAK lấy SUNGHO không ạ? Mình có thể gửi ship toàn quốc 💌',
    zh: '河内有人想用 WOONHAK 钥匙扣换 SUNGHO 吗？我可以全国邮寄。',
    tags: ['#HANOI', '#SWAP'], image: 'assets/nextdoor/keyring/woonhak.jpg', contain: true,
    trade: { type: 'SWAP', item: 'WOONHAK keyring → SUNGHO', price: 'Vietnam shipping' },
    likes: 41, comments: 7, reposts: 0, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Mika', handle: '@bbnxd_ph', cc: 'PH', lang: 'FIL', time: '10h', text: 'Sana makapag-ship sa Manila!', zh: '希望能寄到马尼拉！' },
    ],
  },
  {
    id: 'p13', name: 'Noor', handle: '@door_dubai', cc: 'AE', country: 'UAE', city: 'Dubai', time: '13h', lang: 'AR',
    text: 'أول مرة أشوفهم لايف… أداؤهم كان خيالي! هل أحد يبيع التمبلر؟',
    zh: '第一次看他们现场……表演太神了！有人出保温杯吗？',
    tags: ['#DUBAI', '#WANTED'], image: 'assets/nextdoor/tumbler/front.jpg', contain: true,
    trade: { type: 'WANTED', item: 'NEXT DOOR TUMBLER', price: '140 AED' },
    likes: 39, comments: 5, reposts: 1, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Lena', handle: '@bbnxd_berlin', cc: 'DE', lang: 'DE', time: '12h', text: 'Ich hätte einen, aber Versand aus Deutschland.', zh: '我有一个，不过从德国寄。' },
    ],
  },
  {
    id: 'p14', name: 'Aarav', handle: '@bbnxd_india', cc: 'IN', country: 'India', city: 'Mumbai', time: '15h', lang: 'HI',
    text: 'Mumbai meet-up kab hai? Mere paas extra pouch hai, swap karna chahta hoon. DM please!',
    zh: '孟买聚会什么时候？我有多的收纳包想换。请私信！',
    tags: ['#MUMBAI', '#SWAP'], image: 'assets/nextdoor/pouch/life.jpg', contain: true,
    trade: { type: 'SWAP', item: 'POUCH → TUMBLER', price: 'Mumbai' },
    likes: 27, comments: 3, reposts: 0, liked: false, reposted: false, saved: false,
    replies: [
      { name: 'Raka', handle: '@door_jkt', cc: 'ID', lang: 'ID', time: '14h', text: 'Aku tertarik! Bisa ship ke Jakarta?', zh: '我感兴趣！可以寄到雅加达吗？' },
    ],
  },
];

/* ---------------- market ---------------- */
const MARKET = [
  {
    id: 'm1', type: 'SELL', item: 'JAEHYUN DOOR KEYRING · sealed', img: 'assets/nextdoor/keyring/jaehyun.jpg', contain: true,
    condition: 'SEALED', price: '₩18,000', krw: '≈ 18,000 KRW', seller: 'Hoon', handle: '@hoonhao', cc: 'KR', country: 'South Korea', city: 'Seoul', lang: 'KO', time: '1m', rating: '4.9', shipping: 'KR / JP',
    text: '새 제품 그대로입니다. 택배 또는 서울 시내 직거래 가능해요.', zh: '全新未拆。可邮寄或首尔市内面交。',
  },
  {
    id: 'm2', type: 'SWAP', item: 'TAESUNG keyring → SUNGHO', img: 'assets/nextdoor/keyring/taesung.jpg', contain: true,
    condition: 'OPENED · LIKE NEW', price: 'SWAP', krw: 'no money', seller: 'Yui', handle: '@doorbell_jp', cc: 'JP', country: 'Japan', city: 'Tokyo', lang: 'JA', time: '4m', rating: '5.0', shipping: 'Tokyo meet-up',
    text: 'TAESUNGとSUNGHOの交換希望です。東京駅で手渡しできる方探しています。', zh: '想用 TAESUNG 换 SUNGHO。找能在东京站面交的人。',
  },
  {
    id: 'm3', type: 'SELL', item: 'NEXT DOOR POUCH + Woonhak sticker', img: 'assets/nextdoor/pouch/front.jpg', contain: true,
    condition: 'USED ONCE', price: '฿1,200', krw: '≈ 46,000 KRW', seller: 'Ploy', handle: '@bbnxd_bkk', cc: 'TH', country: 'Thailand', city: 'Bangkok', lang: 'TH', time: '9m', rating: '4.8', shipping: 'SEA',
    text: 'ใช้ไปครั้งเดียว สภาพเหมือนใหม่ แถมสติกเกอร์หมาวูนฮักค่ะ', zh: '只用过一次，几乎全新，附赠 Woonhak 小狗贴纸。',
  },
  {
    id: 'm4', type: 'SELL', item: 'NEXT DOOR TUMBLER · new', img: 'assets/nextdoor/tumbler/front.jpg', contain: true,
    condition: 'NEW', price: 'MX$1,100', krw: '≈ 82,000 KRW', seller: 'Mariana', handle: '@bbnxd_mx', cc: 'MX', country: 'Mexico', city: 'Mexico City', lang: 'ES', time: '16m', rating: '4.7', shipping: 'MX / US',
    text: 'Nuevo, sin abrir. Envío desde CDMX con guía.', zh: '全新未拆，墨西哥城发货，含追踪。',
  },
  {
    id: 'm5', type: 'SELL', item: 'JAEHYUN photocard ×2', img: 'assets/nextdoor/group.jpg', contain: true,
    condition: 'MINT', price: 'R$ 120', krw: '≈ 31,000 KRW', seller: 'Bia', handle: '@door_br', cc: 'BR', country: 'Brazil', city: 'São Paulo', lang: 'PT', time: '22m', rating: '5.0', shipping: 'BR / worldwide',
    text: 'Duas cartas do JAEHYUN, sem marcas. Também troco por RIWOO.', zh: '两张 JAEHYUN 小卡，无瑕疵。也可以换 RIWOO。',
  },
  {
    id: 'm6', type: 'SELL', item: 'NEXT DOOR TRAVEL SET · unopened', img: 'assets/nextdoor/travel/flat.jpg', contain: true,
    condition: 'SEALED', price: '€45', krw: '≈ 66,000 KRW', seller: 'Camille', handle: '@nextdoor_paris', cc: 'FR', country: 'France', city: 'Paris', lang: 'FR', time: '28m', rating: '4.9', shipping: 'EU',
    text: 'Set complet, jamais ouvert. Envoi suivi depuis Paris.', zh: '完整套装，从未打开。巴黎发货，带追踪。',
  },
  {
    id: 'm7', type: 'SWAP', item: 'WOONHAK keyring → LEEHAN', img: 'assets/nextdoor/keyring/woonhak.jpg', contain: true,
    condition: 'LIKE NEW', price: 'SWAP', krw: 'no money', seller: 'Lena', handle: '@bbnxd_berlin', cc: 'DE', country: 'Germany', city: 'Berlin', lang: 'DE', time: '35m', rating: '4.9', shipping: 'Berlin meet-up',
    text: 'Suche LEEHAN, biete WOONHAK. Treffen in Berlin Mitte möglich.', zh: '找 LEEHAN，出 WOONHAK。可在柏林 Mitte 面交。',
  },
  {
    id: 'm8', type: 'SELL', item: 'LA photocard + slogan set', img: 'assets/nextdoor/group.jpg', contain: true,
    condition: 'MINT', price: '$35', krw: '≈ 47,000 KRW', seller: 'Alex', handle: '@doornextla', cc: 'US', country: 'United States', city: 'Los Angeles', lang: 'EN', time: '48m', rating: '4.8', shipping: 'US',
    text: 'LA show photocard + slogan, no bends. Ships flat with tracking.', zh: 'LA 场小卡 + 手幅，无折痕。平邮寄送含追踪。',
  },
  {
    id: 'm9', type: 'SWAP', item: 'TAESUNG photocard ×2 → RIWOO', img: 'assets/nextdoor/group.jpg', contain: true,
    condition: 'MINT', price: 'SWAP', krw: 'no money', seller: 'Raka', handle: '@door_jkt', cc: 'ID', country: 'Indonesia', city: 'Jakarta', lang: 'ID', time: '1h', rating: '4.7', shipping: 'Jakarta / ID',
    text: 'Tukar 2 PC TAESUNG dengan RIWOO. Bisa COD Jakarta.', zh: '两张 TAESUNG 小卡换 RIWOO。雅加达可面交。',
  },
  {
    id: 'm10', type: 'SWAP', item: 'LEEHAN keyring → SUNGHO', img: 'assets/nextdoor/keyring/leehan.jpg', contain: true,
    condition: 'LIKE NEW', price: 'SWAP', krw: 'no money', seller: 'Mika', handle: '@bbnxd_ph', cc: 'PH', country: 'Philippines', city: 'Manila', lang: 'FIL', time: '1h', rating: '5.0', shipping: 'MoA meet-up',
    text: 'LEEHAN keyring for SUNGHO. Meet up at MOA or ship nationwide.', zh: 'LEEHAN 钥匙扣换 SUNGHO。MoA 面交或全国邮寄。',
  },
  {
    id: 'm11', type: 'SELL', item: '상하이 공연 티켓 스텁 + 한정 포토카드', img: 'assets/renders/gold.jpg', contain: false,
    condition: 'USED · KEPT FLAT', price: '¥180', krw: '≈ 34,000 KRW', seller: '옆집 작은 문', handle: '@nextdoor_cn', cc: 'CN', country: 'China', city: 'Shanghai', lang: 'KO', time: '2h', rating: '4.9', shipping: '상하이 직거래 / 전국',
    text: '티켓 스텁은 책에 끼워 두었고, 포토카드는 접힌 곳이 없어요. 상하이에서 직거래 가능합니다.', zh: '',
  },
  {
    id: 'm12', type: 'SWAP', item: 'WOONHAK keyring → SUNGHO', img: 'assets/nextdoor/keyring/woonhak.jpg', contain: true,
    condition: 'LIKE NEW', price: 'SWAP', krw: 'no money', seller: 'Linh', handle: '@door_hanoi', cc: 'VN', country: 'Vietnam', city: 'Hanoi', lang: 'VI', time: '3h', rating: '4.8', shipping: 'Vietnam',
    text: 'Mình có WOONHAK, cần SUNGHO. Có thể ship toàn quốc.', zh: '我有 WOONHAK，想找 SUNGHO。可全国邮寄。',
  },
  {
    id: 'm13', type: 'SELL', item: 'NEXT DOOR TUMBLER · new', img: 'assets/nextdoor/tumbler/front.jpg', contain: true,
    condition: 'NEW', price: 'AED 140', krw: '≈ 52,000 KRW', seller: 'Noor', handle: '@door_dubai', cc: 'AE', country: 'UAE', city: 'Dubai', lang: 'AR', time: '4h', rating: '4.9', shipping: 'GCC',
    text: 'جديد، غير مفتوح. الشحن من دبي مع تتبع.', zh: '全新未拆。迪拜发货，含追踪。',
  },
];

/* ---------------- swaps ---------------- */
const SWAPS = [
  {
    id: 's1', have: 'WOONHAK keyring', want: 'TAESUNG keyring', img: 'assets/nextdoor/keyring/woonhak.jpg',
    seller: 'Ploy', handle: '@bbnxd_bkk', cc: 'TH', city: 'Bangkok', time: '9m', match: 86,
    note: 'มี WOONHAK ต้องการ TAESUNG ค่ะ นัดเจอในกรุงเทพได้', zh: '有 WOONHAK，想换 TAESUNG。曼谷面交。',
  },
  {
    id: 's2', have: 'TAESUNG keyring', want: 'SUNGHO keyring', img: 'assets/nextdoor/keyring/taesung.jpg',
    seller: 'Yui', handle: '@doorbell_jp', cc: 'JP', city: 'Tokyo', time: '14m', match: 94,
    note: '東京駅で手渡しできる方、ぜひお願いします！', zh: '能在东京站面交的人，拜托了！',
  },
  {
    id: 's3', have: 'JAEHYUN PC ×2', want: 'RIWOO PC', img: 'assets/nextdoor/group.jpg',
    seller: 'Bia', handle: '@door_br', cc: 'BR', city: 'São Paulo', time: '3h', match: 72,
    note: 'Tenho duas do JAEHYUN, quero RIWOO. Envio carta registrada.', zh: '我有两张 JAEHYUN，想换 RIWOO。可挂号邮寄。',
  },
  {
    id: 's4', have: 'LEEHAN keyring', want: 'SUNGHO keyring', img: 'assets/nextdoor/keyring/leehan.jpg',
    seller: 'Mika', handle: '@bbnxd_ph', cc: 'PH', city: 'Manila', time: '7h', match: 68,
    note: 'LEEHAN for SUNGHO. Meet up at MoA or ship nationwide.', zh: 'LEEHAN 换 SUNGHO。MoA 面交或全国邮寄。',
  },
  {
    id: 's5', have: 'POUCH', want: 'TUMBLER', img: 'assets/nextdoor/pouch/front.jpg',
    seller: 'Aarav', handle: '@bbnxd_india', cc: 'IN', city: 'Mumbai', time: '15h', match: 55,
    note: 'Extra pouch, looking for tumbler. Mumbai meet-up preferred.', zh: '多一个收纳包，想换保温杯。优先孟买面交。',
  },
  {
    id: 's6', have: 'WOONHAK keyring', want: 'SUNGHO keyring', img: 'assets/nextdoor/keyring/woonhak.jpg',
    seller: 'Linh', handle: '@door_hanoi', cc: 'VN', city: 'Hanoi', time: '11h', match: 81,
    note: 'Mình có WOONHAK, cần SUNGHO. Ship toàn quốc nhé.', zh: '我有 WOONHAK，想找 SUNGHO。可全国邮寄。',
  },
  {
    id: 's7', have: '2× JAEHYUN PC', want: 'RIWOO / DOORBELL', img: 'assets/nextdoor/group.jpg',
    seller: 'Hoon', handle: '@hoonhao', cc: 'KR', city: 'Seoul', time: '1d', match: 63,
    note: 'JAEHYUN 2장 있어요. RIWOO 또는 도어벨이랑 교환하고 싶어요.', zh: '我有两张 JAEHYUN。想换 RIWOO 或门铃。',
  },
];

/* ---------------- chat ---------------- */
const CHANNELS = [
  { id: 'global', label: 'GLOBAL', online: 1284 },
  { id: 'seoul', label: 'SEOUL', online: 312 },
  { id: 'tokyo', label: 'TOKYO', online: 248 },
  { id: 'bangkok', label: 'BANGKOK', online: 186 },
  { id: 'mexico', label: 'MEXICO CITY', online: 154 },
  { id: 'paris', label: 'PARIS', online: 97 },
  { id: 'saopaulo', label: 'SÃO PAULO', online: 88 },
];

const CHAT = {
  global: [
    { name: 'Hoon', handle: '@hoonhao', cc: 'KR', lang: 'KO', time: '2m', text: '지금 서울은 콘서트 끝나고 다들 어디 있어요?', zh: '现在首尔演唱会结束了，大家在哪？' },
    { name: 'Yui', handle: '@doorbell_jp', cc: 'JP', lang: 'JA', time: '3m', text: '東京から来ました！物販の列がすごい…', zh: '从东京来的！周边排队好夸张…' },
    { name: 'Ploy', handle: '@bbnxd_bkk', cc: 'TH', lang: 'TH', time: '4m', text: 'ใครอยู่แถวสนามบ้างคะ ขอพิกัดร้านอาหารหน่อย 🙏', zh: '有人在场馆附近吗？求餐厅位置。' },
    { name: 'Mariana', handle: '@bbnxd_mx', cc: 'MX', lang: 'ES', time: '5m', text: '¿Alguien tiene un poster extra? Puedo cambiar por photocards.', zh: '有人多一张海报吗？可以用小卡换。' },
    { name: 'Camille', handle: '@nextdoor_paris', cc: 'FR', lang: 'FR', time: '6m', text: 'Le travel set est incroyable en vrai !', zh: '旅行套装实物太棒了！' },
    { name: 'Alex', handle: '@doornextla', cc: 'US', lang: 'EN', time: '7m', text: 'Anyone selling the keyring? I can pay for international shipping.', zh: '有人出钥匙扣吗？我可以付国际邮费。' },
    { name: 'Bia', handle: '@door_br', cc: 'BR', lang: 'PT', time: '8m', text: 'Alguém do Brasil indo pra Seul?', zh: '巴西有人去首尔吗？' },
    { name: 'Raka', handle: '@door_jkt', cc: 'ID', lang: 'ID', time: '9m', text: 'Aku di Jakarta, ada yang mau trade PC?', zh: '我在雅加达，有人想换小卡吗？' },
    { name: 'Lena', handle: '@bbnxd_berlin', cc: 'DE', lang: 'DE', time: '10m', text: 'Berlin meet-up um 17 Uhr?', zh: '柏林 17 点集合？' },
    { name: '옆집 작은 문', handle: '@nextdoor_cn', cc: 'CN', lang: 'KO', time: '11m', text: '상하이 공연 같이 카풀하실 분 있나요?', zh: '' },
  ],
  seoul: [
    { name: 'Hoon', handle: '@hoonhao', cc: 'KR', lang: 'KO', time: '2m', text: '공연 끝나고 근처 국밥집 갈 사람?', zh: '演出结束后附近吃汤饭的人？' },
    { name: '옆집 작은 문', handle: '@nextdoor_cn', cc: 'CN', lang: 'KO', time: '3m', text: '2번 게이트에 있어요. 같이 차 기다리실 분 있나요?', zh: '' },
    { name: 'Alex', handle: '@doornextla', cc: 'US', lang: 'EN', time: '4m', text: 'First time in Seoul — where is the best coffee near the venue?', zh: '第一次来首尔——场馆附近哪家咖啡最好？' },
  ],
  tokyo: [
    { name: 'Yui', handle: '@doorbell_jp', cc: 'JP', lang: 'JA', time: '1m', text: '東京公演、最高でした！', zh: '东京场太棒了！' },
    { name: 'Mika', handle: '@bbnxd_ph', cc: 'PH', lang: 'FIL', time: '3m', text: 'Ingat ba kayo ng extra TAESUNG PC?', zh: '你们有多余的 TAESUNG 小卡吗？' },
    { name: 'Lena', handle: '@bbnxd_berlin', cc: 'DE', lang: 'DE', time: '5m', text: 'Tokyo war unglaublich!', zh: '东京太不可思议了！' },
  ],
  bangkok: [
    { name: 'Ploy', handle: '@bbnxd_bkk', cc: 'TH', lang: 'TH', time: '1m', text: 'ใครได้ keyring ที่ต้องการแล้วบ้างคะ?', zh: '有人换到想要的钥匙扣了吗？' },
    { name: 'Linh', handle: '@door_hanoi', cc: 'VN', lang: 'VI', time: '4m', text: 'Mình có TAESUNG, muốn đổi WOONHAK.', zh: '我有 TAESUNG，想换 WOONHAK。' },
    { name: 'Aarav', handle: '@bbnxd_india', cc: 'IN', lang: 'HI', time: '6m', text: 'Bangkok meet-up kab tak?', zh: '曼谷聚会到什么时候？' },
  ],
  mexico: [
    { name: 'Mariana', handle: '@bbnxd_mx', cc: 'MX', lang: 'ES', time: '1m', text: '¿Alguien va al aeropuerto después del show?', zh: '演出后有人去机场吗？' },
    { name: 'Alex', handle: '@doornextla', cc: 'US', lang: 'EN', time: '4m', text: 'CDMX crowd was unreal.', zh: '墨西哥城관객太绝了。' },
    { name: 'Bia', handle: '@door_br', cc: 'BR', lang: 'PT', time: '7m', text: 'Queria estar no México agora!', zh: '好想现在就在墨西哥！' },
  ],
  paris: [
    { name: 'Camille', handle: '@nextdoor_paris', cc: 'FR', lang: 'FR', time: '1m', text: 'Qui va au concert à Paris ?', zh: '谁去巴黎场？' },
    { name: 'Lena', handle: '@bbnxd_berlin', cc: 'DE', lang: 'DE', time: '3m', text: 'Ich komme mit dem Zug!', zh: '我坐火车来！' },
    { name: 'Yui', handle: '@doorbell_jp', cc: 'JP', lang: 'JA', time: '5m', text: 'パリの物販、何時から？', zh: '巴黎周边几点开始？' },
  ],
  saopaulo: [
    { name: 'Bia', handle: '@door_br', cc: 'BR', lang: 'PT', time: '1m', text: 'Alguém vai de São Paulo para Seul?', zh: '有人从圣保罗去首尔吗？' },
    { name: 'Hoon', handle: '@hoonhao', cc: 'KR', lang: 'KO', time: '4m', text: '서울에서 만나요!', zh: '首尔见！' },
    { name: 'Aarav', handle: '@bbnxd_india', cc: 'IN', lang: 'HI', time: '6m', text: 'Mumbai se koi ja raha hai?', zh: '孟买有人去吗？' },
  ],
};

const AUTO_REPLIES = [
  { name: 'Yui', handle: '@doorbell_jp', cc: 'JP', lang: 'JA', text: '東京からも見てるよ！', zh: '东京也在看哦！' },
  { name: 'Hoon', handle: '@hoonhao', cc: 'KR', lang: 'KO', text: '서울도 지금 난리 났어요!', zh: '首尔现在也超热闹！' },
  { name: 'Mariana', handle: '@bbnxd_mx', cc: 'MX', lang: 'ES', text: '¡Bienvenido al cuarto global!', zh: '欢迎来到全球房间！' },
  { name: 'Camille', handle: '@nextdoor_paris', cc: 'FR', lang: 'FR', text: 'Trop contente de voir tout le monde ici !', zh: '很高兴在这里见到大家！' },
  { name: 'Raka', handle: '@door_jkt', cc: 'ID', lang: 'ID', text: 'Halo dari Jakarta!', zh: '来自雅加达的问候！' },
  { name: 'Bia', handle: '@door_br', cc: 'BR', lang: 'PT', text: 'Bem-vindo! Vamos trocar cartas?', zh: '欢迎！要换小卡吗？' },
];

/* ---------------- helpers ---------------- */
function avatar(name, sm = false) {
  const h = [...String(name)].reduce((n, c) => n + c.charCodeAt(0), 0) % 360;
  const letter = [...String(name)][0] || '?';
  return `<span class="cm-avatar${sm ? ' sm' : ''}" style="--h:${h}">${esc(letter)}</span>`;
}
function ccHTML(cc) { return `<span class="cm-cc">${esc(cc)}</span>`; }
function transHTML() { return ''; }

function icons(name) {
  const paths = {
    comment: '<path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5z"/>',
    repost: '<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    like: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
    save: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
}

/* ---------------- feed ---------------- */
let activeTab = 'feed';
let activeLang = 'ALL';
let activeTag = null;
let activeType = 'ALL';
let activeChannel = 'global';
let translateOn = true;
let toastTimer = 0;

function postHTML(p) {
  const replies = p.replies && p.replies.length
    ? p.replies.map((r) => `<div class="cm-reply">
        ${avatar(r.name, true)}
        <div class="cm-reply-body">
          <div class="cm-reply-head"><b>${esc(r.name)}</b><span>${esc(r.handle)}</span>${ccHTML(r.cc)}<span>${esc(r.lang)} · ${esc(r.time)}</span></div>
          <p class="cm-reply-text" dir="auto">${esc(r.text)}</p>
        </div>
      </div>`).join('')
    : '';
  return `<article class="cm-post${p.open ? ' is-open' : ''}" data-id="${esc(p.id)}">
    <header class="cm-post-head">
      ${avatar(p.name)}
      <div class="cm-post-who"><b>${esc(p.name)}</b><span>${esc(p.handle)} · ${esc(p.city)}</span></div>
      <div class="cm-post-meta">${ccHTML(p.cc)}<span class="cm-lang">${esc(p.lang)}</span><span class="cm-time">${esc(p.time)}</span></div>
    </header>
    <div class="cm-post-body">
      <p class="cm-post-text" dir="auto">${esc(p.text)}</p>
      ${transHTML(p.zh)}
      ${p.image ? `<img class="cm-post-img${p.contain ? ' contain' : ''}" src="${esc(p.image)}" alt="" loading="lazy" />` : ''}
      ${p.tags && p.tags.length ? `<div class="cm-tags">${p.tags.map((t) => `<button class="cm-tag" type="button" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
      ${p.trade ? `<div class="cm-trade"><span class="cm-trade-type">${esc(p.trade.type)}</span><b>${esc(p.trade.item)}</b><span>${esc(p.trade.price)}</span></div>` : ''}
    </div>
    <div class="cm-actions">
      <button class="cm-action" type="button" data-action="comment" data-id="${esc(p.id)}">${icons('comment')}<span>${p.comments}</span></button>
      <button class="cm-action${p.reposted ? ' is-on' : ''}" type="button" data-action="repost" data-id="${esc(p.id)}">${icons('repost')}<span>${p.reposts}</span></button>
      <button class="cm-action${p.liked ? ' is-on' : ''}" type="button" data-action="like" data-id="${esc(p.id)}">${icons('like')}<span>${p.likes}</span></button>
      <button class="cm-action save${p.saved ? ' is-on' : ''}" type="button" data-action="save" data-id="${esc(p.id)}">${icons('save')}<span>저장</span></button>
    </div>
    <div class="cm-replies">${replies}${p.comments > (p.replies ? p.replies.length : 0) ? `<button class="cm-reply-more" type="button" data-more="${esc(p.id)}">댓글 ${p.comments}개 모두 보기 →</button>` : ''}</div>
  </article>`;
}

function renderFeed() {
  const list = document.getElementById('cm-feed-list');
  const filtered = POSTS.filter((p) => (activeLang === 'ALL' || p.lang === activeLang) && (!activeTag || p.tags.includes(activeTag)));
  list.innerHTML = filtered.length ? filtered.map(postHTML).join('') : `<div class="cm-empty"><span class="cm-kicker">NO POSTS</span><h2>NO DOORS<br />HERE YET<span>.</span></h2><p>언어를 바꾸거나 태그 필터를 해제하세요.</p></div>`;
  const tf = document.getElementById('cm-tag-filter');
  if (activeTag) {
    tf.hidden = false;
    tf.innerHTML = `<span>${esc(activeTag)}</span><button type="button" data-clear-tag>× CLEAR</button>`;
  } else {
    tf.hidden = true;
    tf.innerHTML = '';
  }
  renderSideCounts();
}

/* ---------------- market ---------------- */
function listingHTML(m) {
  return `<article class="cm-listing">
    <div class="cm-listing-img-wrap"><img class="${m.contain ? 'contain' : ''}" src="${esc(m.img)}" alt="" loading="lazy" /><span class="cm-type ${esc(m.type)}">${esc(m.type)}</span></div>
    <div class="cm-listing-body">
      <h3>${esc(m.item)}</h3>
      <p class="cm-listing-desc" dir="auto">${esc(m.text)}</p>
      <div class="cm-listing-row"><span class="cm-price">${esc(m.price)}</span><span class="cm-krw">${esc(m.krw)}</span></div>
      <div class="cm-listing-meta">${ccHTML(m.cc)}<b>${esc(m.seller)}</b><span>${esc(m.handle)}</span><span>★ ${esc(m.rating)}</span></div>
      <div class="cm-listing-meta"><span>${esc(m.condition)}</span><span>·</span><span>${esc(m.shipping)}</span><span>·</span><span>${esc(m.city)}</span></div>
      <div class="cm-listing-actions">
        <button class="cm-btn-sm solid" type="button" data-dm="${esc(m.handle)}">메시지</button>
        <button class="cm-btn-sm" type="button" data-save-listing="${esc(m.id)}">저장</button>
        <span>${esc(m.time)}</span>
      </div>
    </div>
  </article>`;
}
function renderMarket() {
  const grid = document.getElementById('cm-market-grid');
  const filtered = MARKET.filter((m) => (activeType === 'ALL' || m.type === activeType) && (activeLang === 'ALL' || m.lang === activeLang));
  grid.innerHTML = filtered.length ? filtered.map(listingHTML).join('') : `<div class="cm-empty"><span class="cm-kicker">NO LISTINGS</span><h2>NO MATCH<span>.</span></h2><p>유형이나 언어 필터를 바꿔 보세요.</p></div>`;
}

/* ---------------- swap ---------------- */
function swapHTML(s) {
  return `<article class="cm-swap">
    <div class="cm-swap-top">
      ${avatar(s.seller)}
      <div class="cm-swap-who"><b>${esc(s.seller)}</b><span>${esc(s.handle)} · ${esc(s.city)}</span></div>
      <span class="cm-match" style="--m:${Number(s.match)}" data-m="${Number(s.match)}%"></span>
    </div>
    <div class="cm-swap-items">
      <div class="cm-swap-box"><label>보유</label><b>${esc(s.have)}</b></div>
      <span class="cm-swap-arrow">⇄</span>
      <div class="cm-swap-box"><label>원함</label><b>${esc(s.want)}</b></div>
    </div>
    <p class="cm-swap-note" dir="auto">${esc(s.note)}</p>
    ${s.zh ? transHTML(s.zh) : ''}
    <div class="cm-swap-actions">
      <button class="cm-btn-sm solid" type="button" data-offer="${esc(s.handle)}">교환 제안</button>
      <span>${esc(s.time)}</span>
    </div>
  </article>`;
}
function renderSwaps() {
  const grid = document.getElementById('cm-swap-grid');
  const filtered = SWAPS.filter((s) => activeLang === 'ALL' || s.lang === activeLang);
  // swaps do not carry a lang field in every sample; use seller country language map when absent
  const langOf = { KR: 'KO', JP: 'JA', TH: 'TH', MX: 'ES', BR: 'PT', FR: 'FR', DE: 'DE', ID: 'ID', PH: 'FIL', VN: 'VI', CN: 'ZH', IN: 'HI', AE: 'AR', US: 'EN' };
  const list = filtered.length ? filtered : SWAPS.filter((s) => activeLang === 'ALL' || langOf[s.cc] === activeLang);
  grid.innerHTML = list.length ? list.map(swapHTML).join('') : `<div class="cm-empty"><span class="cm-kicker">NO SWAPS</span><h2>NO MATCH<span>.</span></h2><p>언어 필터를 바꿔 보세요.</p></div>`;
}

/* ---------------- chat ---------------- */
function msgHTML(m) {
  return `<div class="cm-msg">
    ${avatar(m.name, true)}
    <div class="cm-msg-body">
      <div class="cm-msg-head"><b>${esc(m.name)}</b><span>${esc(m.handle)}</span>${ccHTML(m.cc)}<span class="cm-lang">${esc(m.lang)}</span><span>${esc(m.time)}</span></div>
      <p class="cm-msg-text" dir="auto">${esc(m.text)}</p>
    </div>
  </div>`;
}
function renderChannels() {
  const box = document.getElementById('cm-chat-channels');
  box.innerHTML = CHANNELS.map((c) => `<button class="cm-channel${c.id === activeChannel ? ' is-on' : ''}" type="button" data-channel="${c.id}">${esc(c.label)} <span style="opacity:.55">· ${c.online}</span></button>`).join('');
  const ch = CHANNELS.find((c) => c.id === activeChannel) || CHANNELS[0];
  document.getElementById('cm-chat-online').textContent = ch.online.toLocaleString('en-US');
}
function renderChat(scroll = false) {
  renderChannels();
  const log = document.getElementById('cm-chat-log');
  const messages = CHAT[activeChannel] || [];
  log.innerHTML = messages.map(msgHTML).join('');
  if (scroll) log.scrollTop = log.scrollHeight;
}
function renderMiniChat() {
  const box = document.getElementById('cm-mini-log');
  const messages = (CHAT.global || []).slice(-4);
  box.innerHTML = messages.map((m) => `<div class="cm-mini-msg"><b>${esc(m.name)}</b> ${esc(m.text)}</div>`).join('');
  box.scrollTop = box.scrollHeight;
}
function sendChat(text, channel, lang, source) {
  const clean = text.trim();
  if (!clean) return;
  const msg = { name: 'VISITOR', handle: '@you', cc: 'GL', lang: lang || 'EN', time: 'now', text: clean, zh: '' };
  if (!CHAT[channel]) CHAT[channel] = [];
  CHAT[channel].push(msg);
  if (channel === activeChannel) renderChat(true);
  if (channel === 'global') renderMiniChat();
  const input = source === 'mini' ? document.getElementById('cm-mini-input') : document.getElementById('cm-chat-input');
  input.value = '';
  toast('Message sent to the world. 공용 거실에 보냈습니다.');
  setTimeout(() => {
    const reply = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
    CHAT[channel].push({ ...reply, time: 'now' });
    if (channel === activeChannel) renderChat(true);
    if (channel === 'global') renderMiniChat();
  }, 1500);
}

/* ---------------- side / right ---------------- */
function renderLangChips() {
  const box = document.getElementById('cm-lang-chips');
  box.innerHTML = LANGS.map((l) => `<button class="cm-chip${activeLang === l.code ? ' is-on' : ''}" type="button" data-lang="${l.code}">${l.label}</button>`).join('');
}
function renderSideCounts() {
  const side = document.getElementById('cm-side');
  if (!side) return;
  const map = { feed: POSTS.length, market: MARKET.length, swap: SWAPS.length, saved: POSTS.filter((p) => p.saved).length };
  Object.entries(map).forEach(([k, v]) => {
    const b = side.querySelector(`[data-tab="${k}"] b`);
    if (b) b.textContent = v;
  });
}
function renderTrends() {
  document.getElementById('cm-trends').innerHTML = TRENDS.map((t, i) => `<button class="cm-trend" type="button" data-trend="${t.tag}"><em>${String(i + 1).padStart(2, '0')}</em><b>${t.tag}</b><span>${t.count}</span></button>`).join('');
}
function renderRooms() {
  document.getElementById('cm-rooms').innerHTML = ROOMS.map((r) => `<button class="cm-room" type="button" data-room="${r.channel}"><i></i><b>${r.city}</b><em>${r.online} online</em></button>`).join('');
}
function renderTicker() {
  document.getElementById('cm-ticker').innerHTML = TICKER.map((t) => `<div class="cm-tick">${ccHTML(t.cc)}<b>${t.text}</b><span>${t.price}</span></div>`).join('');
}
function renderSaved() {
  const wrap = document.getElementById('cm-saved');
  const saved = POSTS.filter((p) => p.saved);
  if (!saved.length) {
    wrap.innerHTML = `<div class="cm-empty"><span class="cm-kicker">SAVED / 0</span><h2>YOUR PRIVATE<br />DOOR LIST<span>.</span></h2><p>저장한 게시물이 여기에 표시됩니다. 먼저 피드에서 둘러보고 북마크를 눌러 보세요.</p><button class="cm-btn" data-tab-jump="feed" type="button">BACK TO FEED →</button></div>`;
  } else {
    wrap.innerHTML = `<div class="cm-view-head"><span class="cm-kicker">SAVED / ${saved.length}</span><h2>YOUR PRIVATE<br />DOOR LIST<span>.</span></h2><p>저장한 게시물이 모두 여기에 있습니다.</p></div><div class="cm-feed">${saved.map(postHTML).join('')}</div>`;
  }
  renderSideCounts();
}

/* ---------------- UI ---------------- */
function toast(msg) {
  const el = document.getElementById('cm-toast');
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2400);
}
function showTab(tab) {
  if (!['feed', 'market', 'swap', 'chat', 'saved'].includes(tab)) tab = 'feed';
  activeTab = tab;
  document.querySelectorAll('.cm-view').forEach((v) => v.classList.toggle('is-on', v.id === `cm-${tab}`));
  document.querySelectorAll('.cm-tabs [data-tab]').forEach((b) => b.classList.toggle('is-on', b.dataset.tab === tab));
  document.querySelectorAll('#cm-side [data-tab]').forEach((b) => b.classList.toggle('is-on', b.dataset.tab === tab));
  const filterbar = document.getElementById('cm-filterbar');
  filterbar.hidden = tab === 'chat' || tab === 'saved';
  if (tab === 'market') renderMarket();
  if (tab === 'swap') renderSwaps();
  if (tab === 'chat') renderChat(true);
  if (tab === 'saved') renderSaved();
  if (location.hash.replace('#', '') !== tab) history.replaceState(null, '', `${location.pathname}${location.search}#${tab}`);
  window.scrollTo(0, 0);
}
function openCompose() {
  document.getElementById('cm-compose-modal').classList.add('is-on');
  document.getElementById('cm-compose-modal').setAttribute('aria-hidden', 'false');
  setTimeout(() => document.getElementById('cm-post-text').focus(), 80);
}
function closeCompose() {
  document.getElementById('cm-compose-modal').classList.remove('is-on');
  document.getElementById('cm-compose-modal').setAttribute('aria-hidden', 'true');
}
function updateClock() {
  const el = document.getElementById('cm-clock');
  if (!el) return;
  const time = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
  el.textContent = `현지 ${time}`;
}

/* ---------------- binding ---------------- */
function bind() {
  document.getElementById('cm-post-top').addEventListener('click', openCompose);
  document.getElementById('cm-compose-open').addEventListener('click', openCompose);
  document.getElementById('cm-compose-close').addEventListener('click', closeCompose);
  document.getElementById('cm-compose-modal').addEventListener('click', (e) => {
    if (e.target.id === 'cm-compose-modal') closeCompose();
  });

  document.getElementById('cm-compose-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('cm-post-name').value.trim() || 'VISITOR';
    const cc = document.getElementById('cm-post-cc').value;
    const country = COUNTRIES.find((c) => c.cc === cc) || COUNTRIES[0];
    const lang = document.getElementById('cm-post-lang').value;
    const text = document.getElementById('cm-post-text').value.trim();
    if (!text) return;
    POSTS.unshift({
      id: `you-${Date.now()}`, name, handle: '@you', cc, country: country.name, city: 'GLOBAL', time: 'now', lang,
      text, zh: '', tags: ['#NEWPOST'], image: '', likes: 0, comments: 0, reposts: 0, liked: false, reposted: false, saved: false, replies: [],
    });
    activeTag = null;
    activeLang = 'ALL';
    renderLangChips();
    renderFeed();
    showTab('feed');
    closeCompose();
    document.getElementById('cm-post-text').value = '';
    toast('Posted to the world. 공용 거실에 게시했습니다.');
  });

  document.getElementById('cm-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (b) showTab(b.dataset.tab);
  });
  document.getElementById('cm-side').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (b) showTab(b.dataset.tab);
  });
  document.addEventListener('click', (e) => {
    const jump = e.target.closest('[data-tab-jump]');
    if (jump) showTab(jump.dataset.tabJump);
  });

  document.getElementById('cm-lang-chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]');
    if (!b) return;
    activeLang = b.dataset.lang;
    renderLangChips();
    renderFeed();
    renderMarket();
    renderSwaps();
  });

  document.getElementById('cm-trends').addEventListener('click', (e) => {
    const b = e.target.closest('[data-trend]');
    if (!b) return;
    activeTag = b.dataset.trend;
    renderFeed();
    showTab('feed');
  });
  document.getElementById('cm-tag-filter').addEventListener('click', (e) => {
    if (e.target.closest('[data-clear-tag]')) {
      activeTag = null;
      renderFeed();
    }
  });

  document.getElementById('cm-type-chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-type]');
    if (!b) return;
    activeType = b.dataset.type;
    document.querySelectorAll('#cm-type-chips [data-type]').forEach((x) => x.classList.toggle('is-on', x === b));
    renderMarket();
  });

  function onPostClick(e) {
    const tag = e.target.closest('[data-tag]');
    if (tag) { activeTag = tag.dataset.tag; renderFeed(); showTab('feed'); return; }
    const more = e.target.closest('[data-more]');
    if (more) { toast('Sample thread · 이 페이지에는 일부 댓글만 표시됩니다.'); return; }
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const p = POSTS.find((x) => x.id === b.dataset.id);
    if (!p) return;
    if (b.dataset.action === 'like') { p.liked = !p.liked; p.likes += p.liked ? 1 : -1; }
    if (b.dataset.action === 'repost') { p.reposted = !p.reposted; p.reposts += p.reposted ? 1 : -1; }
    if (b.dataset.action === 'save') { p.saved = !p.saved; toast(p.saved ? 'Saved to your door list.' : 'Removed from saved.'); renderSideCounts(); if (activeTab === 'saved') renderSaved(); }
    if (b.dataset.action === 'comment') { p.open = !p.open; }
    if (activeTab === 'saved') renderSaved(); else renderFeed();
  }
  document.getElementById('cm-feed-list').addEventListener('click', onPostClick);
  document.getElementById('cm-saved').addEventListener('click', (e) => {
    if (e.target.closest('[data-tab-jump]')) return;
    onPostClick(e);
  });

  document.getElementById('cm-market-grid').addEventListener('click', (e) => {
    const dm = e.target.closest('[data-dm]');
    if (dm) { toast(`Opening DM with ${dm.dataset.dm} · demo only.`); return; }
    const save = e.target.closest('[data-save-listing]');
    if (save) toast('Listing saved. 이 상품을 저장했습니다.');
  });
  document.getElementById('cm-swap-grid').addEventListener('click', (e) => {
    const offer = e.target.closest('[data-offer]');
    if (offer) toast(`Swap offer sent to ${offer.dataset.offer} · demo only.`);
  });
  document.getElementById('cm-swap-post').addEventListener('click', () => toast('Swap composer · demo placeholder.'));
  document.getElementById('cm-market-post').addEventListener('click', () => toast('Listing composer · demo placeholder.'));
  document.getElementById('cm-rooms').addEventListener('click', (e) => {
    const room = e.target.closest('[data-room]');
    if (!room) return;
    activeChannel = room.dataset.room;
    showTab('chat');
    renderChat(true);
  });

  document.getElementById('cm-chat-channels').addEventListener('click', (e) => {
    const b = e.target.closest('[data-channel]');
    if (!b) return;
    activeChannel = b.dataset.channel;
    renderChat(true);
  });
  document.getElementById('cm-chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('cm-chat-input');
    const lang = document.getElementById('cm-chat-lang').value;
    sendChat(input.value, activeChannel, lang, 'chat');
  });
  document.getElementById('cm-mini-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('cm-mini-input');
    const lang = document.getElementById('cm-chat-lang')?.value || 'EN';
    sendChat(input.value, 'global', lang, 'mini');
  });

  document.getElementById('cm-clock').textContent = 'LOCAL --:--';
  updateClock();
  setInterval(updateClock, 30000);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCompose();
  });
  window.addEventListener('hashchange', () => {
    const t = location.hash.replace('#', '') || 'feed';
    if (['feed', 'market', 'swap', 'chat', 'saved'].includes(t)) showTab(t);
  });
}

/* ---------------- populate ---------------- */
function populateSelects() {
  const ccSel = document.getElementById('cm-post-cc');
  const langSel = document.getElementById('cm-post-lang');
  ccSel.innerHTML = COUNTRIES.map((c) => `<option value="${c.cc}">${c.cc} · ${c.name}</option>`).join('');
  langSel.innerHTML = LANGS.filter((l) => l.code !== 'ALL').map((l) => `<option value="${l.code}">${l.label}</option>`).join('');
  langSel.value = 'EN';
}

function init() {
  populateSelects();
  renderLangChips();
  renderFeed();
  renderMarket();
  renderSwaps();
  renderTrends();
  renderRooms();
  renderTicker();
  renderMiniChat();
  renderChat(false);
  renderSaved();
  renderSideCounts();
  bind();
  const initial = location.hash.replace('#', '') || 'feed';
  showTab(['feed', 'market', 'swap', 'chat', 'saved'].includes(initial) ? initial : 'feed');
}

init();
