import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

interface MataKuliah {
  id: number;
  kodeMk: string;
  namaMk: string;
  sks: number;
  prasyarat?: MataKuliah[];
}

const emptyForm = { kodeMk: '', namaMk: '', sks: 3, prasyaratIds: [] as number[] };

export default function MataKuliahPage() {
  const { isAdmin } = useAuth();
  const [data, setData] = useState<MataKuliah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<MataKuliah | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/mata-kuliah');
      setData(res.data.content || res.data || []);
    } catch {
      setError('Gagal memuat data mata kuliah.');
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

  const openEdit = (mk: MataKuliah) => {
    setEditing(mk);
    setForm({
      kodeMk: mk.kodeMk,
      namaMk: mk.namaMk,
      sks: mk.sks,
      prasyaratIds: mk.prasyarat?.map((p) => p.id) || [],
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, sks: Number(form.sks) };
      if (editing) {
        await api.put(`/mata-kuliah/${editing.id}`, payload);
      } else {
        await api.post('/mata-kuliah', payload);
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
      await api.delete(`/mata-kuliah/${id}`);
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
        <h1 className="card-title" style={{ fontSize: '20px' }}>📚 Mata Kuliah</h1>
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
                <th>Kode MK</th>
                <th>Nama MK</th>
                <th>SKS</th>
                <th>Prasyarat</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 5 : 4}>
                    <div className="empty-state">
                      <div className="empty-state-icon">📚</div>
                      <div className="empty-state-text">Belum ada data mata kuliah.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((mk) => (
                  <tr key={mk.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{mk.kodeMk}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{mk.namaMk}</td>
                    <td><span className="badge badge-info">{mk.sks} SKS</span></td>
                    <td>
                      {mk.prasyarat && mk.prasyarat.length > 0 ? (
                        mk.prasyarat.map((p) => (
                          <span key={p.id} className="badge badge-warning" style={{ marginRight: '4px' }}>
                            {p.kodeMk}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(mk)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(mk.id)}>Hapus</button>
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
              <h3 className="modal-title">{editing ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Kode MK</label>
                    <input className="form-input" value={form.kodeMk} onChange={(e) => setForm({ ...form, kodeMk: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">SKS</label>
                    <input className="form-input" type="number" value={form.sks} onChange={(e) => setForm({ ...form, sks: Number(e.target.value) })} required min={1} max={6} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Nama MK</label>
                  <input className="form-input" value={form.namaMk} onChange={(e) => setForm({ ...form, namaMk: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Prasyarat (pilih mata kuliah)</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                    {data
                      .filter((mk) => mk.id !== editing?.id)
                      .map((mk) => (
                        <label
                          key={mk.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 10px',
                            background: form.prasyaratIds.includes(mk.id) ? 'var(--accent-muted)' : 'var(--bg-glass)',
                            borderRadius: '6px',
                            fontSize: '12px',
                            cursor: 'pointer',
                            border: form.prasyaratIds.includes(mk.id) ? '1px solid var(--accent)' : '1px solid var(--border)',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={form.prasyaratIds.includes(mk.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setForm({ ...form, prasyaratIds: [...form.prasyaratIds, mk.id] });
                              } else {
                                setForm({ ...form, prasyaratIds: form.prasyaratIds.filter((id) => id !== mk.id) });
                              }
                            }}
                            style={{ display: 'none' }}
                          />
                          {mk.kodeMk}
                        </label>
                      ))}
                    {data.filter((mk) => mk.id !== editing?.id).length === 0 && (
                      <span className="text-muted" style={{ fontSize: '12px' }}>Belum ada mata kuliah lain.</span>
                    )}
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
