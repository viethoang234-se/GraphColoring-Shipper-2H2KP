import { colorInOrder } from './greedy';
import type { ColoringAlgorithm } from './index';

/** Welsh–Powell: tô theo bậc giảm dần, cùng bậc thì xét đỉnh có chỉ số nhỏ hơn trước. */
export const welshPowell: ColoringAlgorithm = (adj) => {
  const start = performance.now();
  const degrees = adj.map((neighbors, vertex) => new Set(neighbors.filter((u) => u !== vertex)).size);
  const order = adj.map((_, vertex) => vertex);
  order.sort((a, b) => degrees[b] - degrees[a] || a - b);

  const result = colorInOrder(adj, order, 'welshPowell');
  return { ...result, ms: performance.now() - start };
};
