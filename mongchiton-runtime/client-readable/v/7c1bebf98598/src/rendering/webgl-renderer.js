var VALUE_33_333333333333336 = 33.333333333333336,
  VALUE_0_15 = 0.15,
  VALUE_0_02 = 0.02,
  max = 0.5,
  VALUE_2 = 2,
  max2 = 0.5,
  VALUE_1_5 = 1.5,
  max3 = 0.4,
  K =
    "#version 300 es\nprecision highp float;\nlayout(location=0) in vec2  a_xy;\nlayout(location=1) in vec2  a_uv;\nlayout(location=2) in vec4  a_color;\nlayout(location=3) in float a_tex;\nuniform vec2 u_scale;\nflat out int  v_texIdx;\nflat out int  v_sharp;\nout      vec2 v_uv;\nout      vec4 v_color;\nvoid main() {\ngl_Position = vec4(a_xy.x * u_scale.x - 1.0, 1.0 - a_xy.y * u_scale.y, 0.0, 1.0);\nv_uv    = a_uv;\nint t = int(a_tex + 0.5);\nv_texIdx = t >= 32 ? t - 32 : t;\nv_sharp  = t >= 32 ? 0 : 1;\nv_color = a_color;\n}\n";
function Q(_numSamplers) {
  let text = "",
    text2 = "";
  for (let index = 0; index < _numSamplers; index++) {
    let h = index === 0 ? "    if" : "    else if";
    text += h + " (v_texIdx == " + index + ") s = texture(u_tex[" + index + "], uv);\n";
    text2 +=
      "    " + h + " (v_texIdx == " + index + ") sz = textureSize(u_tex[" + index + "], 0);\n";
  }
  return (
    "#version 300 es\nprecision highp float;\nuniform sampler2D u_tex[" +
    _numSamplers +
    "];\nflat in int  v_texIdx;\nflat in int  v_sharp;\nin      vec2 v_uv;\nin      vec4 v_color;\nout vec4 fragColor;\nvoid main() {\nvec2 uv = v_uv;\nvec2 duv = fwidth(v_uv);\nif (v_sharp == 1) {\nivec2 sz = ivec2(1);\n" +
    text2 +
    "        vec2 size = vec2(sz);\nvec2 texel = uv * size;\nvec2 k = 1.0 / max(duv * size, vec2(1e-6));\nvec2 r = max(vec2(0.5) - 0.5 / k, vec2(0.0));\nvec2 base = floor(texel);\nvec2 c = texel - base - 0.5;\nuv = (base + (c - clamp(c, -r, r)) * k + 0.5) / size;\n}\nvec4 s = vec4(0.0);\n" +
    text +
    "\nfragColor = vec4(s.rgb * v_color.rgb, s.a * v_color.a);\n}\n"
  );
}
function O(_gl, fragmentShader, f) {
  let shader = _gl.createShader(fragmentShader);
  _gl.shaderSource(shader, f);
  _gl.compileShader(shader);
  if (!_gl.getShaderParameter(shader, _gl.COMPILE_STATUS)) {
    let shaderInfoLog = _gl.getShaderInfoLog(shader);
    _gl.deleteShader(shader);
    throw new Error("Shader compile lỗi: " + shaderInfoLog);
  }
  return shader;
}
function get_prog(_gl, d, f) {
  let program = _gl.createProgram();
  _gl.attachShader(program, d);
  _gl.attachShader(program, f);
  _gl.linkProgram(program);
  _gl.deleteShader(d);
  _gl.deleteShader(f);
  if (!_gl.getProgramParameter(program, _gl.LINK_STATUS)) {
    let programInfoLog = _gl.getProgramInfoLog(program);
    _gl.deleteProgram(program);
    throw new Error("Shader link lỗi: " + programInfoLog);
  }
  return program;
}
var PerformanceView = class {
  constructor(_canvas) {
    this._canvas = _canvas;
    let context = _canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    if (!context) {
      throw new Error("Trình duyệt không hỗ trợ WebGL2");
    }
    this._gl = context;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.zoom = 1;
    this.pixelFit = false;
    this.legacyScale = false;
    this.maxDpr = 2;
    this.touchNative = false;
    this.bgDpr = 1 / 0;
    this.viewScale = 1;
    this.touchScale = 1;
    this._sized = null;
    this.minFrameMs = 0;
    this.autoFrameMs = 0;
    this.stats = { drawCalls: 0, sprites: 0, textures: 0, textureBytes: 0 };
    this._camX = 0;
    this._camY = 0;
    let parameter = Math.min(context.getParameter(context.MAX_TEXTURE_IMAGE_UNITS), 16);
    this._maxSlots = parameter;
    this._numSamplers = parameter;
    this._prog = null;
    this._uScale = null;
    this._buildProgram();
    this._vertBuf = new ArrayBuffer(32768 * 24);
    this._vert32 = new Float32Array(this._vertBuf);
    this._vert8 = new Uint8Array(this._vertBuf);
    this._quadCount = 0;
    this._curBlend = 0;
    this._texSlots = [];
    this._gen = 0;
    this._initBuffers();
    this._lostCbs = [];
    this._restoredCbs = [];
    _canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      for (let _lostCb of this._lostCbs) {
        try {
          _lostCb();
        } catch {}
      }
    });
    _canvas.addEventListener("webglcontextrestored", () => {
      this._gen++;
      this.stats.textures = 0;
      this.stats.textureBytes = 0;
      this._quadCount = 0;
      this._texSlots.length = 0;
      this._buildProgram();
      this._initBuffers();
      context.viewport(0, 0, _canvas.width, _canvas.height);
      for (let _restoredCb of this._restoredCbs) {
        try {
          _restoredCb();
        } catch {}
      }
    });
  }
  _initBuffers() {
    let _gl = this._gl,
      integers = new Uint16Array(49152);
    for (let index = 0; index < 8192; index++) {
      let g = index * 4,
        h = index * 6;
      integers[h] = g;
      integers[h + 1] = g + 1;
      integers[h + 2] = g + 2;
      integers[h + 3] = g;
      integers[h + 4] = g + 2;
      integers[h + 5] = g + 3;
    }
    this._vao = _gl.createVertexArray();
    this._vbo = _gl.createBuffer();
    this._ibo = _gl.createBuffer();
    _gl.bindVertexArray(this._vao);
    _gl.bindBuffer(_gl.ARRAY_BUFFER, this._vbo);
    _gl.bufferData(_gl.ARRAY_BUFFER, this._vertBuf, _gl.DYNAMIC_DRAW);
    _gl.vertexAttribPointer(0, 2, _gl.FLOAT, false, 24, 0);
    _gl.enableVertexAttribArray(0);
    _gl.vertexAttribPointer(1, 2, _gl.FLOAT, false, 24, 8);
    _gl.enableVertexAttribArray(1);
    _gl.vertexAttribPointer(2, 4, _gl.UNSIGNED_BYTE, true, 24, 16);
    _gl.enableVertexAttribArray(2);
    _gl.vertexAttribPointer(3, 1, _gl.FLOAT, false, 24, 20);
    _gl.enableVertexAttribArray(3);
    _gl.bindBuffer(_gl.ELEMENT_ARRAY_BUFFER, this._ibo);
    _gl.bufferData(_gl.ELEMENT_ARRAY_BUFFER, integers, _gl.STATIC_DRAW);
    _gl.bindVertexArray(null);
    this._whiteTex = this.createTexture(
      { width: 1, height: 1, data: new Uint8Array([255, 255, 255, 255]) },
      { sharp: false },
    );
  }
  _buildProgram() {
    let _gl = this._gl;
    if (this._prog) {
      _gl.deleteProgram(this._prog);
    }
    let _numSamplers = this._numSamplers,
      f = O(_gl, _gl.VERTEX_SHADER, K),
      g = O(_gl, _gl.FRAGMENT_SHADER, Q(_numSamplers));
    this._prog = get_prog(_gl, f, g);
    _gl.useProgram(this._prog);
    let uniformLocation = _gl.getUniformLocation(this._prog, "u_tex[0]");
    if (uniformLocation !== null) {
      let integers = new Int32Array(_numSamplers);
      for (let index = 0; index < _numSamplers; index++) {
        integers[index] = index;
      }
      _gl.uniform1iv(uniformLocation, integers);
    }
    this._uScale = _gl.getUniformLocation(this._prog, "u_scale");
  }
  useSoftware() {
    this._numSamplers = 1;
    this._maxSlots = 1;
    this._buildProgram();
    if (this.minFrameMs === this.autoFrameMs) {
      this.minFrameMs = VALUE_33_333333333333336;
    }
    this.autoFrameMs = VALUE_33_333333333333336;
  }
  resize(w, h2, ratio, h = 0, i = 0) {
    let ratio2 = Math.min(
        ratio,
        this.touchNative && this.maxDpr >= 2 ? 1 / 0 : this.maxDpr,
        this.bgDpr,
      ),
      width = Math.round(w * ratio2),
      height = Math.round(h2 * ratio2);
    if (
      ratio2 === ratio &&
      h > 0 &&
      i > 0 &&
      Math.abs(h - w * ratio) <= 2 &&
      Math.abs(i - h2 * ratio) <= 2
    ) {
      width = h;
      height = i;
    }
    let dpr = ratio2;
    if (this.pixelFit) {
      let ratio = Math.round(ratio2);
      if (ratio >= 1 && Math.abs(ratio / ratio2 - 1) <= VALUE_0_15) {
        dpr = ratio;
      }
    }
    let max = Math.max(max3, this.viewScale * this.touchScale);
    if (max !== 1) {
      dpr *= max;
      let dpr2 = Math.round(dpr);
      if (this.pixelFit && dpr2 >= 1 && Math.abs(dpr2 / dpr - 1) <= VALUE_0_02) {
        dpr = dpr2;
      }
    }
    this._sized = [w, h2, ratio, h, i];
    width = Math.max(1, width);
    height = Math.max(1, height);
    this._canvas.width = width;
    this._canvas.height = height;
    this.width = width / dpr;
    this.height = height / dpr;
    this.dpr = dpr;
    this.zoom = dpr / ratio2;
    this._gl.viewport(0, 0, width, height);
  }
  setViewScale(viewScale) {
    let viewScale2 = Number.isFinite(viewScale) ? Math.max(max, Math.min(VALUE_2, viewScale)) : 1;
    return Math.abs(viewScale2 - this.viewScale) < 0.000001
      ? false
      : ((this.viewScale = viewScale2), this._sized !== null && this.resize(...this._sized), true);
  }
  setTouchScale(touchScale) {
    let touchScale2 = Number.isFinite(touchScale)
      ? Math.max(max2, Math.min(VALUE_1_5, touchScale))
      : 1;
    return Math.abs(touchScale2 - this.touchScale) < 0.000001
      ? false
      : ((this.touchScale = touchScale2),
        this._sized !== null && this.resize(...this._sized),
        true);
  }
  setCamera(_camX, _camY) {
    this._camX = _camX;
    this._camY = _camY;
  }
  begin(c = 0, d = 0, f = 0) {
    let _gl = this._gl;
    this.stats.drawCalls = 0;
    this.stats.sprites = 0;
    this._quadCount = 0;
    this._curBlend = 0;
    this._texSlots.length = 0;
    _gl.clearColor(c, d, f, 1);
    _gl.clear(_gl.COLOR_BUFFER_BIT);
    _gl.useProgram(this._prog);
    let width = this._canvas.width,
      height = this._canvas.height;
    _gl.uniform2f(this._uScale, 2 / (width / this.dpr), 2 / (height / this.dpr));
    _gl.enable(_gl.BLEND);
    this._setBlend(0);
    _gl.bindVertexArray(this._vao);
  }
  _setBlend(_curBlend) {
    let _gl = this._gl;
    if (_curBlend === 1) {
      _gl.blendFunc(_gl.ONE, _gl.ONE);
    } else {
      _gl.blendFunc(_gl.ONE, _gl.ONE_MINUS_SRC_ALPHA);
    }
    this._curBlend = _curBlend;
  }
  end() {
    this._flush();
    this._gl.bindVertexArray(null);
  }
  draw(E, J, Z, a0, a1, a2, a3, a4, a5, a6 = 1, a7 = false, _curBlend = 0, a9 = 16777215) {
    let aa = a2 - this._camX,
      ab = a3 - this._camY;
    if (E.snap === true) {
      let dpr = this.dpr;
      aa = Math.round(aa * dpr) / dpr;
      ab = Math.round(ab * dpr) / dpr;
    } else {
      aa = Math.round(aa);
      ab = Math.round(ab);
    }
    if (aa + a4 <= 0 || ab + a5 <= 0 || aa >= this.width || ab >= this.height) {
      return;
    }
    if (_curBlend !== this._curBlend) {
      this._flush();
      this._setBlend(_curBlend);
    }
    let index = -1;
    for (let index2 = 0; index2 < this._texSlots.length; index2++) {
      if (this._texSlots[index2] === E._glTex) {
        index = index2;
        break;
      }
    }
    if (index < 0) {
      if (this._texSlots.length >= this._maxSlots) {
        this._flush();
      }
      index = this._texSlots.length;
      this._texSlots.push(E._glTex);
      this._gl.activeTexture(this._gl.TEXTURE0 + index);
      this._gl.bindTexture(this._gl.TEXTURE_2D, E._glTex);
    }
    if (this._quadCount >= 8192) {
      this._flush();
    }
    let index2 = E.sharp === true ? index : index + 32,
      ae = (a6 * 255 + 0.5) | 0,
      af = (a9 >>> 16) & 255,
      ag = (a9 >>> 8) & 255,
      ah = a9 & 255,
      ai = (af * a6 + 0.5) | 0,
      aj = (ag * a6 + 0.5) | 0,
      ak = (ah * a6 + 0.5) | 0,
      width = E.width,
      height = E.height,
      an = J / width,
      ao = (J + a0) / width,
      ap = Z / height,
      aq = (Z + a1) / height;
    if (a7) {
      let aA = an;
      an = ao;
      ao = aA;
    }
    let ar = this._quadCount * 4,
      _vert32 = this._vert32,
      _vert8 = this._vert8,
      au = ar;
    _vert32[au * 6 + 0] = aa;
    _vert32[au * 6 + 1] = ab;
    _vert32[au * 6 + 2] = an;
    _vert32[au * 6 + 3] = ap;
    _vert32[au * 6 + 5] = index2;
    _vert8[au * 24 + 16] = ai;
    _vert8[au * 24 + 17] = aj;
    _vert8[au * 24 + 18] = ak;
    _vert8[au * 24 + 19] = ae;
    let av = ar + 1;
    _vert32[av * 6 + 0] = aa + a4;
    _vert32[av * 6 + 1] = ab;
    _vert32[av * 6 + 2] = ao;
    _vert32[av * 6 + 3] = ap;
    _vert32[av * 6 + 5] = index2;
    _vert8[av * 24 + 16] = ai;
    _vert8[av * 24 + 17] = aj;
    _vert8[av * 24 + 18] = ak;
    _vert8[av * 24 + 19] = ae;
    let aw = ar + 2;
    _vert32[aw * 6 + 0] = aa + a4;
    _vert32[aw * 6 + 1] = ab + a5;
    _vert32[aw * 6 + 2] = ao;
    _vert32[aw * 6 + 3] = aq;
    _vert32[aw * 6 + 5] = index2;
    _vert8[aw * 24 + 16] = ai;
    _vert8[aw * 24 + 17] = aj;
    _vert8[aw * 24 + 18] = ak;
    _vert8[aw * 24 + 19] = ae;
    let ax = ar + 3;
    _vert32[ax * 6 + 0] = aa;
    _vert32[ax * 6 + 1] = ab + a5;
    _vert32[ax * 6 + 2] = an;
    _vert32[ax * 6 + 3] = aq;
    _vert32[ax * 6 + 5] = index2;
    _vert8[ax * 24 + 16] = ai;
    _vert8[ax * 24 + 17] = aj;
    _vert8[ax * 24 + 18] = ak;
    _vert8[ax * 24 + 19] = ae;
    this._quadCount++;
    this.stats.sprites++;
  }
  fillRect(_camX, barY, width, height, value0, value03 = 1) {
    this.draw(this._whiteTex, 0, 0, 1, 1, _camX, barY, width, height, value03, false, 0, value0);
  }
  drawRotated(
    tex,
    E,
    F,
    w,
    h,
    x,
    y,
    max,
    max2,
    rad,
    a5 = 1,
    _curBlend = 0,
    value14085375 = 16777215,
  ) {
    let a8 = x - this._camX,
      a9 = y - this._camY,
      aa = Math.max(max, w - max) + Math.max(max2, h - max2);
    if (a8 + aa <= 0 || a9 + aa <= 0 || a8 - aa >= this.width || a9 - aa >= this.height) {
      return;
    }
    if (_curBlend !== this._curBlend) {
      this._flush();
      this._setBlend(_curBlend);
    }
    let index = -1;
    for (let index2 = 0; index2 < this._texSlots.length; index2++) {
      if (this._texSlots[index2] === tex._glTex) {
        index = index2;
        break;
      }
    }
    if (index < 0) {
      if (this._texSlots.length >= this._maxSlots) {
        this._flush();
      }
      index = this._texSlots.length;
      this._texSlots.push(tex._glTex);
      this._gl.activeTexture(this._gl.TEXTURE0 + index);
      this._gl.bindTexture(this._gl.TEXTURE_2D, tex._glTex);
    }
    if (this._quadCount >= 8192) {
      this._flush();
    }
    let index2 = tex.sharp === true ? index : index + 32,
      ad = (a5 * 255 + 0.5) | 0,
      ae = (((value14085375 >>> 16) & 255) * a5 + 0.5) | 0,
      af = (((value14085375 >>> 8) & 255) * a5 + 0.5) | 0,
      ag = ((value14085375 & 255) * a5 + 0.5) | 0,
      ah = E / tex.width,
      ai = (E + w) / tex.width,
      aj = F / tex.height,
      ak = (F + h) / tex.height,
      cosine = Math.cos(rad),
      sine = Math.sin(rad),
      an = -max,
      ao = -max2,
      ap = w - max,
      aq = h - max2,
      _vert32 = this._vert32,
      _vert8 = this._vert8,
      at = this._quadCount * 4;
    _vert32[at * 6 + 0] = a8 + an * cosine - ao * sine;
    _vert32[at * 6 + 1] = a9 + an * sine + ao * cosine;
    _vert32[at * 6 + 2] = ah;
    _vert32[at * 6 + 3] = aj;
    _vert32[at * 6 + 5] = index2;
    _vert8[at * 24 + 16] = ae;
    _vert8[at * 24 + 17] = af;
    _vert8[at * 24 + 18] = ag;
    _vert8[at * 24 + 19] = ad;
    at++;
    _vert32[at * 6 + 0] = a8 + ap * cosine - ao * sine;
    _vert32[at * 6 + 1] = a9 + ap * sine + ao * cosine;
    _vert32[at * 6 + 2] = ai;
    _vert32[at * 6 + 3] = aj;
    _vert32[at * 6 + 5] = index2;
    _vert8[at * 24 + 16] = ae;
    _vert8[at * 24 + 17] = af;
    _vert8[at * 24 + 18] = ag;
    _vert8[at * 24 + 19] = ad;
    at++;
    _vert32[at * 6 + 0] = a8 + ap * cosine - aq * sine;
    _vert32[at * 6 + 1] = a9 + ap * sine + aq * cosine;
    _vert32[at * 6 + 2] = ai;
    _vert32[at * 6 + 3] = ak;
    _vert32[at * 6 + 5] = index2;
    _vert8[at * 24 + 16] = ae;
    _vert8[at * 24 + 17] = af;
    _vert8[at * 24 + 18] = ag;
    _vert8[at * 24 + 19] = ad;
    at++;
    _vert32[at * 6 + 0] = a8 + an * cosine - aq * sine;
    _vert32[at * 6 + 1] = a9 + an * sine + aq * cosine;
    _vert32[at * 6 + 2] = ah;
    _vert32[at * 6 + 3] = ak;
    _vert32[at * 6 + 5] = index2;
    _vert8[at * 24 + 16] = ae;
    _vert8[at * 24 + 17] = af;
    _vert8[at * 24 + 18] = ag;
    _vert8[at * 24 + 19] = ad;
    this._quadCount++;
    this.stats.sprites++;
  }
  _flush() {
    if (this._quadCount === 0) {
      return;
    }
    let _gl = this._gl,
      d = this._quadCount * 4 * 24;
    _gl.bindBuffer(_gl.ARRAY_BUFFER, this._vbo);
    _gl.bufferSubData(_gl.ARRAY_BUFFER, 0, new Uint8Array(this._vertBuf, 0, d));
    _gl.drawElements(_gl.TRIANGLES, this._quadCount * 6, _gl.UNSIGNED_SHORT, 0);
    this.stats.drawCalls++;
    this._quadCount = 0;
    this._texSlots.length = 0;
  }
  _beforeTextureUpload() {
    this._flush();
    this._texSlots.length = 0;
  }
  createTexture(img, d = {}) {
    let _gl = this._gl,
      { premultiplied: premultiplied = true, smooth: smooth = true, sharp: sharp = true } = d;
    this._beforeTextureUpload();
    let texture = _gl.createTexture();
    _gl.bindTexture(_gl.TEXTURE_2D, texture);
    _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_WRAP_S, _gl.CLAMP_TO_EDGE);
    _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_WRAP_T, _gl.CLAMP_TO_EDGE);
    _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_MIN_FILTER, smooth ? _gl.LINEAR : _gl.NEAREST);
    _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_MAG_FILTER, smooth ? _gl.LINEAR : _gl.NEAREST);
    let width, height;
    if (img && img.data instanceof Uint8Array) {
      width = img.width;
      height = img.height;
      _gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      _gl.texImage2D(
        _gl.TEXTURE_2D,
        0,
        _gl.RGBA,
        width,
        height,
        0,
        _gl.RGBA,
        _gl.UNSIGNED_BYTE,
        img.data,
      );
    } else {
      width = img.width;
      height = img.height;
      if (premultiplied) {
        _gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      } else {
        _gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      }
      _gl.texImage2D(_gl.TEXTURE_2D, 0, _gl.RGBA, _gl.RGBA, _gl.UNSIGNED_BYTE, img);
    }
    _gl.bindTexture(_gl.TEXTURE_2D, null);
    let bytes = width * height * 4;
    this.stats.textures++;
    this.stats.textureBytes += bytes;
    let stats = this.stats,
      B = this,
      _gen = this._gen;
    return {
      _glTex: texture,
      width: width,
      height: height,
      bytes: bytes,
      snap: false,
      sharp: smooth && sharp && !this.legacyScale,
      destroy() {
        if (_gen === B._gen) {
          _gl.deleteTexture(texture);
          stats.textures--;
          stats.textureBytes -= bytes;
        }
      },
    };
  }
  updateTexture(tex, d, x, y) {
    let _gl = this._gl;
    this._beforeTextureUpload();
    _gl.bindTexture(_gl.TEXTURE_2D, tex._glTex);
    _gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (d && d.data instanceof Uint8Array) {
      _gl.texSubImage2D(
        _gl.TEXTURE_2D,
        0,
        x,
        y,
        d.width,
        d.height,
        _gl.RGBA,
        _gl.UNSIGNED_BYTE,
        d.data,
      );
    } else {
      _gl.texSubImage2D(_gl.TEXTURE_2D, 0, x, y, _gl.RGBA, _gl.UNSIGNED_BYTE, d);
    }
    _gl.bindTexture(_gl.TEXTURE_2D, null);
  }
  onLost(c) {
    this._lostCbs.push(c);
  }
  onRestored(c) {
    this._restoredCbs.push(c);
  }
};
export { PerformanceView as a };
