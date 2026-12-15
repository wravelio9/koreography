import React from "react";

export const CX = 960;
export const FLOOR_Y = 770; // y layar untuk z = 0

/** Proyeksi panggung -> layar */
export const project = (x: number, z: number) => {
  const s = 1 - z * 0.12;
  return { sx: CX + x * 150 * s, sy: FLOOR_Y - z * 90, s };
};

const pt = (x: number, z: number) => {
  const p = project(x, z);
  return `${p.sx},${p.sy}`;
};

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const Z0 = -0.2;
  const Z1 = 4.8;
  const X = 5.6;
  const front = project(0, Z0).sy;
  const back = project(0, Z1).sy;
  const lines: React.ReactNode[] = [];
  for (let i = -5; i <= 5; i++) lines.push(<line key={`v${i}`} x1={project(i, Z0).sx} y1={front} x2={project(i, Z1).sx} y2={back} stroke="#d9b183" strokeWidth={1.5} />);
  for (let z = 0; z <= 4.5; z += 0.5) {
    const a = project(-X, z);
    const b = project(X, z);
    lines.push(<line key={`h${z}`} x1={a.sx} y1={a.sy} x2={b.sx} y2={b.sy} stroke="#e2bd90" strokeWidth={1} />);
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe3ef" />
          <stop offset="0.55" stopColor="#e8e4ff" />
          <stop offset="1" stopColor="#dff3ff" />
        </linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6dfba" />
          <stop offset="1" stopColor="#efcb98" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#bg)" />
      {[
        [260, 180, 140],
        [1500, 300, 190],
        [820, 120, 100],
        [1180, 460, 120],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#fff" opacity={0.28} />
      ))}
      <polygon points={`${pt(-X, Z0)} ${pt(X, Z0)} ${pt(X, Z1)} ${pt(-X, Z1)}`} fill="url(#floor)" />
      {lines}
      <polygon points={`${pt(-X, Z0)} ${pt(X, Z0)} ${project(X, Z0).sx},${front + 16} ${project(-X, Z0).sx},${front + 16}`} fill="#c9985f" />
      <text x={CX} y={front + 13} textAnchor="middle" fontSize={14} letterSpacing={6} fill="#fff" opacity={0.85} fontFamily="system-ui, sans-serif">
        ▼ PENONTON ▼
      </text>
      {children}
    </svg>
  );
};
