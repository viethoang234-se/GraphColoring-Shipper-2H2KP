import { describe, expect, it } from 'vitest';
import { exact } from './exact';
import { complete, cycle, fromEdges, petersen } from './graphs';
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

  it('hiện lượt thử 2 màu thất bại trước khi tô C5 bằng 3 màu', () => {
    const adj = cycle(5);
    expect(cliqueLowerBound(adj)).toBe(2);

    const result = exact(adj);
    expect(result.k).toBe(3);
    expect(result.steps.map(({ color }) => color)).toEqual([
      0, 1, 0, 1, -1, -1, -1, -1,
      0, 1, 0, 1, 2,
    ]);
    expect(result.steps[0].note).toContain('Thử với 2 màu');
    expect(result.steps[8].note).toContain('Thử với 3 màu');

    const replay = Array<number>(adj.length).fill(-1);
    for (const { vertex, color } of result.steps) replay[vertex] = color;
    expect(replay).toEqual(result.colors);
    expect(exact(petersen()).k).toBe(3);
  });

  it('ghi bước gỡ màu trong lượt thành công để animation phát lại được nghiệm', () => {
    // Thứ tự theo bậc tô đỉnh 0 và 1 trước, buộc đổi màu đỉnh 1 khi thử 2 màu.
    const adj = fromEdges(6, [[0, 3], [0, 5], [1, 2], [1, 4], [2, 3]]);
    const result = exact(adj);

    expect(result.k).toBe(2);
    expect(result.steps.filter(({ color }) => color === -1)).toEqual([
      { vertex: 2, color: -1, note: 'Quay lui: bỏ màu đỉnh 2' },
      { vertex: 1, color: -1, note: 'Quay lui: bỏ màu đỉnh 1' },
    ]);

    const replay = Array<number>(adj.length).fill(-1);
    for (const { vertex, color } of result.steps) replay[vertex] = color;
    expect(replay).toEqual(result.colors);
    expect(isValidColoring(adj, replay)).toBe(true);
  });
});
