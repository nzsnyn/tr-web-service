import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Kelas {
  id: number;
  namaKelas: string;
  semester: number;
  tahunAjaran: string;
  kapasitas: number;
  mataKuliah: { id: number; namaMk: string; kodeMk: string };
  dosen: { id: number; nama: string };
  hari?: string;
  jamMulai?: string;
  jamSelesai?: string;
  ruangan?: string;
}

const emptyForm = {
  namaKelas: '',
  semester: 1,
  tahunAjaran: '2024/2025',
  kapasitas: 40,
  mataKuliahId: 0,
  dosenId: 0,
  hari: '',
  jamMulai: '',
  jamSelesai: '',
  ruangan: '',
};

export default function KelasPage() {
  const { isAdmin } = useAuth();
  const [data, setData] = useState<Kelas[]>([]);
  const [mataKuliahList, setMataKuliahList] = useState<any[]>([]);
  const [dosenList, setDosenList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Kelas | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resKelas, resMk, resDosen] = await Promise.all([
        api.get('/kelas'),
        api.get('/mata-kuliah'),
        api.get('/dosen'),
      ]);
      const kelasData = resKelas.data.content || resKelas.data || [];
      const mkData = resMk.data.content || resMk.data || [];
      const dosenData = resDosen.data.content || resDosen.data || [];
      
      setData(kelasData);
      setMataKuliahList(mkData);
      setDosenList(dosenData);
      
      if (mkData.length > 0) emptyForm.mataKuliahId = mkData[0].id;
      if (dosenData.length > 0) emptyForm.dosenId = dosenData[0].id;
    } catch {
      setError('Gagal memuat data kelas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (k: Kelas) => {
    setEditing(k);
    setForm({
      namaKelas: k.namaKelas,
      semester: k.semester,
      tahunAjaran: k.tahunAjaran,
      kapasitas: k.kapasitas,
      mataKuliahId: k.mataKuliah?.id || 0,
      dosenId: k.dosen?.id || 0,
      hari: k.hari || '',
      jamMulai: k.jamMulai || '',
      jamSelesai: k.jamSelesai || '',
      ruangan: k.ruangan || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const payload: any = {
        namaKelas: form.namaKelas,
        semester: Number(form.semester),
        tahunAjaran: form.tahunAjaran,
        kapasitas: Number(form.kapasitas),
        mataKuliahId: Number(form.mataKuliahId),
        dosenId: Number(form.dosenId),
      };
      if (form.hari) payload.hari = form.hari;
      if (form.jamMulai) payload.jamMulai = form.jamMulai + ':00'; // backend expects LocalTime HH:mm:ss if input is HH:mm
      if (form.jamSelesai) payload.jamSelesai = form.jamSelesai + ':00';
      if (form.ruangan) payload.ruangan = form.ruangan;

      if (editing) {
        await api.put(`/kelas/${editing.id}`, payload);
      } else {
        await api.post('/kelas', payload);
      }
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menyimpan data.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus?')) return;
    try {
      await api.delete(`/kelas/${id}`);
      fetchData();
    } catch {
      setError('Gagal menghapus data.');
    }
  };

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <div className="card-header">
        <h1 className="card-title" style={{ fontSize: '20px' }}>🏫 Kelas</h1>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openCreate}>
            + Tambah
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Nama Kelas</th>
                <th>Mata Kuliah</th>
                <th>Dosen</th>
                <th>Semester / Tahun</th>
                <th>Jadwal / Ruang</th>
                <th>Kapasitas</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6}>
                    <div className="empty-state">
                      <div className="empty-state-icon">🏫</div>
                      <div className="empty-state-text">Belum ada data kelas.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((k) => (
                  <tr key={k.id}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                      {k.namaKelas}
                    </td>
                    <td>
                      <div>{k.mataKuliah?.namaMk}</div>
                      <div className="text-muted" style={{ fontSize: '11px' }}>
                        {k.mataKuliah?.kodeMk}
                      </div>
                    </td>
                    <td>{k.dosen?.nama}</td>
                    <td>
                      <span className="badge badge-accent">
                        Sem {k.semester}
                      </span>
                      <div className="text-muted mt-1" style={{ fontSize: '11px' }}>
                        {k.tahunAjaran}
                      </div>
                    </td>
                    <td>
                      {k.hari ? (
                        <>
                          <div>
                            {k.hari} {k.jamMulai?.substring(0, 5)} -{' '}
                            {k.jamSelesai?.substring(0, 5)}
                          </div>
                          <div className="text-muted" style={{ fontSize: '11px' }}>
                            {k.ruangan}
                          </div>
                        </>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>{k.kapasitas}</td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEdit(k)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(k.id)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editing ? 'Edit Kelas' : 'Tambah Kelas'}
              </h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Nama Kelas</label>
                    <input
                      className="form-input"
                      value={form.namaKelas}
                      onChange={(e) => setForm({ ...form, namaKelas: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Kapasitas</label>
                    <input
                      className="form-input"
                      type="number"
                      value={form.kapasitas}
                      onChange={(e) => setForm({ ...form, kapasitas: Number(e.target.value) })}
                      required
                      min={1}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Mata Kuliah</label>
                    <select
                      className="form-select"
                      value={form.mataKuliahId}
                      onChange={(e) => setForm({ ...form, mataKuliahId: Number(e.target.value) })}
                      required
                    >
                      {mataKuliahList.map((mk) => (
                        <option key={mk.id} value={mk.id}>
                          {mk.kodeMk} - {mk.namaMk}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Dosen Pengajar</label>
                    <select
                      className="form-select"
                      value={form.dosenId}
                      onChange={(e) => setForm({ ...form, dosenId: Number(e.target.value) })}
                      required
                    >
                      {dosenList.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Semester</label>
                    <input
                      className="form-input"
                      type="number"
                      value={form.semester}
                      onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
                      required
                      min={1}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Tahun Ajaran</label>
                    <input
                      className="form-input"
                      placeholder="2024/2025"
                      value={form.tahunAjaran}
                      onChange={(e) => setForm({ ...form, tahunAjaran: e.target.value })}
                      required
                      pattern="\d{4}/\d{4}"
                      title="Format: YYYY/YYYY"
                    />
                  </div>
                </div>

                <hr style={{ borderColor: 'var(--border)', margin: '16px 0' }} />

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Hari (Opsional)</label>
                    <select
                      className="form-select"
                      value={form.hari}
                      onChange={(e) => setForm({ ...form, hari: e.target.value })}
                    >
                      <option value="">-- Pilih Hari --</option>
                      <option value="SENIN">Senin</option>
                      <option value="SELASA">Selasa</option>
                      <option value="RABU">Rabu</option>
                      <option value="KAMIS">Kamis</option>
                      <option value="JUMAT">Jumat</option>
                      <option value="SABTU">Sabtu</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ruangan (Opsional)</label>
                    <input
                      className="form-input"
                      value={form.ruangan}
                      onChange={(e) => setForm({ ...form, ruangan: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Jam Mulai (Opsional)</label>
                    <input
                      className="form-input"
                      type="time"
                      value={form.jamMulai?.substring(0, 5)}
                      onChange={(e) => setForm({ ...form, jamMulai: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Jam Selesai (Opsional)</label>
                    <input
                      className="form-input"
                      type="time"
                      value={form.jamSelesai?.substring(0, 5)}
                      onChange={(e) => setForm({ ...form, jamSelesai: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
