import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import {
  beamVert, beamFrag,
  panelVert, panelFrag,
  logoVert, logoFrag,
  wallVert, wallFrag,
  doorFrag, floorFrag,
  stickVert, stickFrag,
  hazeVert, hazeFrag,
} from './shaders.js';

/* ------------------------------------------------------------------ */
/* 小工具                                                              */
/* ------------------------------------------------------------------ */
const DOWN = new THREE.Vector3(0, -1, 0);
const _v = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const WHITE = new THREE.Color(0xffffff);

let seed = 1337;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}

function paletteOf(theme) {
  return {
    primary: new THREE.Color(theme.colors.primary),
    secondary: new THREE.Color(theme.colors.secondary),
    rim: new THREE.Color(theme.colors.rim),
    deep: new THREE.Color(theme.colors.deep),
    fog: new THREE.Color(theme.colors.fog),
    screen: new THREE.Color(theme.colors.screen),
    beamCore: new THREE.Color(theme.colors.beamCore),
    crowdA: new THREE.Color(theme.crowd[0]),
    crowdB: new THREE.Color(theme.crowd[1]),
    panelTint: new THREE.Color(theme.panel.tint),
    screen2: new THREE.Color(theme.colors.primary).multiplyScalar(0.18),
  };
}

function clonePalette(src) {
  const out = {};
  for (const k in src) out[k] = src[k].clone();
  return out;
}

function lerpPalette(cur, target, k) {
  for (const key in target) cur[key].lerp(target[key], k);
  return cur;
}

