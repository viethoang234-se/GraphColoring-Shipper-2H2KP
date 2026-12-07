import { describe, expect, it } from 'vitest';
import { benchmark } from './benchmark';
import { ALGORITHMS } from './index';
import { randomGraph } from './random';

describe('benchmark tô màu', () => {
  it('đo các cỡ đồ thị mặc định và trả về thời gian hợp lệ', () => {
    const rows = benchmark();

    expect([...new Set(rows.map(({ n }) => n))]).toEqual([8, 12, 20, 30, 50, 100]);
    expect(rows).toHaveLength(21);
    for (const { n, p, trials, avgColors, avgMs } of rows) {
      expect(p).toBe(0.3);
      expect(trials).toBe(5);
      expect(avgColors).toBeGreaterThanOrEqual(1);
      expect(avgColors).toBeLessThanOrEqual(n);
      expect(Number.isFinite(avgMs)).toBe(true);
      expect(avgMs).toBeGreaterThanOrEqual(0);
    }
  });

  it('chạy exact ở n = 20 và giữ ba thuật toán còn lại ở n = 21', () => {
    const rows = benchmark({ sizes: [20, 21], p: 0, trials: 1 });
    const algorithms = (n: number) => rows.filter((row) => row.n === n).map((row) => row.algorithm).sort();

    expect(algorithms(20)).toEqual(['dsatur', 'exact', 'greedy', 'welshPowell']);
    expect(algorithms(21)).toEqual(['dsatur', 'greedy', 'welshPowell']);
  });

  it.each([
    { n: 0, p: 0.5, expected: 0 },
    { n: 7, p: 0, expected: 1 },
    { n: 7, p: 1, expected: 7 },
  ])('trả về trung bình $expected màu ở n=$n, p=$p', ({ n, p, expected }) => {
    const rows = benchmark({ sizes: [n], p, trials: 2 });

    expect(rows.map(({ avgColors }) => avgColors)).toEqual(Array(4).fill(expected));
  });

  it('tính trung bình trên cùng các đồ thị từ những seed liên tiếp', () => {
    const n = 8;
    const p = 0.45;
    const seed = 61;
    const graphs = [61, 62, 63].map((s) => randomGraph(n, p, s));
    const rows = benchmark({ sizes: [n], p, seed, trials: graphs.length });

    for (const row of rows) {
      const totalColors = graphs.reduce((total, adj) => total + ALGORITHMS[row.algorithm](adj).k, 0);
      expect(row.avgColors).toBe(totalColors / graphs.length);
    }
  });

  it.each([
    { sizes: [-1] },
    { sizes: [1.5] },
    { p: -0.1 },
    { p: 1.1 },
    { trials: 0 },
    { seed: 1.5 },
  ])('báo lỗi với tham số không hợp lệ %j', (options) => {
    expect(() => benchmark(options)).toThrow(RangeError);
  });
});
