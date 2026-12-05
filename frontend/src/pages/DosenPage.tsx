import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Dosen {
  id: number;
  nidn: string;
  nama: string;
  spesialisasi: string;
}

const emptyForm = { nidn: '', nama: '', spesialisasi: '' };

export default function DosenPage() {
  const { isAdmin } = useAuth();
  const [data, setData] = useState<Dosen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Dosen | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dosen');
      setData(res.data.content || res.data || []);
    } catch {
      setError('Gagal memuat data dosen.');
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

  const openEdit = (d: Dosen) => {
    setEditing(d);
    setForm({ nidn: d.nidn, nama: d.nama, spesialisasi: d.spesialisasi || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/dosen/${editing.id}`, form);
      } else {
        await api.post('/dosen', form);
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
      await api.delete(`/dosen/${id}`);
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
        <h1 className="card-title" style={{ fontSize: '20px' }}>👨‍🏫 Dosen</h1>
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
                <th>NIDN</th>
                <th>Nama</th>
                <th>Spesialisasi</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 4 : 3}>
                    <div className="empty-state">
                      <div className="empty-state-icon">👨‍🏫</div>
                      <div className="empty-state-text">Belum ada data dosen.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((d) => (
                  <tr key={d.id}>
                    <td style={{ fontFamily: 'monospace' }}>{d.nidn}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{d.nama}</td>
                    <td>{d.spesialisasi || <span className="text-muted">-</span>}</td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(d)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>Hapus</button>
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
              <h3 className="modal-title">{editing ? 'Edit Dosen' : 'Tambah Dosen'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">NIDN</label>
                  <input className="form-input" value={form.nidn} onChange={(e) => setForm({ ...form, nidn: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Nama</label>
                  <input className="form-input" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Spesialisasi</label>
                  <input className="form-input" value={form.spesialisasi} onChange={(e) => setForm({ ...form, spesialisasi: e.target.value })} placeholder="Opsional" />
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
