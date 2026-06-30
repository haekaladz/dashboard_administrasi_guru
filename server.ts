import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

// Since package.json has "type": "module", we need to derive __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Path to JSON Database
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Interfaces for Server DB
interface DBStructure {
  teachers: any[];
  classes: any[];
  students: any[];
  journals: any[];
  materials: any[];
  attendance: any[];
}

// Initial Seed Data
const defaultDB: DBStructure = {
  teachers: [
    {
      id: 'guru_1',
      username: 'haekal',
      password: 'haekal123', // Simple authentication
      nama: 'Haekal Adzami Hafianto, S.Kom.',
      nip: '-',
      mataPelajaran: 'Informatika'
    },
    {
      id: 'guru_2',
      username: 'bu_siti',
      password: 'password123',
      nama: 'Siti Rahma, S.Pd.',
      nip: '19880715 201402 2 005',
      mataPelajaran: 'Matematika'
    }
  ],
  classes: [
    { id: 'kelas_1', namaKelas: 'X RPL 1', tingkat: 'X', waliKelas: 'Siti Rahma, S.Pd.' },
    { id: 'kelas_2', namaKelas: 'XI RPL 2', tingkat: 'XI', waliKelas: 'Haekal Adzami Hafianto, S.Kom.' },
    { id: 'kelas_3', namaKelas: 'XII RPL 1', tingkat: 'XII', waliKelas: 'Ahmad Fauzi, M.T.' }
  ],
  students: [
    { id: 'siswa_1', nisn: '0081234567', nama: 'Aditya Pratama', jenisKelamin: 'L', kelasId: 'kelas_1' },
    { id: 'siswa_2', nisn: '0087654321', nama: 'Annisa Lestari', jenisKelamin: 'P', kelasId: 'kelas_1' },
    { id: 'siswa_3', nisn: '0082345678', nama: 'Bagas Saputra', jenisKelamin: 'L', kelasId: 'kelas_1' },
    { id: 'siswa_4', nisn: '0088765432', nama: 'Citra Dewi', jenisKelamin: 'P', kelasId: 'kelas_1' },
    { id: 'siswa_5', nisn: '0071234567', nama: 'Daffa Ramadhan', jenisKelamin: 'L', kelasId: 'kelas_2' },
    { id: 'siswa_6', nisn: '0077654321', nama: 'Elsa Safitri', jenisKelamin: 'P', kelasId: 'kelas_2' },
    { id: 'siswa_7', nisn: '0072345678', nama: 'Fajar Nugraha', jenisKelamin: 'L', kelasId: 'kelas_2' },
    { id: 'siswa_8', nisn: '0078765432', nama: 'Gita Cahyani', jenisKelamin: 'P', kelasId: 'kelas_2' },
    { id: 'siswa_9', nisn: '0061234567', nama: 'Hendra Wijaya', jenisKelamin: 'L', kelasId: 'kelas_3' },
    { id: 'siswa_10', nisn: '0067654321', nama: 'Indah Permatasari', jenisKelamin: 'P', kelasId: 'kelas_3' }
  ],
  journals: [
    {
      id: 'jurnal_1',
      tanggal: '2026-06-22',
      kelasId: 'kelas_1',
      materi: 'Pengenalan Pemrograman Dasar & Tipe Data',
      catatanRefleksi: 'Siswa sangat antusias. Beberapa siswa masih bingung membedakan integer dan float, perlu latihan tambahan.',
      guruId: 'guru_1'
    },
    {
      id: 'jurnal_2',
      tanggal: '2026-06-23',
      kelasId: 'kelas_2',
      materi: 'Algoritma Pemrograman & Flowchart',
      catatanRefleksi: 'Pembelajaran berjalan lancar. Tugas kelompok membuat flowchart selesai tepat waktu.',
      guruId: 'guru_1'
    },
    {
      id: 'jurnal_3',
      tanggal: '2026-06-24',
      kelasId: 'kelas_3',
      materi: 'Pengembangan Web dengan React & Node.js',
      catatanRefleksi: 'Kelas interaktif. Membahas arsitektur full-stack. Semua siswa berhasil menjalankan server lokal.',
      guruId: 'guru_1'
    }
  ],
  materials: [
    {
      id: 'materi_1',
      judul: 'Panduan Dasar JavaScript & DOM Manipulation',
      deskripsi: 'Modul lengkap mengenai dasar-dasar JavaScript ES6, penanganan variabel, fungsi, serta manipulasi DOM untuk membuat halaman web interaktif.',
      fileType: 'application/pdf',
      fileName: 'Modul_JS_Dasar.pdf',
      fileSize: '1.2 MB',
      fileData: 'JVBERi0xLjQKJVRleHQgbW9jayBkYXRhIGZvciBQREYgZmlsZSB1cGxvYWQgdGVzdGluZy4=',
      kelasId: 'kelas_1',
      tanggalUpload: '2026-06-22',
      guruId: 'guru_1'
    },
    {
      id: 'materi_2',
      judul: 'Arsitektur Client-Server & REST API',
      deskripsi: 'Materi penjelasan tentang bagaimana client berkomunikasi dengan server melalui HTTP request, format JSON, dan metode RESTful API.',
      fileType: 'application/pdf',
      fileName: 'Modul_REST_API.pdf',
      fileSize: '2.5 MB',
      fileData: 'JVBERi0xLjQKJVRleHQgbW9jayBkYXRhIGZvciBQREYgZmlsZSB1cGxvYWQgdGVzdGluZy4=',
      kelasId: 'kelas_2',
      tanggalUpload: '2026-06-23',
      guruId: 'guru_1'
    }
  ],
  attendance: []
};

