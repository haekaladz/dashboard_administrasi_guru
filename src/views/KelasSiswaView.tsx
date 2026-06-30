import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Users, 
  Building, 
  Info, 
  AlertCircle,
  X,
  CheckCircle2
} from 'lucide-react';
import { Kelas, Siswa } from '../types';
import Modal from '../components/Modal';

interface KelasSiswaViewProps {
  token: string;
}

export default function KelasSiswaView({ token }: KelasSiswaViewProps) {
  const [activeTab, setActiveTab] = useState<'kelas' | 'siswa'>('kelas');
  
  // Data lists
  const [classes, setClasses] = useState<Kelas[]>([]);
  const [students, setStudents] = useState<(Siswa & { namaKelas: string })[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filters for Siswa
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('');

  // Modals visibility state
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  
  // Editing contexts
  const [editingClass, setEditingClass] = useState<Kelas | null>(null);
  const [editingStudent, setEditingStudent] = useState<(Siswa & { namaKelas: string }) | null>(null);
  
  // Deletion prompt context
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [deleteType, setDeleteType] = useState<'kelas' | 'siswa' | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form states - Kelas
  const [classForm, setClassForm] = useState({
    namaKelas: '',
    tingkat: 'X',
    waliKelas: ''
  });

  // Form states - Siswa
  const [studentForm, setStudentForm] = useState({
    nisn: '',
    nama: '',
    jenisKelamin: 'L' as 'L' | 'P',
    kelasId: ''
  });

  // Notification Banner
  const [notification, setNotification] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Fetch all lists on load
  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Classes
      const cRes = await fetch('/api/kelas', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const cData = await cRes.json();
      setClasses(cData);

      // Fetch Students
      const sRes = await fetch('/api/siswa', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const sData = await sRes.json();
      setStudents(sData);
    } catch (err) {
      showNotice('error', 'Gagal menyinkronkan data dari server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 4000);
  };

  // ==========================================
  // KELAS CRUD SUBMISSIONS
  // ==========================================
  
  const handleOpenAddClass = () => {
    setEditingClass(null);
    setClassForm({ namaKelas: '', tingkat: 'X', waliKelas: '-' });
    setIsClassModalOpen(true);
  };

  const handleOpenEditClass = (cls: Kelas) => {
    setEditingClass(cls);
    setClassForm({
      namaKelas: cls.namaKelas,
      tingkat: cls.tingkat,
      waliKelas: cls.waliKelas || '-'
    });
    setIsClassModalOpen(true);
  };

  const handleClassSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classForm.namaKelas) {
      showNotice('error', 'Nama kelas wajib diisi!');
      return;
    }

    try {
      const url = editingClass ? `/api/kelas/${editingClass.id}` : '/api/kelas';
      const method = editingClass ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(classForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal menyimpan data kelas');
      }

      showNotice('success', editingClass ? 'Kelas berhasil diperbarui!' : 'Kelas baru berhasil ditambahkan!');
      setIsClassModalOpen(false);
      fetchData();
    } catch (err: any) {
      showNotice('error', err.message);
    }
  };

  // ==========================================
  // SISWA CRUD SUBMISSIONS
  // ==========================================

  const handleOpenAddStudent = () => {
    setEditingStudent(null);
    setStudentForm({
      nisn: '-',
      nama: '',
      jenisKelamin: 'L',
      kelasId: classes.length > 0 ? classes[0].id : ''
    });
    setIsStudentModalOpen(true);
  };

  const handleOpenEditStudent = (std: Siswa & { namaKelas: string }) => {
    setEditingStudent(std);
    setStudentForm({
      nisn: std.nisn || '-',
      nama: std.nama,
      jenisKelamin: std.jenisKelamin,
      kelasId: std.kelasId
    });
    setIsStudentModalOpen(true);
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.nama || !studentForm.kelasId) {
      showNotice('error', 'Semua kolom wajib diisi!');
      return;
    }

    try {
      const url = editingStudent ? `/api/siswa/${editingStudent.id}` : '/api/siswa';
      const method = editingStudent ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(studentForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal menyimpan data siswa');
      }

      showNotice('success', editingStudent ? 'Data siswa berhasil diperbarui!' : 'Siswa baru berhasil ditambahkan!');
      setIsStudentModalOpen(false);
      fetchData();
    } catch (err: any) {
      showNotice('error', err.message);
    }
  };

  // ==========================================
  // DELETION CONFIRMATION HANDLERS
  // ==========================================

  const handleTriggerDelete = (type: 'kelas' | 'siswa', id: string) => {
    setDeleteType(type);
    setDeleteId(id);
    setIsConfirmDeleteOpen(true);
  };

  const handleExecuteDelete = async () => {
    if (!deleteType || !deleteId) return;

    try {
      const endpoint = deleteType === 'kelas' ? `/api/kelas/${deleteId}` : `/api/siswa/${deleteId}`;
      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal menghapus data.');
      }

      showNotice('success', deleteType === 'kelas' ? 'Kelas berhasil dihapus!' : 'Siswa berhasil dihapus!');
      setIsConfirmDeleteOpen(false);
      fetchData();
    } catch (err: any) {
      showNotice('error', err.message);
      setIsConfirmDeleteOpen(false);
    }
  };

  // Filter students based on search and selected class
  const filteredStudents = students.filter(std => {
    const matchesSearch = std.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          std.nisn.includes(searchQuery);
    const matchesClass = classFilter === '' || std.kelasId === classFilter;
    return matchesSearch && matchesClass;
  });

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 px-6 py-8 lg:px-8 space-y-6">
      
      {/* Tab Selectors & Notice Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Toggle Pills */}
        <div className="inline-flex p-1 bg-slate-200/60 rounded-2xl">
          <button
            onClick={() => setActiveTab('kelas')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-200 cursor-pointer flex items-center gap-2 ${
              activeTab === 'kelas' 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building size={16} />
            <span>Daftar Kelas</span>
            <span className="ml-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {classes.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('siswa')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-200 cursor-pointer flex items-center gap-2 ${
              activeTab === 'siswa' 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users size={16} />
            <span>Daftar Siswa</span>
            <span className="ml-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {students.length}
            </span>
          </button>
        </div>

        {/* Floating notifications */}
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

        {/* Add Actions */}
        <div>
          {activeTab === 'kelas' ? (
            <button
              onClick={handleOpenAddClass}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm shadow-md shadow-blue-500/10 flex items-center gap-2 transition-all duration-200 cursor-pointer"
            >
              <Plus size={16} className="stroke-[2.5]" />
              <span>Tambah Kelas Baru</span>
            </button>
          ) : (
            <button
              onClick={handleOpenAddStudent}
              disabled={classes.length === 0}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-xl text-sm shadow-md shadow-blue-500/10 flex items-center gap-2 transition-all duration-200 cursor-pointer"
            >
              <Plus size={16} className="stroke-[2.5]" />
              <span>Tambah Siswa Baru</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Table Card Content */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
        
        {/* Loading overlay spinner */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-3 border-blue-600/30 border-t-blue-600 rounded-full animate-spin"></div>
            <p className="text-xs font-semibold text-slate-400">Menyinkronkan data...</p>
          </div>
        ) : activeTab === 'kelas' ? (
          
          /* ==========================================
             CLASSES DATA VIEW
             ========================================== */
          <div className="overflow-x-auto">
            {classes.length === 0 ? (
              <div className="py-20 flex flex-col items-center text-center p-6 text-slate-400">
                <Building size={48} className="text-slate-200 mb-3" />
                <p className="text-base font-bold text-slate-500">Kelas Belum Terdaftar</p>
                <p className="text-xs max-w-sm mt-1">Gunakan tombol 'Tambah Kelas Baru' untuk menginisialisasi rombel kelas Anda.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/60 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4.5">Tingkat</th>
                    <th className="px-6 py-4.5">Nama Kelas</th>
                    <th className="px-6 py-4.5 text-right pr-8">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                  {classes.map((cls) => (
                    <tr key={cls.id} className="hover:bg-slate-50/45 transition-colors duration-150">
                      <td className="px-6 py-4.5 font-bold text-blue-600">
                        {cls.tingkat}
                      </td>
                      <td className="px-6 py-4.5 font-semibold text-slate-800">
                        {cls.namaKelas}
                      </td>
                      <td className="px-6 py-4.5 text-right pr-8">
                        <div className="inline-flex gap-1">
                          <button
                            onClick={() => handleOpenEditClass(cls)}
                            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-blue-600 rounded-lg transition-all duration-200 cursor-pointer"
                            title="Edit Kelas"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleTriggerDelete('kelas', cls.id)}
                            className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-all duration-200 cursor-pointer"
                            title="Hapus Kelas"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          
          /* ==========================================
             STUDENTS DATA VIEW
             ========================================== */
          <div className="flex flex-col flex-1">
            {/* Search and Filters Bar */}
            <div className="px-6 py-4.5 bg-slate-50/50 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
              {/* Keyword Search */}
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search size={16} />
                </div>
                <input
                  type="text"
                  placeholder="Cari berdasarkan nama atau NISN siswa..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-9 pr-4 py-2 bg-white border border-slate-200 focus:border-blue-500 rounded-xl text-slate-700 placeholder-slate-400 focus:ring-2 focus:ring-blue-100 outline-none text-xs transition-all duration-200"
                />
              </div>

              {/* Class Dropdown Filter */}
              <div className="sm:w-64">
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="block w-full px-3.5 py-2 bg-white border border-slate-200 focus:border-blue-500 rounded-xl text-slate-600 outline-none text-xs focus:ring-2 focus:ring-blue-100 transition-all duration-200 font-medium cursor-pointer"
                >
                  <option value="">Semua Kelas</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.namaKelas}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Students Table */}
            <div className="overflow-x-auto flex-1">
              {filteredStudents.length === 0 ? (
                <div className="py-20 flex flex-col items-center text-center p-6 text-slate-400">
                  <Users size={48} className="text-slate-200 mb-3" />
                  <p className="text-base font-bold text-slate-500">Siswa Tidak Ditemukan</p>
                  <p className="text-xs max-w-sm mt-1">Tidak ada siswa yang cocok dengan kriteria pencarian atau belum ada siswa yang didaftarkan.</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/40 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="px-6 py-4.5">Nama Lengkap</th>
                      <th className="px-6 py-4.5">Jenis Kelamin</th>
                      <th className="px-6 py-4.5">Kelas</th>
                      <th className="px-6 py-4.5 text-right pr-8">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                    {filteredStudents.map((std) => (
                      <tr key={std.id} className="hover:bg-slate-50/45 transition-colors duration-150">
                        <td className="px-6 py-4.5 font-semibold text-slate-800">
                          {std.nama}
                        </td>
                        <td className="px-6 py-4.5">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                            std.jenisKelamin === 'L' 
                              ? 'bg-blue-50 text-blue-600' 
                              : 'bg-rose-50 text-rose-600'
                          }`}>
                            {std.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                          </span>
                        </td>
                        <td className="px-6 py-4.5">
                          <span className="px-2.5 py-1 bg-slate-100 text-slate-600 font-bold text-xs rounded-lg">
                            {std.namaKelas}
                          </span>
                        </td>
                        <td className="px-6 py-4.5 text-right pr-8">
                          <div className="inline-flex gap-1">
                            <button
                              onClick={() => handleOpenEditStudent(std)}
                              className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-blue-600 rounded-lg transition-all duration-200 cursor-pointer"
                              title="Edit Siswa"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleTriggerDelete('siswa', std.id)}
                              className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-all duration-200 cursor-pointer"
                              title="Hapus Siswa"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ==========================================
         CLASS CRUD FORM MODAL
         ========================================== */}
      <Modal
        isOpen={isClassModalOpen}
        onClose={() => setIsClassModalOpen(false)}
        title={editingClass ? 'Ubah Informasi Kelas' : 'Daftarkan Kelas Baru'}
        footer={
          <>
            <button
              onClick={() => setIsClassModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-500 font-semibold rounded-xl text-xs transition-colors duration-150 cursor-pointer"
            >
              Batal
            </button>
            <button
              onClick={handleClassSubmit}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/10 transition-colors duration-150 cursor-pointer"
            >
              {editingClass ? 'Simpan Perubahan' : 'Daftarkan Kelas'}
            </button>
          </>
        }
      >
        <form onSubmit={handleClassSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Nama Kelas</label>
            <input
              type="text"
              required
              value={classForm.namaKelas}
              onChange={(e) => setClassForm({ ...classForm, namaKelas: e.target.value })}
              className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200"
              placeholder="Contoh: XII RPL 1, X IPA 2"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Tingkatan</label>
            <select
              value={classForm.tingkat}
              onChange={(e) => setClassForm({ ...classForm, tingkat: e.target.value })}
              className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200 font-medium cursor-pointer"
            >
              <option value="X">Tingkat X</option>
              <option value="XI">Tingkat XI</option>
              <option value="XII">Tingkat XII</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* ==========================================
         STUDENT CRUD FORM MODAL
         ========================================== */}
      <Modal
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
        title={editingStudent ? 'Ubah Data Siswa' : 'Daftarkan Siswa Baru'}
        footer={
          <>
            <button
              onClick={() => setIsStudentModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-500 font-semibold rounded-xl text-xs transition-colors duration-150 cursor-pointer"
            >
              Batal
            </button>
            <button
              onClick={handleStudentSubmit}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/10 transition-colors duration-150 cursor-pointer"
            >
              {editingStudent ? 'Simpan Perubahan' : 'Daftarkan Siswa'}
            </button>
          </>
        }
      >
        <form onSubmit={handleStudentSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Jenis Kelamin</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStudentForm({ ...studentForm, jenisKelamin: 'L' })}
                className={`flex-1 py-2.5 border rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                  studentForm.jenisKelamin === 'L'
                    ? 'bg-blue-50 border-blue-200 text-blue-600'
                    : 'bg-slate-50/50 border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                Laki-laki
              </button>
              <button
                type="button"
                onClick={() => setStudentForm({ ...studentForm, jenisKelamin: 'P' })}
                className={`flex-1 py-2.5 border rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                  studentForm.jenisKelamin === 'P'
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-slate-50/50 border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                Perempuan
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Nama Lengkap Siswa</label>
            <input
              type="text"
              required
              value={studentForm.nama}
              onChange={(e) => setStudentForm({ ...studentForm, nama: e.target.value })}
              className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200"
              placeholder="Masukkan nama lengkap siswa..."
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Pilih Kelas</label>
            <select
              value={studentForm.kelasId}
              onChange={(e) => setStudentForm({ ...studentForm, kelasId: e.target.value })}
              className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200 font-medium cursor-pointer"
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.namaKelas} (Wali: {c.waliKelas})</option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* ==========================================
         GENERIC DELETE CONFIRMATION MODAL
         ========================================== */}
      <Modal
        isOpen={isConfirmDeleteOpen}
        onClose={() => setIsConfirmDeleteOpen(false)}
        title="Konfirmasi Hapus Data"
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
              Hapus Permanen
            </button>
          </>
        }
      >
        <div className="flex items-start gap-4">
          <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-2xl shrink-0">
            <AlertCircle size={22} className="stroke-[2.5]" />
          </div>
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-800 text-sm">Apakah Anda yakin?</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tindakan ini tidak dapat dibatalkan. Menghapus data ini akan menghapusnya secara permanen dari server database utama. 
              {deleteType === 'kelas' && ' Harap pastikan kelas ini tidak memiliki siswa terdaftar sebelum dihapus.'}
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
