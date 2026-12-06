import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { THEMES } from './themes.js';
import { Stage } from './stage.js';
import { Conductor } from './conductor.js';

/* ------------------------------------------------------------------ */
/* 基础                                                                */
/* ------------------------------------------------------------------ */
const canvas = document.getElementById('scene');
const loader = document.getElementById('loader');
const loaderFill = document.getElementById('loader-fill');
const loaderPct = document.getElementById('loader-pct');
const loaderText = document.getElementById('loader-text');
const themeDock = document.getElementById('theme-dock');
const themeCard = document.getElementById('theme-card');
const flash = document.getElementById('flash');
const beatSpans = [...document.querySelectorAll('#beat-meter span')];
const coordReadout = document.getElementById('coord-readout');

const state = {
  themeIndex: 0,
  audio: false,
  orbit: false,
  preset: 'wide',
  ready: false,
  themeCardTimer: 0,
  portrait: isPortrait(),
};

const conductor = new Conductor();
const QUERY = new URLSearchParams(location.search);
const LOW = QUERY.has('low');

/** 限制渲染像素总量，避免 4K / 高 DPI 首帧编译过慢；?low=1 为低画质 */
function renderDpr() {
  if (LOW) return 0.8;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  const cap = 2400 / Math.max(window.innerWidth, 1);
  return Math.max(0.6, Math.min(dpr, cap));
}

let renderer, scene, camera, controls, composer, bloomPass, gradePass, stage;
let camTween = null;
let stagePaused = false;
let lastUi = 0;

const PRESETS = {
  wide: {
    pos: [0, 11.5, 72], target: [0, 11.5, -4], fov: 43,
    mobile: { pos: [0, 14.5, 128], target: [0, 13, -4], fov: 58 },
  },
  front: {
    pos: [0, 15, 58], target: [0, 13.5, -6], fov: 40,
    mobile: { pos: [0, 14, 104], target: [0, 13.5, -6], fov: 56 },
  },
  stage: {
    pos: [0, 8.5, 30], target: [0, 12.5, -15], fov: 46,
    mobile: { pos: [0, 9, 58], target: [0, 12.5, -12], fov: 62 },
  },
  crowd: {
    pos: [2, 6.2, 47], target: [0, 12.5, -8], fov: 47,
    mobile: { pos: [0, 6.4, 72], target: [0, 12.5, -6], fov: 60 },
  },
};

function isPortrait() {
  return window.innerHeight > window.innerWidth * 0.92;
}

function viewOf(name) {
  const p = PRESETS[name] || PRESETS.wide;
  return (isPortrait() && p.mobile) ? p.mobile : p;
}

/* ------------------------------------------------------------------ */
/* 后处理：暗角 / 颗粒 / 轻微色散                                        */
/* ------------------------------------------------------------------ */
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uVignette: { value: 0.85 },
    uGrain: { value: 0.045 },
    uTint: { value: new THREE.Color(1.0, 0.99, 0.97) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    uniform vec3 uTint;
    varying vec2 vUv;

    float rand(vec2 co){ return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453); }

    void main(){
      vec2 uv = vUv;
      vec2 d = uv - 0.5;
      float r2 = dot(d, d);
      vec2 off = d * r2 * 0.006;

      float r = texture2D(tDiffuse, uv + off).r;
      float g = texture2D(tDiffuse, uv).g;
      float b = texture2D(tDiffuse, uv - off).b;
      vec3 col = vec3(r, g, b);

      col *= uTint;
      col = (col - 0.5) * 1.1 + 0.5;

      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(lum), col, 1.14);
      col = max(col, 0.0);

      float v = smoothstep(1.05, 0.18, length(d) * 1.28);
      col *= mix(1.0, v, uVignette);

      float n = rand(uv * uResolution + uTime * 61.0);
      col += (n - 0.5) * uGrain;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

/* ------------------------------------------------------------------ */
/* UI 构建                                                             */
/* ------------------------------------------------------------------ */
function buildDock() {
  THEMES.forEach((t, i) => {
    const btn = document.createElement('button');
    btn.className = 'stage-btn';
    btn.dataset.id = t.id;
    btn.style.setProperty('--c1', t.accent);
    btn.style.setProperty('--c2', t.accent2);
    btn.innerHTML = `
      <span class="sb-row"><span class="sb-idx">${t.index}</span><span class="sb-swatch"></span></span>
      <span class="sb-name">${t.en}</span>
      <span class="sb-zh">${t.zh} · ${t.tag.split('·')[0].trim()}</span>
    `;
    btn.addEventListener('click', () => switchTheme(i, 'user'));
    themeDock.appendChild(btn);
  });
}

