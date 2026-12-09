import { useEffect, useState } from 'react';
import type { Coloring, ConflictGraph } from '../core/types';
import { ConflictGraphView } from './ConflictGraphView';
import { colorOf } from './palette';
import { colorsAtStep } from './player';

interface Props {
  graph: ConflictGraph;
  labels: string[];
  coloring: Coloring;
}

const STEP_MS = 600; // mỗi bước hiện 600 ms

export function ColoringPlayer({ graph, labels, coloring }: Props) {
  const [step, setStep] = useState(0); // số bước đã phát
  const [playing, setPlaying] = useState(false);
  const total = coloring.steps.length;

  // Đang phát thật sự khi đã bấm Chạy VÀ chưa tới bước cuối. Tới cuối thì tự dừng.
  const running = playing && step < total;

  useEffect(() => {
    if (!running) return;
    // Cứ 600 ms tăng step thêm 1. Dùng dạng hàm s => ... để luôn lấy giá trị step mới nhất.
    const id = setInterval(() => setStep((s) => Math.min(s + 1, total)), STEP_MS);
    // Hàm dọn dẹp: React gọi khi dừng, khi đổi thuật toán hoặc khi rời tab, để interval cũ không chạy mãi.
    return () => clearInterval(id);
  }, [running, total]);

  const colors = colorsAtStep(graph.adj.length, coloring.steps, step);
  const current = step > 0 ? coloring.steps[step - 1] : undefined;

  // Bấm Lùi, Tiến, Về đầu hay kéo thanh trượt thì dừng phát để người xem điều khiển tay
  function goTo(s: number) {
    setPlaying(false);
    setStep(Math.max(0, Math.min(s, total)));
  }

  function togglePlay() {
    if (running) {
      setPlaying(false);
    } else {
      if (step >= total) setStep(0); // đã phát hết thì phát lại từ đầu
      setPlaying(true);
    }
  }

  // Các màu (chuyến) đã xuất hiện ở bước hiện tại và số đơn mỗi màu, để làm chú thích
  const tripCount = new Map<number, number>();
  for (const c of colors) if (c >= 0) tripCount.set(c, (tripCount.get(c) ?? 0) + 1);
  const trips = [...tripCount.entries()].sort((a, b) => a[0] - b[0]);

  return (
    <div className="player">
      <div className="player-controls">
        <button onClick={() => goTo(0)}>⏮ Về đầu</button>
        <button onClick={() => goTo(step - 1)} disabled={step === 0}>
          ◀ Lùi
        </button>
        <button className="btn-play" onClick={togglePlay} disabled={total === 0}>
          {running ? '⏸ Dừng' : '▶ Chạy'}
        </button>
        <button onClick={() => goTo(step + 1)} disabled={step >= total}>
          Tiến ▶
        </button>
        <span className="player-step">
          Bước <b>{step}</b> / {total}
        </span>
      </div>
      <input
        type="range"
        className="player-range"
        min={0}
        max={total}
        value={step}
        onChange={(e) => goTo(Number(e.target.value))}
        aria-label="Chọn bước"
      />
      <div className="player-body">
        <div className="player-graph">
          <ConflictGraphView graph={graph} labels={labels} colors={colors} highlight={current?.vertex} />
        </div>
        <aside className="player-info">
          <h4>Đang làm gì?</h4>
          {current ? (
            <>
              {/* Câu chính cho người xem: chuyến đánh số từ 1 */}
              <p className="player-action">
                <i style={{ background: colorOf(current.color) }} />
                {current.color < 0
                  ? `Đơn ${labels[current.vertex]} được bỏ ra để thử lại (quay lui)`
                  : `Đơn ${labels[current.vertex]} được xếp vào Chuyến ${current.color + 1}`}
              </p>
              {/* Câu giải thích gốc của thuật toán (màu đánh số từ 0 như trong code) */}
              <p className="player-detail">Chi tiết thuật toán (màu đếm từ 0): {current.note}</p>
            </>
          ) : (
            <p>Bấm Chạy để xem thuật toán tô từng đỉnh.</p>
          )}
          <h4>Các chuyến đã chia</h4>
          {trips.length === 0 ? (
            <p>Chưa có đơn nào được xếp chuyến.</p>
          ) : (
            <ul className="trip-legend">
              {trips.map(([c, count]) => (
                <li key={c}>
                  <i style={{ background: colorOf(c) }} />
                  Chuyến {c + 1}: {count} đơn
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
