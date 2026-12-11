import "./2-fragment-shader.js";
import {
  fragmentShader,
  fragmentShader2,
  fragmentShader3,
  vertexShader,
  vertexShader2,
} from "./1-vertex-shader.js";
import {
  J,
  LABELS2,
  LABELS3,
  Qt,
  Re,
  VALUE_0_8,
  VALUE_10,
  VALUE_10000,
  VALUE_1300,
  VALUE_1700,
  VALUE_2600,
  VALUE_30,
  VALUE_4000,
  VALUE_45,
  VALUE_9,
  VALUE_900,
  Vs,
  ae,
  ee,
  font,
  font2,
  fragmentShader10,
  fragmentShader11,
  fragmentShader12,
  fragmentShader13,
  fragmentShader14,
  fragmentShader4,
  fragmentShader5,
  fragmentShader6,
  fragmentShader7,
  fragmentShader8,
  fragmentShader9,
  getLookFrom,
  getLookTo,
  se,
  value08,
} from "./2-fragment-shader.js";
var Scene = class {
  constructor(three, canvas, opts) {
    this.T = three;
    this.opts = opts;
    this.q = { ...opts.quality };
    this.art = opts.art;
    this.disposed = false;
    this.step = "login";
    this.world = ee.login.world;
    this.time = 0;
    this.lastMs = 0;
    this.nowMs = 0;
    this.drift = 0;
    this.stepTime = 0;
    this.pointer = { x: 0, y: 0 };
    this.tilt = { x: 0, y: 0 };
    this.sway = { x: 0, y: 0 };
    this.view = { w: 1, h: 1 };
    this.dirty = true;
    this.settleUntil = 0;
    this.frames = 0;
    this.textures = [];
    this.disposables = [];
    this.plates = [];
    this.selectedId = 0;
    this.platesK = 0;
    this.exitK = 0;
    this.trans = null;
    this.views = {};
    this.viewTween = null;
    this.look = getLookTo("login");
    this.lookFrom = getLookFrom(this.look);
    this.lookTo = getLookTo("login");
    this.lookK = 1;
    this.lookMs = VALUE_1700;
    this.feature = (opts.feature && opts.feature.length ? opts.feature : ["gumu"]).slice();
    this.featureIdx = 0;
    this.featureT = 0;
    this.fig = { key: "", k: 0, stand: 0, burst: 99 };
    this.noticeShown = false;
    this.bodyTex = new Map();
    this.wenziTex = new Map();
    this.flagTex = null;
    this.renderer = new three.WebGLRenderer({
      canvas: canvas,
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(this.q.pixelRatio);
    let capabilities = this.renderer.capabilities;
    this.aniso =
      capabilities && typeof capabilities.getMaxAnisotropy == "function"
        ? Math.max(1, Math.min(8, capabilities.getMaxAnisotropy()))
        : 1;
    if ("outputColorSpace" in this.renderer && three.LinearSRGBColorSpace) {
      this.renderer.outputColorSpace = three.LinearSRGBColorSpace;
    }
    this.renderer.setClearColor(new three.Color(329741), 1);
    this.bg = new three.Scene();
    this.fg = new three.Scene();
    this.flat = new three.OrthographicCamera(-1, 1, 1, -1, 0, 10);
    this.flat.position.set(0, 0, 5);
    this.camera = new three.PerspectiveCamera(VALUE_45, 1, 0.1, 200);
    this.camera.position.set(0, 0, VALUE_10);
    this.loader = new three.TextureLoader();
    this.raycaster = new three.Raycaster();
    this.build();
    if (this.q.post) {
      this.buildPost();
    }
  }
  track(aJ) {
    this.disposables.push(aJ);
    return aJ;
  }
  texture(url, aK, generateMipmaps = true, aM = null) {
    let aN = this.T,
      aO = this.loader.load(
        url,
        () => {
          aO.userData = { ...(aO.userData || {}), ready: true };
          this.dirty = true;
          if (aK) {
            aK(aO);
          }
        },
        undefined,
        aM ? (aP) => aM(aP) : undefined,
      );
    aO.magFilter = aN.LinearFilter;
    aO.generateMipmaps = generateMipmaps;
    aO.minFilter = generateMipmaps ? aN.LinearMipmapLinearFilter : aN.LinearFilter;
    aO.anisotropy = generateMipmaps ? this.aniso : 1;
    this.textures.push(aO);
    return aO;
  }
  shader(fragmentShader, uniforms, aL = {}, vertexShader2 = vertexShader) {
    let aN = this.T;
    return this.track(
      new aN.ShaderMaterial({
        vertexShader: vertexShader2,
        fragmentShader: fragmentShader,
        uniforms: uniforms,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        ...aL,
      }),
    );
  }
  quad(aJ, aK, renderOrder, aM = 2, aN = 2) {
    let aO = this.T,
      aP = new aO.Mesh(this.track(new aO.PlaneGeometry(aM, aN)), aK);
    aP.renderOrder = renderOrder;
    aP.frustumCulled = false;
    aJ.add(aP);
    return aP;
  }
  build() {
    let aJ = this.T,
      aK = (aP) => new aJ.Vector3(aP[0], aP[1], aP[2]);
    this.worlds = {};
    LABELS3.forEach((key, index) => {
      let world = this.art.worlds[key],
        getNear = (aU, aV, renderOrder) =>
          this.quad(
            this.bg,
            this.shader(fragmentShader, {
              uMap: { value: null },
              uCrop: { value: new aJ.Vector4(0, 0, 1, 1) },
              uView: { value: new aJ.Vector4(0.5, 0.5, 1, 1) },
              uPar: { value: new aJ.Vector2(0, 0) },
              uWrap: { value: world.wrap ? 1 : 0 },
              uAlpha: { value: 0 },
              uTint: { value: aK(aV) },
              uTime: { value: 0 },
              uWater: { value: new aJ.Vector4(0, 0, 0, 0) },
              uBoat: { value: new aJ.Vector4(0, 0, 0, 0) },
              uFade: { value: aU },
              uStamp: { value: null },
              uStampRect: { value: new aJ.Vector4(0, 0, 0, 0) },
              uStampPx: { value: new aJ.Vector2(1, 1) },
              uStampOn: { value: 0 },
              uStampBlend: { value: 1 },
            }),
            renderOrder,
          ),
        record = {
          key: key,
          art: world,
          tex: null,
          ready: false,
          mesh: getNear(0, [1, 1, 1], index * 2),
          near: null,
          alpha: 0,
        };
      if (key === "snow") {
        record.near = getNear(0.45, [0.36, 0.44, 0.53], index * 2 + 1);
      }
      record.mesh.visible = false;
      if (record.near) {
        record.near.visible = false;
      }
      this.worlds[key] = record;
    });
    let getBeam = (aP, renderOrder, world, aS, size, power) => {
      let mesh = this.quad(
        this.bg,
        this.shader(
          fragmentShader3,
          {
            uColor: { value: new aJ.Color(aP) },
            uPower: { value: 1 },
            uSquash: { value: 1 },
            uRing: { value: 0 },
          },
          { blending: aJ.AdditiveBlending },
        ),
        renderOrder,
        1,
        1,
      );
      mesh.visible = false;
      return { mesh: mesh, world: world, at: aS, size: size, power: power };
    };
    this.fire = getBeam(
      16747050,
      7,
      "snow",
      "fire",
      0.16,
      (aP) => 0.75 + 0.25 * Math.sin(aP * 11) * Math.sin(aP * 7.3 + 1.3),
    );
    this.beam = getBeam(5814527, 7, "snow", "beam", 0.3, (aP) => 0.55 + 0.2 * Math.sin(aP * 1.4));
    this.glows = [
      this.fire,
      this.beam,
      getBeam(16765578, 7, "temple", "sun", 0.5, (aP) => 0.2 + 0.05 * Math.sin(aP * 0.7)),
      getBeam(16760944, 7, "river", "sun", 0.4, (aP) => 0.12 + 0.04 * Math.sin(aP * 0.6 + 1)),
    ];
    let getVeil = (aP, renderOrder, aR, band) => {
      let aT = this.quad(
        this.bg,
        this.shader(fragmentShader2, {
          uTime: { value: 0 },
          uSeed: { value: aP },
          uAlpha: { value: 0 },
          uLit: { value: aK([1, 1, 1]) },
          uShade: { value: aK([0.4, 0.4, 0.45]) },
          uPan: { value: new aJ.Vector2(0, 0) },
          uScale: { value: aR },
          uDive: { value: 1 },
          uOct: { value: this.q.octaves },
          uCover: { value: 0 },
          uAspect: { value: new aJ.Vector2(1, 1) },
        }),
        renderOrder,
      );
      aT.userData = { band: band };
      return aT;
    };
    this.clouds = [getVeil(1.7, 6, 2.2, [0, 0.62])];
    if (this.q.fog > 1) {
      this.clouds.push(getVeil(5.3, 9, 3.1, [0, 0.4]));
    }
    this.veil = getVeil(9.1, 12, 2.6, [0, 1]);
    this.veil.material.uniforms.uCover.value = 1;
    this.veil.visible = false;
    this.embers = this.points(this.bg, this.q.embers, 4, 16752704, 30, aJ.AdditiveBlending, 8);
    this.motes = this.points(this.fg, this.q.motes, 2, 16765056, 70, aJ.AdditiveBlending, 0);
    this.snow = this.points(this.fg, this.q.snow, 0, 16777215, 40, aJ.NormalBlending, 20);
    this.petals = this.points(this.fg, this.q.petals, 1, 16752824, 120, aJ.NormalBlending, 21);
    this.figure = new aJ.Group();
    this.figure.visible = false;
    this.fg.add(this.figure);
    let record = { premultipliedAlpha: true },
      aO = (fragmentShader, uniforms, renderOrder, blending) => {
        let aT = new aJ.Mesh(
          this.track(new aJ.PlaneGeometry(1, 1)),
          this.shader(fragmentShader, uniforms, blending ? { blending: blending } : record),
        );
        aT.renderOrder = renderOrder;
        aT.frustumCulled = false;
        this.figure.add(aT);
        return aT;
      };
    this.flags = [0, 1].map((item) =>
      aO(
        fragmentShader7,
        {
          uMap: { value: null },
          uMap2: { value: null },
          uMix: { value: 0 },
          uAlpha: { value: 0 },
          uTint: { value: aK([0.82, 0.82, 0.86]) },
        },
        1,
      ),
    );
    this.ring = aO(
      fragmentShader3,
      {
        uColor: { value: new aJ.Color(16762992) },
        uPower: { value: 0 },
        uSquash: { value: 0.28 },
        uRing: { value: 1 },
      },
      2,
      aJ.AdditiveBlending,
    );
    this.standMesh = aO(
      fragmentShader6,
      { uMap: { value: null }, uAlpha: { value: 0 }, uTint: { value: aK([1, 1, 1]) } },
      3,
    );
    this.figureMesh = aO(
      fragmentShader5,
      {
        uMap: { value: null },
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uAlpha: { value: 1 },
        uSway: { value: this.q.animate ? 1 : 0 },
        uRim: { value: aK([1, 0.8, 0.5]) },
        uEdge: { value: aK([1, 0.7, 0.3]) },
        uLight: { value: new aJ.Vector2(0.7, 0.7) },
        uAura: { value: 0.35 },
      },
      4,
    );
    this.wenziMesh = aO(
      fragmentShader8,
      { uMap: { value: null }, uReveal: { value: 0 }, uAlpha: { value: 0 } },
      5,
    );
    this.sparkles = this.points(
      this.figure,
      this.q.sparkles,
      3,
      16769184,
      180,
      aJ.AdditiveBlending,
      6,
    );
    this.plateGroup = new aJ.Group();
    this.plateGroup.visible = false;
    this.fg.add(this.plateGroup);
    this.plateGeo = this.track(new aJ.PlaneGeometry(1, 1));
    this.plateGlow = new aJ.Mesh(
      this.track(new aJ.PlaneGeometry(1, 1)),
      this.shader(
        fragmentShader3,
        {
          uColor: { value: new aJ.Color(8378623) },
          uPower: { value: 0 },
          uSquash: { value: 0.42 },
          uRing: { value: 0 },
        },
        { blending: aJ.AdditiveBlending },
      ),
    );
    this.plateGlow.renderOrder = 7;
    this.plateGlow.frustumCulled = false;
    this.plateGroup.add(this.plateGlow);
  }
  points(figure, count, aL, aM, aN, blending, renderOrder) {
    let aQ = this.T;
    if (!(count > 0)) {
      return null;
    }
    let floats = new Float32Array(count * 3),
      floats2 = new Float32Array(count * 4),
      aT = 12345 + aL * 977,
      aU = () => {
        aT = (aT * 1664525 + 1013904223) >>> 0;
        return aT / 4294967296;
      };
    for (let index = 0; index < count; index++) {
      floats[index * 3] = (aU() * 2 - 1) * (aL === 4 ? 0.5 : 1);
      floats[index * 3 + 1] = (aU() * 2 - 1) * (aL === 4 ? 0.15 : 1);
      floats[index * 3 + 2] = aL === 4 ? 0 : aU() * 2 - 1;
      floats2.set([aU(), aU(), aU(), aU()], index * 4);
    }
    let aV = this.track(new aQ.BufferGeometry());
    aV.setAttribute("position", new aQ.BufferAttribute(floats, 3));
    aV.setAttribute("aSeed", new aQ.BufferAttribute(floats2, 4));
    let aW = this.shader(
        fragmentShader4,
        {
          uTime: { value: 0 },
          uBox: { value: new aQ.Vector3(1, 1, 1) },
          uMode: { value: aL },
          uSize: { value: aN },
          uScale: { value: 1 },
          uBurst: { value: 99 },
          uColor: { value: new aQ.Color(aM) },
          uAlpha: { value: aL === 3 ? 1 : 0 },
        },
        { blending: blending },
        vertexShader2,
      ),
      aX = new aQ.Points(aV, aW);
    aX.frustumCulled = false;
    aX.renderOrder = renderOrder;
    aX.userData = { count: count, mode: aL };
    figure.add(aX);
    return aX;
  }
  buildPost() {
    let aJ = this.T,
      aK = () => new aJ.WebGLRenderTarget(4, 4, { depthBuffer: false, stencilBuffer: false });
    this.rt = { a: aK(), b: aK(), q1: aK(), q2: aK(), q3: aK() };
    let aL = (fragmentShader, uniforms) =>
      new aJ.ShaderMaterial({
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
        uniforms: uniforms,
        depthWrite: false,
        depthTest: false,
      });
    this.pp = {
      blur: aL(fragmentShader11, { uMap: { value: null }, uDir: { value: new aJ.Vector2(0, 0) } }),
      dof: aL(fragmentShader13, {
        uSharp: { value: null },
        uSoft: { value: null },
        uBlur: { value: 0 },
      }),
      bright: aL(fragmentShader10, {
        uMap: { value: null },
        uTexel: { value: new aJ.Vector2(0, 0) },
        uThreshold: { value: 0.78 },
      }),
      rays: aL(fragmentShader12, {
        uMap: { value: null },
        uLight: { value: new aJ.Vector2(0.5, 0.8) },
        uSamples: { value: this.q.raySamples || 24 },
        uDensity: { value: 0.85 },
        uDecay: { value: 0.955 },
        uWeight: { value: 0.045 },
      }),
      final: aL(fragmentShader14, {
        uScene: { value: null },
        uBloom: { value: null },
        uRays: { value: null },
        uBloomK: { value: 0 },
        uRaysK: { value: 0 },
        uRayColor: { value: new aJ.Vector3(1, 1, 1) },
        uGain: { value: new aJ.Vector3(1, 1, 1) },
        uLift: { value: new aJ.Vector3(0, 0, 0) },
        uDim: { value: 0 },
        uVig: { value: 0.6 },
        uFlash: { value: 0 },
        uGrain: { value: this.q.tier === "high" ? 0.012 : 0.008 },
        uTime: { value: 0 },
        uAspect: { value: 1 },
        uTexel: { value: new aJ.Vector2(0, 0) },
        uSharp: { value: this.q.tier === "high" ? 0.35 : 0.25 },
      }),
    };
    this.post = new aJ.Scene();
    this.postQuad = new aJ.Mesh(new aJ.PlaneGeometry(2, 2), this.pp.final);
    this.postQuad.frustumCulled = false;
    this.post.add(this.postQuad);
    this.sizePost();
  }
  sizePost() {
    if (!this.rt) {
      return;
    }
    let w = Math.max(1, Math.round(this.view.w * this.q.pixelRatio)),
      h = Math.max(1, Math.round(this.view.h * this.q.pixelRatio));
    this.rt.a.setSize(w, h);
    this.rt.b.setSize(w, h);
    let w2 = Math.max(1, Math.round(w / 4)),
      h2 = Math.max(1, Math.round(h / 4));
    for (let aN of [this.rt.q1, this.rt.q2, this.rt.q3]) {
      aN.setSize(w2, h2);
    }
    this.postSize = { w: w, h: h, qw: w2, qh: h2 };
  }
  disposePost() {
    if (this.rt) {
      for (let aJ of Object.values(this.rt)) {
        aJ.dispose();
      }
      for (let aK of Object.values(this.pp)) {
        aK.dispose();
      }
      this.postQuad.geometry.dispose();
      this.rt = null;
      this.pp = null;
      this.post = null;
    }
  }
  loadWorld(world) {
    let world2 = this.worlds[world];
    if (world2.tex) {
      return;
    }
    let lite = this.q.lite && world2.art.lite ? world2.art.lite : null;
    world2.url = lite ? lite.url : world2.art.url;
    let erase = !lite && world2.art.notice ? world2.art.erase : null,
      aN = erase ? 2 : 1,
      aO = () => {
        if (!(--aN > 0)) {
          world2.ready = true;
          for (let world of LABELS3) {
            this.loadWorld(world);
          }
        }
      };
    world2.tex = this.texture(world2.url, aO);
    if (erase) {
      let uniforms = world2.mesh.material.uniforms;
      uniforms.uStamp.value = this.texture(erase.url, aO, false, () => {
        uniforms.uStampOn.value = 0;
        aO();
      });
      uniforms.uStampRect.value.set(
        erase.x / world2.art.w,
        erase.y / world2.art.h,
        erase.w / world2.art.w,
        erase.h / world2.art.h,
      );
      uniforms.uStampPx.value.set(erase.w, erase.h);
      uniforms.uStampBlend.value = erase.blend || 1;
      uniforms.uStampOn.value = 1;
    }
    if (world2.art.wrap) {
      world2.tex.wrapS = this.T.RepeatWrapping;
    }
    world2.tex.wrapT = this.T.ClampToEdgeWrapping;
    world2.mesh.material.uniforms.uMap.value = world2.tex;
    if (world2.near) {
      world2.near.material.uniforms.uMap.value = world2.tex;
    }
  }
  partyTexture(key) {
    if (!this.bodyTex.has(key)) {
      this.bodyTex.set(key, this.texture(this.opts.bodyArt(key)));
      if (this.opts.wenziArt) {
        this.wenziTex.set(key, this.texture(this.opts.wenziArt(key)));
      }
    }
    return this.bodyTex.get(key);
  }
  loadFlags() {
    if (this.flagTex || !this.opts.flagFrame || !this.art.flags) {
      return;
    }
    let flags = this.art.flags,
      aK = this.q.animate && this.q.tier !== "low" ? Math.floor(flags.frames / flags.every) : 1;
    this.flagTex = [];
    for (let index = 0; index < aK; index++) {
      this.flagTex.push(this.texture(this.opts.flagFrame(0, 1 + index * flags.every), null, false));
    }
    if (!this.standTex) {
      this.standTex = this.texture(this.art.stand.url);
      this.standMesh.material.uniforms.uMap.value = this.standTex;
    }
  }
  extent(value08) {
    let halfH = Math.tan((VALUE_45 * Math.PI) / 360) * (VALUE_10 - value08);
    return { halfW: halfH * (this.view.w / this.view.h), halfH: halfH };
  }
  get portrait() {
    return this.view.h > this.view.w;
  }
  resize(w, h) {
    this.view = { w: Math.max(1, w), h: Math.max(1, h) };
    this.renderer.setSize(this.view.w, this.view.h, false);
    this.camera.aspect = this.view.w / this.view.h;
    this.camera.updateProjectionMatrix();
    this.sizePost();
    let aL = this.view.w / this.view.h;
    for (let aO of [...this.clouds, this.veil]) {
      let [first, second] = aO.userData.band;
      aO.scale.set(1, second - first, 1);
      aO.position.y = -1 + (first + second);
      aO.material.uniforms.uAspect.value.set(aL, second - first);
    }
    let aM = (this.view.h / 600) * this.q.pixelRatio;
    for (let aR of [this.snow, this.petals, this.motes, this.sparkles, this.embers]) {
      if (aR) {
        aR.material.uniforms.uScale.value = aM;
      }
    }
    let aN = (aS, value08, aU) => {
      if (aS) {
        let aV = this.extent(value08);
        aS.position.z = value08;
        aS.material.uniforms.uBox.value.set(aV.halfW * 1.25, aV.halfH * 1.2, aU);
      }
    };
    aN(this.snow, 1, 4);
    aN(this.petals, 0, 3);
    aN(this.motes, -3, 3);
    this.layoutPlates();
    this.layoutFigure();
    this.dirty = true;
  }
  layoutFigure() {
    let aJ = this.extent(value08),
      size,
      x,
      feet;
    if (this.portrait) {
      size = Math.min(aJ.halfW * 2 * 1.25, aJ.halfH * 1.3);
      x = 0;
      feet = aJ.halfH * 0.95 - size * 0.08 - size * (this.art.figure.feet - 0.08);
    } else {
      size = Math.min(aJ.halfH * 1.62, (630 * 2 * aJ.halfH) / this.view.h);
      x = -aJ.halfW * 0.6;
      feet = -aJ.halfH * 0.72;
    }
    this.figLayout = { size: size, x: x, feet: feet };
    this.figure.position.set(x, feet, value08);
    let figure = this.art.figure;
    this.figureMesh.scale.set(size, size, 1);
    this.figureMesh.position.set(0, size * (figure.feet - 0.5), 0);
    let stand = this.art.stand,
      aP = size * 0.95;
    this.standMesh.scale.set(aP, aP, 1);
    this.standMesh.position.set(0, aP * (stand.top - 0.5) - aP * 0.03, -0.01);
    this.ring.scale.set(aP * 0.9, aP * 0.9, 1);
    this.ring.position.set(0, -aP * 0.02, -0.02);
    let aQ = size * 0.2;
    this.wenziMesh.scale.set(aQ * (35 / 90), aQ, 1);
    this.wenziMesh.position.set(-size * 0.26, size * 0.62, 0.01);
    let flags = this.art.flags || { w: 107, h: 120 },
      aS = size * 0.34;
    this.flags.forEach((flag, index) => {
      flag.scale.set((index ? -1 : 1) * aS * (flags.w / flags.h), aS, 1);
      flag.position.set((index ? 1 : -1) * size * 0.3, aS * 0.5 + size * 0.04, -0.3);
      flag.visible = !this.portrait;
    });
    if (this.sparkles) {
      this.sparkles.scale.set(size * 0.75, size * 0.75, size * 0.75);
      this.sparkles.position.set(0, size * 0.42, 0.1);
    }
  }
  degrade() {
    if (this.q.pixelRatio > 1) {
      this.setPixelRatio(Math.max(1, this.q.pixelRatio - 0.25));
      return "pixelRatio";
    }
    if (this.q.dof) {
      this.q.dof = false;
      return "dof";
    }
    let aJ = [this.snow, this.petals, this.motes, this.sparkles, this.embers].filter(Boolean);
    if (aJ.reduce((total, aL) => total + aL.userData.count, 0) > 160) {
      for (let aK of aJ) {
        aK.userData.count = Math.max(8, Math.floor(aK.userData.count / 2));
        aK.geometry.setDrawRange(0, aK.userData.count);
      }
      return "particles";
    }
    if (this.q.rays) {
      this.q.rays = false;
      return "rays";
    }
    if (this.q.post) {
      this.q.post = false;
      this.q.bloom = false;
      this.disposePost();
      return "bloom";
    }
    if (this.clouds.length > 1) {
      let cloud = this.clouds.pop();
      this.bg.remove(cloud);
      return "fog";
    }
    return this.q.touch && this.q.pixelRatio > 0.75 ? (this.setPixelRatio(0.75), "pixelRatio") : "";
  }
  setPixelRatio(pixelRatio) {
    this.q.pixelRatio = pixelRatio;
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(this.view.w, this.view.h, false);
    this.sizePost();
    this.resize(this.view.w, this.view.h);
  }
  setPointer(aJ, aK) {
    this.pointer = { x: ae(aJ, -1, 1), y: ae(aK, -1, 1) };
  }
  setTilt(aJ, aK) {
    this.tilt = { x: ae(aJ, -1, 1), y: ae(aK, -1, 1) };
  }
  setFeature(feature) {
    if (Array.isArray(feature) && feature.length > 0) {
      this.feature = feature.slice();
      this.featureIdx = 0;
      this.featureT = 0;
    }
  }
  shotView(step) {
    let aK = ee[step],
      world = this.art.worlds[aK.world],
      focusTall = this.portrait ? world.focusTall : world.focus,
      x = focusTall.x;
    if (step === "servers" && world.beam) {
      let aO = this.fraction(world, aK.zoom);
      x = world.beam.x / world.w - this.drift + (0.5 - (this.portrait ? 0.5 : 0.3)) * aO.fx;
    }
    return { cx: x, cy: focusTall.y, zoom: aK.zoom };
  }
  setStep(step) {
    if (!ee[step] || this.step === step) {
      return;
    }
    let step2 = this.step;
    this.step = step;
    this.stepTime = 0;
    let world = ee[step].world,
      to = this.shotView(step),
      VALUE_17002 = world !== this.world ? (this.q.animate ? VALUE_2600 : VALUE_900) : VALUE_1700;
    this.lookFrom = getLookFrom(this.look);
    this.lookTo = getLookTo(step);
    this.lookK = 0;
    this.lookMs = VALUE_17002;
    if (world !== this.world) {
      this.views[world] = { ...to };
      this.viewTween = null;
      this.trans = { from: this.world, to: world, p: 0, ms: VALUE_17002, wait: 0 };
      this.world = world;
      this.loadWorld(world);
    } else {
      let view = this.views[world] || to;
      this.viewTween = { world: world, from: { ...view }, to: to, k: 0, ms: VALUE_1700 };
    }
    if (step === "loading" && step2 === "servers") {
      this.exitK = 0.0001;
    }
    if (step === "servers") {
      this.exitK = 0;
      this.platesK = 0;
    }
    this.settle(VALUE_17002 + 600);
  }
  settle(aJ) {
    this.settleUntil = Math.max(this.settleUntil, Math.max(this.lastMs, this.nowMs) + aJ);
    this.dirty = true;
  }
  needsFrame(nowMs) {
    this.nowMs = nowMs;
    return this.q.animate || this.dirty || !!this.trans || nowMs < this.settleUntil;
  }
  setServers(servers, selectedId) {
    let aL = this.T;
    for (let plate of this.plates) {
      this.plateGroup.remove(plate.mesh);
      plate.tex.dispose();
      plate.mesh.material.dispose();
    }
    this.plates = [];
    let createCanvas =
      this.opts.createCanvas ||
      ((width, height) => {
        let canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        return canvas;
      });
    for (let server of servers.slice(0, VALUE_9)) {
      let aP = this.q.pixelRatio > 1.25 ? 3 : 2,
        canvas = createCanvas(this.art.plate.w * aP, this.art.plate.h * aP),
        aR = new aL.CanvasTexture(canvas);
      aR.minFilter = aL.LinearFilter;
      aR.generateMipmaps = false;
      let aS = new aL.ShaderMaterial({
          vertexShader: vertexShader,
          fragmentShader: fragmentShader9,
          transparent: true,
          depthWrite: false,
          depthTest: false,
          premultipliedAlpha: true,
          uniforms: {
            uMap: { value: aR },
            uAlpha: { value: 0 },
            uSel: { value: 0 },
            uTime: { value: 0 },
            uFlash: { value: 0 },
          },
        }),
        mesh = new aL.Mesh(this.plateGeo, aS);
      mesh.renderOrder = 8;
      mesh.frustumCulled = false;
      mesh.userData = { serverId: server.id };
      this.plateGroup.add(mesh);
      let plate = { id: server.id, mesh: mesh, tex: aR, canvas: canvas, data: server, k: 0 };
      this.plates.push(plate);
      this.paintPlate(plate, false);
    }
    this.selectedId = selectedId;
    if (this.opts.plates !== false) {
      this.loadPlateArt();
    }
    this.layoutPlates();
    this.settle(1200);
  }
  loadPlateArt() {
    if (this.plateArt || this.plateArtPending) {
      return;
    }
    let loadImage =
      this.opts.loadImage ||
      ((src) =>
        new Promise((resolve, reject) => {
          let image = new Image();
          image.crossOrigin = "anonymous";
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error("không nạp được " + src));
          image.src = src;
        }));
    this.plateArtPending = true;
    Promise.all([loadImage(this.art.plate.up), loadImage(this.art.plate.down)])
      .then(([first, down]) => {
        if (!this.disposed) {
          this.plateArt = { up: first, down: down };
          for (let plate of this.plates) {
            this.paintPlate(plate, plate.id === this.selectedId);
          }
          this.dirty = true;
        }
      })
      .catch(() => {
        this.plateArtPending = false;
      });
  }
  paintPlate(plate, painted) {
    let context = plate.canvas.getContext && plate.canvas.getContext("2d");
    if (!context) {
      return;
    }
    let width = plate.canvas.width,
      height = plate.canvas.height;
    context.clearRect(0, 0, width, height);
    if (this.plateArt) {
      context.drawImage(painted ? this.plateArt.down : this.plateArt.up, 0, 0, width, height);
    }
    context.save();
    let aO = width / this.art.plate.w;
    context.scale(aO, aO);
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.shadowColor = "#000e07";
    context.shadowBlur = 3;
    context.font = font;
    context.fillStyle = plate.data.color;
    context.fillText(
      plate.data.name + "（" + plate.data.status + "）",
      this.art.plate.w / 2,
      plate.data.sub ? 17 : 22,
      this.art.plate.w - 16,
    );
    if (plate.data.sub) {
      context.font = font2;
      context.fillStyle = "#ffffff";
      context.fillText(plate.data.sub, this.art.plate.w / 2, 34, this.art.plate.w - 16);
    }
    context.restore();
    plate.painted = painted;
    plate.tex.needsUpdate = true;
  }
  layoutPlates() {
    let plateCount = this.plates.length;
    if (plateCount === 0) {
      return;
    }
    let aK = this.extent(VALUE_0_8),
      aL = this.art.plate.h / this.art.plate.w,
      aM = aK.halfH * 2 * 0.72,
      aN = aK.halfW * 0.35,
      aO = plateCount > 1 ? Math.min(aM / (plateCount - 1), aN * aL * 1.25) : 0,
      h = Math.min(aN * aL, plateCount > 1 ? aO / 0.95 : aN * aL),
      w = h / aL,
      aR = aK.halfW * 0.63 + (0.6 * 0.35 * (VALUE_0_8 + 1.2 + 20)) / (VALUE_10 + 20);
    this.plates.forEach((plate, index) => {
      let aU = index - (plateCount - 1) / 2,
        aV = plateCount > 1 ? (aU / (plateCount - 1)) * 1.2 : 0;
      plate.w = w;
      plate.h = h;
      plate.home = {
        x: aR - (1 - Math.cos(aV)) * aK.halfW * 0.25,
        y: -aU * aO,
        z: VALUE_0_8 - (1 - Math.cos(aV)) * 2,
        ry: -aV * 0.45,
      };
    });
  }
  get plateBox() {
    if (
      this.step !== "servers" ||
      this.portrait ||
      this.plates.length === 0 ||
      this.opts.plates === false
    ) {
      return null;
    }
    let aJ = VALUE_0_8 + 1.2,
      aK = null,
      aL = this.camera.clone(),
      vector3 = this.T.Vector3;
    for (let [first, second] of [
      [0, 0],
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ]) {
      aL.position.set(first * 0.6 * 0.35, second * 0.6 * 0.25, VALUE_10);
      aL.lookAt(0, 0, -20);
      aL.updateMatrixWorld(true);
      for (let plate of this.plates) {
        let aR = (plate.w * 1.18) / 2,
          aS = (plate.h * 1.18) / 2;
        for (let [first, second] of [
          [-aR, -aS],
          [aR, -aS],
          [-aR, aS],
          [aR, aS],
        ]) {
          let aV = new vector3(plate.home.x + first, plate.home.y + second, aJ).project(aL),
            aW = (0.5 + aV.x / 2) * this.view.w,
            aX = (0.5 - aV.y / 2) * this.view.h;
          aK = aK
            ? {
                left: Math.min(aK.left, aW),
                right: Math.max(aK.right, aW),
                top: Math.min(aK.top, aX),
                bottom: Math.max(aK.bottom, aX),
              }
            : { left: aW, right: aW, top: aX, bottom: aX };
        }
      }
    }
    let aN = 12;
    return { left: aK.left - aN, right: aK.right + aN, top: aK.top - aN, bottom: aK.bottom + aN };
  }
  select(selectedId) {
    if (this.selectedId !== selectedId) {
      this.selectedId = selectedId;
      for (let plate of this.plates) {
        if (plate.painted !== (plate.id === selectedId)) {
          this.paintPlate(plate, plate.id === selectedId);
        }
      }
      this.settle(1500);
    }
  }
  pick(aJ, aK) {
    if (this.step !== "servers" || this.plates.length === 0 || this.portrait) {
      return 0;
    }
    this.raycaster.setFromCamera(new this.T.Vector2(aJ, aK), this.camera);
    let aL = this.raycaster.intersectObjects(
      this.plates.map((plate) => plate.mesh),
      false,
    );
    return (aL.length > 0 && aL[0].object.userData && aL[0].object.userData.serverId) || 0;
  }
  fraction(art, zoom) {
    let aL = art.crop[2] - art.crop[0],
      aM = art.crop[3] - art.crop[1],
      aN = aL / aM,
      aO = this.view.w / this.view.h,
      aP = 1,
      aQ = 1;
    if (aO > aN) {
      aQ = aN / aO;
    } else {
      aP = aO / aN;
    }
    return { fx: aP / zoom, fy: aQ / zoom };
  }
  placeWorld(world, aK, aL) {
    let art = world.art,
      view =
        this.views[world.key] ||
        this.shotView(LABELS2.find((item) => ee[item].world === world.key));
    this.views[world.key] = view;
    let zoom = Math.max(1.02, view.zoom * aK);
    if (this.q.animate) {
      zoom *= 1 + 0.012 * Math.sin(this.time * 0.15 + LABELS3.indexOf(world.key));
    }
    let aP = this.fraction(art, zoom),
      aQ = 0.012,
      aR = (aW, aX) => (aX / 2 + aQ >= 0.5 ? 0.5 : ae(aW, aX / 2 + aQ, 1 - aX / 2 - aQ)),
      aS = view.cx + (art.wrap ? this.drift : 0);
    aS = art.wrap ? aS - Math.floor(aS) : aR(aS, aP.fx);
    let aT = aR(view.cy, aP.fy),
      uniforms = world.mesh.material.uniforms,
      list = [
        art.crop[0] / art.w,
        art.crop[1] / art.h,
        (art.crop[2] - art.crop[0]) / art.w,
        (art.crop[3] - art.crop[1]) / art.h,
      ];
    uniforms.uCrop.value.set(list[0], list[1], list[2], list[3]);
    uniforms.uView.value.set(aS, aT, aP.fx, aP.fy);
    uniforms.uPar.value.set(-this.sway.x * 0.008, this.sway.y * 0.005);
    uniforms.uAlpha.value = aL;
    uniforms.uTime.value = this.time;
    if (art.water) {
      uniforms.uWater.value.set(art.water.y / art.h, Qt[world.key].water, 0, 0);
      uniforms.uBoat.value.set(art.boat.x0 / art.w, art.boat.x1 / art.w, art.boat.y0 / art.h, 0);
    }
    world.mesh.visible = aL > 0.001 && world.ready;
    if (world.near) {
      let uniforms = world.near.material.uniforms;
      world.near.scale.set(1, 0.55, 1);
      world.near.position.y = -1 + 0.55 - 0.06;
      uniforms.uCrop.value.set(0, 0.58, 1, 0.42);
      let aX = this.view.w / this.view.h / 0.55,
        aY = art.w / (art.h * 0.42);
      uniforms.uView.value.set((aS * 1.6 + 0.18) % 1, 0.5, aX / aY / (zoom * 0.77), 1);
      uniforms.uPar.value.set(-this.sway.x * 0.02, 0);
      uniforms.uAlpha.value = aL * 0.92;
      world.near.visible = world.mesh.visible;
    }
    return { cx: aS, cy: aT, fx: aP.fx, fy: aP.fy };
  }
  imageToScreen(world, x, y, record) {
    let art = world.art,
      aO = (x - art.crop[0]) / (art.crop[2] - art.crop[0]),
      aP = (y - art.crop[1]) / (art.crop[3] - art.crop[1]),
      aQ = aO - record.cx;
    if (art.wrap) {
      aQ -= Math.round(aQ);
    }
    return { x: aQ / record.fx + 0.5, y: (aP - record.cy) / record.fy + 0.5 };
  }
  frame(lastMs) {
    if (this.disposed) {
      return;
    }
    let aK = this.lastMs ? ae((lastMs - this.lastMs) / 1000, 0, 0.1) : 0;
    this.lastMs = lastMs;
    let aL = this.q.animate ? aK : 0,
      aM = 1 - Math.exp(-aK * 3);
    this.time += aL;
    this.drift += (aL * VALUE_30) / this.art.worlds.snow.w;
    this.stepTime += aK;
    this.loadWorld(this.world);
    let trans = this.trans,
      exitK = 1;
    if (trans) {
      let b0 = trans.p + (aK * 1000) / trans.ms;
      if (b0 >= 0.5 && trans.p <= 0.5 && !this.worlds[trans.to].ready && trans.wait < VALUE_4000) {
        trans.wait += aK * 1000;
        b0 = 0.5;
      }
      trans.p = Math.min(1, b0);
      exitK = trans.p;
      if (trans.p >= 1) {
        this.trans = null;
      }
    }
    this.lookK = Math.min(1, this.lookK + (aK * 1000) / this.lookMs);
    Vs(this.lookFrom, this.lookTo, Re(trans ? J(0.25, 0.75, exitK) : this.lookK), this.look);
    if (this.viewTween) {
      let viewTween = this.viewTween;
      viewTween.k = Math.min(1, viewTween.k + (aK * 1000) / viewTween.ms);
      let b2 = Re(viewTween.k);
      this.views[viewTween.world] = {
        cx: se(viewTween.from.cx, viewTween.to.cx, b2),
        cy: se(viewTween.from.cy, viewTween.to.cy, b2),
        zoom: se(viewTween.from.zoom, viewTween.to.zoom, b2),
      };
      if (viewTween.k >= 1) {
        this.viewTween = null;
      }
    }
    this.sway.x += ((this.pointer.x + this.tilt.x) * 0.6 - this.sway.x) * aM;
    this.sway.y += ((this.pointer.y + this.tilt.y) * 0.35 - this.sway.y) * aM;
    let aP = trans && this.q.animate ? 1 : 0,
      aQ = trans
        ? J(0.05, 0.42, exitK) * (1 - J(0.58, 0.97, exitK)) * (this.q.animate ? 1 : 0.6)
        : 0,
      aR = trans ? (exitK < 0.5 ? 1 - J(0.08, 0.36, exitK) : J(0.62, 0.92, exitK)) : 1,
      aS = null;
    for (let b3 of LABELS3) {
      let world = this.worlds[b3],
        b5 = 0,
        b6 = 1;
      if (trans && b3 === trans.from && b3 !== trans.to) {
        b5 = 1 - J(0.42, 0.58, exitK);
        b6 = 1 + aP * 0.55 * Math.pow(Math.min(1, exitK / 0.5), 2);
      } else {
        if (b3 === this.world) {
          b5 = trans ? J(0.42, 0.58, exitK) : 1;
          b6 =
            trans && exitK > 0.4
              ? 1 + aP * 0.4 * (1 - Re(ae((exitK - 0.4) / 0.6, 0, 1)))
              : trans
                ? 1 + aP * 0.4
                : 1;
        }
      }
      if (b3 === this.world && this.step === "loading") {
        b6 *= 1 + ee.loading.push * J(0, 1, this.stepTime / (ee.loading.pushMs / 1000));
      }
      if (b5 > 0) {
        let b7 = this.placeWorld(world, b6, b5);
        if (b3 === this.world) {
          aS = b7;
        }
      } else {
        world.mesh.visible = false;
        if (world.near) {
          world.near.visible = false;
        }
      }
    }
    if (!aS) {
      aS = this.placeWorld(this.worlds[this.world], 1, 0);
    }
    let world = this.worlds[this.world],
      aU = this.worldFx(trans, exitK);
    for (let glow of this.glows) {
      let world = this.worlds[glow.world],
        ba = world.mesh.visible ? world.mesh.material.uniforms.uAlpha.value : 0;
      glow.mesh.visible = ba > 0.01;
      if (!glow.mesh.visible) {
        continue;
      }
      let bb = world.mesh.material.uniforms.uView.value,
        screen = this.imageToScreen(world, world.art[glow.at].x, world.art[glow.at].y, {
          cx: bb.x,
          cy: bb.y,
          fx: bb.z,
          fy: bb.w,
        }),
        bd = (2 * glow.size) / bb.w;
      glow.mesh.scale.set(bd * (this.view.h / this.view.w), bd, 1);
      glow.mesh.position.set(screen.x * 2 - 1, 1 - screen.y * 2, 0);
      glow.mesh.material.uniforms.uPower.value = glow.power(this.time) * ba;
      glow.screen = screen;
    }
    let world2 = this.worlds[this.world],
      aW = world2.mesh.material.uniforms.uView.value,
      sun = this.imageToScreen(world2, world2.art.sun.x, world2.art.sun.y, {
        cx: aW.x,
        cy: aW.y,
        fx: aW.z,
        fy: aW.w,
      });
    this.sun = sun;
    for (let cloud of this.clouds) {
      let uniforms = cloud.material.uniforms;
      uniforms.uTime.value = this.time;
      uniforms.uAlpha.value = aU.clouds;
      uniforms.uLit.value.set(...this.look.lit);
      uniforms.uShade.value.set(...this.look.shade);
      uniforms.uPan.value.set(-this.sway.x * 0.15 + (world.art.wrap ? this.drift * 3 : 0), 0);
      uniforms.uOct.value = this.q.octaves;
    }
    this.veil.visible = aQ > 0.002;
    if (this.veil.visible) {
      let uniforms = this.veil.material.uniforms;
      uniforms.uTime.value = this.time;
      uniforms.uAlpha.value = aQ;
      uniforms.uDive.value = 1 + (trans ? exitK : 0) * 3.2 * (aP ? 1 : 0.2);
      uniforms.uLit.value.set(...this.look.lit.map((item) => item * 0.8));
      uniforms.uShade.value.set(
        ...this.look.shade.map((zoom, index) => se(zoom, this.look.lit[index], 0.3)),
      );
      uniforms.uOct.value = Math.min(this.q.octaves, 4);
    }
    if (this.embers) {
      let uniforms = this.embers.material.uniforms;
      uniforms.uTime.value = this.time;
      uniforms.uAlpha.value = aU.embers;
      this.embers.visible = aU.embers > 0.01 && this.fire.mesh.visible;
      if (this.embers.visible) {
        this.embers.position.set(this.fire.mesh.position.x, this.fire.mesh.position.y, 0);
        let bi = this.fire.mesh.scale.y * 0.35;
        this.embers.scale.set(bi * (this.view.h / this.view.w), bi, 1);
      }
    }
    let sine = trans && this.q.animate ? Math.sin(Math.PI * exitK) : 0;
    this.camera.fov = VALUE_45 - 13 * sine;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(this.sway.x * 0.35, this.sway.y * 0.25, VALUE_10 - 2.5 * sine);
    this.camera.lookAt(0, 0, -20);
    for (let [first, second, third] of [
      [this.petals, "petals", "petal"],
      [this.snow, "snow", null],
      [this.motes, "motes", "mote"],
    ]) {
      if (!first) {
        continue;
      }
      let uniforms = first.material.uniforms;
      uniforms.uTime.value = this.time;
      uniforms.uAlpha.value = aU[second];
      if (third) {
        uniforms.uColor.value.setRGB(...this.look[third]);
      }
      first.visible = aU[second] > 0.01;
    }
    let noticeShown = this.noticeOnScreen(trans);
    this.noticeWait = noticeShown === this.noticeShown ? 0 : (this.noticeWait || 0) + aK;
    if (this.noticeWait >= 0.4 || (!this.q.animate && noticeShown !== this.noticeShown)) {
      this.noticeShown = noticeShown;
      this.noticeWait = 0;
    }
    this.updateFigure(aK, aR);
    this.updatePlates(aK);
    this.render(aQ);
    this.frames++;
    this.dirty = false;
  }
  noticeOnScreen(trans) {
    let world = this.worlds[this.world],
      notice = world.art.erase ? null : world.art.notice;
    if (
      trans ||
      !notice ||
      !world.ready ||
      !world.mesh.visible ||
      this.look.blur > 0.15 ||
      this.look.dim > 0.15
    ) {
      return false;
    }
    let aM = world.mesh.material.uniforms.uView.value,
      record = { cx: aM.x, cy: aM.y, fx: aM.z, fy: aM.w },
      aO = this.imageToScreen(world, notice.x, notice.y, record),
      aP = this.imageToScreen(world, notice.x + notice.w, notice.y + notice.h, record);
    this.noticeBox = {
      left: aO.x * this.view.w,
      top: aO.y * this.view.h,
      right: aP.x * this.view.w,
      bottom: aP.y * this.view.h,
    };
    return (
      aO.x >= -0.01 &&
      aO.y >= -0.01 &&
      aP.x <= 1.01 &&
      aP.y <= 1.01 &&
      (aP.y - aO.y) * this.view.h >= 20
    );
  }
  worldFx(trans, exitK) {
    let aL = Qt[this.world];
    if (!trans) {
      return aL;
    }
    let aM = Qt[trans.from],
      aN = J(0.35, 0.65, exitK),
      record = {};
    for (let key of Object.keys(aL)) {
      record[key] = se(aM[key], aL[key], aN);
    }
    return record;
  }
  figureWant() {
    let aJ = ee[this.step];
    if (aJ.figure === "feature") {
      return this.feature[this.featureIdx % this.feature.length] || "";
    }
    if (aJ.figure === "server") {
      let plate = this.plates.find((plate) => plate.id === this.selectedId);
      return plate && plate.data.party ? plate.data.party : "";
    }
    return "";
  }
  updateFigure(aJ, aK) {
    let fig = this.fig;
    if (ee[this.step].figure === "feature" && this.q.animate && fig.k >= 1) {
      this.featureT += aJ * 1000;
      if (this.featureT >= VALUE_10000 && this.feature.length > 1) {
        this.featureT = 0;
        this.featureIdx = (this.featureIdx + 1) % this.feature.length;
      }
    }
    let key = this.figureWant();
    if (key !== fig.key) {
      fig.k = this.q.animate ? Math.max(0, fig.k - aJ / 0.7) : 0;
      if (fig.k <= 0 && ((fig.key = key), key)) {
        let aZ = this.partyTexture(key);
        this.figureMesh.material.uniforms.uMap.value = aZ;
        this.wenziMesh.material.uniforms.uMap.value = this.wenziTex.get(key) || null;
        this.loadFlags();
      }
    } else {
      if (key) {
        let b0 = this.bodyTex.get(key);
        if (b0 && b0.userData && b0.userData.ready) {
          if (fig.k <= 0) {
            fig.burst = 0;
          }
          fig.k = this.q.animate ? Math.min(1, fig.k + aJ / 1.1) : 1;
        }
      }
    }
    fig.burst += aJ;
    let aN = ee[this.step].figure && (key || fig.key) ? 1 : 0;
    fig.stand = this.q.animate ? fig.stand + (aN - fig.stand) * (1 - Math.exp(-aJ * 3)) : aN;
    let aO = Math.min(aK, 1),
      aP = Math.max(fig.stand, fig.k) * aO;
    this.figure.visible = aP > 0.01;
    if (!this.figure.visible) {
      return;
    }
    let max = Re(fig.k),
      look = this.look,
      uniforms = this.figureMesh.material.uniforms;
    uniforms.uTime.value = this.time;
    uniforms.uReveal.value = max;
    uniforms.uAlpha.value = aO;
    uniforms.uRim.value.set(...look.rim);
    uniforms.uEdge.value.set(...look.edge);
    let aT = this.portrait ? 0.5 : 0.22,
      aU = (this.sun ? this.sun.x : 0.8) - aT,
      aV = -((this.sun ? this.sun.y : 0.2) - 0.45),
      distance = Math.hypot(aU, aV) || 1;
    aU /= distance;
    aV /= distance;
    uniforms.uLight.value.set(aU, aV);
    this.figureMesh.visible = fig.key !== "" && uniforms.uMap.value !== null;
    let uniforms2 = this.standMesh.material.uniforms;
    uniforms2.uAlpha.value = fig.stand * aO;
    this.standMesh.visible = !!uniforms2.uMap.value;
    this.ring.material.uniforms.uPower.value =
      fig.stand * aO * (0.55 + 0.25 * Math.sin(this.time * 2.1));
    this.ring.material.uniforms.uColor.value.setRGB(...look.rim);
    let uniforms3 = this.wenziMesh.material.uniforms;
    uniforms3.uReveal.value = J(0.35, 1, fig.k);
    uniforms3.uAlpha.value = aO;
    this.wenziMesh.visible = !!uniforms3.uMap.value && fig.key !== "";
    for (let flag of this.flags) {
      flag.visible = !this.portrait && !!(this.flagTex && this.flagTex.length);
    }
    if (this.flagTex && this.flagTex.length) {
      let count = this.flagTex.length,
        b3 = (this.art.flags.fps || 30) / this.art.flags.every;
      this.flags.forEach((flag, index) => {
        let b6 = this.time * b3 + index * Math.floor(count / 2),
          b7 = Math.floor(b6) % count,
          uniforms = flag.material.uniforms;
        uniforms.uMap.value = this.flagTex[b7];
        uniforms.uMap2.value = this.flagTex[(b7 + 1) % count];
        uniforms.uMix.value = b6 - Math.floor(b6);
        uniforms.uAlpha.value = fig.stand * aO;
        uniforms.uTint.value.set(
          ...look.gain.map((item, index) => item * 0.75 + look.rim[index] * 0.12),
        );
      });
    }
    if (this.sparkles) {
      let uniforms = this.sparkles.material.uniforms;
      uniforms.uTime.value = this.time;
      uniforms.uBurst.value = fig.burst;
      uniforms.uAlpha.value = Math.max(max, fig.burst < 1.6 ? 1 : 0) * aO;
      uniforms.uColor.value.setRGB(...look.sparkle);
    }
  }
  updatePlates(aJ) {
    let aK = 1 - Math.exp(-aJ * 3),
      aL = this.step === "servers",
      trans = this.trans,
      aN = !trans || trans.p > 0.6,
      aO =
        aL && aN && !this.portrait && this.plates.length > 0 && this.opts.plates !== false ? 1 : 0;
    if (this.exitK > 0) {
      this.exitK = Math.min(1, this.exitK + (aJ * 1000) / VALUE_1300);
    } else {
      this.platesK = Math.min(1, Math.max(0, this.platesK + (aO ? aJ / 1.4 : -aJ / 0.6)));
    }
    let aP = this.exitK > 0 && this.exitK < 1;
    this.plateGroup.visible =
      this.plates.length > 0 &&
      this.opts.plates !== false &&
      !this.portrait &&
      (aP || this.platesK > 0.01);
    if (!this.plateGroup.visible) {
      this.plateGlow.material.uniforms.uPower.value = 0;
      return;
    }
    let aQ = Re(this.exitK),
      plateCount = this.plates.length,
      mesh = null;
    this.plates.forEach((plate, index) => {
      let aW = plate.id === this.selectedId ? 1 : 0;
      plate.k += (aW - plate.k) * aK;
      let aX =
          aP || this.exitK >= 1
            ? 1
            : Re(ae(this.platesK * 1.5 - (index / Math.max(1, plateCount)) * 0.5, 0, 1)),
        aY = this.q.animate ? Math.sin(this.time * 1.3 + index * 0.9) * 0.03 : 0,
        aZ = 1 + plate.k * 0.18,
        uniforms = plate.mesh.material.uniforms,
        x = plate.home.x,
        zoom = plate.home.y - (1 - aX) * 5 + aY,
        zoom2 = plate.home.z + plate.k * 1.2,
        b4 = aZ,
        b5 = aX * (0.72 + 0.28 * plate.k),
        b6 = 0;
      if (this.exitK > 0) {
        if (aW) {
          x = se(x, 0, aQ);
          zoom = se(zoom, 0.1, aQ);
          zoom2 = se(zoom2, VALUE_0_8 + 3.5, aQ);
          b4 = aZ * (1 + aQ * 0.25);
          b5 *= 1 - J(0.35, 0.8, this.exitK);
          b6 = aQ * 1.2;
        } else {
          zoom -= aQ * 6;
          b5 *= 1 - J(0, 0.6, this.exitK);
        }
      }
      plate.mesh.scale.set(plate.w * b4, plate.h * b4, 1);
      plate.mesh.position.set(x, zoom, zoom2);
      plate.mesh.rotation.y = plate.home.ry * (1 - plate.k) + (1 - aX) * 1.1;
      uniforms.uAlpha.value = b5;
      uniforms.uSel.value = plate.k;
      uniforms.uTime.value = this.time;
      uniforms.uFlash.value = b6;
      plate.mesh.visible = b5 > 0.002;
      if (aW) {
        mesh = plate.mesh;
      }
    });
    let uniforms = this.plateGlow.material.uniforms;
    if (mesh) {
      this.plateGlow.position.set(mesh.position.x, mesh.position.y, mesh.position.z - 0.05);
      this.plateGlow.scale.set(mesh.scale.x * 1.5, mesh.scale.y * 2.6, 1);
      uniforms.uPower.value =
        mesh.material.uniforms.uAlpha.value * (0.55 + 0.2 * Math.sin(this.time * 2.4)) +
        mesh.material.uniforms.uFlash.value * 0.45 * mesh.material.uniforms.uAlpha.value;
      uniforms.uColor.value.setRGB(...this.look.rim);
    } else {
      uniforms.uPower.value = 0;
    }
    if (this.exitK >= 1) {
      this.platesK = 0;
    }
  }
  render(aJ) {
    let renderer = this.renderer,
      look = this.look;
    if (!this.q.post || !this.rt) {
      renderer.setRenderTarget(null);
      renderer.autoClear = true;
      renderer.render(this.bg, this.flat);
      renderer.autoClear = false;
      renderer.render(this.fg, this.camera);
      renderer.autoClear = true;
      return;
    }
    let pp = this.pp,
      aN = this.rt,
      postSize = this.postSize,
      aP = (material, second) => {
        this.postQuad.material = material;
        renderer.setRenderTarget(second);
        renderer.render(this.post, this.flat);
      },
      blur = this.q.dof ? look.blur : 0;
    renderer.autoClear = true;
    if (blur > 0.01) {
      renderer.setRenderTarget(aN.a);
      renderer.render(this.bg, this.flat);
      pp.blur.uniforms.uMap.value = aN.a.texture;
      pp.blur.uniforms.uDir.value.set(1.5 / postSize.w, 0);
      aP(pp.blur, aN.q1);
      for (let [first, second, third, fourth] of [
        [aN.q1, aN.q2, 0, 1],
        [aN.q2, aN.q1, 1, 0],
        [aN.q1, aN.q2, 0, 1],
      ]) {
        pp.blur.uniforms.uMap.value = first.texture;
        pp.blur.uniforms.uDir.value.set((third * 1.6) / postSize.qw, (fourth * 1.6) / postSize.qh);
        aP(pp.blur, second);
      }
      pp.dof.uniforms.uSharp.value = aN.a.texture;
      pp.dof.uniforms.uSoft.value = aN.q2.texture;
      pp.dof.uniforms.uBlur.value = Math.min(1, blur);
      aP(pp.dof, aN.b);
    } else {
      renderer.setRenderTarget(aN.b);
      renderer.render(this.bg, this.flat);
    }
    renderer.autoClear = false;
    renderer.setRenderTarget(aN.b);
    renderer.render(this.fg, this.camera);
    renderer.autoClear = true;
    let aR = this.q.bloom && look.bloom > 0.01,
      aS = this.q.rays && look.rays > 0.01;
    if (aR || aS) {
      pp.bright.uniforms.uMap.value = aN.b.texture;
      pp.bright.uniforms.uTexel.value.set(1 / postSize.w, 1 / postSize.h);
      aP(pp.bright, aN.q1);
    }
    if (aS) {
      pp.rays.uniforms.uMap.value = aN.q1.texture;
      pp.rays.uniforms.uLight.value.set(
        this.sun ? this.sun.x : 0.5,
        this.sun ? 1 - this.sun.y : 0.8,
      );
      aP(pp.rays, aN.q3);
    }
    if (aR) {
      for (let [first, second, third, fourth] of [
        [aN.q1, aN.q2, 1, 0],
        [aN.q2, aN.q1, 0, 1],
      ]) {
        pp.blur.uniforms.uMap.value = first.texture;
        pp.blur.uniforms.uDir.value.set((third * 1.4) / postSize.qw, (fourth * 1.4) / postSize.qh);
        aP(pp.blur, second);
      }
    }
    let uniforms = pp.final.uniforms;
    uniforms.uScene.value = aN.b.texture;
    uniforms.uBloom.value = aN.q1.texture;
    uniforms.uRays.value = aN.q3.texture;
    uniforms.uBloomK.value = aR ? look.bloom : 0;
    let aU = this.sun ? Math.max(0, Math.hypot(this.sun.x - 0.5, this.sun.y - 0.5) - 0.7) : 0;
    uniforms.uRaysK.value = aS ? look.rays * Math.max(0, 1 - aU * 1.5) : 0;
    uniforms.uRayColor.value.set(...look.ray);
    uniforms.uGain.value.set(...look.gain);
    uniforms.uLift.value.set(...look.lift);
    uniforms.uDim.value = look.dim;
    uniforms.uFlash.value = aJ * aJ * 0.025;
    uniforms.uTime.value = this.time;
    uniforms.uAspect.value = this.view.w / this.view.h;
    uniforms.uTexel.value.set(1 / postSize.w, 1 / postSize.h);
    aP(pp.final, null);
  }
  stats() {
    let aJ = (aK) => (aK ? aK.userData.count : 0);
    return {
      frames: this.frames,
      pixelRatio: this.q.pixelRatio,
      tier: this.q.tier,
      step: this.step,
      world: this.world,
      lite: !!this.q.lite,
      snow: aJ(this.snow),
      petals: aJ(this.petals),
      motes: aJ(this.motes),
      sparkles: aJ(this.sparkles),
      embers: aJ(this.embers),
      fog: this.clouds.length,
      plates: this.plates.length,
      post: !!(this.q.post && this.rt),
      dof: !!this.q.dof,
      bloom: !!(this.q.post && this.q.bloom),
      rays: !!(this.q.post && this.q.rays),
    };
  }
  dispose() {
    if (!this.disposed) {
      this.disposed = true;
      for (let plate of this.plates) {
        plate.tex.dispose();
        plate.mesh.material.dispose();
      }
      this.plates = [];
      this.disposePost();
      for (let texture of this.textures) {
        texture.dispose();
      }
      for (let disposable of this.disposables) {
        disposable.dispose();
      }
      this.textures = [];
      this.disposables = [];
      this.bodyTex.clear();
      this.wenziTex.clear();
      this.renderer.dispose();
      if (typeof this.renderer.forceContextLoss == "function") {
        this.renderer.forceContextLoss();
      }
    }
  }
};
export { Scene };
