import { describe, it, expect } from 'vitest';
import type { Order, RoadGraph } from '../core/types';
import { ordersOffMap } from './area';

// Bản đồ nhỏ: 2 nút đường ở khu chợ Bến Thành
const road: RoadGraph = {
  nodes: [
    { id: 0, lat: 10.7725, lng: 106.698 },
    { id: 1, lat: 10.775, lng: 106.7 },
  ],
  adj: [[{ to: 1, w: 350 }], [{ to: 0, w: 350 }]],
};

function order(id: string, lat: number, lng: number): Order {
  return { id, pos: { lat, lng }, window: { start: 480, end: 540 }, serviceMin: 5, category: 'thuong' };
}

describe('ordersOffMap (KT08)', () => {
  it('đơn gần đường trên bản đồ thì không cảnh báo', () => {
    expect(ordersOffMap([order('A', 10.773, 106.6985)], road)).toEqual([]);
  });
  it('đơn ở Hà Nội bị cảnh báo là ngoài vùng bản đồ', () => {
    const orders = [order('A', 10.773, 106.6985), order('HN', 21.0285, 105.8542)];
    expect(ordersOffMap(orders, road)).toEqual(['HN']);
  });
  it('bản đồ rỗng thì không cảnh báo', () => {
    expect(ordersOffMap([order('HN', 21.0285, 105.8542)], { nodes: [], adj: [] })).toEqual([]);
  });
});
