import { describe, expect, it } from 'vitest';
import type { Coloring } from '../../core/types';
import { complete, crown, cycle, petersen } from './graphs';
import { ALGORITHMS } from './index';
import { mulberry32, randomGraph } from './random';
import { cliqueLowerBound, isValidColoring } from './validate';

const algorithmNames = ['greedy', 'welshPowell', 'dsatur', 'exact'] as const;
const sampleGraphs = [
  { name: 'đồ thị rỗng', adj: [], chromaticNumber: 0 },
  { name: 'K5', adj: complete(5), chromaticNumber: 5 },
  { name: 'C6', adj: cycle(6), chromaticNumber: 2 },
  { name: 'C5', adj: cycle(5), chromaticNumber: 3 },
  { name: 'vương miện 8 đỉnh', adj: crown(4), chromaticNumber: 2 },
  { name: 'Petersen', adj: petersen(), chromaticNumber: 3 },
];

function graphCases(sizes: number[], firstSeed: number) {
  const probabilities = [0.1, 0.3, 0.5, 0.8];
  return sizes.flatMap((n, i) => probabilities.map((p, j) => ({
    n,
    p,
    seed: firstSeed + i * probabilities.length + j,
  })));
}

function expectValidResult(adj: number[][], result: Coloring, algorithm: string) {
  expect(result.algorithm).toBe(algorithm);
  expect(isValidColoring(adj, result.colors)).toBe(true);
  expect(result.k).toBe(new Set(result.colors).size);
  expect(result.k).toBeGreaterThanOrEqual(cliqueLowerBound(adj));
  const maxColors = adj.length === 0 ? 0 : 1 + Math.max(...adj.map((neighbors) => neighbors.length));
  expect(result.k).toBeLessThanOrEqual(maxColors);
  expect(Number.isFinite(result.ms)).toBe(true);
  expect(result.ms).toBeGreaterThanOrEqual(0);

  const replay = Array<number>(adj.length).fill(-1);
  for (const { vertex, color, note } of result.steps) {
    expect(vertex).toBeGreaterThanOrEqual(0);
    expect(vertex).toBeLessThan(adj.length);
    expect(note).not.toBe('');
    replay[vertex] = color;
  }
  expect(replay).toEqual(result.colors);
}

describe.each(algorithmNames)('bộ test chung cho %s', (algorithm) => {
  it.each(sampleGraphs)('tô hợp lệ $name', ({ adj, chromaticNumber }) => {
    const result = ALGORITHMS[algorithm](adj);

    expectValidResult(adj, result, algorithm);
    expect(result.k).toBeGreaterThanOrEqual(chromaticNumber);
    if (algorithm === 'exact') expect(result.k).toBe(chromaticNumber);
  });

  it.each(graphCases([5, 8, 12, 20], 101))('tô hợp lệ n=$n, p=$p, seed=$seed', ({ n, p, seed }) => {
    const adj = randomGraph(n, p, seed);
    const before = adj.map((neighbors) => [...neighbors]);

    expectValidResult(adj, ALGORITHMS[algorithm](adj), algorithm);
    expect(adj).toEqual(before);
  });
});

describe('so sánh số màu', () => {
  it.each(graphCases([8, 12, 20], 201))('exact không dùng nhiều màu hơn heuristic tại n=$n, p=$p, seed=$seed', ({ n, p, seed }) => {
    const adj = randomGraph(n, p, seed);
    const exact = ALGORITHMS.exact(adj);

    expectValidResult(adj, exact, 'exact');
    for (const name of ['greedy', 'welshPowell', 'dsatur']) {
      const heuristic = ALGORITHMS[name](adj);
      expectValidResult(adj, heuristic, name);
      expect(exact.k).toBeLessThanOrEqual(heuristic.k);
    }
  });
});

describe('sinh đồ thị ngẫu nhiên', () => {
  it('mulberry32 tái lập cùng chuỗi theo seed và cho giá trị trong [0, 1)', () => {
    const sequence = (seed: number) => Array.from({ length: 16 }, mulberry32(seed));
    const values = sequence(42);

    expect(values).toEqual(sequence(42));
    expect(values).not.toEqual(sequence(43));
    expect(values.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it('randomGraph tái lập danh sách kề với cùng seed', () => {
    expect(randomGraph(10, 0.4, 42)).toEqual(randomGraph(10, 0.4, 42));
    expect(randomGraph(10, 0.4, 42)).not.toEqual(randomGraph(10, 0.4, 43));
  });

  it('xử lý đồ thị rỗng và hai đầu mút của xác suất', () => {
    expect(randomGraph(0, 0.5, 42)).toEqual([]);
    expect(randomGraph(4, 0, 42)).toEqual([[], [], [], []]);
    expect(randomGraph(4, 1, 42)).toEqual(complete(4));
  });

  it('sinh đồ thị vô hướng không có khuyên hay cạnh trùng', () => {
    const adj = randomGraph(20, 0.5, 42);

    expect(adj).toHaveLength(20);
    for (const [vertex, neighbors] of adj.entries()) {
      expect(neighbors).not.toContain(vertex);
      expect(new Set(neighbors).size).toBe(neighbors.length);
      for (const neighbor of neighbors) expect(adj[neighbor]).toContain(vertex);
    }
  });
});
