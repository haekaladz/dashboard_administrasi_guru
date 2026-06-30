import { useEffect, useState } from 'react';
import { 
  Users, 
  BookOpen, 
  FileText, 
  Calendar, 
  Clock, 
  ChevronRight, 
  ArrowRight,
  BookOpenCheck,
  Building,
  GraduationCap
} from 'lucide-react';
import { DashboardStats, Guru } from '../types';

interface DashboardViewProps {
  user: Guru;
  token: string;
  setActiveView: (view: string) => void;
}

export default function DashboardView({ user, token, setActiveView }: DashboardViewProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!response.ok) {
          throw new Error('Gagal memuat statistik dashboard');
        }
        const data = await response.json();
        setStats(data);
      } catch (err: any) {
        setError(err.message || 'Terjadi kesalahan saat memuat data.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [token]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600/30 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500">Memuat statistik dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex-1 p-6 bg-slate-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-red-100 p-8 max-w-md text-center shadow-lg">
          <p className="text-red-500 font-bold text-lg mb-2">Terjadi Kesalahan</p>
          <p className="text-slate-500 text-sm mb-4">{error || 'Gagal memuat statistik.'}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-all duration-200 cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Kelas',
      value: stats.jumlahKelas,
      desc: 'Terdaftar di sistem',
      icon: Building,
      color: 'bg-blue-50 text-blue-600 border-blue-100/50',
      view: 'kelas-siswa'
    },
    {
      title: 'Total Siswa',
      value: stats.jumlahSiswa,
      desc: 'Siswa aktif terhitung',
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100/50',
      view: 'kelas-siswa'
    },
    {
      title: 'Jurnal Mengajar',
      value: stats.jumlahJurnal,
      desc: 'Materi tercatat',
      icon: BookOpenCheck,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100/50',
      view: 'jurnal'
    },
    {
      title: 'Materi Upload',
      value: stats.jumlahMateri,
      desc: 'Bahan ajar aktif',
      icon: FileText,
      color: 'bg-purple-50 text-purple-600 border-purple-100/50',
      view: 'materi'
    }
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 px-6 py-8 lg:px-8 space-y-8">
      
      {/* 1. Welcome Card Banner */}
      <div className="relative bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 rounded-3xl overflow-hidden shadow-xl shadow-blue-600/10 p-6 sm:p-8 text-white">
        {/* Background ambient graphics */}
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-white/5 blur-3xl translate-x-12 -translate-y-12"></div>
        <div className="absolute bottom-0 left-1/3 w-60 h-60 rounded-full bg-indigo-400/10 blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-blue-100 uppercase tracking-wider backdrop-blur-md">
              <GraduationCap size={12} />
              Tahun Ajaran 2026/2027
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Selamat Datang Kembali, {user.nama}!
            </h1>
            <p className="text-sm sm:text-base text-blue-100/90 max-w-xl">
              Platform administrasi guru ini siap membantu Anda merencanakan, mencatat jurnal, mengupload materi, dan merekapitulasi progres mengajar Anda secara modern.
            </p>
          </div>

          <div className="shrink-0 flex flex-wrap gap-3 text-xs font-semibold">
            <button 
              onClick={() => setActiveView('presensi')}
              className="px-5 py-3.5 bg-blue-500/80 hover:bg-blue-400/90 text-white border border-blue-400/30 font-bold rounded-2xl shadow-md active:scale-95 transition-all duration-200 cursor-pointer flex items-center gap-2"
              id="dashboard-goto-presensi"
            >
              <span>Presensi Siswa</span>
              <ArrowRight size={14} className="stroke-[2.5]" />
            </button>
            <button 
              onClick={() => setActiveView('jurnal')}
              className="px-5 py-3.5 bg-white text-blue-700 hover:bg-slate-50 font-bold rounded-2xl shadow-md active:scale-95 transition-all duration-200 cursor-pointer flex items-center gap-2"
              id="dashboard-goto-jurnal"
            >
              <span>Isi Jurnal</span>
              <ArrowRight size={14} className="stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Statistical Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div 
              key={i}
              onClick={() => setActiveView(card.view)}
              className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md hover:border-slate-200/80 active:scale-[0.99] transition-all duration-200 group cursor-pointer flex items-center gap-4"
            >
              <div className={`p-3.5 rounded-xl border ${card.color} shrink-0 transition-transform duration-300 group-hover:scale-105`}>
                <Icon size={22} className="stroke-[2]" />
              </div>
              <div className="overflow-hidden">
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {card.title}
                </span>
                <span className="block text-2xl font-bold text-slate-800 tracking-tight my-0.5">
                  {card.value}
                </span>
                <span className="block text-xs text-slate-400 truncate">
                  {card.desc}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Operational Grid (Schedule & Latest Jurnals) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Column: Today's Schedule (2/5 size) */}
        <div className="lg:col-span-2 flex flex-col bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-50 flex items-center justify-between shrink-0">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Jadwal Mengajar Hari Ini</h3>
              <p className="text-xs text-slate-400 mt-0.5">Sesuai porsi mata pelajaran Anda</p>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Calendar size={14} />
            </div>
          </div>

          <div className="p-6 flex-1 divide-y divide-slate-100 space-y-4">
            {stats.jadwalHariIni.map((sch, index) => (
              <div key={sch.id} className={`flex items-start gap-4 pt-4 first:pt-0`}>
                <div className="p-2 bg-slate-50 border border-slate-100 rounded-xl flex flex-col items-center justify-center shrink-0 min-w-[56px]">
                  <Clock size={14} className="text-slate-400 mb-0.5" />
                  <span className="text-[10px] font-bold text-slate-500">JAM KE</span>
                  <span className="text-xs font-extrabold text-blue-600">{index + 1}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-sm">{sch.kelas}</span>
                    <span className="text-[11px] font-semibold text-slate-400">{sch.jam}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{sch.mataPelajaran}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Recent Journals (3/5 size) */}
        <div className="lg:col-span-3 flex flex-col bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-50 flex items-center justify-between shrink-0">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Riwayat Jurnal Terbaru</h3>
              <p className="text-xs text-slate-400 mt-0.5">Catatan mengajar terakhir Anda</p>
            </div>
            <button 
              onClick={() => setActiveView('jurnal')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>Semua Jurnal</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="p-6 flex-1 overflow-x-auto">
            {stats.jurnalTerbaru.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <BookOpen size={36} className="text-slate-300 mb-2" />
                <p className="text-sm font-semibold">Belum ada jurnal yang tercatat.</p>
                <p className="text-xs mt-1">Silakan tambahkan jurnal pada tab Jurnal Mengajar.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stats.jurnalTerbaru.map((jr) => (
                  <div key={jr.id} className="p-4 bg-slate-50 border border-slate-100/50 rounded-2xl hover:border-slate-200 hover:bg-slate-50/80 transition-all duration-200 flex items-start gap-3.5">
                    <div className="px-2.5 py-1.5 bg-blue-600 text-white font-bold text-xs rounded-lg shrink-0">
                      {jr.namaKelas}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h5 className="font-bold text-slate-800 text-xs truncate max-w-[200px] sm:max-w-xs">
                          {jr.materi}
                        </h5>
                        <span className="text-[10px] font-semibold text-slate-400">
                          {jr.tanggal}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed italic line-clamp-2">
                        "{jr.catatanRefleksi || 'Tidak ada catatan refleksi.'}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
