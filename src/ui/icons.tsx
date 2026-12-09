// Biểu tượng tự vẽ bằng SVG cho trang giới thiệu (không dùng logo hay hình của hãng nào).

/** Logo ứng dụng: xe máy giao hàng trong vòng tròn. */
export function LogoIcon({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#00a94f" />
      <circle cx="15" cy="31" r="5" fill="none" stroke="#fff" strokeWidth="3" />
      <circle cx="34" cy="31" r="5" fill="none" stroke="#fff" strokeWidth="3" />
      <path d="M15 31 L22 22 H30 L34 31" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      <rect x="11" y="16" width="10" height="8" rx="2" fill="#fff" />
      <path d="M28 22 L27 15 H31" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Hình minh họa phần đầu trang: shipper chạy xe máy trên đường có các điểm giao. */
export function HeroArt() {
  return (
    <svg viewBox="0 0 420 320" className="hero-art" aria-hidden="true">
      <circle cx="210" cy="160" r="150" fill="#ffffff" opacity="0.08" />
      <circle cx="210" cy="160" r="110" fill="#ffffff" opacity="0.08" />
      {/* Đường đi nối các điểm giao */}
      <path
        d="M40 250 C120 250 110 120 200 130 S300 60 380 70"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.5"
        strokeWidth="4"
        strokeDasharray="10 10"
      />
      {[
        [40, 250, '#f58231'],
        [200, 130, '#3cb44b'],
        [380, 70, '#4363d8'],
      ].map(([x, y, c]) => (
        <g key={String(x)} transform={`translate(${x},${y})`}>
          <path d="M0 0 C-12 -14 -12 -30 0 -30 C12 -30 12 -14 0 0 Z" fill={c as string} stroke="#fff" strokeWidth="3" />
          <circle cy="-20" r="4" fill="#fff" />
        </g>
      ))}
      {/* Xe máy */}
      <g transform="translate(150 175)">
        <ellipse cx="60" cy="92" rx="90" ry="8" fill="#000" opacity="0.2" />
        <circle cx="10" cy="70" r="20" fill="#1d2b24" />
        <circle cx="10" cy="70" r="8" fill="#c8ecd9" />
        <circle cx="112" cy="70" r="20" fill="#1d2b24" />
        <circle cx="112" cy="70" r="8" fill="#c8ecd9" />
        <path d="M10 70 L40 40 H85 L112 70" fill="none" stroke="#00a94f" strokeWidth="10" strokeLinejoin="round" />
        <path d="M30 48 H90 L100 62 H22 Z" fill="#00a94f" />
        <rect x="-8" y="10" width="38" height="32" rx="6" fill="#00a94f" stroke="#fff" strokeWidth="3" />
        <path d="M2 22 H20" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        {/* Người lái */}
        <path d="M45 40 L60 8 L78 12 L72 42" fill="#007a3d" />
        <circle cx="66" cy="-4" r="13" fill="#00a94f" stroke="#fff" strokeWidth="3" />
        <path d="M76 18 L98 30" stroke="#007a3d" strokeWidth="8" strokeLinecap="round" />
        <path d="M96 24 L96 50" stroke="#1d2b24" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Biểu tượng cho 4 bước "Cách hoạt động", vẽ trong vòng tròn xanh nhạt. */
export function StepIcon({ kind }: { kind: 'orders' | 'map' | 'color' | 'route' | 'chart' }) {
  return (
    <svg viewBox="0 0 96 96" className="step-icon" aria-hidden="true">
      <circle cx="48" cy="48" r="46" fill="#c8ecd9" />
      {kind === 'orders' && (
        <g>
          <rect x="26" y="34" width="44" height="34" rx="4" fill="#f58231" />
          <path d="M26 44 H70" stroke="#fff" strokeWidth="3" />
          <rect x="42" y="34" width="12" height="10" fill="#fff" opacity="0.6" />
          <path d="M38 26 L48 18 L58 26" fill="none" stroke="#00a94f" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {kind === 'map' && (
        <g>
          {/* Tấm bản đồ gấp 3 nếp, có 2 ghim điểm giao */}
          <path
            d="M22 32 L38 26 L58 32 L74 26 V66 L58 72 L38 66 L22 72 Z"
            fill="#fff"
            stroke="#00a94f"
            strokeWidth="3"
          />
          <path d="M38 26 V66 M58 32 V72" stroke="#00a94f" strokeWidth="3" />
          <path d="M46 52 C38 44 38 34 46 34 C54 34 54 44 46 52 Z" fill="#e6194b" />
          <circle cx="46" cy="40" r="3" fill="#fff" />
          <path d="M66 60 C60 54 60 46 66 46 C72 46 72 54 66 60 Z" fill="#4363d8" />
        </g>
      )}
      {kind === 'color' && (
        <g stroke="#fff" strokeWidth="3">
          <path d="M30 34 L66 30 L60 66 L32 62 Z M30 34 L60 66" fill="none" stroke="#1d2b24" />
          <circle cx="30" cy="34" r="8" fill="#e6194b" />
          <circle cx="66" cy="30" r="8" fill="#3cb44b" />
          <circle cx="60" cy="66" r="8" fill="#4363d8" />
          <circle cx="32" cy="62" r="8" fill="#3cb44b" />
        </g>
      )}
      {kind === 'chart' && (
        <g>
          <path d="M24 70 H72" stroke="#1d2b24" strokeWidth="3" strokeLinecap="round" />
          <rect x="28" y="46" width="10" height="24" rx="2" fill="#e6194b" />
          <rect x="43" y="34" width="10" height="36" rx="2" fill="#4363d8" />
          <rect x="58" y="26" width="10" height="44" rx="2" fill="#00a94f" />
        </g>
      )}
      {kind === 'route' && (
        <g>
          <path
            d="M24 66 C40 66 36 40 52 40 S70 28 72 26"
            fill="none"
            stroke="#00a94f"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="8 6"
          />
          <path d="M72 30 C62 20 62 10 72 10 C82 10 82 20 72 30 Z" fill="#e6194b" />
          <circle cx="24" cy="66" r="7" fill="#1d2b24" />
        </g>
      )}
    </svg>
  );
}
