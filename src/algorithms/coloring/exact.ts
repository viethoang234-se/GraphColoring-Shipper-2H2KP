import type { ColoringStep } from '../../core/types';
import type { ColoringAlgorithm } from './index';
import { cliqueLowerBound } from './validate';

export const MAX_EXACT_VERTICES = 20;

/** Tìm sắc số bằng quay lui trên đồ thị vô hướng có tối đa 20 đỉnh. */
export const exact: ColoringAlgorithm = (adj) => {
  const start = performance.now();
  const n = adj.length;
  if (n > MAX_EXACT_VERTICES) {
    throw new RangeError(`Tô màu chính xác hỗ trợ tối đa ${MAX_EXACT_VERTICES} đỉnh.`);
  }

  const neighbors = adj.map((list, vertex) => [...new Set(list.filter((u) => u !== vertex))]);
  const order = adj.map((_, vertex) => vertex);
  order.sort((a, b) => neighbors[b].length - neighbors[a].length || a - b);
  const colors = Array<number>(n).fill(-1);
  const steps: ColoringStep[] = [];

  function search(depth: number, usedColors: number, k: number): boolean {
    if (depth === n) return true;

    const vertex = order[depth];
    const forbidden = new Set(neighbors[vertex].map((u) => colors[u]));
    // Các màu chưa dùng có thể đổi tên cho nhau, nên chỉ thử thêm màu tiếp theo.
    for (let color = 0; color < Math.min(usedColors + 1, k); color++) {
      if (forbidden.has(color)) continue;
      colors[vertex] = color;
      const note = depth === 0
        ? `Thử với ${k} màu: đỉnh ${vertex} nhận màu ${color}`
        : `Thử màu ${color} cho đỉnh ${vertex}`;
      steps.push({ vertex, color, note });
      if (search(depth + 1, Math.max(usedColors, color + 1), k)) return true;
      colors[vertex] = -1;
      steps.push({ vertex, color: -1, note: `Quay lui: bỏ màu đỉnh ${vertex}` });
    }
    return false;
  }

  for (let k = cliqueLowerBound(neighbors); k <= n; k++) {
    if (search(0, 0, k)) {
      return { algorithm: 'exact', colors, k, steps, ms: performance.now() - start };
    }
  }

  throw new Error('Không tìm được cách tô màu cho đồ thị.');
};