// Database helper functions
const readDB = (): DBStructure => {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDB, null, 2), 'utf-8');
    return defaultDB;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!parsed.attendance) {
      parsed.attendance = [];
    }
    return parsed;
  } catch (err) {
    console.error('Error reading database file, returning defaults', err);
    return defaultDB;
  }
};

const writeDB = (data: DBStructure) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
};

// Express Middlewares
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Auth Middleware Simulator (via simple Authorization headers)
const getAuthUser = (req: express.Request, db: DBStructure) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const teacherId = authHeader.substring(7);
  return db.teachers.find(t => t.id === teacherId) || null;
};

// ==========================================
// 1. AUTHENTICATION CONTROLLER ENDPOINTS
// ==========================================

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const db = readDB();
  const teacher = db.teachers.find(t => t.username === username && t.password === password);
  
  if (!teacher) {
    return res.status(401).json({ message: 'Username atau password salah!' });
  }
  
  // Return user info and ID as simple session token
  const { password: _, ...safeUser } = teacher;
  res.json({ user: safeUser, token: teacher.id });
});

app.get('/api/auth/me', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ message: 'Tidak diotorisasi, silakan login ulang.' });
  }
  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser });
});

// ==========================================
// 2. DASHBOARD STATISTICS ENDPOINT
// ==========================================

app.get('/api/stats', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Filter journals and materials specific to this teacher to match MVC flow
  const myJournals = db.journals.filter(j => j.guruId === user.id);
  const myMaterials = db.materials.filter(m => m.guruId === user.id);

  // Jadwal mengajar hari ini (Mocked schedule)
  const jadwalHariIni = [
    { id: 'j_1', jam: '07:30 - 09:00', kelas: 'X RPL 1', mataPelajaran: user.mataPelajaran },
    { id: 'j_2', jam: '09:15 - 10:45', kelas: 'XI RPL 2', mataPelajaran: user.mataPelajaran },
    { id: 'j_3', jam: '11:00 - 12:30', kelas: 'XII RPL 1', mataPelajaran: user.mataPelajaran }
  ];

  // Get journals with class names
  const journalsWithClassName = myJournals
    .map(j => {
      const cls = db.classes.find(c => c.id === j.kelasId);
      return {
        ...j,
        namaKelas: cls ? cls.namaKelas : 'Kelas Tidak Diketahui'
      };
    })
    .sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
    .slice(0, 5); // Latest 5 journals

  res.json({
    jumlahKelas: db.classes.length,
    jumlahSiswa: db.students.length,
    jumlahJurnal: myJournals.length,
    jumlahMateri: myMaterials.length,
    jadwalHariIni,
    jurnalTerbaru: journalsWithClassName
  });
});

// ==========================================
// 3. KELAS CONTROLLER (CRUD)
// ==========================================

app.get('/api/kelas', (req, res) => {
  const db = readDB();
  res.json(db.classes);
});

