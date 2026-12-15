import React from "react";
import { Hand, L1, L2, Pose, SX, SY } from "../poses";

const SKIN = "#ffdcc0";
const LINE = "#d9a483";
const HAIR = "#3a2b30";
const D = Math.PI / 180;

const darker = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * 0.8).toString(16).padStart(2, "0");
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
};

const HandShape: React.FC<{ type: Hand; x: number; y: number; dir: [number, number]; hs: number }> = ({ type, x, y, dir, hs }) => {
  const rot = (a: number): [number, number] => {
    const c = Math.cos(a * D);
    const s = Math.sin(a * D);
    return [dir[0] * c - dir[1] * s, dir[0] * s + dir[1] * c];
  };
  const fingers = (angles: number[], len: number, w = 4.5) =>
    angles.map((a, i) => {
      const r = rot(a);
      return <line key={i} x1={0} y1={0} x2={r[0] * len} y2={r[1] * len} stroke={SKIN} strokeWidth={w} strokeLinecap="round" />;
    });
  const palm = (r: number) => <circle r={r} fill={SKIN} stroke={LINE} strokeWidth={1.3} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${hs})`}>
      {type === "open" && <>{fingers([-28, 0, 28], 13)}{palm(8)}</>}
      {type === "six" && <>{fingers([-62, -31, 0, 31, 62], 16, 4)}{palm(8)}</>}
      {type === "fist" && palm(8.5)}
      {type === "point" && <>{fingers([0], 18, 5)}{palm(7.5)}</>}
      {type === "pointDown" && (
        <>
          <line x1={0} y1={0} x2={0} y2={19} stroke={SKIN} strokeWidth={5} strokeLinecap="round" />
          {palm(7.5)}
        </>
      )}
      {type === "pinch" && <>{fingers([-14, 14], 12, 3.2)}{palm(6.5)}</>}
      {type === "heart" && (
        <path d="M0 9 C-15 -2 -10 -14 0 -6 C10 -14 15 -2 0 9Z" fill="#ff4f78" stroke="#d63a63" strokeWidth={1.4} />
      )}
      {type === "binocular" && (
        <>
          <circle r={11} fill="#5f7aa8" stroke="#3d5278" strokeWidth={2} />
          <circle r={5} fill="#cfe3ff" />
        </>
      )}
    </g>
  );
};

/** Maju ke depan: [sudut shoulder/elbow] -> posisi sendi. sg: -1 = lengan kiri layar, +1 = kanan layar */
const fk = (sg: number, shoulder: number, elbow: number) => {
  const th = shoulder * D;
  const ph = (shoulder + elbow) * D;
  const Sx = sg * SX;
  const Ex = Sx + sg * L1 * Math.sin(th);
  const Ey = SY + L1 * Math.cos(th);
  const Hx = Ex + sg * L2 * Math.sin(ph);
  const Hy = Ey + L2 * Math.cos(ph);
  return { Sx, Ex, Ey, Hx, Hy, dir: [sg * Math.sin(ph), Math.cos(ph)] as [number, number] };
};

const Leg: React.FC<{ sg: number; hip: number; knee: number; hipY: number; base: number }> = ({ sg, hip, knee, hipY, base }) => {
  const hx = sg * 10;
  const fx = sg * (12 + Math.sin(hip * D) * 100);
  const fy = base - knee * 0.6;
  const d = Math.hypot(fx - hx, fy - hipY);
  const k = Math.sqrt(Math.max(0, 2500 - (d / 2) ** 2)) * 0.3;
  const kx = (hx + fx) / 2 + sg * k;
  const ky = (hipY + fy) / 2;
  return (
    <g>
      <polyline points={`${hx},${hipY} ${kx},${ky} ${fx},${fy}`} fill="none" stroke={SKIN} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={fx + sg * 2} cy={fy + 2} rx={12} ry={6} fill="#fff" stroke={LINE} strokeWidth={1.5} />
    </g>
  );
};

const Head: React.FC<{ pose: Pose; color: string; ponySide: number }> = ({ pose, color, ponySide }) => {
  const { facing, tilt } = pose.head;
  const back = facing === "back";
  const fx = facing === "right" ? 11 : facing === "left" ? -11 : 0;
  const sp = facing === "front" ? 10 : 7;
  const side = back ? 0 : facing === "right" ? -1 : facing === "left" ? 1 : ponySide;
  const s = pose.smile;
  const eye = (cx: number, closed: boolean) =>
    closed ? (
      <path d={`M${cx - 4.5} -1 Q${cx} -7 ${cx + 4.5} -1`} fill="none" stroke="#4a3340" strokeWidth={2.4} strokeLinecap="round" />
    ) : (
      <circle cx={cx} cy={-2} r={3.2} fill="#3b2a35" />
    );
  const closedL = pose.eyes === "closed";
  const closedR = pose.eyes === "closed" || pose.eyes === "wink";
  return (
    <g transform={`rotate(${tilt} 0 30)`}>
      {/* kuncir kuda */}
      {side !== 0 ? (
        <>
          <path d={`M${side * 14} -30 Q${side * 56} -22 ${side * 42} 30 Q${side * 34} 4 ${side * 20} -12Z`} fill={HAIR} />
          <circle cx={side * 19} cy={-28} r={6} fill={color} stroke="#fff" strokeWidth={1.5} />
        </>
      ) : (
        <path d="M-9 -20 Q0 -6 9 -20 L13 36 Q0 46 -13 36Z" fill={HAIR} />
      )}
      <circle r={28} fill={SKIN} stroke={LINE} strokeWidth={1.5} />
      {back ? (
        <circle r={29} fill={HAIR} />
      ) : (
        <>
          {facing !== "front" && <ellipse cx={-fx * 1.6} cy={2} rx={12} ry={26} fill={HAIR} />}
          <path d="M-29 0 C-31 -40 31 -40 29 0 C22 -14 8 -22 -4 -23 C-16 -21 -24 -12 -29 0Z" fill={HAIR} />
          {eye(fx - sp, closedL)}
          {eye(fx + sp, closedR)}
          <circle cx={fx - sp - 7} cy={9} r={5} fill="#ff9aa8" opacity={0.45} />
          <circle cx={fx + sp + 7} cy={9} r={5} fill="#ff9aa8" opacity={0.45} />
          <path d={`M${fx - 6 * s} 10 Q${fx} ${10 + 6 * s} ${fx + 6 * s} 10`} fill={s > 1.5 ? "#e8707a" : "none"} stroke="#b5524a" strokeWidth={2.2} strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

export const Dancer: React.FC<{
  pose: Pose;
  color: string;
  label: string;
  moving: number; // 0..1 bobot animasi kaki berjalan
  phase: number; // hitungan berjalan (untuk kaki)
  beat: number; // 0..1 progres di dalam ketukan
  ponySide: number;
}> = ({ pose, color, label, moving, phase, beat, ponySide }) => {
  const y = pose.bodyY + 0.03 * Math.cos(2 * Math.PI * beat); // pantulan tiap ketukan
  const hipY = -100 * (1 + y);
  const base = y > 0 ? -y * 100 : 0;
  const rot = ((pose.bodyRot % 360) + 360) % 360;
  const c = Math.cos(rot * D);
  const sx = Math.max(0.06, Math.abs(c));
  const headPose: Pose = c < 0 ? { ...pose, head: { ...pose.head, facing: "back" } } : pose;
  const walkL = moving * 24 * Math.max(0, Math.sin(Math.PI * phase));
  const walkR = moving * 24 * Math.max(0, -Math.sin(Math.PI * phase));
  const dark = darker(color);
  const bow = pose.bow * 8;

  const arms = ([-1, 1] as const).map((sg) => {
    const a = sg < 0 ? pose.armL : pose.armR;
    return { sg, a, ...fk(sg, a.shoulder, a.elbow) };
  });

  return (
    <g>
      <ellipse cx={0} cy={2} rx={38} ry={8} fill="rgba(80,60,90,0.16)" />
      <g transform={`scale(${sx} 1)`}>
        <Leg sg={-1} hip={pose.legL.hip} knee={pose.legL.knee + walkL} hipY={hipY} base={base} />
        <Leg sg={1} hip={pose.legR.hip} knee={pose.legR.knee + walkR} hipY={hipY} base={base} />
        <g transform={`translate(0 ${hipY}) rotate(${pose.lean})`}>
          {/* gaun: badan + rok mengembang sampai lutut */}
          <rect x={-5} y={-76} width={10} height={14} fill={SKIN} />
          <path d="M-11 -2 L11 -2 Q38 20 41 47 Q0 54 -41 47 Q-38 20 -11 -2Z" fill={color} stroke={dark} strokeWidth={1.5} />
          <path d="M-15 -66 Q-18 -33 -11 0 L11 0 Q18 -33 15 -66Z" fill={color} stroke={dark} strokeWidth={1.5} />
          <line x1={-11} y1={-3} x2={11} y2={-3} stroke={dark} strokeWidth={3} strokeLinecap="round" />
          {/* lengan */}
          <g transform={`translate(0 ${bow})`}>
            {arms.map(({ sg, Sx, Ex, Ey, Hx, Hy }) => (
              <g key={sg}>
                <polyline points={`${Sx},${SY} ${Ex},${Ey} ${Hx},${Hy}`} fill="none" stroke={SKIN} strokeWidth={10.5} strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={Sx} cy={SY} r={9} fill={color} stroke={dark} strokeWidth={1.5} />
              </g>
            ))}
            <g transform="translate(0 -102)">
              <Head pose={headPose} color={color} ponySide={ponySide} />
            </g>
            {arms.map(({ sg, a, Hx, Hy, dir }) => (
              <HandShape key={sg} type={a.hand} x={Hx} y={Hy} dir={dir} hs={pose.handScale} />
            ))}
            <g transform="translate(0 -144)">
              <rect x={-18} y={-12} width={36} height={24} rx={12} fill={color} stroke="#fff" strokeWidth={2.5} />
              <text y={6.5} textAnchor="middle" fontSize={17} fontWeight={800} fill="#4a3b52" fontFamily="system-ui, sans-serif">
                {label}
              </text>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};
