import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Mahasiswa {
  id: number;
  nim: string;
  nama: string;
  jurusan: string;
  angkatan: number;
}

const emptyForm = { nim: '', nama: '', jurusan: '', angkatan: new Date().getFullYear() };

export default function MahasiswaPage() {
  const { isAdmin } = useAuth();
  const [data, setData] = useState<Mahasiswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Mahasiswa | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/mahasiswa');
      setData(res.data.content || res.data || []);
    } catch {
      setError('Gagal memuat data mahasiswa.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (m: Mahasiswa) => {
    setEditing(m);
    setForm({ nim: m.nim, nama: m.nama, jurusan: m.jurusan, angkatan: m.angkatan });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/mahasiswa/${editing.id}`, { ...form, angkatan: Number(form.angkatan) });
      } else {
        await api.post('/mahasiswa', { ...form, angkatan: Number(form.angkatan) });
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
      await api.delete(`/mahasiswa/${id}`);
      fetchData();
    } catch {
      setError('Gagal menghapus data.');
    }
  };

  if (loading) {
    return <div className="loading-page"><div className="spinner" /></div>;
  }

  return (
    <div>
      <div className="card-header">
        <h1 className="card-title" style={{ fontSize: '20px' }}>🎓 Mahasiswa</h1>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openCreate}>+ Tambah</button>
        )}
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>NIM</th>
                <th>Nama</th>
                <th>Jurusan</th>
                <th>Angkatan</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 5 : 4}>
                    <div className="empty-state">
                      <div className="empty-state-icon">🎓</div>
                      <div className="empty-state-text">Belum ada data mahasiswa.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((m) => (
                  <tr key={m.id}>
                    <td style={{ fontFamily: 'monospace' }}>{m.nim}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{m.nama}</td>
                    <td>{m.jurusan}</td>
                    <td><span className="badge badge-accent">{m.angkatan}</span></td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(m)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m.id)}>Hapus</button>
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
              <h3 className="modal-title">{editing ? 'Edit Mahasiswa' : 'Tambah Mahasiswa'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">NIM</label>
                  <input className="form-input" value={form.nim} onChange={(e) => setForm({ ...form, nim: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Nama</label>
                  <input className="form-input" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Jurusan</label>
                    <input className="form-input" value={form.jurusan} onChange={(e) => setForm({ ...form, jurusan: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Angkatan</label>
                    <input className="form-input" type="number" value={form.angkatan} onChange={(e) => setForm({ ...form, angkatan: Number(e.target.value) })} required min={2000} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
