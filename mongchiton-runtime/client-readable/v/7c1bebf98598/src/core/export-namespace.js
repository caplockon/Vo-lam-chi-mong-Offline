var defineProperty = Object.defineProperty,
  e = (f, g) => {
    for (var key in g) {
      defineProperty(f, key, { get: g[key], enumerable: true });
    }
  };
export { e as a };
