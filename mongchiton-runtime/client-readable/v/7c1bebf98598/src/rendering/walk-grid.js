var k = [-1, 0, 1, 1, 1, 0, -1, -1],
  P = [-1, -1, -1, 0, 1, 1, 1, 0];
function M(c, d) {
  return c < -1 || c > 1 || d < -1 || d > 1 || (c === 0 && d === 0) ? -1 : T[(d + 1) * 3 + c + 1];
}
var T = [0, 1, 2, 7, -1, 3, 6, 5, 4];
function getDir(keyDx, keyDy) {
  let f = (Math.atan2(keyDy, keyDx) * 180) / Math.PI - 90;
  f = ((f % 360) + 360) % 360;
  return Math.round(f / 45) & 7;
}
var Grid = class {
  constructor(c) {
    this.name = c.name;
    this.w = c.w;
    this.h = c.h;
    this.unbounded = c.unbounded;
    this.cells = c.cells;
    this.pixelW = this.w * 25;
    this.pixelH = this.h * 25;
    let d = this.w * this.h;
    this.g = new Int32Array(d);
    this.f = new Int32Array(d);
    this.parent = new Int32Array(d);
    this.mark = new Uint32Array(d);
    this.stamp = 1;
    this.heap = new Int32Array(1024);
    this.heapLen = 0;
  }
  cell(x, index) {
    return x < 0 || index < 0 || x >= this.w || index >= this.h
      ? 1
      : this.cells[index * this.w + x];
  }
  solid(x, y) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h || (this.cells[y * this.w + x] & 1) !== 0;
  }
  isMask(c, d) {
    return c >= 0 && d >= 0 && c < this.w && d < this.h && (this.cells[d * this.w + c] & 4) !== 0;
  }
  canStep(x, y, x2, y2) {
    return this.solid(x2, y2)
      ? false
      : x2 === x || y2 === y || (!this.solid(x, y2) && !this.solid(x2, y));
  }
  nearestWalkable(x, y, f = 12) {
    if (!this.solid(x, y)) {
      return [x, y];
    }
    for (let index = 1; index <= f; index++) {
      for (let h = -index; h <= index; h++) {
        if (!this.solid(x + h, y - index)) {
          return [x + h, y - index];
        }
        if (!this.solid(x + h, y + index)) {
          return [x + h, y + index];
        }
        if (!this.solid(x - index, y + h)) {
          return [x - index, y + h];
        }
        if (!this.solid(x + index, y + h)) {
          return [x + index, y + h];
        }
      }
    }
    return null;
  }
  reachableNear(x, y2, x2, x3, v = 12) {
    if (this.solid(x, y2)) {
      return null;
    }
    let w = this.w,
      y = w * this.h;
    if (!this.reach || this.reach.length !== y) {
      this.reach = new Uint32Array(y);
      this.reachStamp = 0;
    }
    if (++this.reachStamp > 4294967280) {
      this.reach.fill(0);
      this.reachStamp = 1;
    }
    let reachStamp = this.reachStamp,
      reach = this.reach,
      reachQueue = this.reachQueue;
    if (!reachQueue || reachQueue.length !== y) {
      reachQueue = this.reachQueue = new Int32Array(y);
    }
    let G = 0,
      H = 0;
    for (reachQueue[H++] = y2 * w + x, reach[y2 * w + x] = reachStamp; G < H;) {
      let Q = reachQueue[G++],
        x = Q % w,
        y = (Q - x) / w;
      for (let index = 0; index < 8; index++) {
        let x2 = x + k[index],
          y2 = y + P[index];
        if (!this.canStep(x, y, x2, y2)) {
          continue;
        }
        let Y = y2 * w + x2;
        if (reach[Y] !== reachStamp) {
          reach[Y] = reachStamp;
          reachQueue[H++] = Y;
        }
      }
    }
    if (x2 >= 0 && x3 >= 0 && x2 < w && x3 < this.h && reach[x3 * w + x2] === reachStamp) {
      return [x2, x3];
    }
    let list = null,
      K = 1 / 0,
      N = (Z, a0) => {
        if (Z < 0 || a0 < 0 || Z >= w || a0 >= this.h || reach[a0 * w + Z] !== reachStamp) {
          return;
        }
        let a1 = (Z - x2) * (Z - x2) + (a0 - x3) * (a0 - x3);
        if (a1 < K) {
          K = a1;
          list = [Z, a0];
        }
      };
    for (let index = 1; index <= v && index * index < K; index++) {
      for (let a0 = -index; a0 <= index; a0++) {
        N(x2 + a0, x3 - index);
        N(x2 + a0, x3 + index);
        N(x2 - index, x3 + a0);
        N(x2 + index, x3 + a0);
      }
    }
    return list;
  }
  openUpdate(d, f) {
    if (f === this.heap.length) {
      let integers = new Int32Array(this.heap.length * 2);
      integers.set(this.heap);
      this.heap = integers;
    }
    let heap = this.heap,
      j = this.f;
    heap[f] = d;
    let l = f + 1,
      m = l >> 1;
    for (; m > 0;) {
      let p = heap[l - 1],
        q = heap[m - 1];
      if (j[p] < j[q]) {
        heap[l - 1] = q;
        heap[m - 1] = p;
        l = m;
        m = l >> 1;
      } else {
        return;
      }
    }
  }
  openPop() {
    let heap = this.heap,
      g = this.f,
      j = heap[0],
      l = --this.heapLen;
    heap[0] = heap[l];
    let m = 0;
    for (; (m + 1) * 2 < l;) {
      let o = heap[m],
        p = (m + 1) * 2,
        q = p + 1,
        u = heap[p - 1];
      if (q !== l) {
        let v = heap[q - 1];
        if (g[o] < g[u] && g[o] < g[v]) {
          break;
        }
        if (g[u] <= g[v]) {
          if (g[o] > g[u]) {
            heap[m] = u;
            heap[p - 1] = o;
            m = p - 1;
          } else {
            heap[m] = v;
            heap[q - 1] = o;
            m = q - 1;
          }
        } else {
          if (g[o] > g[v]) {
            heap[m] = v;
            heap[q - 1] = o;
            m = q - 1;
          } else {
            heap[m] = u;
            heap[p - 1] = o;
            m = p - 1;
          }
        }
      } else {
        if (g[o] > g[u]) {
          heap[m] = u;
          heap[p - 1] = o;
          m = p - 1;
        } else {
          break;
        }
      }
    }
    return j;
  }
  findPath(x, y, x2, y2, value6000 = 200000) {
    if (this.solid(x, y) || this.solid(x2, y2)) {
      return null;
    }
    if (x === x2 && y === y2) {
      return new Int16Array([x, y]);
    }
    let w = this.w,
      z = this.g,
      B = this.f,
      parent = this.parent,
      mark = this.mark;
    this.stamp += 2;
    if (this.stamp > 4294967280) {
      mark.fill(0);
      this.stamp = 1;
    }
    let stamp = this.stamp,
      J = stamp + 1;
    this.heapLen = 0;
    let K = y * w + x,
      N = y2 * w + x2;
    z[K] = 0;
    B[K] = D(x - x2, y - y2);
    parent[K] = -1;
    mark[K] = stamp;
    this.openUpdate(K, this.heapLen++);
    let Q = 0;
    for (; this.heapLen > 0;) {
      if (++Q > value6000) {
        return null;
      }
      let R = this.openPop();
      mark[R] = J;
      if (R === N) {
        return this.buildPath(N);
      }
      let x = R % w,
        y = (R - x) / w,
        W = z[R];
      for (let index = 0; index < 8; index++) {
        let x3 = x + k[index],
          y3 = y + P[index];
        if (!this.canStep(x, y, x3, y3)) {
          continue;
        }
        let a0 = y3 * w + x3;
        if (mark[a0] === J) {
          continue;
        }
        let a1 = W + ((index & 1) === 0 ? 14 : 10);
        if (mark[a0] === stamp) {
          if (a1 < z[a0]) {
            B[a0] += a1 - z[a0];
            z[a0] = a1;
            parent[a0] = R;
            this.openUpdate(a0, this.openIndex(a0));
          }
          continue;
        }
        z[a0] = a1;
        B[a0] = a1 + D(x3 - x2, y3 - y2);
        parent[a0] = R;
        mark[a0] = stamp;
        this.openUpdate(a0, this.heapLen++);
      }
    }
    return null;
  }
  openIndex(c) {
    let heap = this.heap;
    for (let index = 0; index < this.heapLen; index++) {
      if (heap[index] === c) {
        return index;
      }
    }
    return this.heapLen;
  }
  buildPath(d) {
    let w = this.w,
      parent = this.parent,
      j = 0;
    for (let o = d; o !== -1; o = parent[o]) {
      j++;
    }
    let int16Array = new Int16Array(j * 2),
      m = j - 1;
    for (let p = d; p !== -1; p = parent[p], m--) {
      let q = p % w;
      int16Array[m * 2] = q;
      int16Array[m * 2 + 1] = (p - q) / w;
    }
    return int16Array;
  }
};
function D(c, d) {
  return ((c < 0 ? -c : c) + (d < 0 ? -d : d)) * 10;
}
export { k as a, P as b, M as c, getDir as d, Grid as e };
