import React from "react";
import { AbsoluteFill } from "remotion";
import { Dancer } from "./components/Dancer";
import { DANCER_COLORS } from "./components/MiniMap";
import { POSES } from "./poses";

// Lembar kontrol pose (t=1,3 hitungan, lama 4) untuk memeriksa tampilan semua pose.
export const PoseSheet: React.FC = () => {
  const names = Object.keys(POSES);
  const cols = 10;
  return (
    <AbsoluteFill style={{ background: "#efe9ff" }}>
      <svg width={1920} height={1080}>
        {names.map((n, i) => {
          const x = 100 + (i % cols) * 190;
          const y = 240 + Math.floor(i / cols) * 200;
          return (
            <g key={n}>
              <g transform={`translate(${x} ${y}) scale(0.62)`}>
                <Dancer pose={POSES[n](1.3, 4, -0.25)} color={DANCER_COLORS[i % 10]} label={`${i}`} moving={0} phase={0} beat={0.5} ponySide={i % 2 ? -1 : 1} />
              </g>
              <text x={x} y={y + 24} textAnchor="middle" fontSize={17} fill="#3b2a4a" fontFamily="system-ui, sans-serif">
                {i} {n}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

