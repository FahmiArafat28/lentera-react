const KUNCI = {
  SESI: 'lentera_sesi',
  PROGRES: 'lentera_progres_',
};

async function ambil(kunci) {
  try {
    const v = localStorage.getItem(kunci);
    return v ? JSON.parse(v) : null;
  } catch { return null; }
}

async function simpan(kunci, data) {
  localStorage.setItem(kunci, JSON.stringify(data));
}

async function hapus(kunci) {
  localStorage.removeItem(kunci);
}

// --- Session ---
export async function ambilSesi() {
  return ambil(KUNCI.SESI);
}

export async function simpanSesi(data) {
  return simpan(KUNCI.SESI, data);
}

export async function hapusSesi() {
  return hapus(KUNCI.SESI);
}

// --- Progress ---
function kunciProgres(nama) {
  return KUNCI.PROGRES + nama.trim().toLowerCase().replace(/\s+/g, '_');
}

export async function ambilProgres(nama) {
  return ambil(kunciProgres(nama));
}

export async function simpanProgres(nama, data) {
  data.diperbarui = Date.now();
  return simpan(kunciProgres(nama), data);
}

export async function buatProgres(nama) {
  const existing = await ambilProgres(nama);
  if (existing) return existing;
  const baru = {
    nama,
    selesai: [],
    skor: {},
    rincian: {},
    dugaan: '',
    dibuat: Date.now(),
    diperbarui: Date.now(),
  };
  await simpanProgres(nama, baru);
  return baru;
}

export async function semuaProgres() {
  const hasil = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith(KUNCI.PROGRES)) {
      try {
        hasil.push(JSON.parse(localStorage.getItem(k)));
      } catch { /* skip */ }
    }
  }
  return hasil;
}

export async function semuaSiswa() {
  const semua = await semuaProgres();
  return semua.map(p => ({
    nama: p.nama,
    selesai: p.selesai || [],
    skor: p.skor || {},
    rincian: p.rincian || {},
    dugaan: p.dugaan || '',
  }));
}

export async function hapusProgres(nama) {
  return hapus(kunciProgres(nama));
}

// Aliases used by page components
export const muatProgres = ambilProgres;

const Penyimpanan = {
  ambilSesi, simpanSesi, hapusSesi,
  ambilProgres, simpanProgres, buatProgres, semuaProgres, semuaSiswa, hapusProgres,
  muatProgres: ambilProgres,
};

export default Penyimpanan;
