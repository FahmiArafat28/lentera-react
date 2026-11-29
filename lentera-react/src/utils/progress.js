import Penyimpanan from './storage';

export const LANGKAH = [
  { id: 'stimulasi', label: 'Stimulasi', jalur: '/stimulasi' },
  { id: 'identifikasi', label: 'Identifikasi', jalur: '/identifikasi' },
  { id: 'game1', label: 'Praktik 1: Es Batu di Dekat Api', jalur: '/game/1' },
  { id: 'game2', label: 'Praktik 2: Jus di Dalam Freezer', jalur: '/game/2' },
  { id: 'game3', label: 'Praktik 3: Baju Basah di Bawah Matahari', jalur: '/game/3' },
  { id: 'game4', label: 'Praktik 4: Segelas Es Teh', jalur: '/game/4' },
  { id: 'game5', label: 'Praktik 5: Kapur Barus di Lemari', jalur: '/game/5' },
  { id: 'game6', label: 'Praktik 6: Dinding Freezer yang Dingin', jalur: '/game/6' },
  { id: 'catatan', label: 'Buku Catatan Ilmuwan', jalur: '/catatan' },
  { id: 'kuis', label: 'Kuis', jalur: '/kuis' },
  { id: 'kesimpulan', label: 'Kesimpulan', jalur: '/kesimpulan' },
];

export function langkahTerbuka(selesai, peran) {
  if (peran === 'guru') return LANGKAH.map(l => l.id);
  const terbuka = [];
  for (const l of LANGKAH) {
    terbuka.push(l.id);
    if (!selesai.includes(l.id)) break;
  }
  return terbuka;
}

export function langkahBerikutnya(selesai) {
  for (const l of LANGKAH) {
    if (!selesai.includes(l.id)) return l;
  }
  return null;
}

export async function tandaiSelesai(nama, langkahId) {
  const p = await Penyimpanan.ambilProgres(nama);
  if (!p) return;
  if (!p.selesai.includes(langkahId)) {
    p.selesai.push(langkahId);
  }
  await Penyimpanan.simpanProgres(nama, p);
  return p;
}

export async function simpanSkor(nama, langkahId, skor, rincian) {
  const p = await Penyimpanan.ambilProgres(nama);
  if (!p) return;
  const skorLama = p.skor[langkahId] || 0;
  if (skor > skorLama) {
    p.skor[langkahId] = skor;
    if (rincian) p.rincian[langkahId] = rincian;
  }
  await Penyimpanan.simpanProgres(nama, p);
  return p;
}

export async function simpanDugaan(nama, dugaan) {
  const p = await Penyimpanan.ambilProgres(nama);
  if (!p) return;
  p.dugaan = dugaan;
  await Penyimpanan.simpanProgres(nama, p);
  return p;
}

export function jumlahSelesai(selesaiArr) {
  return selesaiArr.filter(id => LANGKAH.some(l => l.id === id)).length;
}

export function status(indeks, selesaiArr, peran) {
  if (peran === 'guru') return 'terbuka';
  const l = LANGKAH[indeks];
  if (!l) return 'terkunci';
  if (selesaiArr.includes(l.id)) return 'selesai';
  const terbuka = langkahTerbuka(selesaiArr, peran || 'siswa');
  return terbuka.includes(l.id) ? 'terbuka' : 'terkunci';
}

const Progres = {
  LANGKAH, langkahTerbuka, langkahBerikutnya,
  tandaiSelesai, simpanSkor, simpanDugaan,
  jumlahSelesai, status,
};

export default Progres;
