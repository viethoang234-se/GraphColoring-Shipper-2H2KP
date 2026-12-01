import { describe, expect, it } from 'vitest';
import { complete, crown, cycle, fromEdges } from './graphs';
import { ALGORITHMS } from './index';
import { isValidColoring } from './validate';
import { welshPowell } from './welshPowell';

describe('welshPowell', () => {
  it('đồ thị rỗng: 0 màu và 0 bước', () => {
    expect(welshPowell([])).toMatchObject({ algorithm: 'welshPowell', colors: [], k: 0, steps: [] });
  });

  it('đăng ký thuật toán và tô theo bậc giảm dần, phá hòa theo chỉ số đỉnh', () => {
    const adj = fromEdges(5, [[2, 0], [2, 1], [2, 3]]);
    const result = ALGORITHMS.welshPowell(adj);

    expect(result.steps.map(({ vertex }) => vertex)).toEqual([2, 0, 1, 3, 4]);
    expect(result.colors).toEqual([1, 1, 0, 1, 0]);
  });

  it('tìm cách tô hợp lệ cho đồ thị đầy đủ và chu trình', () => {
    for (const [adj, k] of [[complete(4), 4], [cycle(6), 2], [cycle(5), 3]] as const) {
      const result = welshPowell(adj);
      expect(result.k).toBe(k);
      expect(isValidColoring(adj, result.colors)).toBe(true);
    }
  });

  it('đồ thị vương miện cùng bậc: vẫn có thể dùng 4 màu', () => {
    const adj = crown(4);
    const result = welshPowell(adj);

    expect(result.k).toBe(4);
    expect(isValidColoring(adj, result.colors)).toBe(true);
  });
});