app.post('/api/kelas', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { namaKelas, tingkat, waliKelas } = req.body;
  if (!namaKelas || !tingkat) {
    return res.status(400).json({ message: 'Data kelas tidak lengkap!' });
  }

  const newClass = {
    id: 'kelas_' + Date.now(),
    namaKelas,
    tingkat,
    waliKelas: waliKelas || '-'
  };

  db.classes.push(newClass);
  writeDB(db);
  res.status(201).json(newClass);
});

app.put('/api/kelas/:id', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { id } = req.params;
  const { namaKelas, tingkat, waliKelas } = req.body;

  const classIndex = db.classes.findIndex(c => c.id === id);
  if (classIndex === -1) {
    return res.status(404).json({ message: 'Kelas tidak ditemukan!' });
  }

  db.classes[classIndex] = {
    ...db.classes[classIndex],
    namaKelas: namaKelas || db.classes[classIndex].namaKelas,
    tingkat: tingkat || db.classes[classIndex].tingkat,
    waliKelas: waliKelas !== undefined ? (waliKelas || '-') : db.classes[classIndex].waliKelas
  };

  writeDB(db);
  res.json(db.classes[classIndex]);
});

app.delete('/api/kelas/:id', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { id } = req.params;
  const classIndex = db.classes.findIndex(c => c.id === id);
  if (classIndex === -1) {
    return res.status(404).json({ message: 'Kelas tidak ditemukan!' });
  }

  // Cascading safety: check if there are students in this class
  const hasStudents = db.students.some(s => s.kelasId === id);
  if (hasStudents) {
    return res.status(400).json({ message: 'Tidak dapat menghapus kelas yang masih memiliki siswa!' });
  }

  db.classes.splice(classIndex, 1);
  writeDB(db);
  res.json({ message: 'Kelas berhasil dihapus.' });
});

// ==========================================
// 4. SISWA CONTROLLER (CRUD)
// ==========================================

app.get('/api/siswa', (req, res) => {
  const db = readDB();
  // Return students with class details resolved (like SQL Joins)
  const studentsWithClass = db.students.map(s => {
    const cls = db.classes.find(c => c.id === s.kelasId);
    return {
      ...s,
      namaKelas: cls ? cls.namaKelas : 'Tanpa Kelas'
    };
  });
  res.json(studentsWithClass);
});

app.post('/api/siswa', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { nisn, nama, jenisKelamin, kelasId } = req.body;
  if (!nama || !jenisKelamin || !kelasId) {
    return res.status(400).json({ message: 'Data siswa tidak lengkap!' });
  }

  const finalNisn = nisn || '-';

  // Check unique NISN (only if it's not a hyphen)
  if (finalNisn !== '-' && db.students.some(s => s.nisn === finalNisn)) {
    return res.status(400).json({ message: 'Siswa dengan NISN tersebut sudah terdaftar!' });
  }

  const newStudent = {
    id: 'siswa_' + Date.now(),
    nisn: finalNisn,
    nama,
    jenisKelamin,
    kelasId
  };

  db.students.push(newStudent);
  writeDB(db);

  // Return with class name joined
  const cls = db.classes.find(c => c.id === kelasId);
  res.status(201).json({
    ...newStudent,
    namaKelas: cls ? cls.namaKelas : 'Tanpa Kelas'
  });
});

app.put('/api/siswa/:id', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { id } = req.params;
  const { nisn, nama, jenisKelamin, kelasId } = req.body;

  const studentIndex = db.students.findIndex(s => s.id === id);
  if (studentIndex === -1) {
    return res.status(404).json({ message: 'Siswa tidak ditemukan!' });
  }

  const finalNisn = nisn !== undefined ? (nisn || '-') : db.students[studentIndex].nisn;

  // Check unique NISN if changed and not a hyphen
  if (finalNisn !== '-' && finalNisn !== db.students[studentIndex].nisn && db.students.some(s => s.nisn === finalNisn)) {
    return res.status(400).json({ message: 'Siswa dengan NISN tersebut sudah terdaftar!' });
  }

  db.students[studentIndex] = {
    ...db.students[studentIndex],
    nisn: finalNisn,
    nama: nama || db.students[studentIndex].nama,
    jenisKelamin: jenisKelamin || db.students[studentIndex].jenisKelamin,
    kelasId: kelasId || db.students[studentIndex].kelasId
  };

  writeDB(db);

  const cls = db.classes.find(c => c.id === db.students[studentIndex].kelasId);
  res.json({
    ...db.students[studentIndex],
    namaKelas: cls ? cls.namaKelas : 'Tanpa Kelas'
  });
});