function setCssAccent(theme) {
  const root = document.documentElement.style;
  root.setProperty('--accent', theme.accent);
  root.setProperty('--accent-2', theme.accent2);
}

function updateDock(i) {
  [...themeDock.children].forEach((el, k) => el.classList.toggle('is-active', k === i));
}

function showThemeCard(theme) {
  document.getElementById('tc-index').textContent = theme.index;
  document.getElementById('tc-name').textContent = theme.en;
  document.getElementById('tc-zh').textContent = theme.zh;
  document.getElementById('tc-tag').textContent = theme.tag;
  themeCard.classList.add('is-visible');
  clearTimeout(state.themeCardTimer);
  state.themeCardTimer = setTimeout(() => themeCard.classList.remove('is-visible'), 3600);
}

function fireFlash() {
  flash.classList.remove('is-firing');
  void flash.offsetWidth;
  flash.classList.add('is-firing');
}

function switchTheme(i, source = 'user') {
  if (!state.ready || i === state.themeIndex) return;
  const theme = THEMES[i];
  state.themeIndex = i;
  setCssAccent(theme);
  updateDock(i);
  showThemeCard(theme);
  fireFlash();
  stage.setTheme(theme);
  conductor.setTheme(i);
  if (source === 'user') conductor.whoosh(theme.id === 'red' ? 600 : 1000);
  document.dispatchEvent(new CustomEvent('bnb:theme', { detail: { index: i, id: theme.id } }));
}

/** 舞台音效：共享给渲染图页面，保证两个页面 BGM 状态一致 */
async function setAudio(on) {
  const audioBtn = document.getElementById('btn-audio');
  state.audio = !!on;
  try { localStorage.setItem('bnb-page-bgm', state.audio ? 'on' : 'off'); } catch { /* ignore */ }
  if (audioBtn) {
    audioBtn.classList.toggle('is-on', state.audio);
    audioBtn.innerHTML = `<span class="led"></span>${state.audio ? '음향 켜짐' : '음향 끄기'}<i>SOUND</i>`;
  }
  await conductor.setAudio(state.audio);
  if (state.audio && !conductor.audioOn) {
    state.audio = false;
    if (audioBtn) {
      audioBtn.classList.remove('is-on');
      audioBtn.innerHTML = '<span class="led"></span>음향 끄기<i>SOUND</i>';
    }
  }
  document.dispatchEvent(new CustomEvent('bnb:audio', { detail: { on: state.audio } }));
}

