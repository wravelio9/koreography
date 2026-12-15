import { Easing, interpolate } from "remotion";
import { CHOREO } from "./choreo";
import { FORM, TIER, XZ } from "./formations";
import { Pose, POSES } from "./poses";
import { EIGHTS, frameAt } from "./timing";

export const IDS = Array.from({ length: 10 }, (_, i) => `P${i + 1}`);

if (CHOREO.length !== EIGHTS.length) throw new Error(`CHOREO (${CHOREO.length}) harus sama dengan jumlah 8 di timing.ts (${EIGHTS.length})`);

const ease = (u: number) =>
  interpolate(u, [0, 1], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

type KF = { f0: number; name: string; d: number; fpc: number; facing?: string; lv: number };
type Mv = { f0: number; f1: number; from: XZ; to: XZ; arc: number };

const TIMELINES = IDS.map((id, di) => {
  const kfs: KF[] = [{ f0: -1e6, name: "netral", d: 1, fpc: 19.35, lv: 0 }];
  const mvs: Mv[] = [];
  let cur = FORM.GEROMBOL[di];
  CHOREO.forEach((eight, g) =>
    eight.steps.forEach((st) => {
      if (st.who && st.who !== "all" && !st.who.includes(id)) return;
      const [a, b] = st.counts;
      const f0 = frameAt(g, a);
      const f1 = frameAt(g, b + 1);
      if (st.pose) {
        const ps = Array.isArray(st.pose) ? st.pose : [st.pose];
        ps.forEach((name, i) => {
          if (!POSES[name]) throw new Error(`Pose tidak dikenal: ${name}`);
          kfs.push({ f0: f0 + ((f1 - f0) * i) / ps.length, name, d: (b + 1 - a) / ps.length, fpc: EIGHTS[g].fpc, facing: st.facing, lv: st.tier ? TIER[di] : 0 });
        });
      }
      const to: XZ | undefined = st.moveTo ? FORM[st.moveTo][di] : st.offset ? [cur[0] + st.offset[0], cur[1] + st.offset[1]] : undefined;
      if (to) {
        mvs.push({ f0, f1, from: cur, to, arc: st.arc ?? 0 });
        cur = to;
      }
    }),
  );
  kfs.sort((p, q) => p.f0 - q.f0);
  mvs.sort((p, q) => p.f0 - q.f0);
  return { kfs, mvs };
});

// angka -> lerp; bodyRot & nilai non-angka (hand, facing, eyes) -> pindah di tengah transisi
const blend = (a: any, b: any, p: number, key = ""): any => {
  if (typeof b === "number" && key !== "bodyRot") return lerp(a, b, p);
  if (b && typeof b === "object") return Object.fromEntries(Object.keys(b).map((k) => [k, blend(a[k], b[k], p, k)]));
  return p < 0.5 ? a : b;
};

export const dancerState = (di: number, frame: number) => {
  const { kfs, mvs } = TIMELINES[di];

  // posisi
  let x = FORM.GEROMBOL[di][0];
  let z = FORM.GEROMBOL[di][1];
  let moving = 0;
  for (const m of mvs) {
    if (frame < m.f0) {
      x = m.from[0];
      z = m.from[1];
      break;
    }
    const u = Math.min(1, (frame - m.f0) / (m.f1 - m.f0));
    const e = interpolate(u, [0, 1], [0, 1], { easing: Easing.inOut(Easing.quad) });
    x = lerp(m.from[0], m.to[0], e) + m.arc * Math.sin(Math.PI * u);
    z = lerp(m.from[1], m.to[1], e);
    if (u < 1) {
      moving = Math.min(1, (frame - m.f0) / 6, (m.f1 - frame) / 6);
      break;
    }
  }

  // pose
  let k = 0;
  while (k + 1 < kfs.length && kfs[k + 1].f0 <= frame) k++;
  const make = (kf: KF): Pose => {
    const p = POSES[kf.name]((frame - kf.f0) / kf.fpc, kf.d, kf.lv);
    if (kf.facing) p.head.facing = kf.facing === "tengah" ? (x < 0 ? "right" : "left") : (kf.facing as Pose["head"]["facing"]);
    return p;
  };
  const cur = kfs[k];
  let pose = make(cur);
  if (k > 1) {
    const p = ease((frame - cur.f0) / (0.4 * cur.fpc)); // transisi ~0,4 hitungan
    if (p < 1) pose = blend(make(kfs[k - 1]), pose, p);
  }
  return { x, z, moving: Math.max(0, moving), pose };
};

