/** Sinh số giả ngẫu nhiên trong [0, 1) với trạng thái 32 bit. */
export function mulberry32(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 0x100000000;
  };
}

/** Đồ thị vô hướng G(n, p): mỗi cặp đỉnh khác nhau có cạnh với xác suất p. */
export function randomGraph(n: number, p: number, seed: number): number[][] {
  const random = mulberry32(seed);
  const adj: number[][] = Array.from({ length: n }, () => []);

  for (let u = 0; u < n; u++) {
    for (let v = u + 1; v < n; v++) {
      if (random() < p) {
        adj[u].push(v);
        adj[v].push(u);
      }
    }
  }

  return adj;
}
