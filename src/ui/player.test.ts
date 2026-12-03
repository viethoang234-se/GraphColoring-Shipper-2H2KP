import { describe, it, expect } from 'vitest';
import type { ColoringStep } from '../core/types';
import { colorsAtStep } from './player';

const steps: ColoringStep[] = [
  { vertex: 2, color: 0, note: '' },
  { vertex: 0, color: 1, note: '' },
  { vertex: 1, color: 0, note: '' },
];

describe('colorsAtStep', () => {
  it('bước 0: chưa đỉnh nào được tô (-1)', () => {
    expect(colorsAtStep(3, steps, 0)).toEqual([-1, -1, -1]);
  });
  it('sau 2 bước: đỉnh 2 và đỉnh 0 đã có màu', () => {
    expect(colorsAtStep(3, steps, 2)).toEqual([1, -1, 0]);
  });
  it('sau mọi bước: đủ màu', () => {
    expect(colorsAtStep(3, steps, 3)).toEqual([1, 0, 0]);
  });
  it('bước quay lui (màu -1) xóa màu đã thử', () => {
    const back: ColoringStep[] = [...steps, { vertex: 1, color: -1, note: 'quay lui' }];
    expect(colorsAtStep(3, back, 4)).toEqual([1, -1, 0]);
  });
});
