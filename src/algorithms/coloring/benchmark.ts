import { MAX_EXACT_VERTICES } from './exact';
import { ALGORITHMS } from './index';
import { randomGraph } from './random';

export interface BenchmarkOptions {
  sizes?: readonly number[];
  p?: number;
  trials?: number;
  seed?: number;
}

export interface BenchmarkRow {
  n: number;
  p: number;
  algorithm: string;
  trials: number;
  avgColors: number;
  avgMs: number;
}

/** Đo số màu và thời gian trên cùng các đồ thị cho mỗi thuật toán. */
export function benchmark({
  sizes = [8, 12, 20, 30, 50, 100],
  p = 0.3,
  trials = 5,
  seed = 42,
}: BenchmarkOptions = {}): BenchmarkRow[] {
  if (sizes.some((n) => !Number.isSafeInteger(n) || n < 0)) {
    throw new RangeError('Số đỉnh phải là số nguyên không âm.');
  }
  if (!Number.isFinite(p) || p < 0 || p > 1) {
    throw new RangeError('Xác suất cạnh phải nằm trong đoạn [0, 1].');
  }
  if (!Number.isSafeInteger(trials) || trials < 1) {
    throw new RangeError('Số lượt đo phải là số nguyên dương.');
  }
  if (!Number.isSafeInteger(seed)) {
    throw new RangeError('Seed phải là số nguyên an toàn.');
  }

  const algorithms = Object.entries(ALGORITHMS);
  const baseSeed = seed | 0;

  return sizes.flatMap((n) => {
    const stats = algorithms
      .filter(([name]) => name !== 'exact' || n <= MAX_EXACT_VERTICES)
      .map(([name, run]) => ({ name, run, totalColors: 0, totalMs: 0 }));

    for (let trial = 0; trial < trials; trial++) {
      const adj = randomGraph(n, p, baseSeed + trial);
      for (const stat of stats) {
        const result = stat.run(adj);
        stat.totalColors += result.k;
        stat.totalMs += result.ms;
      }
    }

    return stats.map(({ name, totalColors, totalMs }) => ({
      n,
      p,
      algorithm: name,
      trials,
      avgColors: totalColors / trials,
      avgMs: totalMs / trials,
    }));
  });
}
