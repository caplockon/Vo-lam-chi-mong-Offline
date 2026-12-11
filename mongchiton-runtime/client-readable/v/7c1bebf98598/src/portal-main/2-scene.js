import "./1-portal-main.js";
import {
  Ie,
  It,
  LABELS,
  NUMBERS3,
  PortalMain,
  VALUE_1_3,
  Wt,
  co,
  fragmentShader,
  fragmentShader2,
  fragmentShader3,
  fragmentShader4,
  vertexShader,
  zt,
} from "./1-portal-main.js";
var fragmentShader5 =
  "\nprecision highp float;\nuniform sampler2D uMap;\nuniform float uAlpha, uReveal, uTime;\nvarying vec2 vUv;\nvoid main() {\nvec4 c = texture2D(uMap, vUv);\nfloat x = vUv.x + (vUv.y - 0.5) * 0.12;\nfloat m = smoothstep(uReveal * 1.25 + 0.02, uReveal * 1.25 - 0.16, x);\nfloat g = smoothstep(0.08, 0.0, abs(x - fract(uTime * 0.12) * 3.0 + 1.0));\nvec3 col = c.rgb + vec3(1.0, 0.9, 0.6) * g * 0.35 * c.a;\ngl_FragColor = vec4(col, c.a) * m * uAlpha;\n}";
var fragmentShader6 =
  "\nprecision highp float;\nuniform sampler2D uMap;\nuniform float uAlpha, uTime;\nuniform vec3 uTint;\nvarying vec2 vUv;\nvoid main() {\nvec2 uv = vUv + vec2(sin(uTime * 0.05) * 0.03, sin(uTime * 0.07 + 1.0) * 0.01);\nvec4 c = texture2D(uMap, uv);\nfloat edge = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x);\ngl_FragColor = vec4(c.rgb * uTint, c.a) * uAlpha * edge;\n}";
var fragmentShader7 =
  "\nprecision highp float;\nuniform vec2 uAspect;\nuniform float uVignette, uFade, uFlash;\nvarying vec2 vUv;\nvoid main() {\nvec2 q = (vUv - 0.5) * vec2(uAspect.x / max(uAspect.x, uAspect.y), uAspect.y / max(uAspect.x, uAspect.y)) * 2.0;\nfloat v = smoothstep(0.55, 1.45, length(q)) * uVignette;\nfloat a = clamp(1.0 - (1.0 - v) * (1.0 - uFade), 0.0, 1.0);\nvec3 dark = vec3(0.13, 0.07, 0.04);\nfloat f = uFlash;\ngl_FragColor = vec4(dark * a * (1.0 - f) + vec3(1.0, 0.94, 0.82) * f, 1.0 - (1.0 - a) * (1.0 - f));\n}";
var vertexShader2 =
  "\nattribute vec4 aSeed;\nuniform vec2 uView, uPointer;\nuniform float uTime, uPR, uScale, uRise, uFade;\nvarying float vRot, vFlip, vAlpha, vSoft;\nvoid main() {\nfloat z = aSeed.x;\nfloat pad = 80.0 * uScale;\nfloat W = uView.x + pad * 2.0;\nfloat H = uView.y + pad * 2.0;\nfloat t = uTime + aSeed.w * 97.0;\nfloat fall = mix(16.0, 62.0, z) * uScale;\nfloat wind = mix(10.0, 44.0, z) * uScale * (1.0 - uRise);\nfloat x = mod(aSeed.y * W + t * wind + sin(t * (0.5 + aSeed.z) + aSeed.w * 6.0) * 28.0 * uScale, W) - pad;\nfloat y = mod(aSeed.z * H + t * fall, H) - pad;\ny = mix(y, uView.y - y, uRise);\nx += uPointer.x * mix(6.0, 46.0, z * z) * uScale;\ny -= uPointer.y * mix(3.0, 24.0, z * z) * uScale;\ngl_Position = vec4(x / uView.x * 2.0 - 1.0, 1.0 - y / uView.y * 2.0, 0.0, 1.0);\nfloat size = mix(6.0, 22.0, z * z) * uScale;\nvSoft = mix(0.1, 0.03, z);\nif (z > 0.94) { size *= 2.4; vSoft = 0.32; }\ngl_PointSize = size * uPR;\nvRot = t * (0.7 + aSeed.z * 1.4) + aSeed.w * 6.28;\nvFlip = cos(t * (1.1 + aSeed.y) + aSeed.z * 6.0);\nvAlpha = mix(0.5, 0.95, z) * uFade * (0.75 + 0.25 * sin(t * 2.3 + aSeed.y * 9.0));\n}";
