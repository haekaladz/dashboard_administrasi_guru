import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  FileText, 
  LogOut, 
  X,
  GraduationCap,
  CalendarCheck2
} from 'lucide-react';
import { Guru } from '../types';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  user: Guru;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export default function Sidebar({ 
  activeView, 
  setActiveView, 
  user, 
  onLogout, 
  isOpen, 
  setIsOpen 
}: SidebarProps) {
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'kelas-siswa', label: 'Kelas & Siswa', icon: Users },
    { id: 'presensi', label: 'Presensi Siswa', icon: CalendarCheck2 },
    { id: 'jurnal', label: 'Jurnal Mengajar', icon: BookOpen },
    { id: 'materi', label: 'Materi Pembelajaran', icon: FileText },
    { id: 'laporan', label: 'Laporan Rekap', icon: FileText },
  ];

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden transition-all duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 flex flex-col w-72 bg-slate-900 text-slate-300 border-r border-slate-800 transition-transform duration-300 transform 
        lg:translate-x-0 lg:static lg:h-screen lg:shrink-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-6 h-20 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-xl text-white shadow-md shadow-blue-500/10">
              <GraduationCap size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-bold text-white tracking-wide text-md">GuruAdmin</h1>
              <p className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Sistem Administrasi</p>
            </div>
          </div>
          
          {/* Mobile close button */}
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 lg:hidden transition-all duration-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* User Mini Profile */}
        <div className="px-6 py-5 border-b border-slate-800/60 bg-slate-950/30 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-400 font-bold text-sm">
              {user.nama.substring(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-semibold text-white text-sm truncate">{user.nama}</h4>
              <p className="text-xs text-slate-500 truncate mt-0.5">{user.nip ? `NIP. ${user.nip}` : 'Guru'}</p>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveView(item.id);
                  setIsOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 cursor-pointer group
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }
                `}
              >
                <Icon 
                  size={18} 
                  className={`
                    transition-transform duration-200 group-hover:scale-105
                    ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-300'}
                  `} 
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer/Logout Action */}
        <div className="p-4 border-t border-slate-800/60 shrink-0">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-red-500/5 hover:text-red-400 text-slate-400 font-medium text-sm rounded-xl transition-all duration-200 cursor-pointer group"
          >
            <LogOut size={18} className="text-slate-400 group-hover:text-red-400 transition-colors duration-200" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </aside>
    </>
  );
}
