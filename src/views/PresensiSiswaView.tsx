import React, { useEffect, useState } from 'react';
import { 
  CalendarCheck2, 
  Users, 
  CheckCircle2, 
  AlertCircle, 
  User, 
  RefreshCw, 
  Search,
  Check,
  TrendingUp,
  Award
} from 'lucide-react';
import { Kelas } from '../types';

interface StudentAttendanceRecord {
  siswaId: string;
  nama: string;
  nisn: string;
  jenisKelamin: 'L' | 'P';
  status: 'H' | 'S' | 'I' | 'A' | ''; // H: Hadir, S: Sakit, I: Izin, A: Alfa, '': Belum diisi
}

interface PresensiSiswaViewProps {
  token: string;
}

export default function PresensiSiswaView({ token }: PresensiSiswaViewProps) {
  // Date configuration (local timezone YYYY-MM-DD)
  const getTodayString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localDate = new Date(today.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
  };

  const [classes, setClasses] = useState<Kelas[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());
  const [records, setRecords] = useState<StudentAttendanceRecord[]>([]);
  
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Feedback alerts
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load Classes on mount
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await fetch('/api/kelas', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setClasses(data);
          if (data.length > 0) {
            setSelectedClassId(data[0].id);
          }
        } else {
          setErrorMessage('Gagal memuat daftar kelas.');
        }
      } catch (err) {
        console.error(err);
        setErrorMessage('Terjadi gangguan jaringan saat memuat kelas.');
      } finally {
        setLoadingClasses(false);
      }
    };

    fetchClasses();
  }, [token]);

  // Load Attendance Records whenever selected class or date changes
  useEffect(() => {
    if (!selectedClassId || !selectedDate) return;

    const fetchAttendance = async () => {
      setLoadingRecords(true);
      setErrorMessage(null);
      try {
        const response = await fetch(`/api/attendance?kelasId=${selectedClassId}&tanggal=${selectedDate}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setRecords(data.records);
        } else {
          setErrorMessage('Gagal memuat rekam presensi.');
        }
      } catch (err) {
        console.error(err);
        setErrorMessage('Gagal menghubungkan ke server.');
      } finally {
        setLoadingRecords(false);
      }
    };

    fetchAttendance();
  }, [selectedClassId, selectedDate, token]);

  // Clear success messages automatically
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Bulk Actions
  const handleMarkAllAs = (status: 'H' | 'S' | 'I' | 'A') => {
    setRecords(prev => prev.map(rec => ({ ...rec, status })));
  };

  // Toggle single student status
  const handleStatusChange = (siswaId: string, status: 'H' | 'S' | 'I' | 'A') => {
    setRecords(prev => prev.map(rec => {
      if (rec.siswaId === siswaId) {
        // Toggle if clicked already, otherwise set new
        return { ...rec, status: rec.status === status ? '' : status };
      }
      return rec;
    }));
  };

  // Submit attendance sheet
  const handleSaveAttendance = async () => {
    if (records.some(r => r.status === '')) {
      const confirmSave = window.confirm('Beberapa siswa belum ditandai status kehadirannya. Lanjutkan menyimpan? (Siswa yang kosong tidak akan tercatat dalam statistik)');
      if (!confirmSave) return;
    }

    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const validRecords = records
      .filter(r => r.status !== '')
      .map(r => ({ siswaId: r.siswaId, status: r.status }));

    try {
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          tanggal: selectedDate,
          kelasId: selectedClassId,
          records: validRecords
        })
      });

      if (response.ok) {
        setSuccessMessage('Data presensi berhasil disimpan ke dalam basis data.');
      } else {
        const errData = await response.json();
        setErrorMessage(errData.message || 'Gagal menyimpan data presensi.');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Terjadi kesalahan jaringan. Gagal menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  // Calculate live statistics
  const totalStudents = records.length;
  const markedStudents = records.filter(r => r.status !== '').length;
  const countHadir = records.filter(r => r.status === 'H').length;
  const countSakit = records.filter(r => r.status === 'S').length;
  const countIzin = records.filter(r => r.status === 'I').length;
  const countAlfa = records.filter(r => r.status === 'A').length;
  const attendancePercentage = markedStudents > 0 
    ? Math.round((countHadir / markedStudents) * 100) 
    : 0;

  // Filter list of students in UI based on search box
  const filteredRecords = records.filter(r => 
    r.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
    r.nisn.includes(searchQuery)
  );

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 lg:p-8 animate-fade-in" id="presensi-view">
      {/* Alert banner */}
      {errorMessage && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-rose-800 text-sm animate-fade-in" id="error-banner">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Terjadi Kendala</p>
            <p className="text-rose-600 mt-1">{errorMessage}</p>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-800 text-sm animate-fade-in" id="success-banner">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {/* Header filter controls */}
      <div className="bg-white rounded-3xl border border-slate-100 p-5 sm:p-6 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex flex-col gap-1.5 min-w-[200px]">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sasaran Kelas</label>
              {loadingClasses ? (
                <div className="h-11 bg-slate-100 rounded-xl animate-pulse" />
              ) : (
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 text-slate-800 text-sm rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all cursor-pointer"
                  id="class-selector"
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.namaKelas} (Tingkat {cls.tingkat})
                    </option>
                  ))}
                  {classes.length === 0 && <option value="">Belum ada kelas</option>}
                </select>
              )}
            </div>

            <div className="flex flex-col gap-1.5 min-w-[180px]">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tanggal Kegiatan</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 text-slate-800 text-sm rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all cursor-pointer"
                id="date-picker"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
            <button
              onClick={() => {
                const prev = selectedClassId;
                setSelectedClassId('');
                setTimeout(() => setSelectedClassId(prev), 10);
              }}
              className="p-3 text-slate-500 hover:text-blue-600 hover:bg-slate-50 border border-slate-200 rounded-xl transition-all cursor-pointer bg-white"
              title="Refresh Roster"
              id="refresh-button"
            >
              <RefreshCw className={`w-4 h-4 ${loadingRecords ? 'animate-spin text-blue-600' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Roster & Stats layout */}
      {selectedClassId ? (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          
          {/* Main Attendance List Card */}
          <div className="xl:col-span-3 bg-white rounded-3xl border border-slate-100 shadow-xs flex flex-col min-w-0">
            {/* List Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari siswa berdasarkan nama atau NISN..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 focus:bg-white text-sm rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  id="search-roster-input"
                />
              </div>

              {/* Bulk operations bar */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400 mr-1 hidden sm:inline">Setel Semua:</span>
                <button
                  onClick={() => handleMarkAllAs('H')}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-lg border border-emerald-200/50 transition-all cursor-pointer"
                  id="bulk-hadir-btn"
                >
                  Hadir (H)
                </button>
                <button
                  onClick={() => handleMarkAllAs('S')}
                  className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-xs rounded-lg border border-amber-200/50 transition-all cursor-pointer"
                  id="bulk-sakit-btn"
                >
                  Sakit (S)
                </button>
                <button
                  onClick={() => handleMarkAllAs('I')}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-lg border border-indigo-200/50 transition-all cursor-pointer"
                  id="bulk-izin-btn"
                >
                  Izin (I)
                </button>
                <button
                  onClick={() => handleMarkAllAs('A')}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-lg border border-rose-200/50 transition-all cursor-pointer"
                  id="bulk-alfa-btn"
                >
                  Alfa (A)
                </button>
              </div>
            </div>

            {/* List Body */}
            <div className="flex-1 overflow-x-auto">
              {loadingRecords ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3">
                  <div className="w-8 h-8 border-3 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                  <p className="text-sm text-slate-500 font-medium">Memuat data siswa dan presensi...</p>
                </div>
              ) : filteredRecords.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center justify-center px-4">
                  <Users className="w-12 h-12 text-slate-300 mb-3" />
                  <p className="text-slate-500 font-semibold text-md">Tidak Ada Siswa</p>
                  <p className="text-slate-400 text-xs mt-1 max-w-sm">
                    {searchQuery ? 'Tidak ada siswa yang cocok dengan kueri pencarian.' : 'Belum ada siswa yang terdaftar di kelas ini.'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100" id="roster-list">
                  {filteredRecords.map((record, idx) => (
                    <div 
                      key={record.siswaId} 
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:px-6 hover:bg-slate-50/70 transition-all gap-4 group"
                    >
                      {/* Student Info */}
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="text-xs font-bold text-slate-300 w-5 hidden sm:inline">
                          {idx + 1}
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200/60 flex items-center justify-center text-slate-500 group-hover:bg-blue-50 group-hover:border-blue-100 transition-all">
                          <User size={16} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-slate-800 text-sm truncate">{record.nama}</h4>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold shrink-0 ${
                              record.jenisKelamin === 'L' 
                                ? 'bg-sky-50 text-sky-600 border border-sky-100' 
                                : 'bg-pink-50 text-pink-600 border border-pink-100'
                            }`}>
                              {record.jenisKelamin}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 font-mono">NISN: {record.nisn}</p>
                        </div>
                      </div>

                      {/* State selectors */}
                      <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                        {/* HADIR */}
                        <button
                          onClick={() => handleStatusChange(record.siswaId, 'H')}
                          className={`
                            h-9 w-12 sm:w-16 flex flex-col items-center justify-center rounded-xl font-bold text-xs border cursor-pointer transition-all
                            ${record.status === 'H'
                              ? 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/15'
                              : 'bg-white text-slate-400 border-slate-200 hover:border-emerald-300 hover:text-emerald-500 hover:bg-emerald-50/30'
                            }
                          `}
                          title="Hadir"
                        >
                          <span className="text-xs font-black">H</span>
                          <span className="text-[8px] font-semibold opacity-80 uppercase leading-none hidden sm:inline mt-0.5">Hadir</span>
                        </button>

                        {/* SAKIT */}
                        <button
                          onClick={() => handleStatusChange(record.siswaId, 'S')}
                          className={`
                            h-9 w-12 sm:w-16 flex flex-col items-center justify-center rounded-xl font-bold text-xs border cursor-pointer transition-all
                            ${record.status === 'S'
                              ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/15'
                              : 'bg-white text-slate-400 border-slate-200 hover:border-amber-300 hover:text-amber-500 hover:bg-amber-50/30'
                            }
                          `}
                          title="Sakit"
                        >
                          <span className="text-xs font-black">S</span>
                          <span className="text-[8px] font-semibold opacity-80 uppercase leading-none hidden sm:inline mt-0.5">Sakit</span>
                        </button>

                        {/* IZIN */}
                        <button
                          onClick={() => handleStatusChange(record.siswaId, 'I')}
                          className={`
                            h-9 w-12 sm:w-16 flex flex-col items-center justify-center rounded-xl font-bold text-xs border cursor-pointer transition-all
                            ${record.status === 'I'
                              ? 'bg-indigo-500 text-white border-indigo-500 shadow-md shadow-indigo-500/15'
                              : 'bg-white text-slate-400 border-slate-200 hover:border-indigo-300 hover:text-indigo-500 hover:bg-indigo-50/30'
                            }
                          `}
                          title="Izin"
                        >
                          <span className="text-xs font-black">I</span>
                          <span className="text-[8px] font-semibold opacity-80 uppercase leading-none hidden sm:inline mt-0.5">Izin</span>
                        </button>

                        {/* ALFA */}
                        <button
                          onClick={() => handleStatusChange(record.siswaId, 'A')}
                          className={`
                            h-9 w-12 sm:w-16 flex flex-col items-center justify-center rounded-xl font-bold text-xs border cursor-pointer transition-all
                            ${record.status === 'A'
                              ? 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/15'
                              : 'bg-white text-slate-400 border-slate-200 hover:border-rose-300 hover:text-rose-500 hover:bg-rose-50/30'
                            }
                          `}
                          title="Alfa"
                        >
                          <span className="text-xs font-black">A</span>
                          <span className="text-[8px] font-semibold opacity-80 uppercase leading-none hidden sm:inline mt-0.5">Alfa</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Actions Card Bar */}
            <div className="p-5 sm:p-6 bg-slate-50/80 border-t border-slate-100 rounded-b-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-slate-400 font-medium text-center sm:text-left">
                * Pastikan untuk menekan tombol **Simpan Lembar Presensi** untuk mengamankan data kehadiran siswa hari ini.
              </p>
              <button
                onClick={handleSaveAttendance}
                disabled={saving || loadingRecords || records.length === 0}
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/15 transition-all cursor-pointer flex items-center justify-center gap-2"
                id="save-attendance-button"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <CalendarCheck2 className="w-4 h-4" />
                    <span>Simpan Lembar Presensi</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sidebar Real-time Stats Widget */}
          <div className="space-y-6">
            
            {/* Completion rate meter */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-6 text-white shadow-lg shadow-blue-600/10 flex flex-col justify-between min-h-[220px]">
              <div className="flex items-center justify-between">
                <span className="p-2.5 bg-white/10 rounded-2xl text-blue-100 border border-white/10">
                  <TrendingUp className="w-5 h-5 stroke-[2.5]" />
                </span>
                <span className="text-[10px] bg-white/15 px-2.5 py-1 rounded-full font-bold tracking-wider uppercase border border-white/5">
                  Live Rate
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-4xl font-extrabold font-display leading-none">{attendancePercentage}%</h3>
                <p className="text-xs text-blue-200 font-semibold mt-1.5">Tingkat Kehadiran Kelas</p>
              </div>
              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-blue-100">
                <span>Rasio: {countHadir}/{markedStudents || 0} Terisi</span>
                <span>{totalStudents - markedStudents} Belum Absen</span>
              </div>
            </div>

            {/* Attendance Breakdowns */}
            <div className="bg-white rounded-3xl border border-slate-100 p-5 sm:p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Metrik Kehadiran</h3>

              <div className="grid grid-cols-2 gap-3">
                {/* Hadir */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold text-slate-400">Hadir</span>
                  </div>
                  <span className="text-xl font-black text-slate-800">{countHadir}</span>
                </div>

                {/* Sakit */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="text-xs font-bold text-slate-400">Sakit</span>
                  </div>
                  <span className="text-xl font-black text-slate-800">{countSakit}</span>
                </div>

                {/* Izin */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="text-xs font-bold text-slate-400">Izin</span>
                  </div>
                  <span className="text-xl font-black text-slate-800">{countIzin}</span>
                </div>

                {/* Alfa */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    <span className="text-xs font-bold text-slate-400">Alfa</span>
                  </div>
                  <span className="text-xl font-black text-slate-800">{countAlfa}</span>
                </div>
              </div>

              {/* Progress Summary bar */}
              <div className="pt-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-2">
                  <span>Progres Pengisian</span>
                  <span>{markedStudents}/{totalStudents} Siswa ({totalStudents > 0 ? Math.round((markedStudents / totalStudents) * 100) : 0}%)</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                  <div 
                    style={{ width: `${totalStudents > 0 ? (countHadir / totalStudents) * 100 : 0}%` }} 
                    className="h-full bg-emerald-500 transition-all duration-300"
                    title="Hadir"
                  />
                  <div 
                    style={{ width: `${totalStudents > 0 ? (countSakit / totalStudents) * 100 : 0}%` }} 
                    className="h-full bg-amber-500 transition-all duration-300"
                    title="Sakit"
                  />
                  <div 
                    style={{ width: `${totalStudents > 0 ? (countIzin / totalStudents) * 100 : 0}%` }} 
                    className="h-full bg-indigo-500 transition-all duration-300"
                    title="Izin"
                  />
                  <div 
                    style={{ width: `${totalStudents > 0 ? (countAlfa / totalStudents) * 100 : 0}%` }} 
                    className="h-full bg-rose-500 transition-all duration-300"
                    title="Alfa"
                  />
                </div>
              </div>
            </div>

            {/* General classroom stats summary */}
            <div className="bg-blue-50/50 border border-blue-100/50 rounded-3xl p-5 flex items-start gap-3.5">
              <span className="p-2 bg-blue-100 text-blue-600 rounded-xl">
                <Award className="w-4 h-4" />
              </span>
              <div>
                <h4 className="text-xs font-bold text-blue-900 leading-tight">Penjaminan Mutu Kehadiran</h4>
                <p className="text-[11px] text-blue-700/80 leading-relaxed mt-1">
                  Pencatatan harian presensi membantu wali kelas, guru mata pelajaran, dan pihak sekolah untuk memantau keaktifan siswa.
                </p>
              </div>
            </div>

          </div>

        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 p-20 text-center flex flex-col items-center justify-center max-w-xl mx-auto shadow-xs">
          <CalendarCheck2 className="w-16 h-16 text-blue-500/20 mb-4 stroke-[1.5]" />
          <h3 className="text-lg font-bold text-slate-800">Mulai Isi Presensi Siswa</h3>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            Silakan pilih kelas dan tanggal kegiatan belajar mengajar pada panel bagian atas untuk membuka dan memperbarui daftar hadir siswa.
          </p>
        </div>
      )}
    </div>
  );
}
