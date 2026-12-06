/** 所有自定义 GLSL —— 体积光束、LED 面板介质、主屏、灯牌、烟雾。 */

export const NOISE_GLSL = /* glsl */ `
  float hash11(float p){ p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
  float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float vnoise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i), b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p){
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++){ v += a * vnoise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
`;

/* ------------------------------------------------------------------ */
/* 体积光束                                                            */
/* ------------------------------------------------------------------ */
export const beamVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  void main(){
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vV = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const beamFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;

  void main(){
    float edge = 1.0 - abs(dot(normalize(vN), normalize(vV)));
    float shell = pow(clamp(edge, 0.0, 1.0), 1.35);
    float along = smoothstep(0.0, 0.03, vUv.y) * pow(max(0.0, 1.0 - vUv.y), 1.25);
    float flick = 0.86 + 0.14 * sin(uTime * 19.0 + uSeed * 11.0 + vUv.y * 9.0);
    float streak = 0.88 + 0.12 * sin(vUv.x * 31.4159 + uSeed * 5.0);
    float a = shell * along * flick * streak * uIntensity;
    gl_FragColor = vec4(uColor, clamp(a, 0.0, 1.0));
  }
`;

/* ------------------------------------------------------------------ */
/* LED 悬浮面板                                                        */
/* ------------------------------------------------------------------ */
export const panelVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  void main(){
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vV = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const panelFrag = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uSeed;
  uniform float uSpeed;
  uniform vec4 uWeights;
  uniform vec3 uTint;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;

  ${NOISE_GLSL}

  float pStreak(vec2 uv, float t){
    float b1 = 0.5 + 0.5 * sin((uv.x * 1.15 + uv.y * 1.35 - t * 0.26) * 3.14159);
    float b2 = 0.5 + 0.5 * sin((uv.x * 2.3 - uv.y * 0.7 + t * 0.16) * 3.14159);
    float streak = pow(b1, 7.0) * 1.05 + pow(b1, 2.0) * 0.18 + pow(b2, 4.0) * 0.16;
    float tex = fbm(uv * 2.6 + vec2(t * 0.05, -t * 0.04));
    return 0.07 + streak * (0.8 + 0.45 * tex);
  }

  float pSheen(vec2 uv, float t){
    float sweep = smoothstep(0.05, 0.95, 0.5 + 0.5 * sin((uv.x * 1.1 - uv.y * 0.55 - t * 0.32) * 3.14159));
    float n = fbm(uv * 3.2 + vec2(t * 0.12, 0.0));
    float band = pow(0.5 + 0.5 * sin((uv.y * 5.0 - t * 0.9) * 3.14159), 3.0) * 0.25;
    return 0.16 + sweep * 0.45 + n * 0.35 + band;
  }

  float pWater(vec2 uv, float t){
    vec2 p = uv * 3.1;
    float w = fbm(p + vec2(t * 0.22, -t * 0.16));
    float w2 = fbm(p * 1.9 + vec2(-t * 0.28, t * 0.19) + w * 1.7);
    float c1 = pow(abs(sin((w2 * 5.5 + t * 0.75) * 3.14159)), 3.0);
    float c2 = pow(abs(sin((w * 9.5 - t * 0.5) * 3.14159)), 7.0);
    float caustic = smoothstep(0.15, 0.85, w2 * 1.15 + c1 * 0.45);
    return c1 * 0.55 + c2 * 0.5 + caustic * 0.55 + 0.08;
  }

  float pFire(vec2 uv, float t){
    vec2 p = uv * vec2(2.8, 3.8);
    float n = fbm(p + vec2(0.0, -t * 1.5));
    float n2 = fbm(p * 2.2 + vec2(t * 0.35, -t * 2.2));
    float flame = smoothstep(0.22, 0.95, n * 0.7 + n2 * 0.65);
    float lick = pow(max(0.0, sin((uv.y * 7.0 - t * 3.0 + n * 2.0) * 3.14159)), 5.0);
    return flame + lick * 0.5 + pow(n2, 4.0) * 0.7 + 0.06;
  }

  void main(){
    vec2 uv = vUv + vec2(uSeed * 0.117, uSeed * 0.061);
    float t = uTime * uSpeed;

    float s = pStreak(uv, t);
    float h = pSheen(uv, t);
    float w = pWater(uv, t);
    float f = pFire(uv, t);

    vec3 cS = mix(uTint, vec3(1.0, 0.87, 0.62), 0.34) * s;
    vec3 cH = mix(uSecondary, vec3(1.0), 0.35) * h;
    vec3 cW = mix(uTint, vec3(0.24, 0.72, 1.0), 0.52) * w;
    vec3 cF = mix(uTint, vec3(1.0, 0.34, 0.07), 0.5) * f;

    // 亚克力底板本身会发一点光，避免面板出现死黑
    vec3 base = mix(uTint, uSecondary, 0.3) * 0.14;
    vec3 c = base * (0.6 + 0.4 * vUv.y);
    c += (cS * uWeights.x + cH * uWeights.y + cW * uWeights.z + cF * uWeights.w) * 0.62;

    // 亚克力板边缘光 + 玻璃高光
    float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 3.0);
    c += uSecondary * rim * 0.16;
    float glass = pow(max(0.0, sin((uv.x * 0.7 + uv.y * 0.45) * 3.14159 - uTime * 0.22)), 22.0);
    c += vec3(glass) * 0.18;

    // 屏幕行扫
    c *= 0.975 + 0.025 * sin(uv.y * 700.0);
    // 边缘柔化（用未偏移的 UV，避免出现硬边裁切）
    float edgeMask = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x)
                   * smoothstep(0.0, 0.05, vUv.y) * smoothstep(1.0, 0.95, vUv.y);

    gl_FragColor = vec4(c * uIntensity * edgeMask, 0.95);
  }
`;

/* ------------------------------------------------------------------ */
/* 主屏（BOYNEXTDOOR 字标）                                            */
/* ------------------------------------------------------------------ */
export const logoVert = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const logoFrag = /* glsl */ `
  균일한 샘플러2D uMap;
  균일한 vec3 uTint;
  균일 부동 소수점 uIntensity;
  균일 부동 소수점 uOpacity;
  균일 부동 소수점 uSat;
  균일 부동 소수점 uTime;
  다양한 vec2 vUv;

  무효 메인(){
    vec4 tex = text2D(uMap, vUv);
    float m = 부드러운 단계(0.0, 0.05, vUv.x) * 부드러운 단계(1.0, 0.95, vUv.x)
            * 부드러운 단계(0.0, 0.10, vUv.y) * 부드러운 단계(1.0, 0.90, vUv.y);

    //동일한 워드마크가 4단계에 걸쳐 다른 재질로 나타나도록 탈색/채색
    float luma = dot(tex.rgb, vec3(0.2126, 0.7152, 0.0722));
    vec3 c = mix(vec3(luma), tex.rgb, uSat) * uTint;
    플로트 리프트 = Smoothstep(0.16, 0.55, luma);
    c *= 0.10 + 1.35 * 리프트;
    c *= 1.0 + 0.05 * sin(vUv.x * 5.0 - uTime * 1.1);
    c *= 0.96 + 0.04 * sin(vUv.y * 1400.0 + uTime * 17.0);
    // 화면 노이즈가 발생하지 않도록 하단을 약간 조입니다.
    c *= 부드러운 단계(0.0, 0.16, vUv.y);
    gl_FragColor = vec4(c, m * uOpacity);
  }
`;

/* 门屏：深色玻璃 + 中心辉光，钥匙由 3D 模型呈现 */
export const doorFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uColor2;
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  void main(){
    float v = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x)
            * smoothstep(0.0, 0.10, vUv.y) * smoothstep(1.0, 0.90, vUv.y);
    float grad = mix(0.30, 0.04, vUv.y);
    float scan = 0.94 + 0.06 * sin(vUv.y * 900.0 + uTime * 6.0);
    vec3 c = uColor * grad * scan;
    float d = length((vUv - vec2(0.5, 0.52)) * vec2(1.15, 0.75));
    c += uColor2 * exp(-d * 5.0) * 0.55;
    gl_FragColor = vec4(c * uIntensity * v, 1.0);
  }