/* ------------------------------------------------------------------ */
/* 视角                                                                */
/* ------------------------------------------------------------------ */
function applyPreset(name, instant = false, dur = 1.5) {
  const p = viewOf(name);
  if (!p) return;
  state.preset = name;
  [...document.querySelectorAll('#view-list button')].forEach((b) => {
    b.classList.toggle('is-active', b.dataset.view === name);
  });
  if (instant) {
    camTween = null;
    camera.position.set(...p.pos);
    controls.target.set(...p.target);
    camera.fov = p.fov;
    camera.updateProjectionMatrix();
    controls.update();
    return;
  }
  camTween = {
    t: 0,
    dur,
    fromPos: camera.position.clone(),
    toPos: new THREE.Vector3(...p.pos),
    fromTarget: controls.target.clone(),
    toTarget: new THREE.Vector3(...p.target),
    fromFov: camera.fov,
    toFov: p.fov,
  };
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function tickCamera(dt) {
  if (!camTween) return;
  camTween.t += dt;
  const k = Math.min(1, camTween.t / camTween.dur);
  const e = easeInOutCubic(k);
  camera.position.lerpVectors(camTween.fromPos, camTween.toPos, e);
  controls.target.lerpVectors(camTween.fromTarget, camTween.toTarget, e);
  camera.fov = camTween.fromFov + (camTween.toFov - camTween.fromFov) * e;
  camera.updateProjectionMatrix();
  if (k >= 1) camTween = null;
}

/* ------------------------------------------------------------------ */
/* 初始化                                                              */
/* ------------------------------------------------------------------ */
async function init() {
  if (!window.WebGLRenderingContext) {
    loaderText.textContent = '현재 브라우저가 WebGL을 지원하지 않습니다';
    return;
  }

  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'high-performance',
    stencil: false,
  });
  const dpr = renderDpr();
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(43, window.innerWidth / window.innerHeight, 0.5, 600);
  camera.position.set(...viewOf('wide').pos);

  controls = new OrbitControls(camera, canvas);
  controls.target.set(...viewOf('wide').target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.75;
  controls.panSpeed = 0.6;
  controls.minDistance = 18;
  controls.maxDistance = 200;
  controls.minPolarAngle = 0.18;
  controls.maxPolarAngle = 1.6;
  controls.autoRotateSpeed = 0.7;
  controls.update();

  // 加载纹理
  const textureLoader = new THREE.TextureLoader();
  const maps = {};
  let loaded = 0;
  const total = 1;
  const setProgress = (label) => {
    loaded++;
    const pct = Math.min(99, Math.round((loaded / total) * 100));
    loaderFill.style.width = `${pct}%`;
    loaderPct.textContent = `${pct}%`;
    loaderText.textContent = label;
  };

  const logoTexture = await new Promise((resolve) => {
    textureLoader.load(
      THEMES[0].logo,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        setProgress('조명을 켜는 중 · LIGHTING RIG');
        resolve(tex);
      },
      undefined,
      () => {
        setProgress('에셋 누락 · ASSET MISSING');
        resolve(null);
      }
    );
  });
  for (const theme of THEMES) maps[theme.id] = { logo: logoTexture };
  await document.fonts.ready.catch(() => {});

  loaderText.textContent = '무대를 만드는 중 · BUILDING STAGE';
  loaderFill.style.width = '100%';
  loaderPct.textContent = '100%';

  // 舞台
  stage = new Stage(scene, renderer, maps, { low: LOW });

  // 后处理
  composer = new EffectComposer(renderer);
  composer.setPixelRatio(dpr);
  composer.setSize(window.innerWidth, window.innerHeight);
  composer.addPass(new RenderPass(scene, camera));

  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    LOW ? 0.0 : 0.62,  // strength
    0.62,              // radius
    0.8                // threshold
  );
  composer.addPass(bloomPass);

  composer.addPass(new OutputPass());

  gradePass = new ShaderPass(GradeShader);
  gradePass.uniforms.uResolution.value.set(window.innerWidth * dpr, window.innerHeight * dpr);
  gradePass.renderToScreen = true;
  composer.addPass(gradePass);

  if (LOW) {
    bloomPass.enabled = false;
  }

  // UI
  buildDock();
  const startIndex = Math.max(0, THEMES.findIndex((t) => t.id === new URLSearchParams(location.search).get('theme')));
  state.themeIndex = startIndex;
  setCssAccent(THEMES[startIndex]);
  updateDock(startIndex);
  stage.setTheme(THEMES[startIndex], true);
  conductor.setTheme(startIndex);
  showThemeCard(THEMES[startIndex]);

  state.ready = true;

  // 开场：从高处推近到전체
  if (!isPortrait()) {
    camera.position.set(0, 27, 106);
    controls.target.set(0, 15, -6);
    controls.update();
    applyPreset('wide', false, 2.6);
  }

  // 调试开关（不影响正常使用）
  const q = new URLSearchParams(location.search);
  if (q.has('nobeams')) stage.beams.forEach((b) => { b.mesh.visible = false; b.lens.visible = false; });
  if (q.has('nohaze')) stage.hazeMeshes.forEach((m) => (m.visible = false));
  if (q.has('nopanel')) stage.panels.forEach((p) => (p.group.visible = false));
  if (q.has('nowall')) stage.wallMat.visible = false;
  if (q.has('switchat')) {
    const to = parseInt(q.get('to') || '3', 10);
    setTimeout(() => switchTheme(to, 'user'), parseInt(q.get('switchat'), 10) || 2000);
  }
  if (q.has('view')) applyPreset(q.get('view'), true);
  if (q.has('autocycle')) {
    let t = 0;
    setInterval(() => {
      t = (t + 1) % THEMES.length;
      switchTheme(t, 'user');
    }, 4000);
  }

  // 首帧预编译，避免 loader 消失后卡顿
  loaderText.textContent = '조명을 컴파일하는 중 · COMPILING SHADERS';
  stage.update(0.016, 0, 0, 0, 0, camera);
  try {
    composer.render();
  } catch (err) {
    console.error('first render failed, fallback without bloom/reflection', err);
    bloomPass.enabled = false;
    if (stage.reflector) stage.reflector.visible = false;
    composer.render();
  }

  requestAnimationFrame(() => {
    document.getElementById('loader-fill').style.width = '100%';
    setTimeout(() => {
      loader.classList.add('is-done');
      setTimeout(() => loader.remove(), 1100);
    }, 480);
  });

  bindUI();
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) conductor.clockStart = performance.now() / 1000 - conductor.time;
  });

  let last = performance.now();
  let perfT = 0;
  let perfN = 0;
  let perfChecked = false;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // 首 3 秒测帧率，低端设备自动降分辨率
    if (!perfChecked) {
      perfT += dt;
      perfN++;
      if (perfT > 3) {
        const fps = perfN / perfT;
        perfChecked = true;
        if (fps < 32) {
          const low = Math.max(0.5, renderer.getPixelRatio() * 0.72);
          renderer.setPixelRatio(low);
          renderer.setSize(window.innerWidth, window.innerHeight);
          composer.setPixelRatio(low);
          composer.setSize(window.innerWidth, window.innerHeight);
          gradePass.uniforms.uResolution.value.set(
            window.innerWidth * low,
            window.innerHeight * low
          );
        }
      }
    }

    conductor.update();
    if (!stagePaused) {
      tickCamera(dt);
      controls.update();

      // 限制이동范围，避免飞出舞台
      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -34, 34);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 3, 28);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -24, 36);

      stage.update(dt, conductor.time, conductor.beat, conductor.step, conductor.bar, camera);

      // 后期
      gradePass.uniforms.uTime.value = conductor.time;
      gradePass.uniforms.uTint.value.setRGB(1.0, 0.995, 0.985);
      const kick = Math.pow(1 - conductor.frac, 3);
      bloomPass.strength = 0.46 + 0.12 * kick;

      composer.render();

      // UI 节拍
      if (now - lastUi > 60) {
        lastUi = now;
        const active = Math.floor(conductor.beat) % 4;
        beatSpans.forEach((s, i) => s.classList.toggle('on', i === active));
        const p = camera.position;
        coordReadout.textContent = `CAM ${p.x.toFixed(0)} · ${p.y.toFixed(0)} · ${p.z.toFixed(0)}`;
      }
    }
  }
  requestAnimationFrame(loop);

  window.__BNB = {
    stage, conductor, camera, controls, renderer,
    switchTheme: (i) => switchTheme(i),
    getThemeIndex: () => state.themeIndex,
    setStagePaused: (v) => { stagePaused = !!v; },
    setAudio,
    getAudio: () => conductor.audioOn,
    setVolume: (v) => conductor.setVolume(v),
    debugCam: () => ({
      cam: camera.position.toArray().map((v) => +v.toFixed(2)),
      target: controls.target.toArray().map((v) => +v.toFixed(2)),
      tween: camTween ? { t: +camTween.t.toFixed(2), dur: camTween.dur } : null,
      fov: +camera.fov.toFixed(1),
    }),
  };
}

