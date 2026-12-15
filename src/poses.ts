// Pustaka pose. Sudut dalam derajat. "kanan/kiri" = kiri/kanan LAYAR (gaya cermin: ikuti seperti bercermin).
// Arm: shoulder 0 = di samping badan, 90 = lurus ke samping, 180 = lurus ke atas (nilai >180 menyilang ke dalam).
//      elbow 0 = lurus; positif melipat lengan bawah ke arah atas/dalam.
// Leg: hip = geser kaki ke samping (derajat), knee = angkat kaki (0..90).
export type Hand = "open" | "fist" | "point" | "pointDown" | "heart" | "six" | "binocular" | "pinch";
export type Facing = "front" | "left" | "right" | "back";
export type Arm = { shoulder: number; elbow: number; hand: Hand };
export type Leg = { hip: number; knee: number };
export type Pose = {
  head: { tilt: number; facing: Facing };
  armL: Arm;
  armR: Arm;
  legL: Leg;
  legR: Leg;
  bodyY: number; // 0 berdiri, -0.25 setengah, -0.55 berlutut
  bodyRot: number; // 0..360, digambar sebagai flip skala X
  lean: number; // miring badan (derajat)
  bow: number; // membungkuk kecil 0..1
  smile: number; // 1 normal, 1.8 lebar
  eyes: "open" | "closed" | "wink";
  handScale: number;
};
export type PoseFn = (t: number, d: number, lv: number) => Pose; // t = hitungan sejak pose mulai, d = lama pose (hitungan), lv = tingkat badan

export const L1 = 46; // lengan atas
export const L2 = 42; // lengan bawah
export const SX = 14; // posisi bahu (x), y = SY relatif pinggang
export const SY = -66;
const D = Math.PI / 180;
const wrap = (a: number, lo: number) => ((((a - lo) % 360) + 360) % 360) + lo;

/** IK dua-tulang: target tangan (x ke arah luar sisi lengan itu, y negatif = ke atas) -> [shoulder, elbow]. side=-1 membalik arah siku. */
export const ik = (tx: number, ty: number, side = 1): [number, number] => {
  let dx = tx - SX;
  let dy = ty - SY;
  let d = Math.hypot(dx, dy) || 1;
  const max = L1 + L2 - 0.5;
  if (d > max) {
    dx *= max / d;
    dy *= max / d;
    d = max;
  }
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const ux = dx / d;
  const uy = dy / d;
  const ex = SX + a * ux - side * h * uy;
  const ey = SY + a * uy + side * h * ux;
  const th = Math.atan2(ex - SX, ey - SY);
  const ph = Math.atan2(SX + dx - ex, SY + dy - ey);
  return [wrap(th / D, -120), wrap((ph - th) / D, -180)];
};

type ArmIn = [number, number, Hand?, number?] | { shoulder: number; elbow: number; hand?: Hand };
type O = {
  tilt?: number; face?: Facing; L?: ArmIn; R?: ArmIn; both?: ArmIn;
  legL?: [number, number]; legR?: [number, number]; legs?: [number, number];
  y?: number; rot?: number; lean?: number; bow?: number; smile?: number; eyes?: Pose["eyes"]; hs?: number;
};
const toArm = (a?: ArmIn): Arm => {
  if (!a) return { shoulder: 8, elbow: 6, hand: "open" };
  if (Array.isArray(a)) {
    const [shoulder, elbow] = ik(a[0], a[1], a[3] ?? 1);
    return { shoulder, elbow, hand: a[2] ?? "open" };
  }
  return { hand: "open", ...a };
};
const P = (o: O): Pose => {
  const lg = (l?: [number, number]): Leg => {
    const v = l ?? o.legs ?? [4, 0];
    return { hip: v[0], knee: v[1] };
  };
  return {
    head: { tilt: o.tilt ?? 0, facing: o.face ?? "front" },
    armL: toArm(o.L ?? o.both),
    armR: toArm(o.R ?? o.both),
    legL: lg(o.legL),
    legR: lg(o.legR),
    bodyY: o.y ?? 0,
    bodyRot: o.rot ?? 0,
    lean: o.lean ?? 0,
    bow: o.bow ?? 0,
    smile: o.smile ?? 1,
    eyes: o.eyes ?? "open",
    handScale: o.hs ?? 1,
  };
};

