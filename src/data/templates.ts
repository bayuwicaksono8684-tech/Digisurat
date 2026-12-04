import { BusinessUnitOption, StatementFormData, StatementTemplate } from '../types/statement';

export const BUSINESS_UNITS: BusinessUnitOption[] = [
  { id: 'ace', label: 'ACE Hardware Indonesia', column: 0, row: 0 },
  { id: 'fbi', label: 'Foods Beverages Indonesia', column: 0, row: 1 },
  { id: 'hci', label: 'Home Center Indonesia', column: 0, row: 2 },
  { id: 'kli', label: 'Kawan Lama Internusa', column: 1, row: 0 },
  { id: 'kls', label: 'Kawan Lama Sejahtera', column: 1, row: 1 },
  { id: 'krisbow', label: 'Krisbow Indonesia', column: 1, row: 2 },
  { id: 'office_solutions', label: 'Office Solutions', column: 2, row: 0 },
  { id: 'tgi', label: 'Toys Games Indonesia', column: 2, row: 1 },
  { id: 'others', label: 'Others:', column: 2, row: 2 },
];

export const DEFAULT_CLOSING_SENTENCE =
  'Demikian surat ini saya buat sebenar-benarnya untuk dapat digunakan sebagaimana mestinya.';

export const TOTAL_STATEMENT_LINES = 20;

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDefaultFormData(): StatementFormData {
  return {
    id: `stmt-${Date.now()}`,
    documentCode: 'F-SS2.3-03 (00)',
    selectedUnits: ['kls'],
    otherUnitName: '',
    nik: '',
    nama: '',
    alamat: '',
    jabatan: '',
    namaSiteBu: '',
    isiPernyataan: '',
    kalimatPenutup: DEFAULT_CLOSING_SENTENCE,
    showDatePlace: true,
    tempat: 'Jakarta',
    tanggal: getTodayIsoDate(),
    showMateraiBox: false,
    namaTandaTanganCustom: '',
    signature: {
      mode: 'draw',
      drawDataUrl: '',
      uploadDataUrl: '',
      typedText: '',
      typedStyle: 'elegant',
      inkColor: '#0f172a',
    },
    updatedAt: new Date().toISOString(),
  };
}

