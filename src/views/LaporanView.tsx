import { useEffect, useState } from 'react';
import { 
  FileText, 
  Printer, 
  BookOpen, 
  Users, 
  Calendar, 
  Filter, 
  ChevronRight,
  GraduationCap
} from 'lucide-react';
import { Jurnal, Kelas, Siswa, Guru } from '../types';

interface LaporanViewProps {
  user: Guru;
  token: string;
}

export default function LaporanView({ user, token }: LaporanViewProps) {
  const [reportType, setReportType] = useState<'jurnal' | 'siswa' | 'presensi'>('jurnal');
  
  const [classes, setClasses] = useState<Kelas[]>([]);
  const [journals, setJournals] = useState<(Jurnal & { namaKelas: string })[]>([]);
  const [students, setStudents] = useState<(Siswa & { namaKelas: string })[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  // Filter criteria
  const [selectedClassId, setSelectedClassId] = useState('');
  const [reportDate, setReportDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1); // 1 month ago
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        // Fetch classes
        const cRes = await fetch('/api/kelas', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const cData = await cRes.json();
        setClasses(cData);

        // Fetch journals
        const jRes = await fetch('/api/jurnal', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const jData = await jRes.json();
        setJournals(jData);

        // Fetch students
        const sRes = await fetch('/api/siswa', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const sData = await sRes.json();
        setStudents(sData);
      } catch (err) {
        console.error('Gagal mengambil draf laporan:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [token]);

  // Fetch attendance if presensi report type is chosen
  useEffect(() => {
    if (reportType !== 'presensi' || !selectedClassId || !reportDate) return;

    const fetchAttendance = async () => {
      setLoadingAttendance(true);
      try {
        const response = await fetch(`/api/attendance?kelasId=${selectedClassId}&tanggal=${reportDate}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setAttendanceRecords(data.records);
        }
      } catch (err) {
        console.error('Gagal memuat presensi untuk laporan:', err);
      } finally {
        setLoadingAttendance(false);
      }
    };

    fetchAttendance();
  }, [reportType, selectedClassId, reportDate, token]);

  // Handle printing/PDF export
  const handlePrint = () => {
    window.print();
  };

  // Filter journals based on criteria
  const filteredJournals = journals.filter(jr => {
    const matchesClass = selectedClassId === '' || jr.kelasId === selectedClassId;
    const matchesDate = jr.tanggal >= startDate && jr.tanggal <= endDate;
    return matchesClass && matchesDate;
  });

  // Filter students based on class selection
  const filteredStudents = students.filter(std => {
    return selectedClassId === '' || std.kelasId === selectedClassId;
  });

  const getClassNameById = (id: string) => {
    const cls = classes.find(c => c.id === id);
    return cls ? cls.namaKelas : 'Semua Kelas';
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 px-6 py-8 lg:px-8 space-y-6 print:p-0 print:bg-white">
      
      {/* 1. Header controls (hidden on print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h3 className="text-base font-bold text-slate-800">Pusat Laporan & Rekapitulasi</h3>
          <p className="text-xs text-slate-400 mt-0.5">Generate, filter, dan unduh/cetak laporan administrasi Anda dalam format kertas PDF formal</p>
        </div>

        <button
          onClick={handlePrint}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm shadow-md shadow-blue-500/10 flex items-center gap-2 transition-all duration-200 cursor-pointer"
        >
          <Printer size={16} />
          <span>Cetak Laporan / Simpan PDF</span>
        </button>
      </div>

      {/* 2. Filter Bar (hidden on print) */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex flex-col md:flex-row gap-4 print:hidden">
        {/* Toggle Report Type */}
        <div className="md:w-80 space-y-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Format Laporan</label>
          <div className="grid grid-cols-3 p-1 bg-slate-100 rounded-xl">
            <button
              onClick={() => { setReportType('jurnal'); }}
              className={`py-2 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer ${
                reportType === 'jurnal' 
                  ? 'bg-white text-slate-800 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Rekap Jurnal
            </button>
            <button
              onClick={() => { setReportType('siswa'); }}
              className={`py-2 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer ${
                reportType === 'siswa' 
                  ? 'bg-white text-slate-800 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Rekap Siswa
            </button>
            <button
              onClick={() => { setReportType('presensi'); }}
              className={`py-2 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer ${
                reportType === 'presensi' 
                  ? 'bg-white text-slate-800 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Presensi
            </button>
          </div>
        </div>

        {/* Dynamic filter settings */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Sasaran Kelas</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-blue-500 rounded-xl text-slate-600 outline-none text-xs focus:ring-2 focus:ring-blue-100 transition-all duration-200 font-medium cursor-pointer"
            >
              <option value="">Semua Kelas</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.namaKelas}</option>
              ))}
            </select>
          </div>

          {reportType === 'jurnal' && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Tanggal Mulai</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-blue-500 rounded-xl text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200 text-xs font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Tanggal Selesai</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-blue-500 rounded-xl text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200 text-xs font-semibold"
                />
              </div>
            </>
          )}

          {reportType === 'presensi' && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Tanggal Presensi</label>
              <input
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-blue-500 rounded-xl text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200 text-xs font-semibold"
              />
            </div>
          )}
        </div>
      </div>

      {/* 3. Formal Printable Document Sheet */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 sm:p-12 max-w-4xl mx-auto flex flex-col min-h-[11in] print:border-0 print:shadow-none print:p-0 print:max-w-none">
        
        {/* Report Document Title */}
        <div className="text-center space-y-1.5 mb-8">
          <h2 className="text-base font-extrabold uppercase tracking-widest text-slate-900">
            {reportType === 'jurnal' 
              ? 'REKAPITULASI JURNAL MENGAJAR GURU' 
              : reportType === 'siswa' 
                ? 'DAFTAR ROSTER DAN REKAP DATA SISWA' 
                : 'LAPORAN REKAP PRESENSI HARIAN SISWA'}
          </h2>
          <div className="inline-flex gap-6 text-xs text-slate-500">
            <span>Mata Pelajaran: <strong>{user.mataPelajaran || 'Informatika'}</strong></span>
            <span>Semester: <strong>Ganjil (I)</strong></span>
            <span>Tahun Ajaran: <strong>2026/2027</strong></span>
          </div>
        </div>

        {/* Teacher profile summary metadata */}
        <div className="grid grid-cols-2 gap-4 text-xs border border-slate-200/80 rounded-xl p-4 bg-slate-50/50 mb-6 text-slate-600">
          <div className="space-y-1">
            <p>Nama Pendidik : <strong>{user.nama}</strong></p>
            <p>NIP/NUPTK : <strong>{user.nip || '19850311 201101 1 002'}</strong></p>
          </div>
          <div className="space-y-1 text-right sm:text-left">
            <p>Kategori Laporan : <strong>{reportType === 'jurnal' ? 'Administrasi Mengajar' : reportType === 'siswa' ? 'Sensus Data Kelas' : 'Rekapitulasi Kehadiran'}</strong></p>
            <p>Kriteria Filter Kelas : <strong>{getClassNameById(selectedClassId)}</strong></p>
            {reportType === 'presensi' && <p>Tanggal Kegiatan : <strong>{reportDate}</strong></p>}
          </div>
        </div>

        {/* REPORT CONTENT TABLES */}
        <div className="flex-1">
          {loading ? (
            <div className="py-24 text-center text-slate-400">
              <div className="w-8 h-8 border-3 border-blue-600/30 border-t-blue-600 rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-xs font-semibold">Menghimpun draf laporan resmi...</p>
            </div>
          ) : reportType === 'jurnal' ? (
            
            /* Jurnal Print Table */
            filteredJournals.length === 0 ? (
              <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                <BookOpen size={36} className="mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-semibold">Tidak ada data jurnal yang memenuhi kriteria rekap.</p>
              </div>
            ) : (
              <table className="w-full text-left text-xs border border-slate-200 border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-extrabold uppercase border-b border-slate-200">
                    <th className="px-3 py-3 border-r border-slate-200 w-24">Tanggal</th>
                    <th className="px-3 py-3 border-r border-slate-200 w-20">Kelas</th>
                    <th className="px-4 py-3 border-r border-slate-200">Materi Pokok Pembelajaran</th>
                    <th className="px-4 py-3">Catatan / Refleksi Kendala Belajar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-600">
                  {filteredJournals.map((jr) => (
                    <tr key={jr.id} className="align-top hover:bg-slate-50/50">
                      <td className="px-3 py-3 border-r border-slate-200 font-semibold whitespace-nowrap">{jr.tanggal}</td>
                      <td className="px-3 py-3 border-r border-slate-200 font-bold text-slate-800">{jr.namaKelas}</td>
                      <td className="px-4 py-3 border-r border-slate-200 font-semibold text-slate-800 leading-relaxed">{jr.materi}</td>
                      <td className="px-4 py-3 italic leading-relaxed">"{jr.catatanRefleksi || 'Berjalan lancar tanpa hambatan.'}"</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : reportType === 'siswa' ? (
            
            /* Siswa Print Table */
            filteredStudents.length === 0 ? (
              <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                <Users size={36} className="mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-semibold">Tidak ada siswa yang terdaftar dalam kriteria filter.</p>
              </div>
            ) : (
              <table className="w-full text-left text-xs border border-slate-200 border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-extrabold uppercase border-b border-slate-200">
                    <th className="px-3 py-3 border-r border-slate-200 w-12 text-center">No</th>
                    <th className="px-4 py-3 border-r border-slate-200 w-32">NISN</th>
                    <th className="px-4 py-3 border-r border-slate-200">Nama Lengkap Siswa</th>
                    <th className="px-4 py-3 border-r border-slate-200 w-28 text-center">L/P</th>
                    <th className="px-4 py-3 text-center w-28">Rombel Kelas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-600">
                  {filteredStudents.map((std, index) => (
                    <tr key={std.id} className="hover:bg-slate-50/50">
                      <td className="px-3 py-3 border-r border-slate-200 text-center font-bold text-slate-400">{index + 1}</td>
                      <td className="px-4 py-3 border-r border-slate-200 font-mono font-bold tracking-wider">{std.nisn}</td>
                      <td className="px-4 py-3 border-r border-slate-200 font-semibold text-slate-800">{std.nama}</td>
                      <td className="px-4 py-3 border-r border-slate-200 text-center font-semibold">
                        {std.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-slate-800">{std.namaKelas}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : (
            
            /* Attendance Print Table */
            loadingAttendance ? (
              <div className="py-16 text-center text-slate-400">
                <div className="w-8 h-8 border-3 border-blue-600/30 border-t-blue-600 rounded-full animate-spin mx-auto mb-2" />
                <p className="text-xs font-semibold">Mengambil lembar kehadiran kelas...</p>
              </div>
            ) : attendanceRecords.length === 0 ? (
              <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                <Calendar size={36} className="mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-semibold">Tidak ada data presensi siswa tercatat untuk kelas dan tanggal ini.</p>
                <p className="text-xs text-slate-400 mt-1">Silakan lakukan pengisian presensi di menu Presensi Siswa terlebih dahulu.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <table className="w-full text-left text-xs border border-slate-200 border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 font-extrabold uppercase border-b border-slate-200">
                      <th className="px-3 py-3 border-r border-slate-200 w-12 text-center">No</th>
                      <th className="px-4 py-3 border-r border-slate-200 w-32">NISN</th>
                      <th className="px-4 py-3 border-r border-slate-200">Nama Lengkap Siswa</th>
                      <th className="px-4 py-3 border-r border-slate-200 w-16 text-center">L/P</th>
                      <th className="px-4 py-3 text-center w-28">Kehadiran</th>
                      <th className="px-4 py-3 text-center">Tanda Tangan / Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-600">
                    {attendanceRecords.map((rec, index) => (
                      <tr key={rec.siswaId} className="hover:bg-slate-50/50">
                        <td className="px-3 py-3 border-r border-slate-200 text-center font-bold text-slate-400">{index + 1}</td>
                        <td className="px-4 py-3 border-r border-slate-200 font-mono font-bold tracking-wider">{rec.nisn}</td>
                        <td className="px-4 py-3 border-r border-slate-200 font-semibold text-slate-800">{rec.nama}</td>
                        <td className="px-4 py-3 border-r border-slate-200 text-center font-semibold">{rec.jenisKelamin}</td>
                        <td className="px-4 py-3 border-r border-slate-200 text-center font-bold">
                          {rec.status === 'H' && <span className="text-emerald-700">HADIR (H)</span>}
                          {rec.status === 'S' && <span className="text-amber-700">SAKIT (S)</span>}
                          {rec.status === 'I' && <span className="text-indigo-700">IZIN (I)</span>}
                          {rec.status === 'A' && <span className="text-rose-700 font-black">ALFA (A)</span>}
                          {rec.status === '' && <span className="text-slate-400 italic">BELUM ABSEN</span>}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-[10px] text-slate-400">
                          {rec.status === 'H' ? '✓ Hadir fisik' : `Keterangan: ${rec.status}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Live attendance statistics block for reports */}
                <div className="grid grid-cols-5 gap-3 border border-slate-200 p-4 rounded-xl text-center text-xs">
                  <div className="space-y-1">
                    <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Total Siswa</p>
                    <p className="text-base font-extrabold text-slate-800">{attendanceRecords.length}</p>
                  </div>
                  <div className="space-y-1 border-l border-slate-200">
                    <p className="text-emerald-600 font-bold uppercase tracking-wider text-[9px]">Hadir (H)</p>
                    <p className="text-base font-extrabold text-emerald-700">{attendanceRecords.filter(r => r.status === 'H').length}</p>
                  </div>
                  <div className="space-y-1 border-l border-slate-200">
                    <p className="text-amber-600 font-bold uppercase tracking-wider text-[9px]">Sakit (S)</p>
                    <p className="text-base font-extrabold text-amber-700">{attendanceRecords.filter(r => r.status === 'S').length}</p>
                  </div>
                  <div className="space-y-1 border-l border-slate-200">
                    <p className="text-indigo-600 font-bold uppercase tracking-wider text-[9px]">Izin (I)</p>
                    <p className="text-base font-extrabold text-indigo-700">{attendanceRecords.filter(r => r.status === 'I').length}</p>
                  </div>
                  <div className="space-y-1 border-l border-slate-200">
                    <p className="text-rose-600 font-bold uppercase tracking-wider text-[9px]">Alfa (A)</p>
                    <p className="text-base font-extrabold text-rose-700">{attendanceRecords.filter(r => r.status === 'A').length}</p>
                  </div>
                </div>
              </div>
            )
          )}
        </div>

        {/* 4. SIGNATURES & STAMPS (Formal Validation) */}
        <div className="mt-12 grid grid-cols-2 gap-8 text-xs text-slate-700 shrink-0">
          <div className="space-y-16">
            <div>
              <p>Mengetahui,</p>
              <p className="font-bold">Kepala Madrasah MA MAI Purwakarta</p>
            </div>
            <div>
              <p className="font-bold underline">Farid, S.Pd.I</p>
              <p className="text-[10px] text-slate-400">NIP. -</p>
            </div>
          </div>

          <div className="space-y-16 text-right">
            <div>
              <p>Purwakarta, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              <p className="font-bold">Guru Pengampu Mata Pelajaran</p>
            </div>
            <div>
              <p className="font-bold underline">{user.nama}</p>
              <p className="text-[10px] text-slate-400">{user.nip && user.nip !== '-' ? `NIP. ${user.nip}` : 'Pendidik Utama'}</p>
            </div>
          </div>
        </div>

        {/* Page Footer / Timestamp */}
        <div className="border-t border-slate-100 pt-4 mt-12 text-center text-[10px] text-slate-400 font-semibold uppercase tracking-wider print:mt-16">
          Sistem Informasi Administrasi Guru • Dicetak otomatis pada {new Date().toLocaleString('id-ID')}
        </div>

      </div>
    </div>
  );
}
