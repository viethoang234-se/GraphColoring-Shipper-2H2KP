import { describe, it, expect } from 'vitest';
import type { RoadGraph } from '../core/types';
import { DEFAULT_OPTIONS, type PipelineOptions } from '../core/config';
import { buildConflictGraph } from '../conflict/buildConflictGraph';
import { snapOrders } from '../map/snap';
import { dijkstra } from '../algorithms/shortest-path/dijkstra';
import { ALGORITHMS } from '../algorithms/coloring';
import { cliqueLowerBound, isValidColoring } from '../algorithms/coloring/validate';
import { parseOrdersJson } from '../ui/io';
import graphRaw from './graph.json?raw';
import expectedRaw from './test-expected.json?raw';
import demo8 from './demo-8.json?raw';
import demo30 from './demo-30.json?raw';
import t1 from './test-1-don.json?raw';
import t2 from './test-khong-xung-dot.json?raw';
import t3 from './test-clique-5.json?raw';
import t4 from './test-khung-gio.json?raw';
import t5 from './test-lanh-cong-kenh.json?raw';
import t6 from './test-xa-nhau.json?raw';
import t7 from './test-so-sanh-15.json?raw';

// Bộ dữ liệu kiểm thử của TV5 (T25). Mỗi file có đáp án đã biết, ghi trong test-expected.json.
// Test chạy đúng chuỗi xử lý thật: ghép đơn vào nút đường → Dijkstra → đồ thị xung đột → tô màu.

interface Expected {
  file: string;
  moTa: string;
  tuyChon?: Partial<PipelineOptions>;
  soDon: number;
  soCanh: number;
  omega: number;
  chi: number;
  lyDo: Record<string, number>;
  greedy?: number;
  welshPowell?: number;
  dsatur?: number;
}

const FILES: Record<string, string> = {
  'demo-8': demo8,
  'demo-30': demo30,
  'test-1-don': t1,
  'test-khong-xung-dot': t2,
  'test-clique-5': t3,
  'test-khung-gio': t4,
  'test-lanh-cong-kenh': t5,
  'test-xa-nhau': t6,
  'test-so-sanh-15': t7,
};

const graph = JSON.parse(graphRaw) as RoadGraph;
const expected = JSON.parse(expectedRaw) as Expected[];

/** Chạy từ file JSON đến đồ thị xung đột, dùng quãng đường thật trên graph.json. */
function conflictGraphOf(text: string, over: Partial<PipelineOptions> = {}) {
  const orders = snapOrders(parseOrdersJson(text), graph);
  const rows = orders.map((o) => dijkstra(graph, o.nodeId!).dist);
  const distM = orders.map((_, i) => orders.map((_, j) => rows[i][orders[j].nodeId!]));
  return buildConflictGraph(orders, distM, { ...DEFAULT_OPTIONS, ...over });
}

describe('bộ dữ liệu kiểm thử (T25)', () => {
  it('mọi bộ dữ liệu trong test-expected.json đều có file', () => {
    for (const e of expected) expect(FILES[e.file], e.file).toBeDefined();
  });

  for (const e of expected) {
    describe(`${e.file}: ${e.moTa}`, () => {
      const g = conflictGraphOf(FILES[e.file], e.tuyChon);
      const edges = g.adj.reduce((s, a) => s + a.length, 0) / 2;

      it('số đơn, số cạnh xung đột và số lần mỗi lý do', () => {
        expect(g.adj.length).toBe(e.soDon);
        expect(edges).toBe(e.soCanh);
        const count: Record<string, number> = {};
        for (const rs of Object.values(g.reasons)) for (const r of rs) count[r] = (count[r] ?? 0) + 1;
        expect(count).toEqual(e.lyDo);
      });

      it('cận dưới clique và mọi thuật toán cho cách tô hợp lệ, không ít hơn χ', () => {
        expect(cliqueLowerBound(g.adj)).toBe(e.omega);
        for (const [name, run] of Object.entries(ALGORITHMS)) {
          if (name === 'exact' && g.adj.length > 20) continue; // quay lui chỉ chạy tới 20 đỉnh
          const c = run(g.adj);
          expect(isValidColoring(g.adj, c.colors), name).toBe(true);
          expect(c.k, name).toBeGreaterThanOrEqual(e.chi);
        }
      });

      it('sắc số χ đúng như đáp án', () => {
        if (g.adj.length <= 20) {
          expect(ALGORITHMS.exact(g.adj).k).toBe(e.chi);
        } else {
          // Quá 20 đỉnh: cận dưới clique ≤ χ ≤ k của DSatur; hai số bằng nhau nên χ bằng chúng.
          expect(ALGORITHMS.dsatur(g.adj).k).toBe(e.omega);
          expect(e.omega).toBe(e.chi);
        }
      });

      if (e.greedy !== undefined) {
        it('so sánh thuật toán: số màu của từng thuật toán', () => {
          expect(ALGORITHMS.greedy(g.adj).k).toBe(e.greedy);
          expect(ALGORITHMS.welshPowell(g.adj).k).toBe(e.welshPowell);
          expect(ALGORITHMS.dsatur(g.adj).k).toBe(e.dsatur);
        });
      }
    });
  }
});
