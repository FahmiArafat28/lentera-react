// Data 6 game praktik. Mesin game (js/game.js) membaca file ini.
//
// target     : benda di tengah panggung
// items      : benda yang bisa diseret siswa
// zones      : 3 lingkungan drop zone (benar/salah)
// hasil      : info yang ditampilkan di concept panel saat terjawab benar
// iconType   : jenis ikon SVG untuk ilustrasi (dipakai oleh illustrations.js)

export const GAME_DATA = [
  {
    id: 1,
    stepId: 'game1',
    phaseType: 'mencair',
    judul: 'Es Batu di Dekat Api',
    instruksi: 'Seret es batu ke lingkungan yang tepat untuk melihat perubahan wujudnya.',
    objectName: 'Es Batu',
    objectHint: 'Benda padat yang sangat dingin',
    objectIcon: 'ice-cube',
    zones: [
      { id: 'api', label: 'Dekat Api', sublabel: 'Suhu tinggi', iconType: 'fire', benar: true, pesan: 'Es batu menyerap panas dari api dan mencair menjadi air!' },
      { id: 'freezer', label: 'Dalam Freezer', sublabel: 'Suhu sangat rendah', iconType: 'freezer', benar: false, pesan: 'Di dalam freezer suhu tetap dingin, es batu tidak berubah. Coba tempat yang panas!' },
      { id: 'meja', label: 'Di Atas Meja', sublabel: 'Suhu ruangan', iconType: 'table', benar: false, pesan: 'Di meja suhu biasa saja, es mencair sangat lambat. Coba tempat yang lebih panas!' }
    ],
    hasil: {
      sebelum: 'Padat', sesudah: 'Cair', perubahan: 'Mencair', arahKalor: 'serap',
      penjelasan: 'Es batu menyerap panas dari api, partikelnya bergerak lebih cepat, dan ikatan antarpartikel melemah. Es berubah dari padat menjadi cair (air).'
    }
  },
  {
    id: 2,
    stepId: 'game2',
    phaseType: 'membeku',
    judul: 'Jus di Dalam Freezer',
    instruksi: 'Seret segelas jus ke lingkungan yang tepat untuk melihat perubahan wujudnya.',
    objectName: 'Segelas Jus',
    objectHint: 'Minuman cair yang segar',
    objectIcon: 'juice-glass',
    zones: [
      { id: 'freezer', label: 'Dalam Freezer', sublabel: 'Suhu sangat rendah', iconType: 'freezer', benar: true, pesan: 'Jus melepas panas di freezer dan membeku menjadi es!' },
      { id: 'api', label: 'Dekat Api', sublabel: 'Suhu tinggi', iconType: 'fire', benar: false, pesan: 'Api memanaskan jus, jus tidak akan membeku. Coba tempat yang dingin!' },
      { id: 'matahari', label: 'Di Bawah Matahari', sublabel: 'Suhu hangat', iconType: 'sun-clothesline', benar: false, pesan: 'Matahari menghangatkan jus, bukan mendinginkannya. Coba tempat yang dingin!' }
    ],
    hasil: {
      sebelum: 'Cair', sesudah: 'Padat', perubahan: 'Membeku', arahKalor: 'lepas',
      penjelasan: 'Jus melepas panas di dalam freezer, partikelnya melambat, dan ikatan antarpartikel menguat. Jus berubah dari cair menjadi padat (es).'
    }
  },
  {
    id: 3,
    stepId: 'game3',
    phaseType: 'menguap',
    judul: 'Baju Basah di Bawah Matahari',
    instruksi: 'Seret baju basah ke lingkungan yang tepat untuk melihat perubahan wujudnya.',
    objectName: 'Baju Basah',
    objectHint: 'Pakaian yang masih basah setelah dicuci',
    objectIcon: 'wet-shirt',
    zones: [
      { id: 'matahari', label: 'Jemuran di Bawah Matahari', sublabel: 'Suhu hangat', iconType: 'sun-clothesline', benar: true, pesan: 'Air di baju menyerap panas matahari dan menguap menjadi uap air!' },
      { id: 'freezer', label: 'Dalam Freezer', sublabel: 'Suhu sangat rendah', iconType: 'freezer', benar: false, pesan: 'Di freezer baju tetap basah dan bisa membeku. Coba tempat yang panas!' },
      { id: 'lemari', label: 'Dalam Lemari', sublabel: 'Tertutup, lembap', iconType: 'cabinet', benar: false, pesan: 'Dalam lemari tertutup, baju sulit kering karena kurang panas. Coba tempat yang terbuka dan panas!' }
    ],
    hasil: {
      sebelum: 'Cair', sesudah: 'Gas', perubahan: 'Menguap', arahKalor: 'serap',
      penjelasan: 'Air di baju menyerap panas matahari, partikelnya bergerak sangat cepat dan lepas ke udara sebagai uap air. Air berubah dari cair menjadi gas.'
    }
  },
  {
    id: 4,
    stepId: 'game4',
    phaseType: 'mengembun',
    judul: 'Segelas Es Teh',
    instruksi: 'Seret es batu ke lingkungan yang tepat untuk mengamati apa yang muncul di luar gelas.',
    objectName: 'Es Batu',
    objectHint: 'Benda dingin yang bisa mendinginkan gelas',
    objectIcon: 'ice-cube',
    zones: [
      { id: 'gelas-es', label: 'Gelas Berisi Teh', sublabel: 'Dinginkan gelasnya', iconType: 'iced-glass', benar: true, pesan: 'Gelas menjadi dingin, uap air di udara mengembun menjadi titik-titik air di luar gelas!' },
      { id: 'panci', label: 'Panci Panas', sublabel: 'Suhu tinggi', iconType: 'hot-pot', benar: false, pesan: 'Panci panas tidak membuat embun. Es malah mencair di sini. Coba tempat yang dingin!' },
      { id: 'meja', label: 'Di Atas Meja', sublabel: 'Suhu ruangan', iconType: 'table', benar: false, pesan: 'Di meja biasa tidak terjadi pengembunan. Coba dinginkan gelas dulu!' }
    ],
    hasil: {
      sebelum: 'Gas', sesudah: 'Cair', perubahan: 'Mengembun', arahKalor: 'lepas',
      penjelasan: 'Uap air (gas) di udara sekitar menyentuh permukaan gelas yang dingin, melepas panas, dan berubah menjadi titik-titik air (cair). Ini disebut mengembun.'
    }
  },
  {
    id: 5,
    stepId: 'game5',
    phaseType: 'menyublim',
    judul: 'Kapur Barus di Lemari',
    instruksi: 'Seret kapur barus ke lingkungan yang tepat untuk melihat perubahan wujudnya.',
    objectName: 'Kapur Barus',
    objectHint: 'Benda padat yang berbau harum',
    objectIcon: 'mothball',
    zones: [
      { id: 'lemari', label: 'Lemari Pakaian', sublabel: 'Tertutup, suhu ruangan', iconType: 'wardrobe', benar: true, pesan: 'Kapur barus menyerap panas dari udara dan berubah langsung menjadi gas (menyublim)!' },
      { id: 'air', label: 'Dalam Air', sublabel: 'Basah', iconType: 'ice-water', benar: false, pesan: 'Kapur barus tidak larut di air seperti itu. Coba taruh di tempat kering!' },
      { id: 'freezer', label: 'Dalam Freezer', sublabel: 'Suhu sangat rendah', iconType: 'freezer', benar: false, pesan: 'Di freezer terlalu dingin, kapur barus sangat lambat berubah. Coba di suhu ruangan!' }
    ],
    hasil: {
      sebelum: 'Padat', sesudah: 'Gas', perubahan: 'Menyublim', arahKalor: 'serap',
      penjelasan: 'Kapur barus menyerap panas dari udara sekitar dan langsung berubah dari padat menjadi gas tanpa mencair dulu. Ini disebut menyublim.'
    }
  },
  {
    id: 6,
    stepId: 'game6',
    phaseType: 'mengkristal',
    judul: 'Dinding Freezer yang Dingin',
    instruksi: 'Seret uap air ke lingkungan yang tepat untuk melihat perubahan wujudnya.',
    objectName: 'Uap Air',
    objectHint: 'Gas tak terlihat yang ada di udara',
    objectIcon: 'water-vapor',
    zones: [
      { id: 'freezer-wall', label: 'Dinding Freezer', sublabel: 'Suhu sangat rendah', iconType: 'freezer-wall', benar: true, pesan: 'Uap air melepas panas di dinding yang sangat dingin dan langsung menjadi kristal es!' },
      { id: 'matahari', label: 'Di Bawah Matahari', sublabel: 'Suhu hangat', iconType: 'sunlight', benar: false, pesan: 'Matahari memanaskan udara, uap air tetap jadi gas. Coba tempat yang sangat dingin!' },
      { id: 'lampu', label: 'Dekat Lampu', sublabel: 'Suhu hangat', iconType: 'lamp', benar: false, pesan: 'Lampu menghangatkan udara, uap air tidak berubah. Coba tempat yang sangat dingin!' }
    ],
    hasil: {
      sebelum: 'Gas', sesudah: 'Padat', perubahan: 'Mengkristal', arahKalor: 'lepas',
      penjelasan: 'Uap air (gas) melepas panas di dinding freezer yang sangat dingin dan langsung berubah menjadi kristal es (padat) tanpa menjadi air dulu. Ini disebut mengkristal.'
    }
  }
];
