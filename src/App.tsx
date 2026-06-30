import { useEffect, useState } from 'react';
import { Guru } from './types';
import LoginView from './views/LoginView';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardView from './views/DashboardView';
import KelasSiswaView from './views/KelasSiswaView';
import JurnalMengajarView from './views/JurnalMengajarView';
import MateriPembelajaranView from './views/MateriPembelajaranView';
import PresensiSiswaView from './views/PresensiSiswaView';
import LaporanView from './views/LaporanView';

export default function App() {
  const [user, setUser] = useState<Guru | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessionChecking, setSessionChecking] = useState(true);

  // Initialize and check persistent session
  useEffect(() => {
    const checkSession = async () => {
      const savedToken = localStorage.getItem('teacher_token');
      if (!savedToken) {
        setSessionChecking(false);
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${savedToken}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          setToken(savedToken);
        } else {
          // Token is stale
          localStorage.removeItem('teacher_token');
          localStorage.removeItem('teacher_user');
        }
      } catch (err) {
        console.error('Koneksi ke auth server bermasalah, menggunakan offline-fallback jika tersedia.');
        const cachedUser = localStorage.getItem('teacher_user');
        if (cachedUser) {
          setUser(JSON.parse(cachedUser));
          setToken(savedToken);
        }
      } finally {
        setSessionChecking(false);
      }
    };

    checkSession();
  }, []);

  const handleLoginSuccess = (loggedInUser: Guru, sessionToken: string) => {
    setUser(loggedInUser);
    setToken(sessionToken);
    localStorage.setItem('teacher_token', sessionToken);
    localStorage.setItem('teacher_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('teacher_token');
    localStorage.removeItem('teacher_user');
    setActiveView('dashboard');
  };

  if (sessionChecking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600/30 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500">Mempersiapkan sistem administrasi...</p>
        </div>
      </div>
    );
  }

  // Not logged in -> Show Login view
  if (!user || !token) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  // Logged in -> Show App shell layout
  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800 antialiased font-sans" id="app-root">
      {/* Sidebar navigation */}
      <Sidebar 
        activeView={activeView}
        setActiveView={setActiveView}
        user={user}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main workspace (headers + views) */}
      <div className="flex-1 flex flex-col h-screen min-w-0 print:h-auto print:overflow-visible">
        {/* Navbar */}
        <div className="print:hidden">
          <Navbar 
            activeView={activeView} 
            user={user} 
            setSidebarOpen={setSidebarOpen} 
          />
        </div>

        {/* Workspace views renderer */}
        <main className="flex-1 flex flex-col overflow-hidden print:overflow-visible" id="workspace-viewport">
          {activeView === 'dashboard' && (
            <DashboardView user={user} token={token} setActiveView={setActiveView} />
          )}
          {activeView === 'kelas-siswa' && (
            <KelasSiswaView token={token} />
          )}
          {activeView === 'presensi' && (
            <PresensiSiswaView token={token} />
          )}
          {activeView === 'jurnal' && (
            <JurnalMengajarView token={token} />
          )}
          {activeView === 'materi' && (
            <MateriPembelajaranView token={token} />
          )}
          {activeView === 'laporan' && (
            <LaporanView user={user} token={token} />
          )}
        </main>
      </div>
    </div>
  );
}