var fragmentShader8 =
  "\nprecision highp float;\nvarying float vRot, vFlip, vAlpha, vSoft;\nvoid main() {\nvec2 p = gl_PointCoord - 0.5;\nfloat cs = cos(vRot), sn = sin(vRot);\np = mat2(cs, -sn, sn, cs) * p;\np.x /= max(0.22, abs(vFlip));\nvec2 q = p * vec2(2.5, 1.55);\nfloat d = length(q + vec2(0.0, 0.08));\nfloat notch = smoothstep(0.07, 0.0, abs(p.x)) * smoothstep(0.18, 0.34, p.y);\nfloat a = smoothstep(0.5, 0.5 - vSoft - 0.04, d) * (1.0 - notch) * vAlpha;\nif (a < 0.004) { discard; }\nvec3 col = mix(vec3(0.98, 0.66, 0.76), vec3(1.0, 0.93, 0.95), smoothstep(0.45, 0.0, d));\ncol *= 0.88 + 0.12 * abs(vFlip);\ngl_FragColor = vec4(col * a, a);\n}";
var fragmentShader9 =
  "\nprecision highp float;\nuniform vec3 uColor;\nvarying float vRot, vFlip, vAlpha, vSoft;\nvoid main() {\nfloat d = length(gl_PointCoord - 0.5) * 2.0;\nfloat a = (smoothstep(1.0, 0.0, d) * 0.5 + smoothstep(0.35, 0.0, d) * 0.7) * vAlpha;\ngl_FragColor = vec4(uColor * a, 0.0);\n}";