/** 合并平面几何（都在 XY 平面、法线 +Z），用于一块整体的镜面舞台 */
function mergeFlat(geos) {
  const list = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  let total = 0;
  for (const g of list) total += g.attributes.position.count;
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  let offset = 0;
  for (const g of list) {
    pos.set(g.attributes.position.array, offset * 3);
    const n = g.attributes.position.count;
    for (let i = 0; i < n; i++) nor[(offset + i) * 3 + 2] = 1;
    offset += n;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return out;
}

/* ------------------------------------------------------------------ */
/* 灯光编排：四个舞台四套"논리적"的走灯程序                             */
/* ------------------------------------------------------------------ */
function showFor(style, t, beat, step, bar) {
  const f = beat - Math.floor(beat);
  const kick = Math.pow(1 - f, 2.6);
  const f2 = beat + 0.5 - Math.floor(beat + 0.5);
  const off = Math.pow(1 - f2, 2.6);
  const s = {
    energy: 0.55 + 0.45 * kick,
    up: 0.3, back: 0.3, mid: 0.3, floor: 0.1,
    fan: 0.45, sweep: 0, panels: 0.5, strobe: 0, crowd: 0.55, white: 0,
  };

  if (style === 'grand') {
    s.up = 0.32 + 0.55 * kick;
    s.back = 0.26 + 0.55 * kick;
    s.mid = 0.18 + 0.42 * off;
    s.floor = step % 4 === 0 ? 0.75 : 0.05;
    s.fan = 0.42 + 0.22 * Math.sin(t * 0.3);
    s.sweep = Math.sin(t * 0.21) * 0.85;
    s.panels = 0.52 + 0.4 * kick;
    s.crowd = 0.5 + 0.4 * kick;
    s.strobe = bar % 4 === 3 && step >= 12 ? 0.7 : 0;
    s.white = 0.08;
  } else if (style === 'clean') {
    s.up = 0.2 + 0.45 * kick;
    s.back = step % 4 === 0 ? 0.85 : step % 2 === 0 ? 0.22 : 0.07;
    s.mid = step % 4 === 2 ? 0.75 : 0.1;
    s.floor = step % 8 === 4 ? 0.4 : 0;
    s.fan = 0.3 + 0.18 * kick;
    s.sweep = Math.sin(step * 0.3927) * 1.1;
    s.panels = 0.42 + 0.35 * kick;
    s.crowd = 0.45 + 0.45 * kick;
    s.strobe = bar % 4 === 3 && step % 2 === 0 ? 0.4 : 0;
    s.white = 0.2;
  } else if (style === 'edm') {
    s.up = 0.36 + 0.55 * kick;
    s.back = 0.3 + 0.7 * kick;
    s.mid = 0.3 + 0.6 * off;
    s.floor = step % 2 === 0 ? 0.65 : 0.14;
    s.fan = 0.5 + 0.3 * kick;
    s.sweep = Math.sin(t * 1.35) * 1.4;
    s.panels = 0.5 + 0.6 * kick;
    s.crowd = 0.6 + 0.4 * kick;
    s.strobe = step === 15 || (bar % 2 === 1 && step >= 14) ? 0.85 : 0;
    s.white = 0.12;
  } else {
    // inferno
    const flick = 0.85 + 0.15 * Math.sin(t * 23.0) * Math.sin(t * 7.3);
    s.up = (0.45 + 0.5 * kick) * flick;
    s.back = (0.4 + 0.6 * kick) * flick;
    s.mid = 0.35 + 0.55 * off;
    s.floor = 0.7 + 0.25 * kick;
    s.fan = 0.62 + 0.2 * (1 - kick);
    s.sweep = Math.sin(t * 0.85) * 1.25;
    s.panels = 0.65 + 0.55 * kick;
    s.crowd = 0.62 + 0.38 * kick;
    s.strobe = step % 8 === 7 ? 0.75 : 0;
    s.white = 0.05;
  }
  return s;
}

/* ------------------------------------------------------------------ */
/* 舞台                                                                */
/* ------------------------------------------------------------------ */
export class Stage {
  constructor(scene, renderer, maps, opts = {}) {
    this.scene = scene;
    this.renderer = renderer;
    this.maps = maps;
    this.low = !!opts.low;
    this.beams = [];
    this.panels = [];
    this.bulbs = [];
    this.time = 0;
    this.beat = 0;
    this.step = 0;
    this.bar = 0;
    this.showStyle = 'grand';
    this.theme = null;
    this.col = null;
    this.targetCol = null;
    this.logoDip = 0;
    this.lastEnergy = 0;
    this.panelWeights = new THREE.Vector4(1, 0, 0, 0);
    this.panelWeightsTarget = new THREE.Vector4(1, 0, 0, 0);

    this._buildArena();
    this._buildFloor();
    this._buildScreen();
    this._buildDoor();
    this._buildPanels();
    this._buildTruss();
    this._buildBeams();
    this._buildCrowd();
    this._buildArtists();
    this._buildHaze();
    this._buildLights();
  }

  /* -------------------- 场馆 -------------------- */
  _buildArena() {
    const scene = this.scene;
    scene.background = new THREE.Color(0x020305);
    scene.fog = new THREE.FogExp2(0x020305, 0.0042);

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(180, 48).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x030406, roughness: 0.92, metalness: 0.1 })
    );
    ground.position.y = -0.02;
    scene.add(ground);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 170),
      new THREE.MeshStandardMaterial({ color: 0x040507, roughness: 0.95, metalness: 0.1 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 44, 6);
    scene.add(ceiling);

    // 侧看台：层层抬升的暗色台阶
    const standMat = new THREE.MeshStandardMaterial({ color: 0x080a0e, roughness: 0.95, metalness: 0.05 });
    const railMat = new THREE.MeshBasicMaterial({ color: 0x161a22 });
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 130), standMat);
        mesh.position.set(side * (49 + i * 3.2), i * 1.5 + 0.75, 6);
        scene.add(mesh);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 128), railMat);
        rail.position.set(side * (49 + i * 3.2 - 1.6), i * 1.5 + 1.6, 6);
        scene.add(rail);
      }
    }
    for (let i = 0; i < 4; i++) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(150, 1.5, 3.2), standMat);
      mesh.position.set(0, i * 1.5 + 0.75, 66 + i * 3.2);
      scene.add(mesh);
    }

    // 看台手机灯
    const dots = 620;
    const dotMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.09, 4, 3),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      dots
    );
    dotMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    const c = new THREE.Color();
    for (let i = 0; i < dots; i++) {
      const side = rnd() > 0.5 ? 1 : -1;
      const tier = Math.floor(rnd() * 5);
      const x = side * (49 + tier * 3.2 + (rnd() - 0.5) * 2.2);
      const z = 6 + (rnd() - 0.5) * 120;
      const y = tier * 1.5 + 1.5 + rnd() * 0.7;
      _m.makeTranslation(x, y, z);
      dotMesh.setMatrixAt(i, _m);
      c.setHex(rnd() > 0.35 ? 0xbfd6ff : 0xffffff).multiplyScalar(0.25 + rnd() * 0.6);
      dotMesh.setColorAt(i, c);
    }
    dotMesh.instanceColor.needsUpdate = true;
    scene.add(dotMesh);
  }

  /* -------------------- 地面 / 镜面舞台 -------------------- */
  _buildFloor() {
    const scene = this.scene;

    const geos = [];
    const main = new THREE.PlaneGeometry(68, 25);
    main.translate(0, 2.5, 0); // 世界 z = -2.5
    geos.push(main);

    // 跑道 + 圆形舞台（钥匙孔形）
    const shape = new THREE.Shape();
    shape.moveTo(-5, -9);
    shape.lineTo(-5, -19.76);
    shape.absarc(0, -26, 8, 2.2476, Math.PI * 2 + 0.894, false);
    shape.lineTo(5, -9);
    shape.closePath();
    geos.push(new THREE.ShapeGeometry(shape, 36));

    // 弧形环道，呼应 B 字形舞台
    const ring = new THREE.RingGeometry(14, 18, 96, 1);
    ring.translate(0, -20, 0);
    geos.push(ring);

    const reflector = new Reflector(mergeFlat(geos), {
      clipBias: 0.0035,
      textureWidth: this.low ? 256 : 512,
      textureHeight: this.low ? 256 : 512,
      color: 0x6a6e78,
      multisample: 0,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.y = 0.62;
    scene.add(reflector);
    this.reflector = reflector;

    const deckMat = new THREE.MeshStandardMaterial({ color: 0x07080c, roughness: 0.55, metalness: 0.55 });
    const deck = (geo, x, y, z) => {
      const m = new THREE.Mesh(geo, deckMat);
      m.position.set(x, y, z);
      scene.add(m);
      return m;
    };
    deck(new THREE.BoxGeometry(68, 0.6, 25), 0, 0.3, -2.5);
    deck(new THREE.BoxGeometry(10, 0.6, 26), 0, 0.3, 22);
    deck(new THREE.CylinderGeometry(8, 8, 0.6, 64), 0, 0.3, 26);

    // 环形通道台体
    const ringShape = new THREE.Shape();
    ringShape.absarc(0, 0, 18, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 14, 0, Math.PI * 2, true);
    ringShape.holes.push(hole);
    const ringGeo = new THREE.ExtrudeGeometry(ringShape, { depth: 0.6, bevelEnabled: false, curveSegments: 64 });
    ringGeo.rotateX(-Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, deckMat);
    ringMesh.position.set(0, 0, 20);
    scene.add(ringMesh);

    // 发光边缘
    this.edgeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const edge = (geo, x, y, z, rx = 0) => {
      const m = new THREE.Mesh(geo, this.edgeMat);
      m.position.set(x, y, z);
      m.rotation.x = rx;
      scene.add(m);
      return m;
    };
    edge(new THREE.BoxGeometry(68, 0.06, 0.06), 0, 0.69, 10.02);
    edge(new THREE.BoxGeometry(0.06, 0.06, 26), -5.02, 0.69, 22);
    edge(new THREE.BoxGeometry(0.06, 0.06, 26), 5.02, 0.69, 22);
    edge(new THREE.TorusGeometry(8, 0.05, 6, 96), 0, 0.68, 26, Math.PI / 2);
    edge(new THREE.TorusGeometry(18, 0.055, 6, 120), 0, 0.68, 20, Math.PI / 2);
    edge(new THREE.TorusGeometry(14, 0.045, 6, 120), 0, 0.68, 20, Math.PI / 2);
    edge(new THREE.BoxGeometry(0.05, 0.05, 25), -34, 0.69, -2.5);
    edge(new THREE.BoxGeometry(0.05, 0.05, 25), 34, 0.69, -2.5);

    // 舞台地面光晕 / 灯带
    this.floorMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xffffff) },
        uColor2: { value: new THREE.Color(0xffffff) },
        uTime: { value: 0 },
        uIntensity: { value: 0.4 },
      },
      vertexShader: wallVert,
      fragmentShader: floorFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(66, 23), this.floorMat);
    wash.rotation.x = -Math.PI / 2;
    wash.position.set(0, 0.645, -2.5);
    scene.add(wash);

    // 竖塔 LED 灯带
    this.stripMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (const side of [-1, 1]) {
      for (const off of [-1.1, 1.1]) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 27, 0.1), this.stripMat);
        strip.position.set(side * 41 + off, 17, -8.85);
        scene.add(strip);
      }
    }

    // 前排护栏
    const railMat = new THREE.MeshStandardMaterial({ color: 0x0a0d13, roughness: 0.5, metalness: 0.7 });
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(26, 0.09, 0.09), railMat);
      rail.position.set(side * 40, 1.15, 36);
      scene.add(rail);
      for (let i = 0; i < 5; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.08), railMat);
        post.position.set(side * (30 + i * 5), 0.58, 36);
        scene.add(post);
      }
    }
  }

  /* -------------------- 巨幕 + 字标 -------------------- */
  _buildScreen() {
    const scene = this.scene;
    this.wallMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0x101010) },
        uColor2: { value: new THREE.Color(0x222222) },
        uTime: { value: 0 },
        uIntensity: { value: 0.3 },
      },
      vertexShader: wallVert,
      fragmentShader: wallFrag,
      depthWrite: true,
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(58, 26), this.wallMat);
    wall.position.set(0, 17, -18.5);
    scene.add(wall);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(60, 28.5, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.6, metalness: 0.6 })
    );
    frame.position.set(0, 16.6, -19.1);
    scene.add(frame);

    this.logoMat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: this.maps.gold.logo },
        uTint: { value: new THREE.Color(0xffffff) },
        uSat: { value: 1.0 },
        uIntensity: { value: 1.0 },
        uOpacity: { value: 1.0 },
        uTime: { value: 0 },
      },
      vertexShader: logoVert,
      fragmentShader: logoFrag,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.logoMesh = new THREE.Mesh(new THREE.PlaneGeometry(52, 52 / 4.788), this.logoMat);
    this.logoMesh.position.set(0, 25, -18.05);
    scene.add(this.logoMesh);
  }

  _buildDoor() {
    const scene = this.scene;
    const g = new THREE.Group();
    g.position.set(0, 0, -17.4);
    scene.add(g);
    this.doorGroup = g;

    this.doorFrameMat = new THREE.MeshStandardMaterial({
      color: 0x1a1409,
      roughness: 0.32,
      metalness: 0.85,
      emissive: new THREE.Color(0x4a2c0a),
      emissiveIntensity: 0.5,
    });
    this.doorTrimMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const W = 13.2, H = 20.4, D = 1.0;

    // 暗背板：遮住字标贴图里烘焙好的门
    const back = new THREE.Mesh(
      new THREE.PlaneGeometry(12.6, 20),
      new THREE.MeshBasicMaterial({ color: 0x040506 })
    );
    back.position.set(0, H / 2 + 0.6, -0.42);
    g.add(back);

    // 外框
    const pillarGeo = new THREE.BoxGeometry(0.85, H, D);
    const beamGeo = new THREE.BoxGeometry(W, 0.85, D);
    for (const sx of [-1, 1]) {
      const p = new THREE.Mesh(pillarGeo, this.doorFrameMat);
      p.position.set(sx * (W / 2 - 0.42), H / 2 + 0.6, 0);
      g.add(p);
    }
    const top = new THREE.Mesh(beamGeo, this.doorFrameMat);
    top.position.set(0, H + 0.18, 0);
    g.add(top);
    const bottom = new THREE.Mesh(new THREE.BoxGeometry(W, 0.5, D * 1.1), this.doorFrameMat);
    bottom.position.set(0, 0.85, 0);
    g.add(bottom);

    // 内层描边
    const t = 0.06;
    const innerW = W - 1.9, innerH = H - 1.9;
    const trimY = 0.9 + innerH / 2;
    const trims = [
      [innerW, t, 0, trimY + innerH / 2],
      [innerW, t, 0, trimY - innerH / 2],
      [t, innerH, -innerW / 2, trimY],
      [t, innerH, innerW / 2, trimY],
    ];
    for (const [w, h, x, y] of trims) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), this.doorTrimMat);
      m.position.set(x, y, 0.56);
      g.add(m);
    }

    // 门内的玻璃屏 + 3D 钥匙
    this.doorMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0x0a0a0e) },
        uColor2: { value: new THREE.Color(0x332200) },
        uTime: { value: 0 },
        uIntensity: { value: 1.0 },
      },
      vertexShader: wallVert,
      fragmentShader: doorFrag,
      depthWrite: true,
    });
    this.doorScreen = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 17.1), this.doorMat);
    this.doorScreen.position.set(0, 10.2, 0.02);
    g.add(this.doorScreen);

    this.keyMat = new THREE.MeshStandardMaterial({
      color: 0x14110c,
      emissive: 0xffffff,
      emissiveIntensity: 1.4,
      metalness: 0.95,
      roughness: 0.22,
    });
    const key = new THREE.Group();
    const bow = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.22, 10, 48), this.keyMat);
    bow.position.y = 3.15;
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 8, 36), this.keyMat);
    inner.position.y = 3.15;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 0.24), this.keyMat);
    bar.position.y = 3.15;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 8, 24), this.keyMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.95;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 4.4, 10), this.keyMat);
    shaft.position.y = 0.2;
    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.26), this.keyMat);
    tooth1.position.set(0.45, -1.35, 0);
    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.26), this.keyMat);
    tooth2.position.set(0.35, -1.98, 0);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 10), this.keyMat);
    tip.position.y = -2.15;
    key.add(bow, inner, bar, collar, shaft, tooth1, tooth2, tip);
    key.position.set(0, 10.4, 0.26);
    key.scale.setScalar(1.85);
    g.add(key);
    this.keyMesh = key;

    const crest = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.32, 0.6), this.doorFrameMat);
    crest.position.set(0, H + 1.0, 0.1);
    g.add(crest);
  }

  /* -------------------- 悬浮 LED 面板 -------------------- */
  _buildPanels() {
    const spec = [
      { x: 36, y: 23, w: 12, h: 8, z: -13, ry: 0.3 },
      { x: 27, y: 18.5, w: 9.5, h: 7, z: -11, ry: 0.18 },
      { x: 33, y: 11.5, w: 8.5, h: 10, z: -9, ry: 0.22 },
      { x: 29, y: 29.5, w: 7.5, h: 5, z: -12, ry: 0.32 },
      { x: 23, y: 7.5, w: 8, h: 6, z: -6, ry: 0.16 },
      { x: 43, y: 14, w: 12, h: 8, z: -8, ry: 0.34 },
      { x: 12.5, y: 12.5, w: 6, h: 8, z: -7.5, ry: 0.1 },
      { x: 44, y: 30, w: 8.5, h: 5.5, z: -14, ry: 0.38 },
      { x: 18, y: 31.5, w: 6.5, h: 4.5, z: -13, ry: 0.08 },
      { x: 35, y: 5, w: 10, h: 6, z: -4, ry: 0.24 },
    ];

    this.panelFrameMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const backMat = new THREE.MeshStandardMaterial({
      color: 0x05070c, roughness: 0.35, metalness: 0.8,
      emissive: new THREE.Color(0x000000), emissiveIntensity: 1,
    });

    let idx = 0;
    for (const s of spec) {
      for (const side of [-1, 1]) {
        const group = new THREE.Group();
        group.position.set(side * s.x, s.y, s.z);
        group.rotation.y = side * s.ry;
        const w = s.w, h = s.h;

        const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.28), backMat);
        back.position.z = -0.14;
        group.add(back);

        const mat = new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uIntensity: { value: 0.4 },
            uSeed: { value: rnd() * 10 },
            uSpeed: { value: 0.55 },
            uWeights: { value: new THREE.Vector4(1, 0, 0, 0) },
            uTint: { value: new THREE.Color(0xffffff) },
            uPrimary: { value: new THREE.Color(0xffffff) },
            uSecondary: { value: new THREE.Color(0xffffff) },
          },
          vertexShader: panelVert,
          fragmentShader: panelFrag,
          transparent: true,
          depthWrite: true,
          side: THREE.FrontSide,
        });
        const media = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.32, h - 0.32), mat);
        media.position.z = 0.01;
        group.add(media);

        const fw = 0.075;
        const frames = [
          [w, fw, 0, h / 2 - fw / 2],
          [w, fw, 0, -h / 2 + fw / 2],
          [fw, h, -w / 2 + fw / 2, 0],
          [fw, h, w / 2 - fw / 2, 0],
        ];
        for (const [bw, bh, bx, by] of frames) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.1), this.panelFrameMat);
          m.position.set(bx, by, 0.1);
          group.add(m);
        }

        this.scene.add(group);
        this.panels.push({
          group, mat, baseY: s.y,
          phase: rnd() * Math.PI * 2,
          float: 0.08 + rnd() * 0.14,
          gain: 0.72 + rnd() * 0.55,
          tintK: 0.82 + rnd() * 0.36,
          idx: idx++,
        });
      }
    }
  }

  /* -------------------- 桁架 -------------------- */
  _buildTruss() {
    const scene = this.scene;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial({ color: 0x14171e, roughness: 0.72, metalness: 0.7 });

    const addTruss = (length, y, z) => {
      const count = Math.ceil(length / 1.15) * 2 + 2;
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      const dummy = new THREE.Object3D();
      let i = 0;
      // 两根主弦
      for (const off of [-0.5, 0.5]) {
        dummy.position.set(0, y, z + off);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(length, 0.16, 0.16);
        dummy.updateMatrix();
        mesh.setMatrixAt(i++, dummy.matrix);
      }
      // 斜撑
      const n = Math.ceil(length / 1.3);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n - 0.5;
        for (const off of [-0.5, 0.5]) {
          dummy.position.set(t * length, y, z + off);
          dummy.rotation.set(0, 0, (k % 2 === 0 ? 1 : -1) * (Math.PI / 4));
          dummy.scale.set(1.34, 0.09, 0.09);
          dummy.updateMatrix();
          mesh.setMatrixAt(i++, dummy.matrix);
          if (i >= count) break;
        }
        if (i >= count) break;
      }
      mesh.count = i;
      mesh.instanceMatrix.needsUpdate = true;
      scene.add(mesh);
      return mesh;
    };

    addTruss(78, 32.5, -11);
    addTruss(70, 30.8, 2.5);
    addTruss(80, 35.5, 17);
    addTruss(46, 35.8, -16);

    // 竖塔
    for (const side of [-1, 1]) {
      const tower = new THREE.InstancedMesh(geo, mat, 40);
      const d = new THREE.Object3D();
      let i = 0;
      for (const off of [-0.55, 0.55]) {
        d.position.set(side * 41 + off, 17, -9);
        d.rotation.set(0, 0, 0);
        d.scale.set(0.18, 34, 0.18);
        d.updateMatrix();
        tower.setMatrixAt(i++, d.matrix);
      }
      for (let k = 0; k < 18; k++) {
        d.position.set(side * 41, 2 + k * 1.8, -9);
        d.rotation.set(0, 0, Math.PI / 4);
        d.scale.set(0.11, 0.11, 2.2);
        d.updateMatrix();
        tower.setMatrixAt(i++, d.matrix);
      }
      tower.count = i;
      tower.instanceMatrix.needsUpdate = true;
      scene.add(tower);
    }

    // 桁架灯珠
    const rows = [
      { y: 31.7, z: -11, x0: -36, x1: 36, n: 34, group: 'back' },
      { y: 30.0, z: 2.5, x0: -32, x1: 32, n: 30, group: 'back' },
      { y: 34.7, z: 17, x0: -36, x1: 36, n: 30, group: 'mid' },
      { y: 35.0, z: -16, x0: -22, x1: 22, n: 22, group: 'mid' },
    ];
    let total = 0;
    for (const r of rows) total += r.n;
    this.bulbMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.13, 5, 4),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      total
    );
    this.bulbMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    const c = new THREE.Color();
    let bi = 0;
    for (const r of rows) {
      for (let k = 0; k < r.n; k++) {
        const x = r.x0 + ((r.x1 - r.x0) * k) / (r.n - 1);
        _m.makeTranslation(x, r.y, r.z);
        this.bulbMesh.setMatrixAt(bi, _m);
        this.bulbMesh.setColorAt(bi, c.setRGB(1, 1, 1));
        this.bulbs.push({ idx: bi, group: r.group, phase: bi * 0.45 });
        bi++;
      }
    }
    this.bulbMesh.instanceColor.needsUpdate = true;
    scene.add(this.bulbMesh);
  }

  /* -------------------- 光束 -------------------- */
  _buildBeams() {
    const scene = this.scene;
    const geo = this._coneGeometry(22, 12);
    const lensGeo = new THREE.SphereGeometry(0.22, 8, 6);

    const addBeam = (opts) => {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(0xffffff) },
          uIntensity: { value: 0 },
          uTime: { value: 0 },
          uSeed: { value: rnd() * 10 },
        },
        vertexShader: beamVert,
        fragmentShader: beamFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(opts.origin);
      mesh.frustumCulled = false;
      scene.add(mesh);

      const lensMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const lens = new THREE.Mesh(lensGeo, lensMat);
      lens.position.copy(opts.origin);
      scene.add(lens);

      this.beams.push({
        mesh, mat, lens, lensMat,
        groupName: opts.group,
        kind: opts.kind,
        idx: opts.idx,
        phase: rnd() * Math.PI * 2,
        baseYaw: opts.yaw,
        basePitch: opts.pitch || 0,
        baseElev: opts.elev || 0,
        sweepAmt: opts.sweepAmt,
        radius: opts.radius,
        length: opts.length,
        gain: opts.gain,
        intensity: 0,
        yaw: opts.yaw,
        pitch: opts.pitch || 0,
        elev: opts.elev || 0,
      });
    };

    // 舞台后方上扬光扇（标志性的放射状光束）
    for (let i = 0; i < 9; i++) {
      const t = i / 8 - 0.5;
      addBeam({
        origin: new THREE.Vector3(t * 44, 4 + Math.abs(t) * 1.5, -21),
        group: 'up', kind: 'up', idx: i,
        yaw: t * 1.25,
        elev: 0.92 - Math.abs(t) * 0.22,
        sweepAmt: 0.45,
        radius: 2.6, length: 72, gain: 0.5,
      });
    }
    // 后桁架下射
    for (let i = 0; i < 9; i++) {
      const t = i / 8 - 0.5;
      addBeam({
        origin: new THREE.Vector3(t * 60, 31.8, -11),
        group: 'back', kind: 'down', idx: i,
        yaw: t * 0.95,
        pitch: 0.62 + Math.abs(t) * 0.1,
        sweepAmt: 0.5,
        radius: 1.9, length: 52, gain: 0.72,
      });
    }
    // 中部桁架
    for (let i = 0; i < 7; i++) {
      const t = i / 6 - 0.5;
      addBeam({
        origin: new THREE.Vector3(t * 46, 30.2, 2.5),
        group: 'mid', kind: 'down', idx: i,
        yaw: t * 1.15,
        pitch: 0.72,
        sweepAmt: 0.8,
        radius: 1.5, length: 44, gain: 0.62,
      });
    }
    // 台口地面灯
    for (let i = 0; i < 10; i++) {
      const t = i / 9 - 0.5;
      addBeam({
        origin: new THREE.Vector3(t * 56, 1.5, 8.6),
        group: 'floor', kind: 'up', idx: i,
        yaw: t * 1.5,
        elev: 0.72 + Math.abs(t) * 0.12,
        sweepAmt: 0.55,
        radius: 1.4, length: 46, gain: 0.5,
      });
    }
    // 侧塔斜射
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        addBeam({
          origin: new THREE.Vector3(side * 40.5, 9 + i * 8, -9),
          group: 'back', kind: 'down', idx: 20 + i,
          yaw: -side * (0.55 + i * 0.12),
          pitch: 0.18,
          sweepAmt: 0.3,
          radius: 1.4, length: 50, gain: 0.44,
        });
      }
    }
  }

  _coneGeometry(radial, heightSeg) {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    for (let j = 0; j <= heightSeg; j++) {
      const v = j / heightSeg;
      const y = -v;
      const r = Math.pow(v, 0.95);
      for (let i = 0; i <= radial; i++) {
        const u = i / radial;
        const a = u * Math.PI * 2;
        positions.push(Math.cos(a) * r, y, Math.sin(a) * r);
        normals.push(Math.cos(a), 0.22, Math.sin(a));
        uvs.push(u, v);
      }
    }
    for (let j = 0; j < heightSeg; j++) {
      for (let i = 0; i < radial; i++) {
        const a = j * (radial + 1) + i;
        const b = a + radial + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    return g;
  }

  /* -------------------- 관객 -------------------- */
  _buildCrowd() {
    const scene = this.scene;
    const bodyGeo = new THREE.CylinderGeometry(0.17, 0.3, 1.18, 5, 1);
    bodyGeo.translate(0, 0.59, 0);
    const headGeo = new THREE.SphereGeometry(0.155, 6, 5);
    headGeo.translate(0, 1.33, 0);

    const mat = new THREE.MeshStandardMaterial({ color: 0x14161d, roughness: 0.9, metalness: 0.06 });
    const N = this.low ? 2600 : 6000;
    const body = new THREE.InstancedMesh(bodyGeo, mat, N);
    const head = new THREE.InstancedMesh(headGeo, mat, N);
    body.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    head.instanceMatrix.setUsage(THREE.StaticDrawUsage);

    const dummy = new THREE.Object3D();
    const stickPositions = [];
    let n = 0;
    let guard = 0;
    while (n < N && guard++ < N * 12) {
      const x = (rnd() - 0.5) * 128;
      const z = 12 + rnd() * 54;
      if (z < 11) continue;
      if (z < 40 && Math.hypot(x, z - 20) < 19.5) continue;
      if (Math.hypot(x, z - 26) < 9.5) continue;
      const s = 0.9 + rnd() * 0.22;
      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, rnd() * Math.PI * 2, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      body.setMatrixAt(n, dummy.matrix);
      head.setMatrixAt(n, dummy.matrix);
      if (rnd() < 0.62) {
        stickPositions.push([x + (rnd() - 0.5) * 0.3, 1.35 + rnd() * 0.5, z + (rnd() - 0.5) * 0.3, z]);
      }
      n++;
    }
    body.count = n;
    head.count = n;
    scene.add(body, head);

    // 灯牌
    const count = stickPositions.length;
    const base = new THREE.BufferGeometry();
    base.setAttribute('position', new THREE.Float32BufferAttribute([
      -0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0,
    ], 3));
    base.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    base.setIndex([0, 1, 2, 0, 2, 3]);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = base.index;
    geo.attributes.position = base.attributes.position;
    geo.attributes.uv = base.attributes.uv;
    geo.instanceCount = count;

    const offsets = new Float32Array(count * 3);
    const rands = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const p = stickPositions[i];
      offsets[i * 3] = p[0];
      offsets[i * 3 + 1] = p[1];
      offsets[i * 3 + 2] = p[2];
      rands[i * 3] = Math.min(1, Math.max(0, (p[3] - 12) / 54));
      rands[i * 3 + 1] = rnd();
      rands[i * 3 + 2] = 0.17 + rnd() * 0.1;
    }
    geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
    geo.setAttribute('aRand', new THREE.InstancedBufferAttribute(rands, 3));

    this.stickMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBeat: { value: 0 },
        uEnergy: { value: 0.7 },
        uWave: { value: 0.8 },
        uColA: { value: new THREE.Color(0xffc46a) },
        uColB: { value: new THREE.Color(0xfff2cf) },
      },
      vertexShader: stickVert,
      fragmentShader: stickFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sticks = new THREE.Mesh(geo, this.stickMat);
    sticks.frustumCulled = false;
    scene.add(sticks);

    // 舞台边缘返送音箱
    const spk = new THREE.MeshStandardMaterial({ color: 0x0b0d11, roughness: 0.85, metalness: 0.3 });
    for (let i = 0; i < 6; i++) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 1.4), spk);
      box.position.set(-30 + i * 12, 1.08, 7.4);
      box.rotation.x = -0.18;
      scene.add(box);
    }
  }

  _buildHaze() {
    this.hazeMats = [];
    this.hazeMeshes = [];
    const specs = [
      { z: -6, y: 16, w: 96, h: 40, i: 0.006, s: 0.3 },
      { z: 12, y: 14, w: 110, h: 34, i: 0.004, s: 1.7 },
    ];
    for (const s of specs) {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(0xffffff) },
          uTime: { value: 0 },
          uIntensity: { value: s.i },
          uSeed: { value: s.s },
        },
        vertexShader: hazeVert,
        fragmentShader: hazeFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), mat);
      mesh.position.set(0, s.y, s.z);
      mesh.renderOrder = 2;
      this.scene.add(mesh);
      this.hazeMats.push(mat);
      this.hazeMeshes.push(mesh);
    }
  }

  _buildLights() {
    const scene = this.scene;
    this.ambient = new THREE.AmbientLight(0x334466, 0.5);
    scene.add(this.ambient);

    this.hemi = new THREE.HemisphereLight(0x445577, 0x05060a, 0.6);
    scene.add(this.hemi);

    this.key = new THREE.DirectionalLight(0xfff2e0, 1.2);
    this.key.position.set(10, 30, 40);
    scene.add(this.key);

    this.rim = new THREE.DirectionalLight(0x88bbff, 1.0);
    this.rim.position.set(-20, 16, -30);
    scene.add(this.rim);

    this.crowdLight = new THREE.PointLight(0xffc46a, 120, 90, 2);
    this.crowdLight.position.set(0, 6, 34);
    scene.add(this.crowdLight);

    this.frontLight = new THREE.PointLight(0xffd6a0, 320, 95, 2);
    this.frontLight.position.set(0, 3.2, 40);
    scene.add(this.frontLight);
  }

  /* -------------------- 舞台上的表演者剪影 -------------------- */
  _buildArtists() {
    const mat = new THREE.MeshStandardMaterial({ color: 0x05060a, roughness: 0.88, metalness: 0.1 });
    const bodyGeo = new THREE.CylinderGeometry(0.24, 0.34, 1.35, 8, 1);
    bodyGeo.translate(0, 0.68, 0);
    const headGeo = new THREE.SphereGeometry(0.18, 8, 6);
    headGeo.translate(0, 1.5, 0);
    const armGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.9, 5);
    const spots = [
      [-3.6, 2.4, -0.1], [-2.2, 3.4, 0.1], [-0.9, 2.1, -0.05],
      [0.9, 2.6, 0.08], [2.3, 3.2, -0.08], [3.7, 2.2, 0.04],
    ];
    for (const [x, z, rot] of spots) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, mat);
      g.add(body);
      const head = new THREE.Mesh(headGeo, mat);
      g.add(head);
      for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(armGeo, mat);
        arm.position.set(side * 0.29, 1.05, 0);
        arm.rotation.z = side * 0.16;
        g.add(arm);
      }
      g.position.set(x, 0.62, z);
      g.rotation.y = Math.PI + rot;
      g.scale.setScalar(1.05);
      this.scene.add(g);
    }
  }

  /* -------------------- 主题切换 -------------------- */
  setTheme(theme, instant = false) {
    this.theme = theme;
    this.showStyle = theme.style;
    const mode = theme.panel.mode;
    this.panelWeightsTarget.set(
      mode === 0 ? 1 : 0,
      mode === 1 ? 1 : 0,
      mode === 2 ? 1 : 0,
      mode === 3 ? 1 : 0
    );
    const target = paletteOf(theme);
    this.targetCol = target;
    if (!this.col || instant) {
      this.col = clonePalette(target);
      this.panelWeights.copy(this.panelWeightsTarget);
      this._applyStatic(theme);
      this.logoDip = 0;
      return;
    }
    this._applyStatic(theme);
    this.logoDip = 1;
  }

  _applyStatic(theme) {
    // 同一块字标，用饱和度 / 染色在四个舞台上呈现金属、실버、霓虹、熔岩
    this.logoMat.uniforms.uSat.value = theme.logoStyle.sat;
    this.logoMat.uniforms.uTint.value.setHex(theme.logoStyle.tint);
    this.panelFrameMat.color.copy(new THREE.Color(theme.colors.primary));
    this.doorTrimMat.color.copy(new THREE.Color(theme.colors.primary));
  }

  /* -------------------- 每帧更新 -------------------- */
  update(dt, t, beat, step, bar, camera) {
    this.time = t;
    this.beat = beat;
    this.step = step;
    this.bar = bar;

    const k = 1 - Math.exp(-dt * 3.2);
    if (this.targetCol) lerpPalette(this.col, this.targetCol, k);
    const col = this.col;
    const show = showFor(this.showStyle, t, beat, step, bar);
    this.lastEnergy = show.energy;

    this.logoDip = Math.max(0, this.logoDip - dt * 1.6);
    const dip = Math.sin(Math.min(1, this.logoDip) * Math.PI);
    this.panelWeights.lerp(this.panelWeightsTarget, 1 - Math.exp(-dt * 4.0));

    // 环境
    this.scene.fog.color.copy(col.fog);
    this.ambient.color.copy(col.primary).multiplyScalar(0.6);
    this.ambient.intensity = 0.3 + 0.2 * show.energy;
    this.hemi.color.copy(col.primary).lerp(WHITE, 0.4);
    this.hemi.intensity = 0.3 + 0.3 * show.energy;
    this.key.color.copy(col.secondary);
    this.key.intensity = 0.7 + 0.6 * show.energy;
    this.rim.color.copy(col.primary);
    this.rim.intensity = 0.4 + 0.6 * show.energy;
    this.crowdLight.color.copy(col.primary);
    this.crowdLight.intensity = 40 + 90 * show.energy;
    this.frontLight.color.copy(col.primary).lerp(WHITE, 0.5);
    this.frontLight.intensity = 120 + 220 * show.energy;

    // 巨幕
    this.wallMat.uniforms.uColor.value.copy(col.screen);
    this.wallMat.uniforms.uColor2.value.copy(col.primary).multiplyScalar(0.22);
    this.wallMat.uniforms.uTime.value = t;
    this.wallMat.uniforms.uIntensity.value = 0.34 + 0.2 * show.panels;

    // 字标 / 门屏
    this.logoMat.uniforms.uTime.value = t;
    this.logoMat.uniforms.uIntensity.value = (0.8 + 0.25 * show.energy) * (this.theme ? this.theme.logoStyle.intensity : 1);
    this.logoMat.uniforms.uOpacity.value = (1 - dip * 0.7) * (0.9 + 0.1 * show.energy);
    this.logoMat.uniforms.uTint.value.copy(col.secondary).lerp(WHITE, 0.55);
    this.doorMat.uniforms.uTime.value = t;
    this.doorMat.uniforms.uColor.value.copy(col.screen);
    this.doorMat.uniforms.uColor2.value.copy(col.primary).multiplyScalar(0.1);
    this.doorMat.uniforms.uIntensity.value = 0.8 + 0.3 * show.energy;
    this.keyMat.emissive.copy(col.primary);
    this.keyMat.emissiveIntensity = 1.0 + 0.6 * show.energy;
    this.keyMesh.position.y = 10.4 + Math.sin(t * 0.9) * 0.03;
    this.keyMesh.scale.setScalar(1.85 + 0.03 * show.energy);

    // 门框 / 台沿
    this.doorFrameMat.color.copy(col.rim).multiplyScalar(0.5);
    this.doorFrameMat.emissive.copy(col.primary);
    this.doorFrameMat.emissiveIntensity = 0.1 + 0.12 * show.energy;
    this.doorTrimMat.color.copy(col.primary).multiplyScalar(0.25 + 0.65 * show.energy);
    this.edgeMat.color.copy(col.primary).multiplyScalar(0.28 + 0.7 * show.energy);
    this.floorMat.uniforms.uTime.value = t;
    this.floorMat.uniforms.uColor.value.copy(col.primary);
    this.floorMat.uniforms.uColor2.value.copy(col.secondary);
    this.floorMat.uniforms.uIntensity.value = 0.18 + 0.3 * show.energy;
    this.stripMat.color.copy(col.primary).multiplyScalar(0.25 + 0.9 * show.energy);

    // 面板
    for (const p of this.panels) {
      const u = p.mat.uniforms;
      u.uTime.value = t;
      u.uSpeed.value = this.theme ? this.theme.panel.speed : 0.5;
      u.uWeights.value.copy(this.panelWeights);
      u.uTint.value.copy(col.panelTint).multiplyScalar(p.tintK);
      u.uPrimary.value.copy(col.primary);
      u.uSecondary.value.copy(col.secondary).multiplyScalar(p.tintK);
      const wobble = 0.5 + 0.5 * Math.sin(t * 0.9 + p.phase);
      u.uIntensity.value = (0.62 + 0.5 * show.panels * (0.75 + 0.35 * wobble) + show.strobe * 0.15) * p.gain;
      p.group.position.y = p.baseY + Math.sin(t * 0.35 + p.phase) * p.float;
      p.group.rotation.z = Math.sin(t * 0.28 + p.phase) * 0.006;
    }
    this.panelFrameMat.color.copy(col.primary).multiplyScalar(0.3 + 0.85 * show.energy);

    // 桁架灯珠流水
    const bulbColor = this._tmpBulb || (this._tmpBulb = new THREE.Color());
    for (const b of this.bulbs) {
      let v;
      if (b.group === 'back') {
        v = 0.5 + 0.5 * Math.sin(step * 0.9 - b.phase);
        v = v * v;
      } else {
        v = 0.45 + 0.55 * Math.sin((beat * 0.75 + b.phase * 0.3) * Math.PI);
      }
      const on = (b.group === 'back' ? show.back : show.mid) * (0.35 + 0.9 * v) + show.strobe * 0.35;
      bulbColor.copy(col.primary).lerp(WHITE, 0.35).multiplyScalar(0.05 + on * 0.6);
      this.bulbMesh.setColorAt(b.idx, bulbColor);
    }
    this.bulbMesh.instanceColor.needsUpdate = true;

    // 光束
    const beamCol = this._tmpBeam || (this._tmpBeam = new THREE.Color());
    beamCol.copy(col.beamCore).lerp(col.primary, 0.6);
    for (const b of this.beams) {
      let base = show[b.groupName] || 0;
      const chase = 0.5 + 0.5 * Math.sin(step * 0.7 - b.idx * 0.75 + b.phase);
      let target = base * (0.6 + 0.4 * chase) * b.gain * (this.theme ? this.theme.beam : 1);
      if (show.strobe > 0) target += show.strobe * (b.idx % 2 === 0 ? 0.45 : 0.15);
      b.intensity += (target - b.intensity) * Math.min(1, dt * 16);
      b.mat.uniforms.uIntensity.value = b.intensity;
      b.mat.uniforms.uTime.value = t;
      b.mat.uniforms.uColor.value.copy(beamCol);

      const targetYaw = b.baseYaw + show.sweep * b.sweepAmt + Math.sin(t * 0.7 + b.phase) * 0.03;
      if (b.kind === 'down') {
        const targetPitch = b.basePitch + show.fan * 0.16;
        b.yaw += (targetYaw - b.yaw) * Math.min(1, dt * 5);
        b.pitch += (targetPitch - b.pitch) * Math.min(1, dt * 4);
        _v.set(
          Math.sin(b.yaw) * Math.cos(b.pitch),
          -Math.sin(b.pitch),
          Math.cos(b.yaw) * Math.cos(b.pitch)
        );
      } else {
        const targetElev = b.baseElev + show.fan * 0.14;
        b.yaw += (targetYaw - b.yaw) * Math.min(1, dt * 4);
        b.elev += (targetElev - b.elev) * Math.min(1, dt * 3);
        _v.set(
          Math.sin(b.yaw) * Math.cos(b.elev),
          Math.sin(b.elev),
          Math.cos(b.yaw) * Math.cos(b.elev)
        );
      }
      _v.normalize();
      _q.setFromUnitVectors(DOWN, _v);
      b.mesh.quaternion.copy(_q);
      b.mesh.scale.set(b.radius, b.length, b.radius);
      b.mesh.updateMatrixWorld();

      b.lensMat.color.copy(beamCol).multiplyScalar(0.2 + b.intensity * 1.8);
    }

    // 관객灯牌
    const u = this.stickMat.uniforms;
    u.uTime.value = t;
    u.uBeat.value = beat;
    u.uEnergy.value = show.crowd;
    u.uWave.value = this.showStyle === 'clean' ? 0.35 : this.showStyle === 'edm' ? 1.0 : 0.8;
    u.uColA.value.copy(col.crowdA);
    u.uColB.value.copy(col.crowdB);

    // 烟雾
    for (let i = 0; i < this.hazeMats.length; i++) {
      const h = this.hazeMats[i];
      h.uniforms.uTime.value = t;
      h.uniforms.uColor.value.copy(col.primary).lerp(col.secondary, 0.4);
      h.uniforms.uIntensity.value = (i === 0 ? 0.007 : 0.005) * (0.6 + 0.7 * show.energy);
      const mesh = this.hazeMeshes[i];
      mesh.rotation.y = Math.atan2(camera.position.x - mesh.position.x, camera.position.z - mesh.position.z) * 0.3;
    }
  }

  get energy() {
    return this.lastEnergy;
  }
}
