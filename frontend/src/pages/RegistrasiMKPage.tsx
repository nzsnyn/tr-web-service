import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

interface RegistrasiMK {
  id: number;
  mahasiswa: { id: number; nim: string; nama: string };
  kelas: {
    id: number;
    namaKelas: string;
    semester: number;
    mataKuliah: { namaMk: string; sks: number };
    dosen: { nama: string };
  };
  status: string;
  nilai: string | null;
}

interface Kelas {
  id: number;
  namaKelas: string;
  semester: number;
  mataKuliah: { namaMk: string; sks: number };
  dosen: { nama: string };
}

export default function RegistrasiMKPage() {
  const { user, isAdmin, isMahasiswa, isDosen } = useAuth();
  const [data, setData] = useState<RegistrasiMK[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // For Mahasiswa:
  const [mhsId, setMhsId] = useState<number | null>(null);
  const [showDaftarModal, setShowDaftarModal] = useState(false);
  const [selectedKelasId, setSelectedKelasId] = useState<number | ''>('');

  // For Nilai modal
  const [showNilaiModal, setShowNilaiModal] = useState(false);
  const [selectedReg, setSelectedReg] = useState<RegistrasiMK | null>(null);
  const [inputNilai, setInputNilai] = useState('A');

  const fetchProfileAndData = async () => {
    setLoading(true);
    try {
      if (isMahasiswa) {
        // Get Mahasiswa ID by username (which is NIM)
        const mhsRes = await api.get(`/mahasiswa/nim/${user?.username}`);
        const mId = mhsRes.data.id;
        setMhsId(mId);
        
        const regRes = await api.get(`/registrasi-mk/mahasiswa/${mId}`);
        setData(regRes.data.content || regRes.data || []);
      } else if (isDosen) {
        // Get Dosen ID by username (which is NIDN)
        const dsnRes = await api.get(`/dosen/nidn/${user?.username}`);
        const dId = dsnRes.data.id;
        
        const regRes = await api.get(`/registrasi-mk/dosen/${dId}`);
        setData(regRes.data.content || regRes.data || []);
      } else {
        // Admin: fetch all
        const regRes = await api.get(`/registrasi-mk`);
        setData(regRes.data.content || regRes.data || []);
      }
    } catch (err: any) {
      if (err.response?.status !== 404) {
         setError('Gagal memuat data registrasi.');
      } else {
         setError('Profil belum lengkap. Pastikan data akun Anda tersinkronisasi.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProfileAndData();
    }
  }, [user]);

  const fetchKelas = async () => {
    try {
      const res = await api.get('/kelas');
      const kelasData = res.data.content || res.data || [];
      setKelasList(kelasData);
      if (kelasData.length > 0) setSelectedKelasId(kelasData[0].id);
      setShowDaftarModal(true);
    } catch {
      alert('Gagal memuat daftar kelas');
    }
  };

  const handleDaftarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mhsId || !selectedKelasId) return;
    try {
      await api.post('/registrasi-mk', {
        mahasiswaId: mhsId,
        kelasId: Number(selectedKelasId),
      });
      setShowDaftarModal(false);
      fetchProfileAndData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal mendaftar kelas.');
    }
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await api.patch(`/registrasi-mk/${id}/status?status=${status}`);
      fetchProfileAndData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal mengubah status.');
    }
  };

  const handleSaveNilai = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReg) return;
    try {
      await api.patch(`/registrasi-mk/${selectedReg.id}/nilai?nilai=${inputNilai}`);
      setShowNilaiModal(false);
      fetchProfileAndData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menyimpan nilai.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin membatalkan/menghapus registrasi ini?')) return;
    try {
      await api.delete(`/registrasi-mk/${id}`);
      fetchProfileAndData();
    } catch {
      alert('Gagal menghapus registrasi.');
    }
  };

  if (loading) {
    return <div className="loading-page"><div className="spinner" /></div>;
  }

  return (
    <div>
      <div className="card-header">
        <h1 className="card-title" style={{ fontSize: '20px' }}>
          {isMahasiswa ? "📝 Registrasi Mata Kuliah" : isDosen ? "👥 Mahasiswa & Input Nilai" : "📝 Semua Registrasi MK"}
        </h1>
        {isMahasiswa && mhsId && (
          <button className="btn btn-primary" onClick={fetchKelas}>
            + Daftar Kelas Baru
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                {/* Admin/Dosen needs to see Mahasiswa info */}
                {!isMahasiswa && <th>Mahasiswa</th>}
                <th>Mata Kuliah / Kelas</th>
                <th>Dosen</th>
                <th>Semester</th>
                <th>Status</th>
                <th>Nilai</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={!isMahasiswa ? 7 : 6}>
                    <div className="empty-state">
                      <div className="empty-state-icon">📝</div>
                      <div className="empty-state-text">Belum ada data registrasi.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((r) => (
                  <tr key={r.id}>
                    {!isMahasiswa && (
                      <td>
                        <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{r.mahasiswa?.nama}</div>
                        <div className="text-muted" style={{ fontSize: '11px' }}>{r.mahasiswa?.nim}</div>
                      </td>
                    )}
                    <td>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{r.kelas?.mataKuliah?.namaMk}</div>
                      <div className="text-muted" style={{ fontSize: '11px' }}>{r.kelas?.namaKelas} • {r.kelas?.mataKuliah?.sks} SKS</div>
                    </td>
                    <td>{r.kelas?.dosen?.nama}</td>
                    <td><span className="badge badge-accent">Sem {r.kelas?.semester}</span></td>
                    <td>
                      <span className={`badge ${r.status === 'APPROVED' ? 'badge-success' : r.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td>
                      {r.nilai ? (
                        <span className="badge badge-info">{r.nilai}</span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {isMahasiswa && r.status === 'PENDING' && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>Batalkan</button>
                        )}
                        {(isAdmin || isDosen) && r.status === 'PENDING' && (
                          <>
                            <button className="btn btn-success btn-sm" onClick={() => handleUpdateStatus(r.id, 'APPROVED')}>Terima</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleUpdateStatus(r.id, 'REJECTED')}>Tolak</button>
                          </>
                        )}
                        {(isAdmin || isDosen) && r.status === 'APPROVED' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => { setSelectedReg(r); setInputNilai(r.nilai || 'A'); setShowNilaiModal(true); }}>
                            Input Nilai
                          </button>
                        )}
                        {isAdmin && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>Hapus</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showDaftarModal && (
        <div className="modal-overlay" onClick={() => setShowDaftarModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Daftar Kelas</h3>
              <button className="modal-close" onClick={() => setShowDaftarModal(false)}>×</button>
            </div>
            <form onSubmit={handleDaftarSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Pilih Kelas</label>
                  <select
                    className="form-select"
                    value={selectedKelasId}
                    onChange={(e) => setSelectedKelasId(Number(e.target.value))}
                    required
                  >
                    <option value="" disabled>-- Pilih Kelas --</option>
                    {kelasList.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.mataKuliah?.namaMk} ({k.namaKelas}) - Sem {k.semester} - Dosen: {k.dosen?.nama}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDaftarModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={!selectedKelasId}>Daftar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showNilaiModal && (
        <div className="modal-overlay" onClick={() => setShowNilaiModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Input Nilai</h3>
              <button className="modal-close" onClick={() => setShowNilaiModal(false)}>×</button>
            </div>
            <form onSubmit={handleSaveNilai}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Mahasiswa</label>
                  <input className="form-input" disabled value={`${selectedReg?.mahasiswa?.nama} (${selectedReg?.mahasiswa?.nim})`} />
                </div>
                <div className="form-group">
                  <label className="form-label">Mata Kuliah</label>
                  <input className="form-input" disabled value={`${selectedReg?.kelas?.mataKuliah?.namaMk} - Kelas ${selectedReg?.kelas?.namaKelas}`} />
                </div>
                <div className="form-group">
                  <label className="form-label">Nilai</label>
                  <select
                    className="form-select"
                    value={inputNilai}
                    onChange={(e) => setInputNilai(e.target.value)}
                    required
                  >
                    <option value="A">A (4.0)</option>
                    <option value="AB">AB (3.5)</option>
                    <option value="B">B (3.0)</option>
                    <option value="BC">BC (2.5)</option>
                    <option value="C">C (2.0)</option>
                    <option value="D">D (1.0)</option>
                    <option value="E">E (0.0)</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowNilaiModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary">Simpan Nilai</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