function Ne(ad) {
  let af = ad >>> 0 || 1;
  return () => {
    af ^= af << 13;
    af ^= af >>> 17;
    af ^= af << 5;
    return ((af >>> 0) % 100000) / 100000;
  };
}
function Co(size = 128) {
  let bytes = new Uint8Array(size * size * 4),
    ag = (aj) => {
      let ak = Ne(aj),
        al = [4, 8, 16, 32].map((item) => ({
          n: item,
          v: Array.from({ length: item * item }, ak),
        })),
        floats = new Float32Array(size * size);
      for (let index = 0; index < size; index++) {
        for (let index2 = 0; index2 < size; index2++) {
          let aq = 0,
            ar = 0.5,
            as = 0;
          for (let at of al) {
            let au = (index2 / size) * at.n,
              av = (index / size) * at.n,
              aw = Math.floor(au),
              ax = Math.floor(av),
              ay = au - aw,
              az = av - ax,
              aA = ay * ay * (3 - 2 * ay),
              aB = az * az * (3 - 2 * az),
              aC = (aF, aG) => at.v[(aG % at.n) * at.n + (aF % at.n)],
              aD = aC(aw, ax) + (aC(aw + 1, ax) - aC(aw, ax)) * aA,
              aE = aC(aw, ax + 1) + (aC(aw + 1, ax + 1) - aC(aw, ax + 1)) * aA;
            aq += ar * (aD + (aE - aD) * aB);
            as += ar;
            ar *= 0.5;
          }
          floats[index * size + index2] = aq / as;
        }
      }
      return floats;
    },
    ah = ag(7),
    ai = ag(29);
  for (let index = 0; index < size * size; index++) {
    bytes[index * 4] = Math.round(ah[index] * 255);
    bytes[index * 4 + 1] = Math.round(ai[index] * 255);
    bytes[index * 4 + 3] = 255;
  }
  return { data: bytes, size: size };
}
var Scene = class {
  constructor(first, canvas, ag, dir, art) {
    this.T = first;
    this.q = ag;
    this.dir = dir;
    this.art = art;
    this.view = { w: 1, h: 1 };
    this.box = null;
    this.disposables = [];
    this.heroTex = new Map();
    this.titleTex = new Map();
    this.frames = 0;
    this.renderer = new first.WebGLRenderer({
      canvas: canvas,
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if ("outputColorSpace" in this.renderer && first.LinearSRGBColorSpace) {
      this.renderer.outputColorSpace = first.LinearSRGBColorSpace;
    }
    this.renderer.setPixelRatio(ag.pixelRatio);
    this.renderer.setClearColor(new first.Color(2759184), 1);
    this.scene = new first.Scene();
    this.camera = new first.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.build();
  }
  track(ad) {
    this.disposables.push(ad);
    return ad;
  }
  texture(url, af) {
    let ag = this.T,
      ah = this.track(new ag.Texture(url));
    ah.premultiplyAlpha = !!af;
    ah.generateMipmaps = true;
    ah.minFilter = ag.LinearMipmapLinearFilter;
    ah.magFilter = ag.LinearFilter;
    ah.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    ah.needsUpdate = true;
    this.renderer.initTexture(ah);
    return ah;
  }
  rect(fragmentShader, af, renderOrder, ah = {}) {
    let ai = this.T,
      record = { uRect: { value: new ai.Vector4(0, 0, 1, 1) }, uView: this.viewU, ...af },
      ak = this.track(
        new ai.ShaderMaterial({
          vertexShader: vertexShader,
          fragmentShader: fragmentShader,
          uniforms: record,
          transparent: ah.opaque !== true,
          depthTest: false,
          depthWrite: false,
          blending: ah.additive ? ai.AdditiveBlending : ai.NormalBlending,
          premultipliedAlpha: true,
        }),
      ),
      mesh = new ai.Mesh(this.geo, ak);
    mesh.frustumCulled = false;
    mesh.renderOrder = renderOrder;
    this.scene.add(mesh);
    return { mesh: mesh, u: record };
  }
  build() {
    let ad = this.T,
      af = this.q;
    this.geo = this.track(new ad.PlaneGeometry(1, 1));
    this.viewU = { value: new ad.Vector2(1, 1) };
    let ag = Co(128),
      ah = this.track(new ad.DataTexture(ag.data, ag.size, ag.size, ad.RGBAFormat));
    ah.wrapS = ad.RepeatWrapping;
    ah.wrapT = ad.RepeatWrapping;
    ah.magFilter = ad.LinearFilter;
    ah.minFilter = ad.LinearMipmapLinearFilter;
    ah.generateMipmaps = true;
    ah.needsUpdate = true;
    this.noise = ah;
    let ai = this.texture(this.art.bg, false);
    this.bgAspect = this.art.bg.naturalWidth / this.art.bg.naturalHeight;
    this.bg = this.rect(
      fragmentShader,
      {
        uMap: { value: ai },
        uNoise: { value: ah },
        uPointer: { value: new ad.Vector2() },
        uSun: { value: new ad.Vector2(0.6, 0.8) },
        uAspect: { value: new ad.Vector2(1, 1) },
        uTime: { value: 0 },
        uPhase: { value: 0 },
        uPar: { value: 0.022 },
        uRays: { value: af.rays ? 1 : 0 },
        uBurst: { value: 0 },
        uSunColor: { value: new ad.Vector3(1, 0.86, 0.62) },
      },
      0,
      { opaque: true },
    );
    this.mists = [];
    let list = [
      { order: 1, alpha: 0.42, speed: 0.006, seed: 1.3, far: true },
      { order: 5, alpha: 0.5, speed: 0.011, seed: 4.1, far: false },
    ];
    for (let def of list.slice(0, af.mist)) {
      let al = this.rect(
        fragmentShader2,
        {
          uNoise: { value: ah },
          uTime: { value: 0 },
          uAlpha: { value: def.alpha },
          uSpeed: { value: def.speed },
          uSeed: { value: def.seed },
          uColor: { value: new ad.Vector3(1, 0.95, 0.86) },
        },
        def.order,
      );
      al.def = def;
      this.mists.push(al);
    }
    this.glowSlots = LABELS.map((item) =>
      this.rect(
        fragmentShader3,
        { uColor: { value: new ad.Vector3(1, 0.7, 0.4) }, uPower: { value: 0.5 } },
        2 + 0.01 * NUMBERS3[item],
        { additive: true },
      ),
    );
    this.heroSlots = LABELS.map((item, index) =>
      this.rect(
        fragmentShader4,
        {
          uMap: { value: null },
          uAlpha: { value: 0 },
          uBlur: { value: 0 },
          uBreath: { value: 0 },
          uTexel: { value: new ad.Vector2(0.001, 0.001) },
          uLight: { value: new ad.Vector2(0.7, 0.7) },
          uRim: { value: new ad.Vector3(1, 0.8, 0.5) },
        },
        3 + NUMBERS3[item] * 0.2 + index * 0.01,
      ),
    );
    this.titleSlots = LABELS.map((item, index) =>
      this.rect(
        fragmentShader5,
        { uMap: { value: null }, uAlpha: { value: 0 }, uReveal: { value: 0 }, uTime: { value: 0 } },
        4 + index * 0.01,
      ),
    );
    this.cloud = null;
    if (af.cloud && this.art.cloud) {
      this.cloud = this.rect(
        fragmentShader6,
        {
          uMap: { value: this.texture(this.art.cloud, true) },
          uAlpha: { value: 0.5 },
          uTime: { value: 0 },
          uTint: { value: new ad.Vector3(1, 0.97, 0.9) },
        },
        6,
      );
    }
    this.petals = this.particles(af.petals, fragmentShader8, false, 11);
    this.motes = this.particles(af.motes, fragmentShader9, true, 23, {
      uColor: { value: new ad.Vector3(1, 0.8, 0.42) },
    });
    this.shade = this.rect(
      fragmentShader7,
      {
        uAspect: { value: new ad.Vector2(1, 1) },
        uVignette: { value: 0.42 },
        uFade: { value: 1 },
        uFlash: { value: 0 },
      },
      9,
    );
    this.shade.u.uRect.value.set(0, 0, 1, 1);
    for (let am of [...this.glowSlots, ...this.heroSlots, ...this.titleSlots]) {
      am.mesh.visible = false;
    }
  }
  particles(motes, fragmentShader, ag, ah, ai = {}) {
    if (!motes) {
      return null;
    }
    let aj = this.T,
      ak = Ne(ah * 131 + motes),
      al = this.track(new aj.BufferGeometry());
    al.setAttribute("position", new aj.BufferAttribute(new Float32Array(motes * 3), 3));
    let floats = new Float32Array(motes * 4);
    for (let index = 0; index < motes; index++) {
      floats.set([ak(), ak(), ak(), ak()], index * 4);
    }
    al.setAttribute("aSeed", new aj.BufferAttribute(floats, 4));
    let record = {
        uView: this.viewU,
        uPointer: { value: new aj.Vector2() },
        uTime: { value: 0 },
        uPR: { value: 1 },
        uScale: { value: 1 },
        uRise: { value: ag ? 1 : 0 },
        uFade: { value: 1 },
        ...ai,
      },
      ap = this.track(
        new aj.ShaderMaterial({
          vertexShader: vertexShader2,
          fragmentShader: fragmentShader,
          uniforms: record,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          blending: ag ? aj.AdditiveBlending : aj.NormalBlending,
          premultipliedAlpha: true,
        }),
      ),
      pts = new aj.Points(al, ap);
    pts.frustumCulled = false;
    pts.renderOrder = ag ? 7.5 : 7;
    this.scene.add(pts);
    return { pts: pts, u: record, clock: 0 };
  }
  setBg(result) {
    let af = this.bg.u.uMap.value;
    this.bg.u.uMap.value = this.texture(result, false);
    this.bgAspect = result.naturalWidth / result.naturalHeight;
    if (af) {
      af.dispose();
    }
  }
  addHero(daNhanTrangThaiTangThem, img) {
    if (!this.heroTex.has(daNhanTrangThaiTangThem)) {
      this.heroTex.set(daNhanTrangThaiTangThem, {
        tex: this.texture(img, true),
        aspect: img.naturalWidth / img.naturalHeight,
        w: img.naturalWidth,
        h: img.naturalHeight,
      });
    }
  }
  addTitle(daNhanTrangThaiTangThem, img) {
    if (!this.titleTex.has(daNhanTrangThaiTangThem)) {
      this.titleTex.set(daNhanTrangThaiTangThem, {
        tex: this.texture(img, true),
        aspect: img.naturalWidth / img.naturalHeight,
      });
    }
  }
  resize(w, h, box) {
    this.view = { w: Math.max(1, w), h: Math.max(1, h) };
    this.box = box;
    this.renderer.setSize(this.view.w, this.view.h, false);
    this.viewU.value.set(this.view.w, this.view.h);
    this.shade.u.uAspect.value.set(this.view.w, this.view.h);
    this.bg.u.uAspect.value.set(this.view.w / this.view.h, 1);
    let pixelRatio = this.renderer.getPixelRatio();
    for (let ai of [this.petals, this.motes]) {
      if (ai) {
        ai.u.uPR.value = pixelRatio;
        ai.u.uScale.value = Math.max(
          0.7,
          Math.min(1.6, Math.min(this.view.w, this.view.h * 1.4) / 900),
        );
      }
    }
  }
  frame(ad) {
    let dir = this.dir;
    dir.update(ad);
    let ag = dir.t,
      ah = dir.camera(),
      box = this.box || { x: 0, y: 0, w: this.view.w * 0.6, h: this.view.h },
      aj = Wt(
        this.view,
        box,
        zt(this.bgAspect, this.heroTex, this.titleTex, dir.favorite),
        ah,
        dir.pointer,
      ),
      ak = (cloud, cloud2) => cloud.u.uRect.value.set(cloud2.x, cloud2.y, cloud2.w, cloud2.h),
      phase = ah.phase;
    ak(this.bg, aj.bg);
    let am = this.bg.u;
    am.uPointer.value.set(dir.pointer.x, dir.pointer.y);
    am.uTime.value = ag;
    am.uPhase.value = phase;
    am.uBurst.value = dir.burst;
    am.uSun.value.set(
      aj.portrait ? 0.62 : 0.66 - 0.06 * phase,
      aj.portrait ? 0.86 : 0.84 - 0.1 * phase,
    );
    am.uSunColor.value.set(...It([1, 0.86, 0.62], [1, 0.62, 0.4], phase));
    let an = It([1, 0.95, 0.86], [1, 0.84, 0.76], phase);
    for (let mist of this.mists) {
      let far = mist.def.far,
        w = this.view.w,
        h = this.view.h,
        cloud = far
          ? {
              x: -w * 0.2 - dir.pointer.x * w * 0.01,
              y: h * (aj.portrait ? 0.22 : 0.36),
              w: w * 1.4,
              h: h * 0.42,
            }
          : {
              x: -w * 0.2 - dir.pointer.x * w * 0.025,
              y: aj.group.y + aj.group.h * 0.72,
              w: w * 1.4,
              h: Math.max(h * 0.34, aj.group.h * 0.4),
            };
      ak(mist, cloud);
      mist.u.uTime.value = ag;
      mist.u.uColor.value.set(...an);
    }
    aj.heroes.forEach((heroe, index) => {
      let heroe2 = dir.heroes[index],
        ay = this.heroTex.get(heroe.key),
        heroSlot = this.heroSlots[index],
        glowSlot = this.glowSlots[index],
        aB = this.titleTex.get(heroe.key),
        titleSlot = this.titleSlots[index],
        visible = !!(ay && heroe2.enter > 0);
      heroSlot.mesh.visible = visible;
      glowSlot.mesh.visible = visible;
      titleSlot.mesh.visible = false;
      if (!visible) {
        return;
      }
      let aE = PortalMain.look(heroe2, false),
        aF = Ie(this.view, heroe, dir.pointer),
        aG = heroe.h * aE.scale,
        aH = heroe.w * aE.scale,
        aI = heroe.x + heroe.w / 2 + aF.x + aE.dx * aH,
        aJ = Math.sin(ag * 1.25 + index) * 0.004,
        aK = heroe.y + heroe.h + aF.y - aG * (1 + aJ) + Math.sin(ag * 0.7 + index) * aG * 0.004;
      heroSlot.u.uRect.value.set(aI - aH / 2, aK, aH, aG * (1 + aJ));
      heroSlot.u.uMap.value = ay.tex;
      heroSlot.u.uAlpha.value = aE.alpha;
      heroSlot.u.uBlur.value = aE.blur;
      heroSlot.u.uTexel.value.set(1 / ay.w, 1 / ay.h);
      heroSlot.u.uLight.value.set(aj.portrait ? 0.4 : 0.75, 0.8);
      let aL = co[heroe.key];
      heroSlot.u.uRim.value
        .set(aL.rim[0], aL.rim[1], aL.rim[2])
        .multiplyScalar(heroe.favorite ? VALUE_1_3 : 1);
      glowSlot.u.uRect.value.set(
        heroe.glow.x + aF.x,
        heroe.glow.y + aF.y,
        heroe.glow.w,
        heroe.glow.h,
      );
      glowSlot.u.uColor.value.set(...aL.glow);
      glowSlot.u.uPower.value =
        aE.alpha *
        (0.22 + 0.05 * Math.sin(ag * 1.1 + index) + 0.2 * dir.burst) *
        (heroe.favorite ? 1.3 : 1);
      if (aB && heroe.title && dir.titles[index].enter > 0) {
        let aM = PortalMain.look(dir.titles[index], true),
          aN = heroe.title.w / aB.aspect;
        titleSlot.mesh.visible = true;
        titleSlot.u.uRect.value.set(
          heroe.title.x + aF.x,
          heroe.title.y + heroe.title.h - aN + aF.y,
          heroe.title.w,
          aN,
        );
        titleSlot.u.uMap.value = aB.tex;
        titleSlot.u.uAlpha.value = aM.alpha;
        titleSlot.u.uReveal.value = aM.reveal;
        titleSlot.u.uTime.value = ag;
      }
    });
    if (this.cloud) {
      ak(this.cloud, aj.cloud);
      this.cloud.u.uTime.value = ag;
      this.cloud.u.uAlpha.value = (aj.portrait ? 0.32 : 0.5) * (1 - ah.fade);
      this.cloud.u.uTint.value.set(...It([1, 0.97, 0.9], [1, 0.86, 0.78], phase));
    }
    for (let av of [this.petals, this.motes]) {
      if (av) {
        av.clock += ad * (1 + 2.6 * dir.burst);
        av.u.uTime.value = av.clock;
        av.u.uPointer.value.set(dir.pointer.x, dir.pointer.y);
        av.u.uFade.value = 1 - ah.fade;
      }
    }
    let ap = this.shade.u;
    ap.uFade.value = ah.fade;
    ap.uFlash.value = Math.min(0.55, dir.burst * 0.6);
    ap.uVignette.value = 0.4 + 0.12 * phase;
    this.shade.u.uRect.value.set(0, 0, this.view.w, this.view.h);
    this.renderer.render(this.scene, this.camera);
    this.frames++;
  }
  dispose() {
    for (let disposable of this.disposables) {
      if (disposable && typeof disposable.dispose == "function") {
        disposable.dispose();
      }
    }
    this.disposables = [];
    this.renderer.dispose();
    if (typeof this.renderer.forceContextLoss == "function") {
      this.renderer.forceContextLoss();
    }
  }
};
export { Scene };
