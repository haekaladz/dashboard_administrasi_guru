import React, { useEffect, useState, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  FileText, 
  UploadCloud, 
  Download, 
  AlertCircle,
  CheckCircle2,
  Paperclip,
  BookOpen,
  Calendar,
  X
} from 'lucide-react';
import { Materi, Kelas } from '../types';
import Modal from '../components/Modal';

interface MateriPembelajaranViewProps {
  token: string;
}

export default function MateriPembelajaranView({ token }: MateriPembelajaranViewProps) {
  const [materials, setMaterials] = useState<(Materi & { namaKelas: string })[]>([]);
  const [classes, setClasses] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Modal Visibility
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form states
  const [form, setForm] = useState({
    judul: '',
    deskripsi: '',
    kelasId: ''
  });
  
  // Selected File details
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    type: string;
    size: string;
    data: string; // Base64
  } | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Notification states
  const [notification, setNotification] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // Get classes
      const cRes = await fetch('/api/kelas', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const cData = await cRes.json();
      setClasses(cData);
      if (cData.length > 0) {
        setForm(prev => ({ ...prev, kelasId: cData[0].id }));
      }

      // Get Materials
      const mRes = await fetch('/api/materi', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const mData = await mRes.json();
      setMaterials(mData);
    } catch (err) {
      showNotice('error', 'Gagal memuat materi pembelajaran.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleOpenAdd = () => {
    setForm({
      judul: '',
      deskripsi: '',
      kelasId: classes.length > 0 ? classes[0].id : ''
    });
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  // Helper to format file size
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Handle local file reading and converting to Base64
  const processFile = (file: File) => {
    if (file.size > 15 * 1024 * 1024) { // 15MB maximum
      showNotice('error', 'Ukuran berkas melebihi batas maksimal 15MB!');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setSelectedFile({
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: formatBytes(file.size),
        data: base64String
      });
    };
    reader.onerror = () => {
      showNotice('error', 'Gagal memproses file.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Drag and Drop support
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.judul || !form.deskripsi || !form.kelasId) {
      showNotice('error', 'Judul, deskripsi, dan kelas target wajib diisi.');
      return;
    }

    const payload = {
      ...form,
      fileName: selectedFile?.name || 'materi_belajar.txt',
      fileType: selectedFile?.type || 'text/plain',
      fileSize: selectedFile?.size || '0 KB',
      fileData: selectedFile?.data || 'data:text/plain;base64,TWF0ZXJpIHRhbnBhIGZpbGUK' // Default mock content
    };

    try {
      const response = await fetch('/api/materi', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal menyimpan materi');
      }

      showNotice('success', 'Materi pembelajaran baru berhasil disimpan!');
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
      const response = await fetch(`/api/materi/${deleteId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal menghapus materi.');
      }

      showNotice('success', 'Materi berhasil dihapus.');
      setIsConfirmDeleteOpen(false);
      fetchData();
    } catch (err: any) {
      showNotice('error', err.message);
      setIsConfirmDeleteOpen(false);
    }
  };

  // Fully functional file downloader reconstructing Base64 payload
  const handleDownloadFile = (materi: Materi) => {
    if (!materi.fileData) {
      showNotice('error', 'Berkas tidak tersedia untuk diunduh.');
      return;
    }

    try {
      const link = document.createElement('a');
      link.href = materi.fileData;
      link.download = materi.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showNotice('success', `Berhasil mengunduh berkas ${materi.fileName}!`);
    } catch (err) {
      showNotice('error', 'Gagal memicu proses pengunduhan berkas.');
    }
  };

  // Filter materials
  const filteredMaterials = materials.filter(m => 
    m.judul.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.deskripsi.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 px-6 py-8 lg:px-8 space-y-6">
      
      {/* View Header with Alerts */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Materi & Bahan Ajar Digital</h3>
          <p className="text-xs text-slate-400 mt-0.5">Unggah, distribusikan, dan kelola draf bahan ajar dalam satu tempat terpadu</p>
        </div>

        {/* Floating alerts */}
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
          <span>Upload Bahan Ajar</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4.5 shadow-sm">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            placeholder="Cari materi berdasarkan judul, konten pokok, atau deskripsi materi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-9.5 pr-4 py-2.5 bg-slate-50 border border-slate-200/80 focus:border-blue-500 rounded-xl text-slate-700 placeholder-slate-400 focus:ring-2 focus:ring-blue-100 outline-none text-xs transition-all duration-200"
          />
        </div>
      </div>

      {/* Uploaded Materials Layout */}
      <div>
        {loading ? (
          <div className="py-24 bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center gap-3 shadow-sm animate-pulse">
            <div className="w-8 h-8 border-3 border-blue-600/30 border-t-blue-600 rounded-full animate-spin"></div>
            <p className="text-xs font-semibold text-slate-400">Menyelaraskan materi digital...</p>
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="py-20 bg-white rounded-2xl border border-slate-100 flex flex-col items-center text-center p-6 text-slate-400 shadow-sm">
            <UploadCloud size={48} className="text-slate-200 mb-3" />
            <p className="text-base font-bold text-slate-500">Materi Masih Kosong</p>
            <p className="text-xs max-w-sm mt-1">Belum ada bahan ajar yang diunggah. Mulailah mengupload modul PDF atau draf materi menggunakan tombol di atas.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredMaterials.map((materi) => (
              <div 
                key={materi.id}
                className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm hover:shadow-md hover:border-slate-200/60 transition-all duration-200 flex flex-col justify-between gap-4"
              >
                {/* Header section with Class & Date */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 font-bold text-[10px] rounded-xl uppercase tracking-wider border border-blue-100/30">
                      {materi.namaKelas}
                    </span>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                      <Calendar size={11} />
                      <span>{materi.tanggalUpload}</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-slate-800 text-sm line-clamp-1">{materi.judul}</h4>
                    <p className="text-xs text-slate-400 line-clamp-3 mt-1.5 leading-relaxed">
                      {materi.deskripsi}
                    </p>
                  </div>
                </div>

                {/* Attached File status and Actions */}
                <div className="pt-4.5 border-t border-slate-100/60 flex items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-2 overflow-hidden flex-1">
                    <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-400">
                      <FileText size={14} />
                    </div>
                    <div className="overflow-hidden">
                      <span className="block text-xs font-bold text-slate-600 truncate">{materi.fileName}</span>
                      <span className="block text-[10px] text-slate-400 font-bold">{materi.fileSize}</span>
                    </div>
                  </div>

                  <div className="inline-flex gap-1.5 shrink-0">
                    <button
                      onClick={() => handleDownloadFile(materi)}
                      className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center border border-blue-100/30"
                      title="Download Berkas"
                    >
                      <Download size={14} className="stroke-[2.5]" />
                    </button>
                    <button
                      onClick={() => handleTriggerDelete(materi.id)}
                      className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 border border-slate-100 rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center"
                      title="Hapus Materi"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ==========================================
         UPLOAD MATERI FORM MODAL
         ========================================== */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Upload Materi & Bahan Ajar Baru"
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
              Simpan & Sebarkan
            </button>
          </>
        }
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 block">Sasaran Kelas</label>
              <select
                value={form.kelasId}
                onChange={(e) => setForm({ ...form, kelasId: e.target.value })}
                className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200 font-medium text-xs cursor-pointer"
              >
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.namaKelas}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Judul Bahan Ajar</label>
            <input
              type="text"
              required
              value={form.judul}
              onChange={(e) => setForm({ ...form, judul: e.target.value })}
              className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200"
              placeholder="Contoh: Modul Dasar OOP & Pemodelan Class PHP"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Deskripsi & Instruksi Singkat</label>
            <textarea
              required
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              rows={3}
              className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 transition-all duration-200 text-xs"
              placeholder="Berikan instruksi penugasan atau ringkasan isi modul..."
            />
          </div>

          {/* Drag & Drop File Upload Area */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 block">Lampiran Dokumen (Maks. 15MB)</label>
            
            {selectedFile ? (
              <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="p-2.5 bg-blue-600 rounded-xl text-white">
                    <Paperclip size={16} />
                  </div>
                  <div className="overflow-hidden">
                    <span className="block text-xs font-extrabold text-slate-700 truncate">{selectedFile.name}</span>
                    <span className="block text-[10px] text-blue-500 font-bold">{selectedFile.size}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="p-1.5 bg-slate-200/50 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-lg transition-all duration-150 cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
                  isDragging 
                    ? 'border-blue-500 bg-blue-50/30' 
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/40 hover:bg-slate-50'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                  className="hidden"
                />
                <UploadCloud size={32} className={`mb-2 ${isDragging ? 'text-blue-500' : 'text-slate-400'}`} />
                <p className="text-xs font-bold text-slate-600">Klik atau seret berkas Anda di sini</p>
                <p className="text-[10px] text-slate-400 mt-1">Mendukung file PDF, Word, PPT, Excel, atau TXT hingga 15MB</p>
              </div>
            )}
          </div>
        </form>
      </Modal>

      {/* ==========================================
         CONFIRM DELETE MODAL
         ========================================== */}
      <Modal
        isOpen={isConfirmDeleteOpen}
        onClose={() => setIsConfirmDeleteOpen(false)}
        title="Hapus Materi"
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
              Hapus Berkas
            </button>
          </>
        }
      >
        <div className="flex items-start gap-4">
          <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-2xl shrink-0">
            <AlertCircle size={22} className="stroke-[2.5]" />
          </div>
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-800 text-sm">Hapus Berkas Materi Ini?</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tindakan ini akan menghapus modul materi dari daftar bahan ajar kelas. Siswa tidak akan lagi dapat mengunduh atau mengakses berkas ini.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