app.delete('/api/siswa/:id', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { id } = req.params;
  const studentIndex = db.students.findIndex(s => s.id === id);
  if (studentIndex === -1) {
    return res.status(404).json({ message: 'Siswa tidak ditemukan!' });
  }

  db.students.splice(studentIndex, 1);
  writeDB(db);
  res.json({ message: 'Siswa berhasil dihapus.' });
});

// ==========================================
// 5. JURNAL MENGAJAR CONTROLLER (CRUD)
// ==========================================

app.get('/api/jurnal', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  // Get journals created by this teacher, join with Class details
  const myJournals = db.journals
    .filter(j => j.guruId === user.id)
    .map(j => {
      const cls = db.classes.find(c => c.id === j.kelasId);
      return {
        ...j,
        namaKelas: cls ? cls.namaKelas : 'Tanpa Kelas'
      };
    })
    .sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());

  res.json(myJournals);
});

app.post('/api/jurnal', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { tanggal, kelasId, materi, catatanRefleksi } = req.body;
  if (!tanggal || !kelasId || !materi) {
    return res.status(400).json({ message: 'Data jurnal tidak lengkap! Tanggal, kelas, dan materi wajib diisi.' });
  }

  const newJournal = {
    id: 'jurnal_' + Date.now(),
    tanggal,
    kelasId,
    materi,
    catatanRefleksi: catatanRefleksi || '',
    guruId: user.id
  };

  db.journals.push(newJournal);
  writeDB(db);

  const cls = db.classes.find(c => c.id === kelasId);
  res.status(201).json({
    ...newJournal,
    namaKelas: cls ? cls.namaKelas : 'Tanpa Kelas'
  });
});

app.put('/api/jurnal/:id', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { id } = req.params;
  const { tanggal, kelasId, materi, catatanRefleksi } = req.body;

  const journalIndex = db.journals.findIndex(j => j.id === id);
  if (journalIndex === -1) {
    return res.status(404).json({ message: 'Jurnal tidak ditemukan!' });
  }

  // Security check: ensure journal belongs to logged-in teacher
  if (db.journals[journalIndex].guruId !== user.id) {
    return res.status(403).json({ message: 'Anda tidak memiliki hak akses mengedit jurnal ini!' });
  }

  db.journals[journalIndex] = {
    ...db.journals[journalIndex],
    tanggal: tanggal || db.journals[journalIndex].tanggal,
    kelasId: kelasId || db.journals[journalIndex].kelasId,
    materi: materi || db.journals[journalIndex].materi,
    catatanRefleksi: catatanRefleksi !== undefined ? catatanRefleksi : db.journals[journalIndex].catatanRefleksi
  };

  writeDB(db);

  const cls = db.classes.find(c => c.id === db.journals[journalIndex].kelasId);
  res.json({
    ...db.journals[journalIndex],
    namaKelas: cls ? cls.namaKelas : 'Tanpa Kelas'
  });
});

app.delete('/api/jurnal/:id', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { id } = req.params;
  const journalIndex = db.journals.findIndex(j => j.id === id);
  if (journalIndex === -1) {
    return res.status(404).json({ message: 'Jurnal tidak ditemukan!' });
  }

  // Security check
  if (db.journals[journalIndex].guruId !== user.id) {
    return res.status(403).json({ message: 'Anda tidak memiliki hak akses menghapus jurnal ini!' });
  }

  db.journals.splice(journalIndex, 1);
  writeDB(db);
  res.json({ message: 'Jurnal berhasil dihapus.' });
});

// ==========================================
// 6. MATERI PEMBELAJARAN CONTROLLER (CRUD)
// ==========================================

app.get('/api/materi', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  // Filter materials and join with class details
  const myMaterials = db.materials
    .filter(m => m.guruId === user.id)
    .map(m => {
      const cls = db.classes.find(c => c.id === m.kelasId);
      return {
        ...m,
        namaKelas: cls ? cls.namaKelas : 'Umum / Semua Kelas'
      };
    })
    .sort((a, b) => new Date(b.tanggalUpload).getTime() - new Date(a.tanggalUpload).getTime());

  res.json(myMaterials);
});