const cl = (u: number) => Math.min(1, Math.max(0, u));
const ease = (u: number) => {
  u = cl(u);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const S = Math.sin;
const C = Math.cos;
const PI = Math.PI;

export const POSES: Record<string, PoseFn> = {
  kuncup: () => P({ y: -0.55, both: [9, -102], hs: 1.5, legs: [10, 0], smile: 1.2 }),
  sembunyi: () => P({ both: [9, -102], hs: 1.5 }),
  cilukba: (t) => P({ both: [40, -108], smile: 1.9, tilt: 6 * S(t * PI), y: 0.04 * S(cl(t) * PI) }),
  mekar: (_t, _d, lv) => P({ y: lv, both: { shoulder: 150, elbow: 15, hand: "six" }, smile: 1.5 }),
  netral: () => P({}),
  netralSenyum: () => P({ smile: 1.7 }),
  daguKanan: () => P({ tilt: 14, R: { shoulder: 35, elbow: 165 }, smile: 1.2 }),
  daguKananSenyum: () => P({ tilt: 16, R: { shoulder: 35, elbow: 165 }, smile: 1.9 }),
  regangAtas: () => P({ both: { shoulder: 165, elbow: 0, hand: "open" }, smile: 1.4 }),
  regangAtasLebar: () => P({ both: { shoulder: 150, elbow: 0, hand: "six" }, smile: 1.6 }),
  kucekMata: (t) => P({ both: [13 + 3 * S(t * PI * 4), -106, "fist"], eyes: "closed" }),
  jazzHands: (t) => {
    const a = (1 - C(PI * t)) / 2; // step touch: kaki bergantian tiap hitungan
    return P({
      both: [34 + 2.5 * S(t * PI * 10), -86 + 2 * C(t * PI * 10)],
      legR: [4 + 12 * a, 0],
      legL: [4 + 12 * (1 - a), 0],
      smile: 1.5,
    });
  },
  busurLangit: (t, d) => {
    const u = ease(t / d);
    return P({
      R: { shoulder: lerp(-25, 165, u), elbow: lerp(25, 5, u), hand: "open" },
      L: { shoulder: 8, elbow: 6 },
      tilt: lerp(-6, 10, u),
      smile: 1.4,
    });
  },
  ayunAngin: (t) => {
    const c = C((PI * t) / 2); // puncak di hitungan ganjil: kanan, kiri, kanan
    return P({
      lean: 9 * c,
      tilt: 6 * c,
      R: { shoulder: 165 - 25 * c, elbow: 4, hand: "open" },
      L: { shoulder: 165 + 25 * c, elbow: 4, hand: "open" },
      smile: 1.5,
    });
  },
  hatiDada: () => P({ both: [0, -52, "heart", -1], hs: 1.3, smile: 1.4 }),
  telunjukPipi: (t) => P({ both: [20, -92, "point"], tilt: 14 * C((PI * t) / 2), smile: 1.6 }),
  peluk: (t) => P({ both: [-16, -60, "open", -1], lean: 4 * C((PI * t) / 2), smile: 1.4 }),
  putar: (t, d) => P({ both: { shoulder: 90, elbow: 0, hand: "open" }, rot: 360 * ease(t / d), smile: 1.5 }),
  tunjukDepan: () => P({ R: [26, -90, "point"], smile: 1.5 }),
  tunjukSamping: () => P({ R: { shoulder: 92, elbow: 0, hand: "point" }, face: "right", smile: 1.4 }),
  cahaya: (t) => {
    const u = ease(t / 1.2);
    return P({
      both: { shoulder: lerp(30, 145, u) + 4 * S(t * PI * 4) * u, elbow: lerp(120, 5, u), hand: "six" },
      smile: 1.8,
      y: 0.03 * S(cl(t / 1.2) * PI),
    });
  },
  syukur: () => P({ both: [3, -58, "open", -1], bow: 0.7, smile: 1.2 }),
  syukurTegak: () => P({ both: [3, -58, "open", -1], smile: 1.2 }),
  jongkok: () => P({ y: -0.5, both: [3, -58, "open", -1], smile: 1.2, legs: [10, 0] }),
  jepitKecil: (t) => P({ R: [18, -106, "pinch"], y: 0.03 * S(t * PI * 2), lean: 3 * C(PI * t), smile: 1.6 }),
  sayap: (t) => P({ both: { shoulder: 90 + 20 * C(2 * PI * t), elbow: 6, hand: "open" }, smile: 1.6, y: 0.02 * S(t * PI * 4) }),
  telingaKanan: () => P({ R: [38, -101], tilt: 14, smile: 1.3 }),
  telingaKiri: () => P({ L: [38, -101], tilt: -14, smile: 1.3 }),
  ciumBunga: () => P({ R: [10, -90], eyes: "closed", bow: -0.5, tilt: 5, smile: 1.5 }),
  tumbuh: (t, d) => {
    const u = ease(t / d);
    return P({ y: -0.55 * (1 - u), both: [4, lerp(-80, -175, u), "open"], legs: [lerp(10, 4, u), 0], smile: 1.5 });
  },
  teropongKanan: () => P({ both: [12, -104, "binocular"], face: "right" }),
  teropongKiri: () => P({ both: [12, -104, "binocular"], face: "left" }),
  sstt: () => P({ R: [8, -86, "point"], smile: 1.1 }),
  ssttKedip: () => P({ R: [8, -86, "point"], eyes: "wink", smile: 1.3 }),
  tunjukMata: () => P({ R: [16, -106, "point"], smile: 1.5 }),
  lompatKecil: (t) => {
    const j = S(PI * (t % 1));
    return P({ y: 0.12 * j, both: { shoulder: 50, elbow: 20, hand: "open" }, legs: [6, 30 * j], smile: 1.8 });
  },
  lariTempat: (t) =>
    P({
      both: [32, -100, "fist"],
      legR: [4, 60 * Math.max(0, S(2 * PI * t))],
      legL: [4, 60 * Math.max(0, -S(2 * PI * t))],
      smile: 1.5,
    }),
  enamJari: () => P({ R: [40, -100, "six"], L: [30, -92, "point"], smile: 1.5 }),
  tetesan: (t) => {
    const u = (t * 2) % 1; // 4 ketukan dalam 2 hitungan
    return P({ R: [20, lerp(-150, -80, ease(u)), "pointDown"], smile: 1.4 });
  },
  tanam: (t) => P({ y: -0.45 + 0.05 * S(2 * PI * t), bow: 0.6, both: { shoulder: 30, elbow: 0, hand: "fist" }, legs: [10, 0], smile: 1.3 }),
  tunjukDiri: () => P({ both: [4, -56, "point", -1], smile: 1.5 }),
  dorongHati: (t) => {
    const u = ease(t / 1.5);
    return P({ both: [0, lerp(-52, -62, u), "heart", -1], hs: lerp(1.3, 1.7, u), smile: 1.6 });
  },
  tepukPasangan: (t) => P({ both: [22 + 10 * C(2 * PI * t), -62], smile: 1.5 }),
  dadah: (t, _d, lv) => P({ y: lv, R: { shoulder: 150, elbow: 50 + 30 * S(2 * PI * t) }, smile: 1.7, tilt: 5 }),
  poseAkhir: (_t, _d, lv) => P({ y: lv, tilt: 14, R: [20, -94, "point"], smile: 1.8 }),
  poseAkhirKedip: (_t, _d, lv) => P({ y: lv, tilt: 14, R: [20, -94, "point"], smile: 1.8, eyes: "wink" }),
  turun: (t, d, lv) => {
    const u = ease(t / d);
    return P({ y: lv * u, both: { shoulder: lerp(95, 150, u), elbow: lerp(30, 15, u), hand: "six" }, smile: 1.5 });
  },
  matahari: (t) => {
    const a = PI * t - PI / 2; // 1 lingkaran per 2 hitungan
    return P({ R: [36 + 20 * C(a), -140 + 20 * S(a), "six"], smile: 1.6 });
  },
  jalanAyun: (t) =>
    P({
      R: { shoulder: 14 + 14 * S(PI * t), elbow: 10 },
      L: { shoulder: 14 - 14 * S(PI * t), elbow: 10 },
      smile: 1.4,
    }),
  lariKecil: (t) =>
    P({
      R: { shoulder: 20 + 8 * S(2 * PI * t), elbow: 165, hand: "fist" },
      L: { shoulder: 20 - 8 * S(2 * PI * t), elbow: 165, hand: "fist" },
      smile: 1.6,
    }),
};

