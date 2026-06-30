import { Menu, Calendar, BookOpen } from 'lucide-react';
import { Guru } from '../types';

interface NavbarProps {
  activeView: string;
  user: Guru;
  setSidebarOpen: (open: boolean) => void;
}

export default function Navbar({ activeView, user, setSidebarOpen }: NavbarProps) {
  
  // Format current page title
  const getPageTitle = () => {
    switch (activeView) {
      case 'dashboard':
        return 'Dashboard Beranda';
      case 'kelas-siswa':
        return 'Manajemen Kelas & Siswa';
      case 'presensi':
        return 'Presensi Kehadiran Siswa';
      case 'jurnal':
        return 'Jurnal Mengajar Guru';
      case 'materi':
        return 'Materi & Bahan Ajar';
      case 'laporan':
        return 'Rekapitulasi & Laporan';
      default:
        return 'Sistem Administrasi';
    }
  };

  // Get beautifully formatted current date in Indonesian
  const getFormattedDate = () => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    
    const today = new Date();
    const dayName = days[today.getDay()];
    const dateNum = today.getDate();
    const monthName = months[today.getMonth()];
    const year = today.getFullYear();
    
    return `${dayName}, ${dateNum} ${monthName} ${year}`;
  };

  return (
    <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-6 lg:px-8 shrink-0 z-30">
      
      {/* Left section: mobile toggle and page title */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 -ml-2 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-700 lg:hidden transition-all duration-200 cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>
        
        <div>
          <h2 className="text-lg font-bold text-slate-900 leading-tight">
            {getPageTitle()}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 hidden sm:block">
            Administrasi Guru profesional untuk penjaminan mutu belajar
          </p>
        </div>
      </div>

      {/* Right section: current date & teacher specialty badge */}
      <div className="flex items-center gap-4">
        {/* Date Display */}
        <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-semibold text-slate-600">
          <Calendar size={14} className="text-slate-400" />
          <span>{getFormattedDate()}</span>
        </div>

        {/* Specialty Subject Badge */}
        <div className="flex items-center gap-2.5 px-4 py-2 bg-blue-50/70 border border-blue-100/50 rounded-2xl">
          <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
            <BookOpen size={12} className="stroke-[2.5]" />
          </div>
          <div className="text-left">
            <span className="block text-[10px] text-blue-500/90 font-bold uppercase tracking-wider leading-none">
              Mata Pelajaran
            </span>
            <span className="block text-xs font-bold text-blue-950 mt-0.5 leading-none">
              {user.mataPelajaran || 'Umum'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
