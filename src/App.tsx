import { useMemo, useState, type ChangeEvent } from 'react';
import './App.css';
import type { Order, RoadGraph } from './core/types';
import { DEFAULT_OPTIONS } from './core/config';
import { OFF_MAP_M, ordersOffMap } from './ui/area';
import { ALGORITHMS } from './algorithms/coloring';
import { ColoringPlayer } from './ui/ColoringPlayer';
import { ScheduleTable } from './ui/ScheduleTable';
import { MapView } from './map/MapView';
import { ordersToCsv, parseOrdersCsv, parseOrdersJson } from './ui/io';
import { HeroArt, LogoIcon, StepIcon } from './ui/icons';
import { runPipeline, type PipelineResult } from './pipeline/runPipeline';
import { ALGO_LABEL } from './ui/chart';
import { CompareChart } from './ui/CompareChart';
import roadData from './data/graph.json';
// ?raw: Vite nạp nội dung file dưới dạng chuỗi, rồi đọc bằng parseOrdersJson như một file người dùng chọn
import demo8 from './data/demo-8.json?raw';
import demo30 from './data/demo-30.json?raw';

/** Bộ dữ liệu có sẵn, chọn nhanh bằng nút phía trên các tab. */
const DEMOS = [
  { label: 'Demo 8 đơn', text: demo8 },
  { label: 'Demo 30 đơn', text: demo30 },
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
    text: 'Chọn thuật toán ở thanh phía trên, mở tab "Đồ thị xung đột" rồi bấm "Chạy" để xem tô từng đơn. Đơn cùng màu được xếp chung một nhóm.',
  },
  {
    icon: 'route',
    title: 'Nhận lịch trình của bạn',
    text: 'Mở tab "Lịch trình": tìm tên shipper của bạn, xem ca, thứ tự ghé từng đơn và quãng đường.',
  },
] as const;

const APP_NAME = 'GiaoNhanh';

type Tab = 'map' | 'conflict' | 'schedule' | 'compare';

const TABS: { id: Tab; label: string }[] = [
  { id: 'map', label: 'Bản đồ' },
  { id: 'conflict', label: 'Đồ thị xung đột' },
  { id: 'schedule', label: 'Lịch trình' },
  { id: 'compare', label: 'So sánh thuật toán' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('map');
  // Thuật toán tô màu đang chọn, áp dụng cho cả bản đồ, đồ thị và lịch trình
  const [algorithm, setAlgorithm] = useState('greedy');
  const [orders, setOrders] = useState<Order[]>([]); // danh sách đơn đã nạp
  // KT08 (T29): đơn nằm xa mọi con đường trên bản đồ thì cảnh báo, vẫn cho nạp
  const offMap = ordersOffMap(orders, roadData as RoadGraph);
  const [loadError, setLoadError] = useState<string | null>(null); // câu báo lỗi khi nạp file
  // Tăng mỗi lần nạp dữ liệu mới, để animation tô màu quay về bước 0
  const [dataVersion, setDataVersion] = useState(0);

  // Chạy cả dây chuyền (T18) mỗi khi đổi dữ liệu hoặc thuật toán.
  // useMemo: chỉ chạy lại khi orders hoặc algorithm thay đổi, không chạy lại mỗi lần vẽ giao diện.
  const { result, runError } = useMemo((): { result: PipelineResult | null; runError: string | null } => {
    if (orders.length === 0) return { result: null, runError: null };
    try {
      return { result: runPipeline(orders, roadData as RoadGraph, algorithm, DEFAULT_OPTIONS), runError: null };
    } catch (err) {
      return { result: null, runError: err instanceof Error ? err.message : String(err) };
    }
  }, [orders, algorithm]);

  // Mọi chỗ nạp dữ liệu đều đi qua hàm này
  function applyOrders(list: Order[]) {
    setOrders(list);
    setDataVersion((v) => v + 1);
    // Quay lui chỉ chạy được tối đa 20 đơn: nhiều hơn thì tự đổi về Greedy
    if (list.length > 20 && algorithm === 'exact') setAlgorithm('greedy');
  }

  // Chọn file: đọc chữ trong file, theo đuôi file mà gọi hàm đọc CSV hoặc JSON (T24)
  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = file.name.toLowerCase().endsWith('.json') ? parseOrdersJson(text) : parseOrdersCsv(text);
      applyOrders(parsed);
      setLoadError(null);
    } catch (err) {
      // File sai: giữ nguyên danh sách đơn cũ, chỉ hiện câu báo lỗi
      setLoadError(err instanceof Error ? err.message : String(err));
    }
    e.target.value = ''; // cho phép chọn lại đúng file đó sau khi sửa
  }

  // Nạp một bộ dữ liệu có sẵn
  function loadDemo(text: string) {
    try {
      applyOrders(parseOrdersJson(text));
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
            {/* Chọn thuật toán: áp dụng cho cả bản đồ, đồ thị và lịch trình */}
            <div className="run-bar">
              <label className="algo-select">
                Thuật toán
                <select value={algorithm} onChange={(e) => setAlgorithm(e.target.value)}>
                  {Object.keys(ALGORITHMS).map((name) => (
                    <option key={name} value={name} disabled={name === 'exact' && orders.length > 20}>
                      {ALGO_LABEL[name] ?? name}
                    </option>
                  ))}
                </select>
              </label>
              {result && (
                <span className="run-summary">
                  {result.coloring.k} màu · {result.routes.length} chuyến ·{' '}
                  {result.routes.filter((r) => !r.feasible).length} chuyến trễ giờ ·{' '}
                  {result.coloring.ms.toFixed(1)} ms
                </span>
              )}
            </div>
            {runError && <p className="error">{runError}</p>}
            <nav className="tabs">
              {TABS.map((t) => (
                <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
                  {t.label}
                </button>
              ))}
            </nav>
            {tab === 'map' && (
              <div className="map-frame">
                <MapView
                  road={roadData as RoadGraph}
                  orders={result?.orders ?? orders}
                  routes={result?.routes ?? []}
                  depot={DEFAULT_OPTIONS.depot}
                />
              </div>
            )}
            {tab === 'conflict' &&
              (result ? (
                // key đổi khi đổi thuật toán hoặc nạp dữ liệu mới: animation quay về bước 0
                <ColoringPlayer
                  key={`${algorithm}-${dataVersion}`}
                  graph={result.conflict}
                  labels={result.orders.map((o) => o.id)}
                  coloring={result.coloring}
                />
              ) : (
                <p className="empty-note">Chưa có dữ liệu. Chọn file đơn hàng hoặc bấm "Demo 8 đơn".</p>
              ))}
            {tab === 'schedule' && <ScheduleTable routes={result?.routes ?? []} />}
            {tab === 'compare' && <CompareChart />}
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