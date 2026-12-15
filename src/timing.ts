export const FPS = 30;
export const TOTAL_FRAMES = 4554; // 151.776 s

// Batas bagian (detik). Geser angka di sini saat latihan jika hitungan meleset.
// Tiap bagian dibagi rata ke jumlah 8-nya, tiap 8 dibagi rata jadi 8 hitungan.
const OUTRO_8 = (8 * 60) / 93; // 1x8 pada ±93 BPM
export type Section = { name: string; start: number; end: number; eights: number };
export const SECTIONS: Section[] = [
  { name: "INTRO", start: 0, end: 11, eights: 2 },
  { name: "VERSE 1", start: 11, end: 52, eights: 8 },
  { name: "CHORUS", start: 52, end: 95, eights: 8 },
  { name: "VERSE 2", start: 95, end: 116, eights: 4 },
  { name: "CHORUS 2", start: 116, end: 137, eights: 4 },
  { name: "OUTRO", start: 137, end: 137 + 2 * OUTRO_8, eights: 2 },
  { name: "POSE AKHIR", start: 137 + 2 * OUTRO_8, end: 151.776, eights: 1 }, // sisa waktu: pose akhir ditahan
];

export type EightInfo = { section: string; idx: number; startF: number; fpc: number };
export const EIGHTS: EightInfo[] = SECTIONS.flatMap((s) => {
  const fpc = ((s.end - s.start) * FPS) / (s.eights * 8);
  return Array.from({ length: s.eights }, (_, i) => ({
    section: s.name,
    idx: i,
    startF: s.start * FPS + i * 8 * fpc,
    fpc,
  }));
});

/** Frame untuk posisi hitungan `pos` (1 = awal hitungan 1, 5.5 = tengah hitungan 5, 9 = akhir 8) di 8 ke-g (indeks global). */
export const frameAt = (g: number, pos: number) => EIGHTS[g].startF + (pos - 1) * EIGHTS[g].fpc;

export const getCountAt = (frame: number) => {
  let g = 0;
  while (g < EIGHTS.length - 1 && frame >= EIGHTS[g + 1].startF) g++;
  const e = EIGHTS[g];
  const c = Math.max(0, (frame - e.startF) / e.fpc);
  return {
    section: e.section,
    eightIndex: e.idx,
    g,
    count: Math.min(8, Math.floor(c) + 1),
    progressInCount: c >= 8 ? 1 : c - Math.floor(c),
    fpc: e.fpc,
  };
};
