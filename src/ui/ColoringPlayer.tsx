import { useEffect, useState } from 'react';
import type { Coloring, ConflictGraph } from '../core/types';
import { ConflictGraphView } from './ConflictGraphView';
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

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        <button onClick={() => goTo(0)}>⏮ Về đầu</button>
        <button onClick={() => goTo(step - 1)} disabled={step === 0}>
          ◀ Lùi
        </button>
        <button onClick={togglePlay} disabled={total === 0}>
          {running ? '⏸ Dừng' : '▶ Chạy'}
        </button>
        <button onClick={() => goTo(step + 1)} disabled={step >= total}>
          Tiến ▶
        </button>
        <span style={{ marginLeft: 8 }}>
          Bước {step} / {total}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={total}
        value={step}
        onChange={(e) => goTo(Number(e.target.value))}
        style={{ width: '100%', maxWidth: 480 }}
        aria-label="Chọn bước"
      />
      <ConflictGraphView graph={graph} labels={labels} colors={colors} highlight={current?.vertex} />
      <p>{current ? `${labels[current.vertex]}: ${current.note}` : 'Bấm Chạy để xem thuật toán tô từng đỉnh.'}</p>
    </div>
  );
}
