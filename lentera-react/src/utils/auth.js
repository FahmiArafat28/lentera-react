import Penyimpanan from './storage';
import CONFIG from '../data/config';

export async function ambilSesi() {
  return Penyimpanan.ambilSesi();
}

export async function masukSiswa(nama) {
  const sesi = { nama: nama.trim(), peran: 'siswa', masuk: Date.now() };
  await Penyimpanan.simpanSesi(sesi);
  await Penyimpanan.buatProgres(sesi.nama);
  return sesi;
}

export async function masukGuru(password) {
  if (password !== CONFIG.PASSWORD_GURU) return null;
  const sesi = { nama: 'Guru', peran: 'guru', masuk: Date.now() };
  await Penyimpanan.simpanSesi(sesi);
  return sesi;
}

export async function keluar() {
  await Penyimpanan.hapusSesi();
}

const Auth = { ambilSesi, masukSiswa, masukGuru, keluar };
export default Auth;
