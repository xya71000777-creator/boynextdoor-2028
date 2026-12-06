/**
 * 首页：MV 背景 + 海报式大屏信息
 * - 完整播放 MV（循环），保留原声
 * - 浏览器阻止自动出声时，用右上角 BGM 按钮开启（首次会从头播放）
 * - 自定义进度条可拖动，导出完整时长
 */
const video = document.getElementById('mv');
const soundBtn = document.getElementById('sound-btn');
const soundLabel = document.querySelector('#sound-btn .sound-label');
const hint = document.getElementById('hint');
const player = document.getElementById('player');
const fill = document.getElementById('player-fill');
const head = document.getElementById('player-head');
const curTime = document.getElementById('cur-time');
const durTime = document.getElementById('dur-time');
const totalTime = document.getElementById('total-time');
const fsBtn = document.getElementById('fs-btn');

let entered = false;
let dragging = false;
let raf = null;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (s) => {
  if (!Number.isFinite(s)) return '--:--';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
};

function setSoundUI() {
  const on = !video.muted;
  soundBtn.classList.toggle('is-on', on);
  soundBtn.setAttribute('aria-pressed', String(on));
  soundLabel.textContent = on ? 'BGM 켜짐' : 'BGM 켜기';
  if (on || entered) hint.classList.add('is-off');
}

function paintProgress() {
  const d = video.duration;
  const ratio = Number.isFinite(d) && d > 0 ? clamp(video.currentTime / d, 0, 1) : 0;
  fill.style.width = `${ratio * 100}%`;
  head.style.left = `${ratio * 100}%`;
  curTime.textContent = fmt(video.currentTime);
  player.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
}

function tick() {
  paintProgress();
  raf = requestAnimationFrame(tick);
}

async function tryAutoplay() {
  // 始终静音自动播放，绝不自动出声；需要用户主动点击「BGM 켜기」
  video.muted = true;
  try {
    await video.play();
  } catch (err) {
    // 连静音自动播放都被拒绝：保留海报与按钮
  }
  document.body.classList.add('is-playing');
  setSoundUI();
}

async function enableSound() {
  if (!entered) {
    // 第一次开启声音时，从头完整播放
    try { video.currentTime = 0; } catch (err) {}
    entered = true;
  }
  video.muted = false;
  video.volume = 0.85;
  try {
    await video.play();
  } catch (err) {
    video.muted = true;
  }
  setSoundUI();
}

soundBtn.addEventListener('click', async () => {
  if (!video.muted) {
    video.muted = true;
    setSoundUI();
    return;
  }
  await enableSound();
});

video.addEventListener('loadedmetadata', () => {
  durTime.textContent = fmt(video.duration);
  totalTime.textContent = fmt(video.duration);
  paintProgress();
});
video.addEventListener('canplay', () => document.body.classList.add('is-playing'));
video.addEventListener('error', () => {
  hint.classList.remove('is-off');
  hint.innerHTML = '<span class="hint-dot"></span>MV를 로드하지 못했습니다. 자산/비디오/hero-web.mp4를 확인하세요.';
});

video.addEventListener('play', () => {
  document.body.classList.add('is-playing');
  if (!raf) tick();
});
video.addEventListener('pause', () => {
  if (raf) cancelAnimationFrame(raf);
  raf = null;
  paintProgress();
});
video.addEventListener('timeupdate', paintProgress);

function seekTo(clientX) {
  const r = player.getBoundingClientRect();
  const ratio = clamp((clientX - r.left) / r.width, 0, 1);
  if (Number.isFinite(video.duration)) {
    video.currentTime = ratio * video.duration;
    paintProgress();
  }
}
player.addEventListener('pointerdown', (e) => {
  dragging = true;
  player.setPointerCapture(e.pointerId);
  seekTo(e.clientX);
});
player.addEventListener('pointermove', (e) => {
  if (dragging) seekTo(e.clientX);
});
const endDrag = (e) => {
  if (!dragging) return;
  dragging = false;
  try { player.releasePointerCapture(e.pointerId); } catch (err) {}
};
player.addEventListener('pointerup', endDrag);
player.addEventListener('pointercancel', endDrag);

player.addEventListener('keydown', (e) => {
  if (!Number.isFinite(video.duration)) return;
  if (e.key === 'ArrowRight') { video.currentTime = clamp(video.currentTime + 5, 0, video.duration); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { video.currentTime = clamp(video.currentTime - 5, 0, video.duration); e.preventDefault(); }
});

fsBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});
document.addEventListener('fullscreenchange', () => {
  fsBtn.classList.toggle('is-on', !!document.fullscreenElement);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') {
    if (!video.muted) { video.muted = true; setSoundUI(); }
    else enableSound();
  }
  if (e.key === 'f' || e.key === 'F') fsBtn.click();
  if (e.key === ' ' && e.target === document.body) {
    e.preventDefault();
    video.paused ? video.play() : video.pause();
  }
});

let bgWasPlaying = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    bgWasPlaying = !video.paused;
    if (bgWasPlaying) video.pause();
    if (raf) {
      cancelAnimationFrame(raf);
      raf = null;
    }
  } else if (!document.hidden && bgWasPlaying) {
    video.play().catch(() => {});
    bgWasPlaying = false;
  }
});

// 初始化
document.body.classList.remove('is-playing');
tryAutoplay();
paintProgress();

window.__HOME = { video, enableSound };
