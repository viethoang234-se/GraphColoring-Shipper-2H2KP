import { describe, it, expect } from 'vitest';
import type { BenchmarkRow } from '../algorithms/coloring/benchmark';
import { axisScale, barHeight, pivot } from './chart';

function row(n: number, algorithm: string, avgColors: number): BenchmarkRow {
  return { n, p: 0.3, algorithm, trials: 5, avgColors, avgMs: 0.1 };
}

describe('barHeight', () => {
  it('cột k = 8 cao gấp đôi cột k = 4 (trục bắt đầu từ 0)', () => {
    expect(barHeight(8, 10, 200)).toBe(2 * barHeight(4, 10, 200));
  });
  it('giá trị 0 thì cột cao 0, giá trị bằng đỉnh trục thì cao hết khung', () => {
    expect(barHeight(0, 10, 200)).toBe(0);
    expect(barHeight(10, 10, 200)).toBe(200);
  });
});

describe('axisScale', () => {
  it('trục đủ cao để chứa giá trị lớn nhất, vạch chia đều', () => {
    expect(axisScale(4.4)).toEqual({ max: 5, step: 1 });
    expect(axisScale(14.6)).toEqual({ max: 16, step: 2 });
    expect(axisScale(23)).toEqual({ max: 25, step: 5 });
  });
  it('không có dữ liệu thì trục vẫn cao ít nhất một vạch', () => {
    expect(axisScale(0)).toEqual({ max: 1, step: 1 });
  });
});

describe('pivot', () => {
  const rows = [row(10, 'greedy', 4), row(10, 'exact', 3), row(30, 'greedy', 6)];
  it('giữ thứ tự số đỉnh và thuật toán như trong kết quả', () => {
    const t = pivot(rows);
    expect(t.sizes).toEqual([10, 30]);
    expect(t.algorithms).toEqual(['greedy', 'exact']);
  });
  it('cặp không chạy (quay lui với n > 20) trả về undefined', () => {
    const t = pivot(rows);
    expect(t.cell(10, 'exact')?.avgColors).toBe(3);
    expect(t.cell(30, 'exact')).toBeUndefined();
  });
});
