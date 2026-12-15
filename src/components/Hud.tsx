import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CHOREO } from "../choreo";
import { getCountAt } from "../timing";

const FONT = '"Microsoft JhengHei","Noto Sans TC","Microsoft YaHei",system-ui,sans-serif';

export const Hud: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = getCountAt(frame);
  const eight = CHOREO[c.g];
  const pop = spring({ frame: Math.round(c.progressInCount * c.fpc), fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  const lastSec = c.section === "POSE AKHIR";
  const sectionLabel = lastSec ? "POSE AKHIR · tahan" : `${c.section} · 8 ke-${c.eightIndex + 1}`;

  return (
    <>
      <div
        style={{
          position: "absolute", left: 32, top: 28, padding: "12px 28px", borderRadius: 999, background: "#7b5fc4", color: "#fff",
          fontFamily: FONT, fontSize: 46, fontWeight: 800, boxShadow: "0 6px 16px rgba(80,60,120,.3)",
        }}
      >
        {sectionLabel}
      </div>
      <div
        style={{
          position: "absolute", left: 0, right: 0, bottom: 0, height: 270, background: "rgba(255,255,255,0.93)",
          borderTopLeftRadius: 32, borderTopRightRadius: 32, boxShadow: "0 -8px 24px rgba(80,60,120,.18)",
          display: "flex", alignItems: "center", padding: "0 56px", gap: 40, fontFamily: FONT, color: "#3b2a4a",
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          {eight.lyric ? (
            <>
              <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.15 }}>{eight.lyric.hanzi}</div>
              <div style={{ fontSize: 30, color: "#7b5fc4", marginTop: 2 }}>{eight.lyric.pinyin}</div>
            </>
          ) : (
            <div style={{ fontSize: 50, fontWeight: 800, color: "#a79bc0" }}>♪ instrumental</div>
          )}
          <div style={{ fontSize: 31, marginTop: 14, lineHeight: 1.3 }}>
            <b style={{ color: "#d6477a" }}>Gerakan:</b> {eight.desc}
          </div>
        </div>
        <div style={{ width: 520, display: "flex", alignItems: "center", gap: 28 }}>
          <div
            style={{
              width: 190, height: 190, borderRadius: 40, background: "#ffdbe8", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 150, fontWeight: 900, color: "#d6477a", transform: `scale(${0.7 + 0.3 * pop})`,
            }}
          >
            {c.count}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {Array.from({ length: 8 }, (_, i) => (
              <div
                key={i}
                style={{
                  width: 52, height: 52, borderRadius: "50%", boxSizing: "border-box", border: "5px solid #d6477a",
                  background: i + 1 === c.count ? "#d6477a" : i + 1 < c.count ? "#f3b3cb" : "#fff",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};