export const STATEMENT_TEMPLATES: StatementTemplate[] = [
  {
    id: 'kehadiran-absensi',
    title: 'Klarifikasi Kehadiran & Absensi',
    category: 'Operasional HR',
    summary: 'Pernyataan resmi terkait lupa rekam kehadiran (clock-in/out) atau keterlambatan kerja.',
    isiPernyataan: `1. Pada hari [Hari/Tanggal], saya telah hadir dan melaksanakan tugas sebagaimana mestinya di area kerja, namun mengalami kendala saat melakukan perekaman absensi (clock-in / clock-out) dikarenakan [jelaskan alasan secara singkat dan jujur].

2. Saya menyatakan bahwa informasi kehadiran tersebut adalah benar dan dapat dikonfirmasi melalui atasan langsung maupun log operasional di site/unit kerja terkait.

3. Ke depannya saya berkomitmen untuk lebih teliti dan disiplin dalam melakukan pencatatan kehadiran sesuai prosedur perusahaan yang berlaku.

4. Apabila di kemudian hari pernyataan ini terbukti tidak benar, saya bersedia menerima sanksi sesuai dengan Peraturan Perusahaan yang berlaku.`,
  },
  {
    id: 'kehilangan-aset',
    title: 'Kehilangan ID Card / Aset Inventaris',
    category: 'Aset & Keamanan',
    summary: 'Laporan kehilangan kartu identitas karyawan, kunci loker, atau perlengkapan kerja perusahaan.',
    isiPernyataan: `1. Saya menyatakan telah kehilangan perlengkapan milik perusahaan berupa [ID Card Karyawan / Kunci Loker / Perangkat Kerja] dengan nomor seri/kode [Nomor Aset] pada tanggal [Tanggal Kejadian] di sekitar [Lokasi].

2. Saya telah berupaya melakukan pencarian di area kerja maupun lokasi terkait, namun hingga surat pernyataan ini dibuat barang tersebut belum ditemukan.

3. Apabila barang tersebut di kemudian hari ditemukan, saya berjanji akan segera mengembalikannya kepada pihak HR / General Affairs / atasan langsung.

4. Saya bersedia mengikuti prosedur penggantian maupun ketentuan administrasi yang berlaku di perusahaan atas kehilangan tersebut.`,
  },
  {
    id: 'komitmen-kinerja',
    title: 'Komitmen Perbaikan Disiplin & Kinerja',
    category: 'Pembinaan Karyawan',
    summary: 'Pernyataan kesanggupan memperbaiki kedisiplinan, kepatuhan SOP, dan tidak mengulangi pelanggaran.',
    isiPernyataan: `1. Saya mengakui telah melakukan kekeliruan terkait [uraikan kejadian/pelanggaran SOP secara objektif] pada tanggal [Tanggal Kejadian].

2. Saya menyadari sepenuhnya bahwa tindakan tersebut tidak sesuai dengan standar operasional dan tata tertib yang berlaku di lingkungan kerja Kawan Lama Group.

3. Dengan ini saya menyatakan penyesalan serta berkomitmen penuh untuk memperbaiki kinerja, mematuhi seluruh SOP, dan tidak akan mengulangi kesalahan serupa di masa mendatang.

4. Apabila di kemudian hari saya terbukti melakukan pelanggaran yang sama atau pelanggaran lainnya, saya bersedia menerima sanksi tegas sesuai Peraturan Perusahaan yang berlaku.`,
  },
  {
    id: 'kebenaran-dokumen',
    title: 'Kebenaran Data & Dokumen Pribadi',
    category: 'Administrasi',
    summary: 'Pernyataan keaslian ijazah, data keluarga, rekening, atau dokumen pendukung administrasi HR.',
    isiPernyataan: `1. Seluruh data pribadi, dokumen pendukung, serta keterangan yang saya serahkan kepada perusahaan untuk keperluan [administrasi kepegawaian / pembaruan data / pengajuan klaim] adalah benar, sah, dan sesuai dengan keadaan yang sebenarnya.

2. Dokumen tersebut bukan merupakan hasil rekayasa atau pemalsuan dari pihak mana pun.

3. Apabila di kemudian hari ditemukan ketidaksesuaian atau ketidakbenaran atas data dan dokumen yang saya berikan, saya bertanggung jawab penuh secara hukum maupun administratif serta bersedia menerima sanksi sesuai ketentuan perusahaan.`,
  },
  {
    id: 'serah-terima-fasilitas',
    title: 'Penggunaan & Tanggung Jawab Fasilitas Kerja',
    category: 'Aset & Keamanan',
    summary: 'Kesanggupan merawat laptop, perangkat operasional toko, atau kendaraan dinas selama masa tugas.',
    isiPernyataan: `1. Saya telah menerima fasilitas operasional perusahaan berupa [Nama Barang / Merk / Nomor Seri] dalam kondisi baik dan berfungsi normal pada tanggal [Tanggal Serah Terima].

2. Saya bertanggung jawab penuh untuk menggunakan fasilitas tersebut semata-mata untuk kepentingan operasional pekerjaan dan menjaga kondisi fisik maupun keamanan data di dalamnya.

3. Saya bersedia segera melaporkan apabila terjadi kerusakan atau kendala teknis serta mengembalikan seluruh fasilitas dalam keadaan baik saat masa penugasan berakhir atau sewaktu-waktu diminta oleh perusahaan.`,
  },
  {
    id: 'bebas-benturan-kepentingan',
    title: 'Integritas & Bebas Benturan Kepentingan',
    category: 'Kepatuhan',
    summary: 'Pernyataan kepatuhan terhadap kode etik, kerahasiaan data, dan bebas konflik kepentingan.',
    isiPernyataan: `1. Dalam menjalankan tugas dan tanggung jawab jabatan di lingkungan Kawan Lama Group, saya berkomitmen untuk senantiasa menjunjung tinggi integritas, kejujuran, dan kode etik perusahaan.

2. Saya menyatakan tidak memiliki benturan kepentingan pribadi, finansial, maupun afiliasi usaha dengan pemasok, mitra bisnis, atau pihak ketiga yang dapat memengaruhi objektivitas keputusan kerja saya.

3. Saya berjanji untuk menjaga kerahasiaan seluruh informasi, data operasional, dan dokumen internal perusahaan baik selama masa kerja maupun setelah hubungan kerja berakhir.`,
  },
];
