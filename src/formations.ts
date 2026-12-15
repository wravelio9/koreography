export type XZ = [number, number];

const row = (xs: number[], z: number): XZ[] => xs.map((x) => [x, z]);
const wide = (f: XZ[]): XZ[] => f.map(([x, z]) => [x * 1.3, z]);

const B: XZ[] = [
  [-0.6, 1.0], [0.6, 1.0],
  [-1.3, 1.6], [1.3, 1.6],
  [-2.0, 2.2], [2.0, 2.2],
  [-2.7, 2.8], [2.7, 2.8],
  [-3.4, 3.4], [3.4, 3.4],
];

// GEROMBOL: 7 di cincin luar (r=0.9) + 3 di dalam (r=0.35), semua dalam radius 1 dari (0,2)
const gerombol: XZ[] = [
  ...Array.from({ length: 7 }, (_, k): XZ => [0.9 * Math.cos((2 * Math.PI * k) / 7), 2 + 0.9 * Math.sin((2 * Math.PI * k) / 7)]),
  ...Array.from({ length: 3 }, (_, k): XZ => [0.35 * Math.cos(1 + (2 * Math.PI * k) / 3), 2 + 0.35 * Math.sin(1 + (2 * Math.PI * k) / 3)]),
];

/** Indeks 0..9 = P1..P10 */
export const FORM: Record<string, XZ[]> = {
  GEROMBOL: gerombol,
  A: [...row([-4, -2, 0, 2, 4], 1.0), ...row([-3.2, -1.6, 0, 1.6, 3.2], 2.5)],
  A_TUKAR: [...row([-3.2, -1.6, 0, 1.6, 3.2], 2.5), ...row([-4, -2, 0, 2, 4], 1.0)],
  B,
  B_LEBAR: wide(B),
  C: [[-3.8, 1], [-2.2, 1], [-3.8, 2], [-2.2, 2], [-3, 3], [2.2, 1], [3.8, 1], [2.2, 2], [3.8, 2], [3, 3]],
  TINGKAT: [
    ...row([-2.4, -0.8, 0.8, 2.4], 1),
    ...row([-3.2, -1.1, 1.1, 3.2], 2),
    ...row([-1.2, 1.2], 3),
  ],
};

/** Tingkat badan (bodyY) di formasi TINGKAT / mekar bertingkat: berlutut, setengah, berdiri */
export const TIER = [-0.55, -0.55, -0.55, -0.55, -0.25, -0.25, -0.25, -0.25, 0, 0];