app.post('/api/materi', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { judul, deskripsi, fileType, fileName, fileSize, fileData, kelasId } = req.body;
  if (!judul || !deskripsi || !kelasId) {
    return res.status(400).json({ message: 'Data materi tidak lengkap! Judul, Deskripsi, dan Sasaran Kelas wajib diisi.' });
  }

  const newMaterial = {
    id: 'materi_' + Date.now(),
    judul,
    deskripsi,
    fileType: fileType || 'text/plain',
    fileName: fileName || 'Materi_Tanpa_File.txt',
    fileSize: fileSize || '0 KB',
    fileData: fileData || '', // Base64 data content
    kelasId,
    tanggalUpload: new Date().toISOString().split('T')[0],
    guruId: user.id
  };

  db.materials.push(newMaterial);
  writeDB(db);

  const cls = db.classes.find(c => c.id === kelasId);
  res.status(201).json({
    ...newMaterial,
    namaKelas: cls ? cls.namaKelas : 'Umum / Semua Kelas'
  });
});

app.delete('/api/materi/:id', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { id } = req.params;
  const materialIndex = db.materials.findIndex(m => m.id === id);
  if (materialIndex === -1) {
    return res.status(404).json({ message: 'Materi tidak ditemukan!' });
  }

  // Security check
  if (db.materials[materialIndex].guruId !== user.id) {
    return res.status(403).json({ message: 'Anda tidak memiliki hak akses menghapus materi ini!' });
  }

  db.materials.splice(materialIndex, 1);
  writeDB(db);
  res.json({ message: 'Materi berhasil dihapus.' });
});

// ==========================================
// 7. PRESENSI SISWA CONTROLLER (BULK SAVE & GET)
// ==========================================

app.get('/api/attendance', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { kelasId, tanggal } = req.query;
  if (!kelasId || !tanggal) {
    return res.status(400).json({ message: 'Parameter kelasId dan tanggal wajib diisi.' });
  }

  // Get students in this class
  const students = db.students.filter(s => s.kelasId === kelasId);

  // Get attendance records for this class, date, and teacher
  const existingRecords = db.attendance.filter(
    a => a.kelasId === kelasId && a.tanggal === tanggal && a.guruId === user.id
  );

  // Map students to include attendance status
  const mergedRecords = students.map(student => {
    const record = existingRecords.find(r => r.siswaId === student.id);
    return {
      siswaId: student.id,
      nama: student.nama,
      nisn: student.nisn,
      jenisKelamin: student.jenisKelamin,
      status: record ? record.status : '' // default to empty (not yet marked)
    };
  });

  res.json({
    kelasId,
    tanggal,
    records: mergedRecords
  });
});

app.post('/api/attendance', (req, res) => {
  const db = readDB();
  const user = getAuthUser(req, db);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  const { tanggal, kelasId, records } = req.body;
  if (!tanggal || !kelasId || !Array.isArray(records)) {
    return res.status(400).json({ message: 'Data presensi tidak lengkap atau tidak valid.' });
  }

  // Filter out any existing attendance records for this class on this date for this teacher
  db.attendance = db.attendance.filter(
    a => !(a.kelasId === kelasId && a.tanggal === tanggal && a.guruId === user.id)
  );

  // Insert new records
  const newRecords = records.map((rec: any, idx: number) => ({
    id: `presensi_${Date.now()}_${idx}`,
    tanggal,
    kelasId,
    siswaId: rec.siswaId,
    status: rec.status, // 'H' | 'S' | 'I' | 'A'
    guruId: user.id
  }));

  db.attendance.push(...newRecords);
  writeDB(db);

  res.status(201).json({ message: 'Data presensi berhasil disimpan.', count: newRecords.length });
});

// ==========================================
// VITE DEV SERVER / PRODUCTION CONFIGURATION
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Setup Vite server as middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
    console.log('Running server in DEVELOPMENT (Vite middleware) mode');
  } else {
    // Serve production static assets
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Running server in PRODUCTION (Static file hosting) mode');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running beautifully at http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to boot server:', err);
});
