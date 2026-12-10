// Phần tính toán của biểu đồ so sánh (T27). Tách khỏi component để viết test được.

import type { BenchmarkRow } from '../algorithms/coloring/benchmark';

/** Tên thuật toán hiện cho người dùng. Thuật toán chưa có tên ở đây thì hiện tên trong code. */
export const ALGO_LABEL: Record<string, string> = {
  greedy: 'Greedy (tham lam)',
  welshPowell: 'Welsh–Powell',
  dsatur: 'DSatur',
  exact: 'Quay lui (chính xác, tối đa 20 đơn)',
};

/**
 * Chọn giá trị lớn nhất của trục dọc và khoảng cách giữa hai vạch chia.
 * Trục luôn bắt đầu từ 0; max là bội của step và không nhỏ hơn giá trị lớn nhất.
 */
export function axisScale(maxValue: number): { max: number; step: number } {
  const step = maxValue <= 10 ? 1 : maxValue <= 20 ? 2 : 5;
  return { max: Math.max(step, Math.ceil(maxValue / step) * step), step };
}

/** Chiều cao cột (pixel): tỉ lệ thuận với giá trị, trục bắt đầu từ 0. */
export function barHeight(value: number, axisMax: number, plotHeight: number): number {
  if (axisMax <= 0) return 0;
  return (Math.max(0, Math.min(value, axisMax)) / axisMax) * plotHeight;
}

/**
 * Xếp các dòng kết quả thành bảng: danh sách số đỉnh n, danh sách thuật toán (giữ thứ tự xuất hiện)
 * và hàm lấy dòng của một cặp (n, thuật toán). Cặp không có (quay lui với n > 20) trả về undefined.
 */
export function pivot(rows: BenchmarkRow[]) {
  const sizes = [...new Set(rows.map((r) => r.n))];
  const algorithms = [...new Set(rows.map((r) => r.algorithm))];
  const byKey = new Map(rows.map((r) => [`${r.n}|${r.algorithm}`, r]));
  return { sizes, algorithms, cell: (n: number, algorithm: string) => byKey.get(`${n}|${algorithm}`) };
}