`;

/* ------------------------------------------------------------------ */
/* 背景 LED 巨幕                                                       */
/* ------------------------------------------------------------------ */
export const wallVert = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const wallFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uColor2;
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  ${NOISE_GLSL}

  void main(){
    float y = vUv.y;
    vec3 c = mix(uColor, uColor2, smoothstep(0.0, 1.0, y));
    float scan = 0.9 + 0.1 * sin(vUv.y * 760.0 + uTime * 3.0);
    float n = hash21(vUv * vec2(260.0, 150.0) + floor(uTime * 24.0));
    c *= scan * (0.94 + 0.06 * n);
    // 屏幕里的竖向光柱
    float bars = pow(0.5 + 0.5 * sin(vUv.x * 54.0 + uTime * 0.35), 9.0);
    c += uColor2 * bars * (0.15 + 0.5 * vUv.y) * 0.8;
    float v = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.72, vUv.y)
            * smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    // 幕底部的光晕 + 字标背后的背光
    c += uColor2 * pow(1.0 - vUv.y, 6.0) * 0.35;
    float d = length((vUv - vec2(0.5, 0.66)) * vec2(0.85, 1.25));
    c += uColor2 * exp(-d * 4.2) * 0.9;
    gl_FragColor = vec4(c * uIntensity * v, 1.0);
  }
`;