/* ------------------------------------------------------------------ */
/* 交互                                                                */
/* ------------------------------------------------------------------ */
function bindUI() {
  const homeBtn = document.getElementById('btn-home');
  if (homeBtn) homeBtn.addEventListener('click', () => { window.location.href = 'index.html'; });

  document.querySelectorAll('#view-list button').forEach((b) => {
    b.addEventListener('click', () => applyPreset(b.dataset.view));
  });

  const orbitBtn = document.getElementById('btn-orbit');
  orbitBtn.addEventListener('click', () => {
    state.orbit = !state.orbit;
    controls.autoRotate = state.orbit;
    orbitBtn.classList.toggle('is-on', state.orbit);
  });

  const audioBtn = document.getElementById('btn-audio');
  audioBtn.addEventListener('click', () => setAudio(!state.audio));

  document.getElementById('btn-reset').addEventListener('click', () => {
    applyPreset('wide');
    controls.autoRotate = state.orbit;
  });

  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '4') switchTheme(parseInt(e.key, 10) - 1);
    if (e.key === 'r' || e.key === 'R') applyPreset('wide');
    if (e.key === 'o' || e.key === 'O') document.getElementById('btn-orbit').click();
    if (e.key === 'm' || e.key === 'M') document.getElementById('btn-audio').click();
  });

  // 用户开始드래그时停止视角补间
  canvas.addEventListener('pointerdown', () => { camTween = null; });
}

function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const wasPortrait = state.portrait;
  const nowPortrait = isPortrait();
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const dpr = renderDpr();
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h);
  composer.setPixelRatio(dpr);
  composer.setSize(w, h);
  gradePass.uniforms.uResolution.value.set(w * dpr, h * dpr);
  state.portrait = nowPortrait;
  if (wasPortrait !== undefined && wasPortrait !== nowPortrait) applyPreset(state.preset);
}

init().catch((err) => {
  console.error(err);
  loaderText.textContent = '로드 실패, 페이지를 새로고침하세요';
});
