import { useState, type ChangeEvent } from 'react';
import './App.css';
import type { ConflictGraph, Order, RoadGraph, Route } from './core/types';
import { DEFAULT_OPTIONS } from './core/config';
import { OFF_MAP_M, ordersOffMap } from './ui/area';
import { ALGORITHMS } from './algorithms/coloring';
import { ColoringPlayer } from './ui/ColoringPlayer';
import { ScheduleTable } from './ui/ScheduleTable';
import { MapView } from './map/MapView';
import { ordersToCsv, parseOrdersCsv, parseOrdersJson } from './ui/io';
import { HeroArt, LogoIcon, StepIcon } from './ui/icons';
import roadData from './data/graph.json';
// ?raw: Vite nạp nội dung file dưới dạng chuỗi, rồi đọc bằng parseOrdersJson như một file người dùng chọn
import demo8 from './data/demo-8.json?raw';
import demo30 from './data/demo-30.json?raw';

/** Bộ dữ liệu có sẵn, chọn nhanh bằng nút phía trên các tab. */
const DEMOS = [
  { label: 'Demo 8 đơn', text: demo8 },
  { label: 'Demo 30 đơn', text: demo30 },
];

// Dữ liệu giả cho T22 (theo sổ tay): chu trình 5 đỉnh 0-1-2-3-4-0. Sẽ thay bằng kết quả runPipeline ở Việc 6.
const FAKE_GRAPH: ConflictGraph = {
  adj: [
    [1, 4],
    [0, 2],
    [1, 3],
    [2, 4],
    [3, 0],
  ],
  reasons: {
    '0-1': ['thoi-gian'],
    '1-2': ['khoang-cach'],
    '2-3': ['loai-hang'],
    '3-4': ['thoi-gian', 'khoang-cach'],
    '0-4': ['loai-hang'],
  },
};
const FAKE_LABELS = ['A', 'B', 'C', 'D', 'E'];

// Dữ liệu giả cho T23 (3 chuyến như trong test). Sẽ thay bằng result.routes của runPipeline ở Việc 6.
const FAKE_ROUTES: Route[] = [
  { color: 0, shipper: 0, shift: 0, orderIds: ['A', 'B'], path: [], lengthM: 2350, feasible: true },
  { color: 1, shipper: 1, shift: 0, orderIds: ['C'], path: [], lengthM: 800, feasible: true },
  { color: 3, shipper: 0, shift: 1, orderIds: ['D', 'E', 'F'], path: [], lengthM: 4120, feasible: false },
];

/** 4 bước hướng dẫn sử dụng, mỗi bước một thẻ có hình minh họa. */
const GUIDE = [
  {
    icon: 'orders',
    title: 'Nạp đơn hàng',
    text: 'Bấm "Chọn file đơn hàng" để nạp file CSV hoặc JSON, hoặc bấm "Demo 8 đơn" để dùng thử.',
  },
  {
    icon: 'map',
    title: 'Xem vị trí các đơn',
    text: 'Mở tab "Bản đồ": mỗi chấm là một điểm giao, kho xuất phát ở chợ Bến Thành.',
  },
  {
    icon: 'color',
    title: 'Xem cách chia chuyến',
    text: 'Mở tab "Đồ thị xung đột", chọn thuật toán rồi bấm "Chạy". Đơn cùng màu đi chung một chuyến.',
  },
  {
    icon: 'route',
    title: 'Nhận lịch trình của bạn',
    text: 'Mở tab "Lịch trình": tìm tên shipper của bạn, xem ca, thứ tự ghé từng đơn và quãng đường.',
  },
] as const;

const APP_NAME = 'GiaoNhanh';

/** Tên thuật toán hiện cho người dùng (khớp kịch bản demo). Thuật toán mới chưa có tên thì hiện tên trong code. */
const ALGO_LABEL: Record<string, string> = {
  greedy: 'Greedy (tham lam)',
  welshPowell: 'Welsh–Powell',
  dsatur: 'DSatur',
  exact: 'Quay lui (chính xác, tối đa 20 đơn)',
};

type Tab = 'map' | 'conflict' | 'schedule' | 'compare';

