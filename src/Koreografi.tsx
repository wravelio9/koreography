import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Dancer } from "./components/Dancer";
import { Hud } from "./components/Hud";
import { DANCER_COLORS, MiniMap } from "./components/MiniMap";
import { project, Stage } from "./components/Stage";
import { dancerState, IDS } from "./engine";
import { getCountAt, TOTAL_FRAMES } from "./timing";

const DS = 1.15; // ukuran penari relatif terhadap skala perspektif

export const Koreografi: React.FC = () => {
  const frame = useCurrentFrame();
  const c = getCountAt(frame);
  const fade = (f: number) => interpolate(f, [TOTAL_FRAMES - 15, TOTAL_FRAMES], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const dancers = IDS.map((id, i) => ({ id, i, color: DANCER_COLORS[i], ...dancerState(i, frame) }));
  const sorted = [...dancers].sort((a, b) => b.z - a.z || a.i - b.i); // belakang dulu, depan digambar terakhir

  return (
    <AbsoluteFill style={{ opacity: fade(frame) }}>
      <Audio src={staticFile("lagu.mp3")} volume={fade} />
      <Stage>
        {sorted.map((d) => {
          const p = project(d.x, d.z);
          return (
            <g key={d.id} transform={`translate(${p.sx} ${p.sy}) scale(${p.s * DS})`}>
              <Dancer pose={d.pose} color={d.color} label={d.id} moving={d.moving} phase={frame / c.fpc} beat={c.progressInCount} ponySide={d.i % 2 ? -1 : 1} />
            </g>
          );
        })}
      </Stage>
      <MiniMap dancers={dancers} />
      <Hud />
    </AbsoluteFill>
  );
};
