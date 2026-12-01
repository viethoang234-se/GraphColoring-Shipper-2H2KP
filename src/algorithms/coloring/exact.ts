import type { ColoringAlgorithm } from './index';
import { cliqueLowerBound } from './validate';

/** Tìm sắc số bằng quay lui trên đồ thị vô hướng có tối đa 20 đỉnh. */
export const exact: ColoringAlgorithm = (adj) => {
  const start = performance.now();
  const n = adj.length;
  if (n > 20) throw new RangeError('Tô màu chính xác hỗ trợ tối đa 20 đỉnh.');

  const neighbors = adj.map((list, vertex) => [...new Set(list.filter((u) => u !== vertex))]);
  const order = adj.map((_, vertex) => vertex);
  order.sort((a, b) => neighbors[b].length - neighbors[a].length || a - b);
  const colors = Array<number>(n).fill(-1);

  function search(depth: number, usedColors: number, k: number): boolean {
    if (depth === n) return true;

    const vertex = order[depth];
    const forbidden = new Set(neighbors[vertex].map((u) => colors[u]));
    // Các màu chưa dùng có thể đổi tên cho nhau, nên chỉ thử thêm màu tiếp theo.
    for (let color = 0; color < Math.min(usedColors + 1, k); color++) {
      if (forbidden.has(color)) continue;
      colors[vertex] = color;
      if (search(depth + 1, Math.max(usedColors, color + 1), k)) return true;
      colors[vertex] = -1;
    }
    return false;
  }

  for (let k = cliqueLowerBound(neighbors); k <= n; k++) {
    if (!search(0, 0, k)) continue;

    const steps = order.map((vertex) => ({
      vertex,
      color: colors[vertex],
      note: `Tô với ${k} màu: đỉnh ${vertex} nhận màu ${colors[vertex]}`,
    }));
    return { algorithm: 'exact', colors, k, steps, ms: performance.now() - start };
  }

  throw new Error('Không tìm được cách tô màu cho đồ thị.');
};