const TABS: { id: Tab; label: string }[] = [
  { id: 'map', label: 'Bản đồ' },
  { id: 'conflict', label: 'Đồ thị xung đột' },
  { id: 'schedule', label: 'Lịch trình' },
  { id: 'compare', label: 'So sánh thuật toán' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('map');
  // T26: chọn thuật toán để xem animation trên dữ liệu giả. Việc 6 sẽ dùng kết quả runPipeline thay cho dòng này.
  const [algorithm, setAlgorithm] = useState('greedy');
  const fakeColoring = ALGORITHMS[algorithm](FAKE_GRAPH.adj);
  const [orders, setOrders] = useState<Order[]>([]); // danh sách đơn đã nạp
  // KT08 (T29): đơn nằm xa mọi con đường trên bản đồ thì cảnh báo, vẫn cho nạp
  const offMap = ordersOffMap(orders, roadData as RoadGraph);
  const [loadError, setLoadError] = useState<string | null>(null); // câu báo lỗi khi nạp file

  // Nạp một bộ dữ liệu có sẵn
  // Chọn file: đọc chữ trong file, theo đuôi file mà gọi hàm đọc CSV hoặc JSON (T24)
  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = file.name.toLowerCase().endsWith('.json') ? parseOrdersJson(text) : parseOrdersCsv(text);
      setOrders(parsed);
      setLoadError(null);
    } catch (err) {
      // File sai: giữ nguyên danh sách đơn cũ, chỉ hiện câu báo lỗi
      setLoadError(err instanceof Error ? err.message : String(err));
    }
    e.target.value = ''; // cho phép chọn lại đúng file đó sau khi sửa
  }

  function loadDemo(text: string) {
    try {
      setOrders(parseOrdersJson(text));
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : String(err));
    }
  }

  // Nút ở phần đầu trang: nạp 8 đơn mẫu rồi cuộn xuống khu làm việc
  function tryDemo() {
    loadDemo(demo8);
    document.getElementById('ung-dung')?.scrollIntoView({ behavior: 'smooth' });
  }

  // Tải về một file: tạo file tạm trong trình duyệt rồi bấm link tải
  function download(content: string, fileName: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="site">
      {/* ---------- Thanh menu ---------- */}
      <header className="topbar">
        <a className="brand" href="#top">
          <LogoIcon />
          <span>{APP_NAME}</span>
        </a>
        <nav className="topnav">
          <a href="#huong-dan">Hướng dẫn</a>
          <a href="#ung-dung">Lập lịch</a>
          <a className="btn btn-primary" href="#ung-dung">
            Bắt đầu ngay
          </a>
        </nav>
      </header>

      {/* ---------- Phần đầu trang ---------- */}
      <section className="hero" id="top">
        <div className="hero-text">
          <p className="eyebrow">Lý thuyết đồ thị · Tô màu đồ thị</p>
          <h1>Lập lịch giao hàng thông minh cho đội shipper</h1>
          <p>Chia đơn thành ít chuyến nhất mà đơn nào cũng kịp giờ, bằng thuật toán tô màu đồ thị trên bản đồ thật.</p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={tryDemo}>
              Dùng thử với 8 đơn
            </button>
            <a className="btn btn-ghost" href="#huong-dan">
              Xem hướng dẫn
            </a>
          </div>
        </div>
        <HeroArt />
      </section>

      {/* ---------- Hướng dẫn sử dụng ---------- */}
      <section className="steps" id="huong-dan">
        <h2>Hướng dẫn sử dụng</h2>
        <p className="section-lead">Bốn bước để có lịch giao hàng trong ngày.</p>
        <div className="step-grid">
          {GUIDE.map((st, i) => (
            <article key={st.title} className="step-card">
              <StepIcon kind={st.icon} />
              <h3>
                {i + 1}. {st.title}
              </h3>
              <p>{st.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- Khu làm việc ---------- */}
      <section className="workspace" id="ung-dung">
        <h2>Lập lịch giao hàng</h2>
        <div className="app">
          <main className="content">
            {/* Hàng thông tin dữ liệu: số đơn đã nạp và nút xuất file (T24) */}
            {/* Nhập đơn hàng (T24): chọn file, file mẫu, dữ liệu demo; bên phải là số đơn và nút xuất */}
            <div className="data-bar">
              <div className="data-actions">
                {/* label bọc input file: bấm vào nút xanh là mở hộp chọn file */}
                <label className="file-button">
                  Chọn file đơn hàng
                  <input type="file" accept=".csv,.json" onChange={handleFile} />
                </label>
                <button
                  onClick={() =>
                    download(ordersToCsv(parseOrdersJson(demo8)), 'don-hang-mau.csv', 'text/csv;charset=utf-8')
                  }
                >
                  Tải file mẫu
                </button>
                {DEMOS.map((d) => (
                  <button key={d.label} onClick={() => loadDemo(d.text)}>
                    {d.label}
                  </button>
                ))}
              </div>
              <div className="data-actions">
                <span className="order-count">
                  Đã nạp <b>{orders.length}</b> đơn
                </span>
                <button
                  onClick={() => download(ordersToCsv(orders), 'don-hang.csv', 'text/csv;charset=utf-8')}
                  disabled={orders.length === 0}
                >
                  Xuất CSV
                </button>
                <button
                  onClick={() => download(JSON.stringify(orders, null, 2), 'don-hang.json', 'application/json')}
                  disabled={orders.length === 0}
                >
                  Xuất JSON
                </button>
              </div>
            </div>
            {loadError && <p className="error">{loadError}</p>}
            {offMap.length > 0 && (
              <p className="warning">
                Cảnh báo: {offMap.length} đơn nằm ngoài vùng bản đồ (cách đường gần nhất hơn {OFF_MAP_M / 1000} km):{' '}
                {offMap.join(', ')}. Lộ trình của các đơn này sẽ không đúng, hãy kiểm tra lại tọa độ.
              </p>
            )}
            <p className="data-hint">
              File CSV cần các cột: id, lat, lng, start, end, serviceMin, category. Giờ ghi dạng HH:MM, loại hàng là
              thuong, dong-lanh hoặc cong-kenh. Bấm "Tải file mẫu" để xem ví dụ.
            </p>
            <nav className="tabs">
              {TABS.map((t) => (
                <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
                  {t.label}
                </button>
              ))}
            </nav>
            {tab === 'map' && (
              <div className="map-frame">
                <MapView road={roadData as RoadGraph} orders={orders} routes={[]} depot={DEFAULT_OPTIONS.depot} />
              </div>
            )}
            {tab === 'conflict' && (
              <>
                <label className="algo-select">
                  Thuật toán
                  <select value={algorithm} onChange={(e) => setAlgorithm(e.target.value)}>
                    {Object.keys(ALGORITHMS).map((name) => (
                      <option key={name} value={name}>
                        {ALGO_LABEL[name] ?? name}
                      </option>
                    ))}
                  </select>
                </label>
                {/* key đổi theo thuật toán: React tạo ColoringPlayer mới, animation quay về bước 0 */}
                <ColoringPlayer
                  key={fakeColoring.algorithm}
                  graph={FAKE_GRAPH}
                  labels={FAKE_LABELS}
                  coloring={fakeColoring}
                />
              </>
            )}
            {tab === 'schedule' && <ScheduleTable routes={FAKE_ROUTES} />}
            {tab === 'compare' && (
              <div className="empty-state">
                <StepIcon kind="chart" />
                <h3>So sánh thuật toán</h3>
                <p>Biểu đồ so sánh số chuyến và thời gian chạy của 4 thuật toán sẽ có ở đây (đang làm, việc T27).</p>
              </div>
            )}
          </main>
        </div>
      </section>

      {/* ---------- Chân trang ---------- */}
      <footer className="footer">
        <div className="brand">
          <LogoIcon size={28} />
          <span>{APP_NAME}</span>
        </div>
        <p>Đồ án môn Lý thuyết đồ thị · Nhóm 2H2KP</p>
        <a href="https://github.com/viethoang234-se/GraphColoring-Shipper-2H2KP">Mã nguồn trên GitHub</a>
      </footer>
    </div>
  );
}
