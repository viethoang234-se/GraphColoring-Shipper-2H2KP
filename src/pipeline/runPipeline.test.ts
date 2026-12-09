import { describe, it, expect } from 'vitest';
import type { Category, Order, RoadGraph } from '../core/types';
import { DEFAULT_OPTIONS } from '../core/config';
import { haversineM } from '../map/geo';
import { isValidColoring } from '../algorithms/coloring/validate';
import { runPipeline } from './runPipeline';

// Một con đường thẳng 6 nút, mỗi nút cách nhau khoảng 500 m. Nút 0 trùng vị trí kho.
const depot = DEFAULT_OPTIONS.depot;
const nodes = Array.from({ length: 6 }, (_, id) => ({ id, lat: depot.lat + id * 0.0045, lng: depot.lng }));
const road: RoadGraph = { nodes, adj: nodes.map(() => []) };
for (let i = 0; i + 1 < nodes.length; i++) {
  const w = haversineM(nodes[i], nodes[i + 1]);
  road.adj[i].push({ to: i + 1, w });
  road.adj[i + 1].push({ to: i, w });
}

/** Đơn đặt đúng tại nút đường `node`. Giờ tính bằng phút từ 0h: 480 = 8:00. */
function order(id: string, node: number, start: number, end: number, category: Category = 'thuong'): Order {
  return { id, pos: { lat: nodes[node].lat, lng: nodes[node].lng }, window: { start, end }, serviceMin: 5, category };
}

const orders = [
  order('A', 1, 480, 600),
  order('B', 2, 480, 600),
  order('C', 3, 480, 600, 'dong-lanh'),
  order('D', 4, 480, 600, 'cong-kenh'),
  order('E', 5, 480, 600),
];

describe('runPipeline', () => {
  const result = runPipeline(orders, road, 'dsatur', DEFAULT_OPTIONS);

  it('gán đúng node đường cho từng đơn', () => {
    expect(result.orders.map((o) => o.nodeId)).toEqual([1, 2, 3, 4, 5]);
  });

  it('đơn đông lạnh và cồng kềnh bị đánh dấu xung đột', () => {
    expect(result.conflict.reasons['2-3']).toContain('loai-hang');
  });

  it('kết quả tô màu hợp lệ trên đồ thị xung đột', () => {
    expect(isValidColoring(result.conflict.adj, result.coloring.colors)).toBe(true);
  });

  it('mỗi đơn nằm trong đúng một chuyến', () => {
    const all = result.routes.flatMap((r) => r.orderIds).sort();
    expect(all).toEqual(['A', 'B', 'C', 'D', 'E']);
  });

  it('C và D nằm ở hai chuyến khác nhau', () => {
    const tripOf = (id: string) => result.routes.findIndex((r) => r.orderIds.includes(id));
    expect(tripOf('C')).not.toBe(tripOf('D'));
  });

  it('mọi lộ trình xuất phát từ kho và đi theo các đoạn đường có thật', () => {
    for (const r of result.routes) {
      expect(r.path[0]).toBe(0);
      for (let i = 0; i + 1 < r.path.length; i++) {
        expect(road.adj[r.path[i]].some((e) => e.to === r.path[i + 1])).toBe(true);
      }
    }
  });

  it('chuyến thứ t giao cho shipper t % 3, ca t / 3 (làm tròn xuống)', () => {
    result.routes.forEach((r, t) => {
      expect(r.color).toBe(t);
      expect(r.shipper).toBe(t % DEFAULT_OPTIONS.shippers);
      expect(r.shift).toBe(Math.floor(t / DEFAULT_OPTIONS.shippers));
    });
  });

  it('chạy được với cả 3 thuật toán đã có', () => {
    for (const name of ['greedy', 'welshPowell', 'dsatur']) {
      const r = runPipeline(orders, road, name, DEFAULT_OPTIONS);
      expect(isValidColoring(r.conflict.adj, r.coloring.colors)).toBe(true);
    }
  });

  it('báo lỗi khi tên thuật toán không tồn tại', () => {
    expect(() => runPipeline(orders, road, 'khong-co', DEFAULT_OPTIONS)).toThrow();
  });

  it('đơn không thể kịp giờ dù đi thẳng từ kho: vẫn dừng, chuyến đó feasible = false', () => {
    // Đơn ở nút 5 (cách kho ~2,5 km, mất ~6 phút) nhưng khung giờ đóng lúc 8:02
    const r = runPipeline([order('X', 5, 470, 482)], road, 'greedy', DEFAULT_OPTIONS);
    expect(r.routes).toHaveLength(1);
    expect(r.routes[0].orderIds).toEqual(['X']);
    expect(r.routes[0].feasible).toBe(false);
  });

  it('trong một chuyến, đơn hết hạn sớm được giao trước dù ở xa hơn', () => {
    // P ở gần kho nhưng hẹn 10:00–11:40; Q ở xa hơn nhưng hẹn 8:00–8:20. Hai đơn không xung đột nên chung chuyến.
    const r = runPipeline([order('P', 1, 600, 700), order('Q', 5, 480, 500)], road, 'greedy', DEFAULT_OPTIONS);
    expect(r.routes).toHaveLength(1);
    expect(r.routes[0].orderIds).toEqual(['Q', 'P']);
    expect(r.routes[0].feasible).toBe(true);
  });
});
