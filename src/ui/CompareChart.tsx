// T27: biểu đồ cột nhóm so sánh số màu (số chuyến) của các thuật toán, vẽ bằng SVG thuần,
// kèm bảng thời gian chạy. Số liệu lấy từ benchmark() của TV2 (T28): trung bình trên 5 đồ thị ngẫu nhiên.

import { useState } from 'react';
import { benchmark, type BenchmarkRow } from '../algorithms/coloring/benchmark';
import { ALGO_LABEL, axisScale, barHeight, pivot } from './chart';
import { colorOf } from './palette';

const SIZES = [10, 20, 30, 50, 100]; // số đỉnh n trên trục ngang
const P = 0.3; // xác suất có cạnh giữa hai đỉnh
const SEED = 1; // cố định để chạy lại luôn ra cùng số

// Kích thước khung vẽ (đơn vị của viewBox)
const W = 760;
const H = 340;
const PAD = { left: 48, right: 16, top: 16, bottom: 44 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

/** Số màu trung bình: số nguyên giữ nguyên, số lẻ ghi 1 chữ số thập phân. */
function fmt(v: number): string {
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

export function CompareChart() {
  const [rows, setRows] = useState<BenchmarkRow[] | null>(null);

  // Chỉ chạy khi bấm nút, không chạy ngay lúc mở trang
  function run() {
    setRows(benchmark({ sizes: SIZES, p: P, seed: SEED }));
  }

  if (!rows) {
    return (
      <div className="compare-start">
        <p>
          Chạy 4 thuật toán trên đồ thị ngẫu nhiên có {SIZES.join(', ')} đỉnh (xác suất cạnh {P}), mỗi cỡ lấy trung bình
          5 đồ thị, rồi so sánh số màu và thời gian.
        </p>
        <button className="btn-run" onClick={run}>
          Chạy so sánh
        </button>
      </div>
    );
  }

  const table = pivot(rows);
  const { max, step } = axisScale(Math.max(...rows.map((r) => r.avgColors)));
  const ticks = Array.from({ length: max / step + 1 }, (_, i) => i * step);

  // Mỗi nhóm (một giá trị n) chiếm một khoảng bằng nhau; trong nhóm, mỗi thuật toán một cột
  const groupW = PLOT_W / table.sizes.length;
  const barW = Math.min(28, (groupW * 0.8) / table.algorithms.length);

  // Câu kết luận lấy từ số liệu ở n lớn nhất
  const lastN = table.sizes[table.sizes.length - 1];
  const atLast = rows.filter((r) => r.n === lastN);
  const fewest = atLast.reduce((a, b) => (b.avgColors < a.avgColors ? b : a));
  const slowest = atLast.reduce((a, b) => (b.avgMs > a.avgMs ? b : a));
  const name = (alg: string) => ALGO_LABEL[alg] ?? alg;

  return (
    <div className="compare">
      <div className="compare-head">
        <ul className="trip-legend compare-legend">
          {table.algorithms.map((alg, i) => (
            <li key={alg}>
              <i style={{ background: colorOf(i) }} />
              {name(alg)}
            </li>
          ))}
        </ul>
        <button onClick={run}>Chạy lại</button>
      </div>

      <div className="chart-frame">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Biểu đồ số màu theo số đỉnh">
          {/* Trục dọc: vạch chia và nhãn số màu, bắt đầu từ 0 */}
          {ticks.map((t) => {
            const y = PAD.top + PLOT_H - barHeight(t, max, PLOT_H);
            return (
              <g key={t}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke="#dfe9e3" />
                <text x={PAD.left - 8} y={y} textAnchor="end" dominantBaseline="central" fontSize={12} fill="#4a5a52">
                  {t}
                </text>
              </g>
            );
          })}
          <text
            transform={`translate(14 ${PAD.top + PLOT_H / 2}) rotate(-90)`}
            textAnchor="middle"
            fontSize={12}
            fill="#4a5a52"
          >
            Số màu k (số chuyến)
          </text>

          {/* Các nhóm cột */}
          {table.sizes.map((n, gi) => {
            // Chỉ lấy các thuật toán có chạy ở n này (quay lui không chạy khi n > 20), rồi căn giữa nhóm cột
            const present = table.algorithms.filter((alg) => table.cell(n, alg));
            const x0 = PAD.left + gi * groupW + (groupW - barW * present.length) / 2;
            return (
              <g key={n}>
                {present.map((alg, k) => {
                  const r = table.cell(n, alg)!;
                  const ai = table.algorithms.indexOf(alg); // màu theo thuật toán, giống chú thích
                  const h = barHeight(r.avgColors, max, PLOT_H);
                  const x = x0 + k * barW;
                  return (
                    <g key={alg}>
                      <rect x={x + 2} y={PAD.top + PLOT_H - h} width={barW - 4} height={h} rx={3} fill={colorOf(ai)}>
                        <title>{`${name(alg)}, n = ${n}: trung bình ${fmt(r.avgColors)} màu`}</title>
                      </rect>
                      <text
                        x={x + barW / 2}
                        y={PAD.top + PLOT_H - h - 5}
                        textAnchor="middle"
                        fontSize={10}
                        fill="#1d2b24"
                      >
                        {fmt(r.avgColors)}
                      </text>
                    </g>
                  );
                })}
                <text
                  x={PAD.left + gi * groupW + groupW / 2}
                  y={H - 22}
                  textAnchor="middle"
                  fontSize={13}
                  fill="#1d2b24"
                >
                  n = {n}
                </text>
              </g>
            );
          })}
          <line x1={PAD.left} x2={W - PAD.right} y1={PAD.top + PLOT_H} y2={PAD.top + PLOT_H} stroke="#1d2b24" />
          <text x={PAD.left + PLOT_W / 2} y={H - 4} textAnchor="middle" fontSize={12} fill="#4a5a52">
            Số đỉnh n (số đơn hàng)
          </text>
        </svg>
      </div>

      <p className="compare-summary">
        Với n = {lastN}: ít màu nhất là <b>{name(fewest.algorithm)}</b> ({fmt(fewest.avgColors)} màu), chạy lâu nhất là{' '}
        <b>{name(slowest.algorithm)}</b> ({slowest.avgMs.toFixed(3)} ms).
      </p>

      {/* Bảng thời gian chạy (ms), trung bình 5 đồ thị */}
      <table className="schedule-table">
        <thead>
          <tr>
            <th>Thuật toán</th>
            {table.sizes.map((n) => (
              <th key={n}>n = {n}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.algorithms.map((alg, i) => (
            <tr key={alg}>
              <td>
                <span className="trip-swatch" style={{ background: colorOf(i) }} />
                {name(alg)}
              </td>
              {table.sizes.map((n) => {
                const r = table.cell(n, alg);
                return <td key={n}>{r ? `${r.avgMs.toFixed(3)} ms` : '—'}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="data-hint">
        Thời gian là trung bình 5 lần chạy, đo trong trình duyệt nên có thể dao động giữa các lần bấm. Quay lui chỉ chạy
        tới 20 đỉnh (ô "—").
      </p>
    </div>
  );
}
