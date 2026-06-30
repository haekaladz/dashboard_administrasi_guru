import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  BookOpen, 
  Calendar, 
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Filter,
  Layers
} from 'lucide-react';
import { Jurnal, Kelas } from '../types';
import Modal from '../components/Modal';

interface JurnalMengajarViewProps {
  token: string;
}

export default function JurnalMengajarView({ token }: JurnalMengajarViewProps) {
  const [journals, setJournals] = useState<(Jurnal & { namaKelas: string })[]>([]);
  const [classes, setClasses] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJournal, setEditingJournal] = useState<(Jurnal & { namaKelas: string }) | null>(null);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form states
  const [journalForm, setJournalForm] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    kelasId: '',
    materi: '',
    catatanRefleksi: ''
  });

  // Notification Banner
  const [notification, setNotification] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // Get classes to load in dropdown
      const cRes = await fetch('/api/kelas', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const cData = await cRes.json();
      setClasses(cData);
      
      // Default form kelasId to first class if not set
      if (cData.length > 0) {
        setJournalForm(prev => ({ ...prev, kelasId: cData[0].id }));
      }

      // Get Journals
      const jRes = await fetch('/api/jurnal', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const jData = await jRes.json();
      setJournals(jData);
    } catch (err) {
      showNotice('error', 'Gagal memuat data dari server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleOpenAdd = () => {
    setEditingJournal(null);
    setJournalForm({
      tanggal: new Date().toISOString().split('T')[0],
      kelasId: classes.length > 0 ? classes[0].id : '',
      materi: '',
      catatanRefleksi: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (jr: Jurnal & { namaKelas: string }) => {
    setEditingJournal(jr);
    setJournalForm({
      tanggal: jr.tanggal,
      kelasId: jr.kelasId,
      materi: jr.materi,
      catatanRefleksi: jr.catatanRefleksi
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalForm.tanggal || !journalForm.kelasId || !journalForm.materi) {
      showNotice('error', 'Tanggal, Kelas, dan Materi wajib diisi!');
      return;
    }

    try {
      const url = editingJournal ? `/api/jurnal/${editingJournal.id}` : '/api/jurnal';
      const method = editingJournal ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(journalForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal menyimpan jurnal.');
      }

      showNotice('success', editingJournal ? 'Jurnal mengajar berhasil diperbarui!' : 'Jurnal baru berhasil disimpan!');
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      showNotice('error', err.message);
    }
  };

  const handleTriggerDelete = (id: string) => {
    setDeleteId(id);
    setIsConfirmDeleteOpen(true);
  };

  const handleExecuteDelete = async () => {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/jurnal/${deleteId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal menghapus jurnal');
      }

      showNotice('success', 'Catatan jurnal berhasil dihapus.');
      setIsConfirmDeleteOpen(false);
      fetchData();
    } catch (err: any) {
      showNotice('error', err.message);
      setIsConfirmDeleteOpen(false);
    }
  };

  // Filter and Search logic
  const filteredJournals = journals.filter(jr => {
    const matchesSearch = jr.materi.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          jr.catatanRefleksi.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = classFilter === '' || jr.kelasId === classFilter;
    return matchesSearch && matchesClass;
  });

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 px-6 py-8 lg:px-8 space-y-6">
      
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Catatan Jurnal Mengajar</h3>
          <p className="text-xs text-slate-400 mt-0.5">Dokumentasikan kegiatan belajar mengajar harian Anda secara terstruktur</p>
        </div>

        {/* Notice alerts */}
        {notification && (
          <div className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl border text-sm shadow-sm animate-fade-in ${
            notification.type === 'success' 
              ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
              : 'bg-red-50 text-red-700 border-red-100'
          }`}>
            {notification.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span className="font-semibold">{notification.text}</span>
          </div>
        )}

        <button
          onClick={handleOpenAdd}
          disabled={classes.length === 0}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-xl text-sm shadow-md shadow-blue-500/10 flex items-center gap-2 transition-all duration-200 cursor-pointer"
        >
          <Plus size={16} className="stroke-[2.5]" />
          <span>Buat Jurnal Baru</span>
        </button>
      </div>

      {/* Filter and Search Panel */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4.5 shadow-sm flex flex-col sm:flex-row gap-3">
        {/* Keyword Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            placeholder="Cari kata kunci materi, pembahasan, atau refleksi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-9.5 pr-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-blue-500 rounded-xl text-slate-700 placeholder-slate-400 focus:ring-2 focus:ring-blue-100 outline-none text-xs transition-all duration-200"
          />
        </div>

        {/* Dropdown filter */}
        <div className="sm:w-64">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-blue-500 rounded-xl text-slate-600 outline-none text-xs focus:ring-2 focus:ring-blue-100 transition-all duration-200 font-medium cursor-pointer"
          >
            <option value="">Semua Sasaran Kelas</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.namaKelas}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Timelined Journal Feed */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-24 bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center gap-3 shadow-sm">
            <div className="w-8 h-8 border-3 border-blue-600/30 border-t-blue-600 rounded-full animate-spin"></div>
            <p className="text-xs font-semibold text-slate-400">Menyinkronkan feed jurnal...</p>
          </div>
        ) : filteredJournals.length === 0 ? (
          <div className="py-20 bg-white rounded-2xl border border-slate-100 flex flex-col items-center text-center p-6 text-slate-400 shadow-sm">
            <BookOpen size={48} className="text-slate-200 mb-3" />
            <p className="text-base font-bold text-slate-500">Belum Ada Jurnal Mengajar</p>
            <p className="text-xs max-w-sm mt-1">Gunakan tombol 'Buat Jurnal Baru' di atas untuk mendokumentasikan pembelajaran pertama Anda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredJournals.map((jr) => (
              <div 
                key={jr.id}
                className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md hover:border-slate-200/60 transition-all duration-200 flex flex-col sm:flex-row items-start gap-4"
              >
                {/* Date & Class Badge section */}
                <div className="flex sm:flex-col items-center sm:items-start gap-3 sm:gap-1.5 shrink-0 sm:w-40 border-b sm:border-b-0 pb-3 sm:pb-0 border-slate-100 w-full">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                    <Calendar size={13} />
                    <span>{jr.tanggal}</span>
                  </div>
                  <div className="inline-flex px-3 py-1 bg-blue-50 text-blue-600 font-bold text-xs rounded-xl border border-blue-100/30">
                    {jr.namaKelas}
                  </div>
                </div>

                {/* Material & Reflection content */}
                <div className="flex-1 space-y-2.5">
                  <div>
                    <h4 className="font-extrabold text-slate-800 text-sm">{jr.materi}</h4>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide block mt-0.5">Topik & Materi Pembahasan</span>
                  </div>
                  
                  {jr.catatanRefleksi && (
                    <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
                      <p className="text-xs text-slate-500 leading-relaxed italic">
                        "{jr.catatanRefleksi}"
                      </p>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide block mt-2">Catatan Refleksi & Kendala Belajar</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex sm:flex-col gap-1.5 self-end sm:self-start shrink-0">
                  <button
                    onClick={() => handleOpenEdit(jr)}
                    className="p-2 hover:bg-slate-50 text-slate-400 hover:text-blue-600 border border-slate-100 rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center"
                    title="Ubah Jurnal"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    onClick={() => handleTriggerDelete(jr.id)}
                    className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 border border-slate-100 rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center"
                    title="Hapus Jurnal"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ==========================================
         JOURNAL FORM MODAL
         ========================================== */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingJournal ? 'Ubah Catatan Jurnal Mengajar' : 'Catat Jurnal Mengajar Baru'}
        footer={
          <>
            <button
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-500 font-semibold rounded-xl text-xs transition-colors duration-150 cursor-pointer"
            >
              Batal
            </button>
            <button
              onClick={handleFormSubmit}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/10 transition-colors duration-150 cursor-pointer"
            >
              {editingJournal ? 'Simpan Perubahan' : 'Simpan Jurnal'}
            </button>
          </>
        }
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 block">Tanggal Pembelajaran</label>
              <input
                type="date"
                required
                value={journalForm.tanggal}
                onChange={(e) => setJournalForm({ ...journalForm, tanggal: e.target.value })}
                className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200 text-xs font-semibold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 block">Sasaran Kelas</label>
              <select
                value={journalForm.kelasId}
                onChange={(e) => setJournalForm({ ...journalForm, kelasId: e.target.value })}
                className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200 font-medium text-xs cursor-pointer"
              >
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.namaKelas}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Materi Pokok / Bahasan yang Diajarkan</label>
            <input
              type="text"
              required
              value={journalForm.materi}
              onChange={(e) => setJournalForm({ ...journalForm, materi: e.target.value })}
              className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200"
              placeholder="Contoh: Logika Algoritma dasar dan Implementasi Kondisi If-Else"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Catatan Pembelajaran & Refleksi Guru (Opsional)</label>
            <textarea
              value={journalForm.catatanRefleksi}
              onChange={(e) => setJournalForm({ ...journalForm, catatanRefleksi: e.target.value })}
              rows={4}
              className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200 text-xs"
              placeholder="Evaluasi proses mengajar: respon siswa, kendala materi, rekomendasi pengayaan berikutnya..."
            />
          </div>
        </form>
      </Modal>

      {/* ==========================================
         CONFIRM DELETE MODAL
         ========================================== */}
      <Modal
        isOpen={isConfirmDeleteOpen}
        onClose={() => setIsConfirmDeleteOpen(false)}
        title="Hapus Catatan Jurnal"
        footer={
          <>
            <button
              onClick={() => setIsConfirmDeleteOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-500 font-semibold rounded-xl text-xs transition-colors duration-150 cursor-pointer"
            >
              Batal
            </button>
            <button
              onClick={handleExecuteDelete}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-md shadow-red-500/10 transition-colors duration-150 cursor-pointer"
            >
              Hapus Catatan
            </button>
          </>
        }
      >
        <div className="flex items-start gap-4">
          <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-2xl shrink-0">
            <AlertCircle size={22} className="stroke-[2.5]" />
          </div>
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-800 text-sm">Hapus Catatan Jurnal Ini?</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tindakan ini akan menghapus log materi pembelajaran yang Anda catat secara permanen. Anda tidak dapat memulihkannya kembali.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
