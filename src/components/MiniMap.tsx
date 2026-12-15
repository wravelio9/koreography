import React from "react";

export const DANCER_COLORS = ["#ff8fb1", "#ffc9a3", "#ffe58a", "#a8e6c1", "#9fd3ff", "#c3b1ff", "#ff9ed8", "#c9e87a", "#7fe0d6", "#ffb35c"];

export const MiniMap: React.FC<{ dancers: { id: string; x: number; z: number; color: string }[] }> = ({ dancers }) => (
  <svg width={320} height={220} style={{ position: "absolute", right: 24, top: 24, borderRadius: 16, boxShadow: "0 6px 20px rgba(80,60,120,.25)" }}>
    <rect width={320} height={220} rx={16} fill="rgba(255,255,255,0.88)" />
    <rect x={10} y={10} width={300} height={176} rx={8} fill="#f6dfba" stroke="#d9b183" />
    {[-4, -2, 0, 2, 4].map((x) => (
      <line key={x} x1={160 + x * 28} y1={10} x2={160 + x * 28} y2={186} stroke="#e2bd90" strokeWidth={1} />
    ))}
    {[1, 2, 3, 4].map((z) => (
      <line key={z} x1={10} y1={186 - z * 40} x2={310} y2={186 - z * 40} stroke="#e2bd90" strokeWidth={1} />
    ))}
    <line x1={10} y1={196} x2={310} y2={196} stroke="#8a6fa8" strokeWidth={1.5} />
    <text x={160} y={212} textAnchor="middle" fontSize={13} letterSpacing={4} fill="#6b5a82" fontFamily="system-ui, sans-serif">
      PENONTON
    </text>
    {dancers.map((d) => (
      <g key={d.id} transform={`translate(${160 + d.x * 28} ${186 - d.z * 40})`}>
        <circle r={12} fill={d.color} stroke="#fff" strokeWidth={2} />
        <text y={4.5} textAnchor="middle" fontSize={12} fontWeight={800} fill="#4a3b52" fontFamily="system-ui, sans-serif">
          {d.id.slice(1)}
        </text>
      </g>
    ))}
  </svg>
);
