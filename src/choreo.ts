import { FORM } from "./formations";
import type { Facing } from "./poses";

export type Step = {
  counts: [number, number]; // rentang hitungan (boleh pecahan, mis. [5.5, 8])
  pose?: string | string[]; // pose atau urutan pose (dibagi rata di rentang counts)
  who?: "all" | string[]; // default "all"
  moveTo?: string; // nama formasi tujuan (bergerak selama counts)
  offset?: [number, number]; // geser relatif [dx, dz] selama counts
  arc?: number; // lengkung samping jalur (m) -> "lewat celah"
  facing?: Facing | "tengah"; // paksa arah hadap; "tengah" = menghadap tengah panggung
  tier?: boolean; // pakai tingkat badan penari (berlutut/setengah/berdiri)
  note?: string;
};
export type Eight = { section: string; lyric?: { hanzi: string; pinyin: string }; desc: string; steps: Step[] };

const ids = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `P${a + i}`);
const ly = (hanzi: string, pinyin: string) => ({ hanzi, pinyin });
// gelombang dari tengah ke luar: tiap pasangan mulai di hitungan starts[i] dan menahan pose sampai 8
const wave = (pose: string, starts: number[]): Step[] =>
  [ids(1, 2), ids(3, 4), ids(5, 6), ids(7, 8), ids(9, 10)].map((who, i) => ({ counts: [starts[i], 8], pose, who }));

const LEFT = ids(1, 5);
const RIGHT = ids(6, 10);
const swap = (who: string[], arc: number): Step => ({
  counts: [1, 8],
  pose: ["sembunyi", "mekar", "sembunyi", "mekar"],
  who,
  moveTo: "A_TUKAR",
  arc,
});

const CH2_LY = ly("你是奇蹟 我也是奇蹟 · 我們一起綻放愛的光", "nǐ shì qíjī wǒ yě shì qíjī · wǒmen yīqǐ zhànfàng ài de guāng");

// urutan dadah: dari kiri ke kanan penonton berdasarkan x formasi TINGKAT
const dadahOrder = FORM.TINGKAT.map((p, i) => ({ i, x: p[0] })).sort((a, b) => a.x - b.x);

