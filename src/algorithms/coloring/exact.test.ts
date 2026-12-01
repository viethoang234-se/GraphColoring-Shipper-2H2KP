import { describe, expect, it } from 'vitest';
import { exact } from './exact';
import { complete, cycle, petersen } from './graphs';
import { ALGORITHMS } from './index';
import { cliqueLowerBound, isValidColoring } from './validate';

describe('exact', () => {
  it('tô đồ thị rỗng với 0 màu và chặn đồ thị trên 20 đỉnh', () => {
    expect(exact([])).toMatchObject({ algorithm: 'exact', colors: [], k: 0, steps: [] });
    expect(exact(complete(20)).k).toBe(20);
    expect(() => exact(complete(21))).toThrow(RangeError);
  });

  it('tìm đúng sắc số của tam giác và chu trình chẵn/lẻ', () => {
    for (const [adj, k] of [[complete(3), 3], [cycle(6), 2], [cycle(5), 3]] as const) {
      const result = ALGORITHMS.exact(adj);

      expect(result.k).toBe(k);
      expect(isValidColoring(adj, result.colors)).toBe(true);
    }
  });

  it('tăng k khi cận dưới clique chưa đủ và ghi các bước của nghiệm cuối', () => {
    const adj = petersen();
    expect(cliqueLowerBound(adj)).toBe(2);

    const result = exact(adj);
    expect(result.k).toBe(3);
    expect(isValidColoring(adj, result.colors)).toBe(true);
    expect(result.steps.map(({ vertex }) => vertex).sort((a, b) => a - b)).toEqual(adj.map((_, i) => i));
    for (const { vertex, color } of result.steps) {
      expect(color).toBe(result.colors[vertex]);
    }
  });
});
