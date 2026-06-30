export interface Guru {
  id: string;
  username: string;
  nama: string;
  nip: string;
  mataPelajaran: string;
}

export interface Kelas {
  id: string;
  namaKelas: string;
  tingkat: string; // e.g., "X", "XI", "XII"
  waliKelas: string;
}

export interface Siswa {
  id: string;
  nisn: string;
  nama: string;
  jenisKelamin: 'L' | 'P'; // Laki-laki or Perempuan
  kelasId: string; // foreign key to Kelas
}

export interface Jurnal {
  id: string;
  tanggal: string; // YYYY-MM-DD
  kelasId: string; // foreign key to Kelas
  materi: string;
  catatanRefleksi: string;
  guruId: string; // foreign key to Guru
}

export interface Materi {
  id: string;
  judul: string;
  deskripsi: string;
  fileType: string; // e.g., "application/pdf", "application/msword"
  fileName: string;
  fileSize: string; // e.g., "2.4 MB"
  fileData: string; // Base64 data string (or fallback download link)
  kelasId: string; // foreign key to Kelas
  tanggalUpload: string; // YYYY-MM-DD
  guruId: string; // foreign key to Guru
}

export interface DashboardStats {
  jumlahKelas: number;
  jumlahSiswa: number;
  jumlahJurnal: number;
  jumlahMateri: number;
  jadwalHariIni: {
    id: string;
    jam: string;
    kelas: string;
    mataPelajaran: string;
  }[];
  jurnalTerbaru: (Jurnal & { namaKelas: string })[];
}

export interface Presensi {
  id: string;
  tanggal: string; // YYYY-MM-DD
  kelasId: string;
  siswaId: string;
  status: 'H' | 'S' | 'I' | 'A'; // H: Hadir, S: Sakit, I: Izin, A: Alfa (Alpa)
  guruId: string;
}