/* ------------------------------------------------------------------ */
/* 관객灯牌（实例化广告牌）                                             */
/* ------------------------------------------------------------------ */
export const stickVert = /* glsl */ `
  속성 vec3 aOffset;
  속성 vec3 aRand; // x: 행 깊이 0..1, y: 위상, z: 크기
  균일 부동 소수점 uTime;
  균일 플로트 uBeat;
  균일 부동 소수점 uEnergy;
  균일 플로트 uWave; // 파향 강도
  균일한 vec3 uColA;
  균일한 vec3 uColB;
  다양한 vec2 vUv;
  다양한 vec3 vColor;
  다양한 float vGlow;

  무효 메인(){
    vUv = 자외선;
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    플로트 크기 = aRand.z;

    // 바다 같은 파도 : 무대 중앙부터 객석까지 퍼짐
    float wave = sin((aRand.x * 9.0 - uBeat * 2.0) * 3.14159 + aOffset.x * 0.06);
    파동 = 0.5 + 0.5 * 파동;
    // 매 샷마다 무작위 플래시
    float hit = pow(max(0.0, sin((uBeat - aRand.y * 0.35) * 3.14159)), 14.0);
    float 유휴 = 0.55 + 0.45 * sin(uTime * 2.2 + aRand.y * 6.2831);

    플로트 글로우 = (0.34 + 0.6 * mix(0.5, wave, uWave)) * (0.6 + 0.65 * uEnergy) + hit * 0.75;
    글로우 *= 0.85 + 0.15 * 유휴;

    vec2 코너 = uv - 0.5;
    vec3 p = a오프셋;
    p += camRight * Corner.x * 크기 * 1.5;
    p += camUp * Corner.y * 크기 * 2.6;

    vColor = mix(uColA, uColB, 클램프(wave * 0.8 + hit * 0.4, 0.0, 1.0));
    vGlow = 글로우;

    gl_Position = projectMatrix * viewMatrix * vec4(p, 1.0);
  }
`;

export const stickFrag = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vGlow;

  void main(){
    vec2 d = vUv - 0.5;
    d.x *= 2.6;
    float r = length(d) * 2.0;
    float core = pow(clamp(1.0 - r, 0.0, 1.0), 2.6);
    float halo = pow(clamp(1.0 - r, 0.0, 1.0), 0.7) * 0.35;
    float a = clamp(core + halo, 0.0, 1.0);
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor * vGlow, a);
  }
`;

/* ------------------------------------------------------------------ */
/* 舞台地面光晕                                                        */
/* ------------------------------------------------------------------ */
export const floorFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uColor2;
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  void main(){
    vec2 p = vUv - vec2(0.5, 0.42);
    float d = length(p * vec2(1.15, 1.6));
    float pool = exp(-d * 3.4);
    float streak = pow(0.5 + 0.5 * sin((vUv.x * 9.0 + vUv.y * 4.0 - uTime * 0.35) * 3.14159), 14.0);
    float streak2 = pow(0.5 + 0.5 * sin((vUv.x * 5.0 - vUv.y * 7.0 + uTime * 0.22) * 3.14159), 18.0);
    float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x)
               * smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
    vec3 c = uColor * pool * 0.55 + uColor2 * (streak + streak2 * 0.7) * 0.22;
    gl_FragColor = vec4(c * uIntensity * edge, 1.0);
  }
`;

/* ------------------------------------------------------------------ */
/* 场馆烟雾                                                            */
/* ------------------------------------------------------------------ */
export const hazeVert = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const hazeFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uSeed;
  varying vec2 vUv;

  ${NOISE_GLSL}

  void main(){
    vec2 uv = vUv;
    float n = fbm(uv * vec2(2.6, 1.8) + vec2(uTime * 0.035 + uSeed, -uTime * 0.02));
    float n2 = fbm(uv * 5.0 - vec2(uTime * 0.05, 0.0));
    float a = smoothstep(0.05, 0.85, n * 0.8 + n2 * 0.35) * uIntensity;
    a *= smoothstep(0.0, 0.30, uv.x) * smoothstep(1.0, 0.70, uv.x)
       * smoothstep(0.0, 0.35, uv.y) * smoothstep(1.0, 0.55, uv.y);
    gl_FragColor = vec4(uColor, a);
  }
`;