export const CHOREO: Eight[] = [
  // ───────── INTRO (2×8)
  {
    section: "INTRO",
    desc: "Berkumpul jongkok (kuncup), tutup wajah. Hitungan 5–8 mekar bergelombang dari tengah ke luar.",
    steps: [{ counts: [1, 4], pose: "kuncup" }, ...wave("mekar", [5, 5.5, 6, 6.5, 7])],
  },
  {
    section: "INTRO",
    desc: "Jalan berjinjit ke formasi dua baris (hitungan 1–6). Hitungan 7 tangan kanan di dagu, 8 tahan, senyum lebar.",
    steps: [
      { counts: [1, 6], pose: "mekar", moveTo: "A" },
      { counts: [7, 7], pose: "daguKanan" },
      { counts: [8, 8], pose: "daguKananSenyum" },
    ],
  },
  // ───────── VERSE 1 (8×8)
  {
    section: "VERSE 1",
    lyric: ly("每天醒來心亮亮", "Měitiān xǐng lái xīn liàng liàng"),
    desc: "1–2 regang tangan ke atas · 3–4 kucek mata · 5–8 jazz hands, step touch kanan-kiri",
    steps: [
      { counts: [1, 2], pose: "regangAtas" },
      { counts: [3, 4], pose: "kucekMata" },
      { counts: [5, 8], pose: "jazzHands" },
    ],
  },
  {
    section: "VERSE 1",
    lyric: ly("天空藍藍風輕飄飄", "tiānkōng lán lán fēng qīngpiāopiāo"),
    desc: "1–4 tangan kanan menyapu busur dari kiri bawah ke kanan atas · 5–8 ayun badan seperti angin (kanan 5–6, kiri 7–8)",
    steps: [
      { counts: [1, 4], pose: "busurLangit" },
      { counts: [5, 8], pose: "ayunAngin" },
    ],
  },
  {
    section: "VERSE 1",
    lyric: ly("一顆心裡有微笑", "yī kē xīnlǐ yǒu wéixiào"),
    desc: "1–4 hati di depan dada · 5–8 telunjuk di pipi, kepala miring kanan-kiri tiap 2 hitungan",
    steps: [
      { counts: [1, 4], pose: "hatiDada" },
      { counts: [5, 8], pose: "telunjukPipi" },
    ],
  },
  {
    section: "VERSE 1",
    lyric: ly("擁抱我們的那股愛環繞", "yǒngbào wǒmen de nà gǔ ài huánrào"),
    desc: "1–4 peluk diri sendiri, badan bergoyang kecil · 5–8 putar satu putaran, tangan terbuka ke samping",
    steps: [
      { counts: [1, 4], pose: "peluk" },
      { counts: [5, 8], pose: "putar" },
    ],
  },
  {
    section: "VERSE 1",
    lyric: ly("你的存在是奇蹟的光芒", "nǐ de cúnzài shì qíjī de guāngmáng"),
    desc: "1–2 tunjuk ke penonton · 3–4 tunjuk ke teman di samping · 5–8 cahaya: tangan meledak ke atas-samping",
    steps: [
      { counts: [1, 2], pose: "tunjukDepan" },
      { counts: [3, 4], pose: "tunjukSamping" },
      { counts: [5, 8], pose: "cahaya" },
    ],
  },
  {
    section: "VERSE 1",
    lyric: ly("一起綻放那愛的力量", "yīqǐ zhànfàng nà ài de lìliàng"),
    desc: "Baris depan & belakang bertukar tempat (lewat celah) sambil tutup wajah ↔ mekar berdiri, ganti tiap 2 hitungan",
    steps: [swap(LEFT, 0.5), swap(RIGHT, -0.5)],
  },
  {
    section: "VERSE 1",
    lyric: ly("感恩每個小小時光", "gǎn'ēn měi gè xiǎo xiǎo shíguāng"),
    desc: "1–4 telapak menyatu di dada, membungkuk kecil (syukur) · 5–8 jari menjepit tanda 'kecil', bahu memantul",
    steps: [
      { counts: [1, 4], pose: "syukur" },
      { counts: [5, 8], pose: "jepitKecil" },
    ],
  },
  {
    section: "VERSE 1",
    lyric: ly("讓世界一起飛翔", "ràng shìjiè yīqǐ fēixiáng"),
    desc: "Kedua tangan mengepak seperti sayap sambil lari kecil ke formasi V (B)",
    steps: [{ counts: [1, 8], pose: "sayap", moveTo: "B" }],
  },
  // ───────── CHORUS (8×8)
  {
    section: "CHORUS",
    lyric: ly("妙音妙香在身旁", "miàoyīn miàoxiāng zài shēnpáng"),
    desc: "1–2 telinga kanan · 3–4 telinga kiri · 5–6 cium bunga, mata terpejam · 7–8 netral, senyum",
    steps: [
      { counts: [1, 2], pose: "telingaKanan" },
      { counts: [3, 4], pose: "telingaKiri" },
      { counts: [5, 6], pose: "ciumBunga" },
      { counts: [7, 8], pose: "netralSenyum" },
    ],
  },
  {
    section: "CHORUS",
    lyric: ly("妙法妙身陪我成長", "miàofǎ miàoshēn péi wǒ chéngzhǎng"),
    desc: "1–2 telapak menyatu di dada (tanpa bungkuk) · 3–4 jongkok · 5–8 tumbuh perlahan seperti tunas, tangan naik ke atas kepala",
    steps: [
      { counts: [1, 2], pose: "syukurTegak" },
      { counts: [3, 4], pose: "jongkok" },
      { counts: [5, 8], pose: "tumbuh" },
    ],
  },
  {
    section: "CHORUS",
    lyric: ly("我用眼睛看希望", "wǒ yòng yǎnjīng kàn xīwàng"),
    desc: "1–4 teropong, menoleh ke kanan · 5–8 teropong, menoleh ke kiri",
    steps: [
      { counts: [1, 4], pose: "teropongKanan" },
      { counts: [5, 8], pose: "teropongKiri" },
    ],
  },
  {
    section: "CHORUS",
    lyric: ly("走在愛的傳承的光芒", "zǒu zài ài de chuánchéng de guāngmáng"),
    desc: "1–4 maju 4 langkah, tangan mengayun · 5–8 mundur kembali, tangan kanan menggambar lingkaran matahari",
    steps: [
      { counts: [1, 4], pose: "jalanAyun", offset: [0, -0.4] },
      { counts: [5, 8], pose: "matahari", offset: [0, 0.4] },
    ],
  },
  {
    section: "CHORUS",
    lyric: ly("快樂雜貨店裡藏著寶", "kuàilè záhuòdiàn lǐ cángzhe bǎo"),
    desc: "1–2 sembunyi (tutup wajah) · 3–4 cilukba! · 5–8 'sstt' telunjuk di bibir, kedip di hitungan 7",
    steps: [
      { counts: [1, 2], pose: "sembunyi" },
      { counts: [3, 4], pose: "cilukba" },
      { counts: [5, 6], pose: "sstt" },
      { counts: [7, 7], pose: "ssttKedip" },
      { counts: [8, 8], pose: "sstt" },
    ],
  },
  {
    section: "CHORUS",
    lyric: ly("妙眼發現幸福跑來笑", "miào yǎn fāxiàn xìngfú pǎo lái xiào"),
    desc: "1–2 tunjuk mata · 3–4 lompat kecil · 5–8 lari di tempat, tangan di samping wajah",
    steps: [
      { counts: [1, 2], pose: "tunjukMata" },
      { counts: [3, 4], pose: "lompatKecil" },
      { counts: [5, 8], pose: "lariTempat" },
    ],
  },
  {
    section: "CHORUS",
    lyric: ly("六妙世界一點一滴好 · 我們一同種下希望草", "liù miào shìjiè yī diǎn yī dī hǎo · wǒmen yītóng zhòngxià xīwàng cǎo"),
    desc: "1–2 angka enam (5 jari + 1 jari) · 3–4 tetesan: telunjuk mengetuk turun 4 kali · 5–8 jongkok menanam benih",
    steps: [
      { counts: [1, 2], pose: "enamJari" },
      { counts: [3, 4], pose: "tetesan" },
      { counts: [5, 8], pose: "tanam" },
    ],
  },
  {
    section: "CHORUS",
    lyric: ly("你是奇蹟 我也是奇蹟 · 我們一起綻放愛的光", "nǐ shì qíjī wǒ yě shì qíjī · wǒmen yīqǐ zhànfàng ài de guāng"),
    desc: "1–2 tunjuk ke penonton · 3–4 tunjuk diri sendiri · 5–8 mekar bertingkat: P1–P4 berlutut, P5–P8 setengah, P9–P10 berdiri",
    steps: [
      { counts: [1, 2], pose: "tunjukDepan" },
      { counts: [3, 4], pose: "tunjukDiri" },
      { counts: [5, 8], pose: "mekar", tier: true },
    ],
  },
  // ───────── VERSE 2 (4×8)
  {
    section: "VERSE 2",
    lyric: ly("妙音妙香在身旁 · 妙法妙身陪我成長", "miàoyīn miàoxiāng zài shēnpáng · miàofǎ miàoshēn péi wǒ chéngzhǎng"),
    desc: "Pindah ke dua kelompok (C) sambil: 1 telinga kanan · 2 telinga kiri · 3–4 cium bunga · 5–8 tumbuh",
    steps: [
      { counts: [1, 8], moveTo: "C" },
      { counts: [1, 1], pose: "telingaKanan" },
      { counts: [2, 2], pose: "telingaKiri" },
      { counts: [3, 4], pose: "ciumBunga" },
      { counts: [5, 8], pose: "tumbuh" },
    ],
  },
  {
    section: "VERSE 2",
    lyric: ly("我用眼睛看希望 · 走在愛的傳承的光芒", "wǒ yòng yǎnjīng kàn xīwàng · zǒu zài ài de chuánchéng de guāngmáng"),
    desc: "1–4 kelompok kiri teropong menghadap kanan, kelompok kanan netral · 5–8 kelompok kanan teropong menghadap kiri, kelompok kiri tertawa kecil",
    steps: [
      { counts: [1, 4], pose: "teropongKanan", who: LEFT },
      { counts: [1, 4], pose: "netral", who: RIGHT },
      { counts: [5, 8], pose: "teropongKiri", who: RIGHT },
      { counts: [5, 8], pose: "telunjukPipi", who: LEFT },
    ],
  },
  {
    section: "VERSE 2",
    lyric: ly("快樂雜貨店裡藏著寶 · 妙眼發現幸福跑來笑", "kuàilè záhuòdiàn lǐ cángzhe bǎo · miào yǎn fāxiàn xìngfú pǎo lái xiào"),
    desc: "Semua menghadap tengah. 1–4 sembunyi → cilukba ke arah pasangan (P1–P6, P2–P7, P3–P8, P4–P9, P5–P10) · 5–8 tepuk ke arah tengah",
    steps: [
      { counts: [1, 2], pose: "sembunyi", facing: "tengah" },
      { counts: [3, 4], pose: "cilukba", facing: "tengah" },
      { counts: [5, 8], pose: "tepukPasangan", facing: "tengah" },
    ],
  },
  {
    section: "VERSE 2",
    lyric: ly("六妙世界一點一滴好", "liù miào shìjiè yī diǎn yī dī hǎo"),
    desc: "1–2 angka enam · 3–4 tetesan · 5–8 lari kecil ke formasi V lebar, kembali menghadap penonton",
    steps: [
      { counts: [1, 2], pose: "enamJari" },
      { counts: [3, 4], pose: "tetesan" },
      { counts: [5, 8], pose: "lariKecil", moveTo: "B_LEBAR" },
    ],
  },
  // ───────── CHORUS 2 (4×8)
  {
    section: "CHORUS 2",
    lyric: CH2_LY,
    desc: "1–2 tunjuk ke penonton · 3–4 tunjuk diri sendiri · 5–8 dorong hati ke depan",
    steps: [
      { counts: [1, 2], pose: "tunjukDepan" },
      { counts: [3, 4], pose: "tunjukDiri" },
      { counts: [5, 8], pose: "dorongHati" },
    ],
  },
  {
    section: "CHORUS 2",
    lyric: CH2_LY,
    desc: "Gelombang mekar dari tengah ke luar (P1–P2 di hitungan 1 … P9–P10 di hitungan 5). Hitungan 6–8 semua tahan mekar",
    steps: wave("mekar", [1, 2, 3, 4, 5]),
  },
  {
    section: "CHORUS 2",
    lyric: CH2_LY,
    desc: "Seperti 8 pertama, tetapi hitungan 7–8 putar",
    steps: [
      { counts: [1, 2], pose: "tunjukDepan" },
      { counts: [3, 4], pose: "tunjukDiri" },
      { counts: [5, 6], pose: "dorongHati" },
      { counts: [7, 8], pose: "putar" },
    ],
  },
  {
    section: "CHORUS 2",
    lyric: CH2_LY,
    desc: "1–4 regang tangan ke atas, jari terbuka lebar · 5–8 jalan ke formasi bertingkat (posisi dulu, badan turun di Outro)",
    steps: [
      { counts: [1, 4], pose: "regangAtasLebar" },
      { counts: [5, 8], pose: "mekar", moveTo: "TINGKAT" },
    ],
  },
  // ───────── OUTRO (2×8) + POSE AKHIR
  {
    section: "OUTRO",
    desc: "Turun ke tingkat masing-masing (depan berlutut, tengah setengah, belakang berdiri), tangan mekar pelan",
    steps: [{ counts: [1, 8], pose: "turun", tier: true }],
  },
  {
    section: "OUTRO",
    desc: "Dadah bergelombang dari kiri ke kanan penonton, tiap penari mulai 0,5 hitungan setelah sebelumnya",
    steps: dadahOrder.map(({ i }, rank): Step => ({ counts: [1 + 0.5 * rank, 8], pose: "dadah", who: [`P${i + 1}`], tier: true })),
  },
  {
    section: "POSE AKHIR",
    desc: "Tahan pose akhir: telunjuk kanan di pipi, kepala miring. Kedip di ketukan terakhir",
    steps: [
      { counts: [1, 7], pose: "poseAkhir", tier: true },
      { counts: [8, 8], pose: "poseAkhirKedip", tier: true },
    ],
  },
];
