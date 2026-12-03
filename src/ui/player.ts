import type { ColoringStep } from '../core/types';

/** Màu của n đỉnh sau khi áp dụng `upto` bước đầu tiên. Chưa tô = -1. */
export function colorsAtStep(n: number, steps: ColoringStep[], upto: number): number[] {
  // Bắt đầu từ trạng thái "chưa tô gì", rồi áp dụng lần lượt từng bước.
  // Tính lại từ đầu mỗi lần nên muốn lùi hay tiến chỉ cần đổi số upto.
  const colors = Array.from({ length: n }, () => -1);
  const last = Math.min(upto, steps.length); // upto vượt quá số bước thì dừng ở bước cuối
  for (let i = 0; i < last; i++) {
    const { vertex, color } = steps[i];
    colors[vertex] = color; // color = -1 (quay lui) thì đỉnh trở lại chưa tô
  }
  return colors;
}
