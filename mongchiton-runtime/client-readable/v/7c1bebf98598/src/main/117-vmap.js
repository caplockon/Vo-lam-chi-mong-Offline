import "./116-get-heart.js";
import { M as v } from "../game/network-and-world.js";
import { a as aiu } from "../core/data-fetch.js";
import { j as akg, m as aki, q as akl } from "../ui-kit/art-cache.js";
import { I as akG, x as getSrc8 } from "../core/environment.js";
import { g as akW, n as akX, r as akY, u as akZ, w as al0 } from "../core/resource-decryption.js";
import {
  VALUE_100013,
  VALUE_300004,
  VALUE_333,
  VALUE_616,
  VALUE_80007,
  XC,
  cdt,
} from "./116-get-heart.js";
var Cy = class {
  constructor(_renderer, al2 = {}) {
    this._renderer = _renderer;
    this._base = al2.base ?? getSrc8("/res/data/avatar/");
    this._numWorkers = al2.workers ?? 3;
    this._perWorker = al2.perWorker ?? 8;
    this._budget = al2.budgetBytes ?? 384 << 20;
    this.stats = { loaded: 0, pending: 0, failed: 0, bytes: 0 };
    this._resources = new Map();
    this._queue = [];
    this._queueDirty = false;
    this._inflight = new Map();
    this._nextId = 1;
    this._retryQueue = [];
    this._workers = [];
    for (let index = 0; index < this._numWorkers; index++) {
      let al4 = akG(new URL("../res/tse.worker.js", import.meta.url));
      al4.onmessage = (al5) => this._onWorkerMsg(al5.data);
      al4.onerror = (al5) => {
        console.error("[AvatarStore] worker lỗi:", al5.message);
      };
      this._workers.push(al4);
    }
    akW(() => this._retryFailed());
    _renderer.onRestored(() => this._onContextRestored());
  }
  get loading() {
    return this._queue.length + this._retryQueue.length + this._inflight.size;
  }
  acquire(pickOwner, pickBag, priority = 0) {
    let key = pickOwner + "/" + pickBag,
      _resource = this._resources.get(key);
    if (!_resource) {
      _resource = new XC(pickOwner, pickBag);
      this._resources.set(key, _resource);
      this._enqueue(key, priority);
    }
    _resource._refCount++;
    _resource._lastUsed = performance.now();
    this.stats.pending++;
    return _resource;
  }
  release(al1) {
    if (al1._refCount > 0) {
      al1._refCount--;
      if (this.stats.pending > 0) {
        this.stats.pending--;
      }
    }
    al1._lastUsed = performance.now();
  }
  update(now) {
    for (let al4 = this._retryQueue.length - 1; al4 >= 0; al4--) {
      let al5 = this._retryQueue[al4];
      if (now >= al5.retryAt) {
        this._retryQueue.splice(al4, 1);
        let _resource = this._resources.get(al5.key);
        if (al5.slow) {
          if (!_resource || !_resource.failed || _resource._refCount <= 0) {
            continue;
          }
          _resource.failed = false;
          _resource._retries = VALUE_333 - 1;
          if (this.stats.failed > 0) {
            this.stats.failed--;
          }
        }
        this._enqueue(al5.key, al5.priority);
      }
    }
    if (this._queue.length > 0 && !(akX("avatar") && this._base === getSrc8("/res/data/avatar/"))) {
      if (this._queueDirty) {
        this._queue.sort((left, right) => right.priority - left.priority);
        this._queueDirty = false;
      }
      this._dispatchQueue(now);
    }
    let al2 = 0,
      now2 = performance.now();
    for (let _resource of this._resources.values()) {
      if (_resource._statusMap.size) {
        for (let [first, second] of _resource._statusMap) {
          if (second.pixelBuf && !second.tex) {
            let ala = _resource._uploadStatus(first, this._renderer);
            al2 += ala;
            this.stats.bytes += ala;
            let alb = true;
            for (let _status of _resource._statusMap.values()) {
              if (!_status.tex) {
                alb = false;
                break;
              }
            }
            if (alb && !_resource.ready) {
              _resource.ready = true;
              this.stats.loaded++;
              if (this.stats.pending > 0) {
                this.stats.pending--;
              }
            }
          }
        }
        if (al2 >= cdt || performance.now() - now2 > 4) {
          break;
        }
      }
    }
    if (this.stats.bytes > this._budget) {
      this._evict(now);
    }
  }
  _enqueue(key, priority = 0) {
    for (let al3 of this._queue) {
      if (al3.key === key) {
        return;
      }
    }
    this._queue.push({ key: key, priority: priority, seq: this._nextId++ });
    this._queueDirty = true;
  }
  _dispatchQueue(now) {
    let al2 = new Array(this._workers.length).fill(0);
    for (let al3 of this._inflight.values()) {
      if (al3.workerIdx >= 0) {
        al2[al3.workerIdx]++;
      }
    }
    for (; this._queue.length > 0;) {
      let al4 = 1 / 0,
        workerIdx = -1;
      for (let index = 0; index < this._workers.length; index++) {
        if (al2[index] < al4) {
          al4 = al2[index];
          workerIdx = index;
        }
      }
      if (al4 >= this._perWorker) {
        break;
      }
      let al6 = this._queue.shift(),
        key = al6.key,
        _resource = this._resources.get(key);
      if (!_resource || _resource.failed) {
        continue;
      }
      let id = this._nextId++,
        url = this._urlFor(_resource.kind, _resource.file);
      this._inflight.set(id, {
        key: key,
        retries: _resource._retries,
        workerIdx: workerIdx,
        priority: al6.priority,
      });
      al2[workerIdx]++;
      let alb = url !== "" + this._base + _resource.kind + "/" + _resource.file + ".tse";
      this._workers[workerIdx].postMessage({
        id: id,
        url: url,
        key: alb ? akY() : null,
        plain: alb ? "" + this._base + _resource.kind + "/" + _resource.file + ".tse" : "",
      });
    }
  }
  _retryFailed() {
    for (let [key, second] of this._resources) {
      if (second.failed) {
        second.failed = false;
        second._retries = 0;
        if (this.stats.failed > 0) {
          this.stats.failed--;
        }
        this.stats.pending++;
        this._enqueue(key, 0);
      }
    }
  }
  _urlFor(kind, file) {
    return akZ("avatar") && this._base === getSrc8("/res/data/avatar/")
      ? getSrc8("/" + al0("data/avatar/" + kind + "/" + file + ".tse"))
      : "" + this._base + kind + "/" + file + ".tse";
  }
  _onWorkerMsg(data) {
    let { id, ok } = data,
      al4 = this._inflight.get(id);
    if (!al4) {
      return;
    }
    this._inflight.delete(id);
    let _resource = this._resources.get(al4.key);
    if (_resource) {
      if (ok) {
        _resource._populate(data.statuses);
        _resource._retries = 0;
      } else {
        _resource._retries++;
        if (_resource._retries >= VALUE_333) {
          _resource.failed = true;
          _resource.ready = false;
          this.stats.failed++;
          if (this.stats.pending > 0) {
            this.stats.pending--;
          }
          console.error(
            "[AvatarStore] thất bại (" +
              VALUE_333 +
              " lần thử): " +
              this._urlFor(_resource.kind, _resource.file) +
              " — " +
              data.error,
          );
          _resource._slow = (_resource._slow || 0) + 1;
          if (_resource._slow <= VALUE_616) {
            this._retryQueue.push({
              key: al4.key,
              priority: al4.priority,
              retryAt: performance.now() + VALUE_80007 * _resource._slow,
              slow: true,
            });
          }
        } else {
          let al6 = VALUE_100013 * (1 << (_resource._retries - 1));
          this._retryQueue.push({
            key: al4.key,
            priority: al4.priority,
            retryAt: performance.now() + al6,
          });
        }
      }
    }
  }
  trimIdle() {
    this._evict(performance.now(), 0, 0);
  }
  _evict(now, al2 = VALUE_300004, al3 = this._budget * 0.8) {
    let list = [];
    for (let [key, res] of this._resources) {
      if (res._refCount === 0 && now - res._lastUsed >= al2) {
        list.push({ key: key, res: res, lastUsed: res._lastUsed });
      }
    }
    list.sort((left, right) => left.lastUsed - right.lastUsed);
    for (let { key, res } of list) {
      this.stats.bytes -=
        res._statusMap.size > 0
          ? [...res._statusMap.values()].reduce(
              (total, _status) => total + (_status.tex ? _status.tex.bytes : 0),
              0,
            )
          : 0;
      res._destroy();
      this._resources.delete(key);
      if (this.stats.bytes <= al3) {
        break;
      }
    }
  }
  _onContextRestored() {
    this.stats.bytes = 0;
    for (let [key, second] of this._resources) {
      second._destroy();
      if (second._refCount > 0) {
        second._retries = 0;
        this._enqueue(key, 0);
      } else {
        this._resources.delete(key);
      }
    }
  }
};
var VALUE_20010 = 200;
var VALUE_617 = 6;
var max5 = 300;
var VALUE_100014 = 1000;
var VALUE_334 = 3;
var VMAP = "VMAP";
var VALUE_134 = 1;
async function mdt(data) {
  let bytes = new Uint8Array(data, 0, Math.min(2, data.byteLength));
  return bytes.length < 2 ||
    bytes[0] !== 31 ||
    bytes[1] !== 139 ||
    typeof DecompressionStream != "function"
    ? data
    : new Response(
        new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip")),
      ).arrayBuffer();
}
var VC = class {
  constructor(al1, al2) {
    this.zx = al1;
    this.zy = al2;
    this.tex = null;
    this.state = "idle";
    this.retries = 0;
    this.retryAt = 0;
    this.lastUsed = 0;
    this.abort = null;
  }
};
var Ey = class {
  constructor(_renderer, al2 = {}) {
    this._renderer = _renderer;
    this._resBase = al2.resBase ?? getSrc8("/res/");
    this._dataBase = al2.dataBase ?? getSrc8("/data/");
    this._dataBaseSet = al2.dataBase !== undefined;
    this.stats = { zonesLoaded: 0, zonesPending: 0 };
    this._pathName = "";
    this._mapW = 0;
    this._mapH = 0;
    this._cells = null;
    this._zones = new Map();
    this._inFlight = 0;
    this._flightGen = 0;
    this._underlayTex = null;
    _renderer.onRestored(() => this._onContextRestored());
    akW(() => this._onResKey());
  }
  async _resBlob(rel, signal, priority) {
    if (aki(rel)) {
      let al5 = await akl(rel, { signal: signal, priority: priority, timed: true });
      if (!al5) {
        throw new Error("không tải được " + rel);
      }
      return al5;
    }
    let response = await fetch(
      this._resBase + rel,
      priority ? { signal: signal, priority: priority } : { signal: signal },
    );
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }
    return response.blob();
  }
  _onResKey() {
    for (let _zone of this._zones.values()) {
      if (_zone.state === "error") {
        _zone.state = "idle";
        _zone.retries = 0;
      }
    }
    if (this._pathName && !this._underlayTex) {
      this._loadUnderlay(this._pathName);
    }
  }
  async open(_pathName) {
    this.close();
    let what = "lưới bản đồ " + _pathName,
      al3 = this._dataBaseSet
        ? await akg(this._dataBase + "map/" + _pathName + ".vmap", {
            as: "arrayBuffer",
            what: what,
          })
        : (await v(_pathName)) ||
          (await aiu("/data/map/" + _pathName + ".vmap", {
            as: "arrayBuffer",
            retry: true,
            what: what,
            priority: "high",
          }));
    if (!al3.ok) {
      throw new Error('Không thể tải map "' + _pathName + '": HTTP ' + al3.status);
    }
    let al4 = await mdt(al3.data),
      view = new DataView(al4),
      bytes = new Uint8Array(al4);
    if (view.byteLength < 10) {
      throw new Error("File map quá ngắn: " + view.byteLength + " byte");
    }
    let al7 = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    if (al7 !== VMAP) {
      throw new Error('File map không hợp lệ (magic "' + al7 + "\x22)");
    }
    let uint8 = view.getUint8(4);
    if (uint8 !== VALUE_134) {
      throw new Error("Phiên bản VMAP không hỗ trợ: " + uint8);
    }
    let unbounded = (view.getUint8(5) & 1) !== 0,
      uint16 = view.getUint16(6, false),
      uint162 = view.getUint16(8, false);
    if (view.byteLength < 10 + uint16 * uint162) {
      throw new Error(
        "File map thiếu dữ liệu ô (cần " +
          uint16 * uint162 +
          ", có " +
          (view.byteLength - 10) +
          ")",
      );
    }
    let bytes2 = new Uint8Array(al4, 10, uint16 * uint162);
    this._pathName = _pathName;
    this._mapW = uint16;
    this._mapH = uint162;
    this._cells = bytes2;
    this._loadUnderlay(_pathName);
    return { name: _pathName, w: uint16, h: uint162, unbounded: unbounded, cells: bytes2 };
  }
  close() {
    for (let _zone of this._zones.values()) {
      if (_zone.abort) {
        _zone.abort.abort();
      }
      if (_zone.tex) {
        _zone.tex.destroy();
      }
    }
    this._zones.clear();
    this._inFlight = 0;
    this._flightGen++;
    this.stats.zonesLoaded = 0;
    this.stats.zonesPending = 0;
    if (this._underlayTex) {
      this._underlayTex.destroy();
      this._underlayTex = null;
    }
    this._pathName = "";
    this._cells = null;
  }
  draw(al1, al2, al3, al4, lastUsed) {
    if (!this._cells) {
      return;
    }
    let _renderer = this._renderer,
      al7 = this._mapW * 25,
      al8 = this._mapH * 25,
      al9 = Math.max(0, Math.floor(al1 / VALUE_20010)),
      ala = Math.max(0, Math.floor(al2 / VALUE_20010)),
      alb = Math.min(
        Math.ceil((this._mapW * 25) / VALUE_20010) - 1,
        Math.ceil((al1 + al3) / VALUE_20010),
      ),
      alc = Math.min(
        Math.ceil((this._mapH * 25) / VALUE_20010) - 1,
        Math.ceil((al2 + al4) / VALUE_20010),
      ),
      ald = Math.max(0, al9 - 1),
      ale = Math.max(0, ala - 1),
      alf = Math.min(Math.ceil((this._mapW * 25) / VALUE_20010) - 1, alb + 1),
      alg = Math.min(Math.ceil((this._mapH * 25) / VALUE_20010) - 1, alc + 1),
      alh = (al9 + alb) / 2,
      ali = (ala + alc) / 2,
      list = [];
    for (let alp = ale; alp <= alg; alp++) {
      for (let alq = ald; alq <= alf; alq++) {
        let alr = alq + "_" + alp,
          _zone = this._zones.get(alr);
        if (!_zone) {
          _zone = new VC(alq, alp);
          this._zones.set(alr, _zone);
        }
        _zone.lastUsed = lastUsed;
        if (
          _zone.state === "idle" ||
          (_zone.state === "error" && _zone.retries < VALUE_334 && lastUsed >= _zone.retryAt)
        ) {
          let alu = alq - alh,
            alv = alp - ali;
          list.push({
            zone: _zone,
            dist: alu * alu + alv * alv,
            far: alq < al9 || alq > alb || alp < ala || alp > alc,
          });
        }
      }
    }
    list.sort((left, right) => left.dist - right.dist);
    for (let { zone, far } of list) {
      if (this._inFlight >= VALUE_617) {
        break;
      }
      this._loadZone(zone, far);
    }
    let alk = Math.max(0, ald - 1),
      all = Math.max(0, ale - 1),
      alm = Math.min(Math.ceil((this._mapW * 25) / VALUE_20010) - 1, alf + 1),
      aln = Math.min(Math.ceil((this._mapH * 25) / VALUE_20010) - 1, alg + 1);
    for (let [first, second] of this._zones) {
      if (second.zx < alk || second.zx > alm || second.zy < all || second.zy > aln) {
        if (second.abort) {
          second.abort.abort();
        }
        if (second.tex) {
          second.tex.destroy();
          this.stats.zonesLoaded--;
        }
        this._zones.delete(first);
      }
    }
    let alo = (alm - alk + 1) * (aln - all + 1);
    if (this._zones.size > Math.max(max5, alo)) {
      this._evictZones();
    }
    if (this._underlayTex && !this._allLoaded(al9, ala, alb, alc)) {
      _renderer.draw(
        this._underlayTex,
        0,
        0,
        this._underlayTex.width,
        this._underlayTex.height,
        0,
        0,
        al7,
        al8,
        1,
        false,
        0,
      );
    }
    for (let alA = ala; alA <= alc; alA++) {
      for (let alB = al9; alB <= alb; alB++) {
        let _zone = this._zones.get(alB + "_" + alA);
        if (_zone?.tex) {
          _renderer.draw(
            _zone.tex,
            0,
            0,
            VALUE_20010,
            VALUE_20010,
            alB * VALUE_20010,
            alA * VALUE_20010,
            VALUE_20010,
            VALUE_20010,
            1,
            false,
            0,
          );
        }
      }
    }
  }
  _allLoaded(al1, al2, al3, al4) {
    for (let al5 = al2; al5 <= al4; al5++) {
      for (let al6 = al1; al6 <= al3; al6++) {
        if (!this._zones.get(al6 + "_" + al5)?.tex) {
          return false;
        }
      }
    }
    return true;
  }
  async _loadUnderlay(_pathName) {
    try {
      let al2 = await this._resBlob("smallMap/" + _pathName + ".jpg"),
        imageBitmap = await createImageBitmap(al2);
      if (_pathName !== this._pathName) {
        imageBitmap.close();
        return;
      }
      if (this._underlayTex) {
        this._underlayTex.destroy();
      }
      this._underlayTex = this._renderer.createTexture(imageBitmap, { smooth: true, sharp: false });
      imageBitmap.close();
    } catch {}
  }
  _loadZone(zone, far = false) {
    zone.state = "loading";
    this._inFlight++;
    this.stats.zonesPending++;
    let _flightGen = this._flightGen,
      rel = "data/map1/" + this._pathName + "/" + zone.zx + "_" + zone.zy + ".jpg",
      abortController = new AbortController();
    zone.abort = abortController;
    this._resBlob(rel, abortController.signal, far ? "low" : undefined)
      .then((result) => createImageBitmap(result))
      .then((result) => {
        if (abortController.signal.aborted) {
          result.close();
          return;
        }
        zone.tex = this._renderer.createTexture(result, { smooth: !this._renderer.legacyScale });
        zone.state = "ready";
        result.close();
        this.stats.zonesLoaded++;
        if (this.stats.zonesPending > 0) {
          this.stats.zonesPending--;
        }
      })
      .catch((error) => {
        if (!abortController.signal.aborted) {
          zone.state = "error";
          zone.retries++;
          zone.retryAt = performance.now() + VALUE_100014 * zone.retries;
          if (this.stats.zonesPending > 0) {
            this.stats.zonesPending--;
          }
        }
      })
      .finally(() => {
        if (_flightGen === this._flightGen) {
          this._inFlight--;
          if (abortController.signal.aborted && this.stats.zonesPending > 0) {
            this.stats.zonesPending--;
          }
        }
        if (zone.abort === abortController) {
          zone.abort = null;
        }
      });
  }
  _evictZones() {
    let list = [];
    for (let [key, zone] of this._zones) {
      if (zone.state !== "loading") {
        list.push({ key: key, zone: zone });
      }
    }
    list.sort((left, right) => left.zone.lastUsed - right.zone.lastUsed);
    let al2 = list.length - Math.floor(max5 * 0.8);
    for (let index = 0; index < al2; index++) {
      let { key, zone } = list[index];
      if (zone.tex) {
        zone.tex.destroy();
        this.stats.zonesLoaded--;
      }
      this._zones.delete(key);
    }
  }
  _onContextRestored() {
    for (let _zone of this._zones.values()) {
      if (_zone.abort) {
        _zone.abort.abort();
        _zone.abort = null;
      }
      _zone.tex = null;
      _zone.state = "idle";
    }
    this._inFlight = 0;
    this._flightGen++;
    this.stats.zonesLoaded = 0;
    this.stats.zonesPending = 0;
    this._underlayTex = null;
    if (this._pathName) {
      this._loadUnderlay(this._pathName);
    }
  }
};
export { Cy, Ey };
