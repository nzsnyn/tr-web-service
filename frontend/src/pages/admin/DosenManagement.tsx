import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Trash2 } from 'lucide-react';

interface Dosen {
  id: number;
  nidn: string;
  nama: string;
  spesialisasi: string;
}

const DosenManagement: React.FC = () => {
  const [dosens, setDosens] = useState<Dosen[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({ nidn: '', nama: '', spesialisasi: '', userId: '' });

  const fetchDosen = async () => {
    try {
      const res = await api.get('/dosen');
      setDosens(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDosen();
  }, []);

  const openCreateModal = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ nidn: '', nama: '', spesialisasi: '', userId: '' });
    setShowModal(true);
  };

  const openEditModal = (dosen: Dosen) => {
    setIsEditing(true);
    setEditId(dosen.id);
    setFormData({ nidn: dosen.nidn, nama: dosen.nama, spesialisasi: dosen.spesialisasi, userId: '' });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing && editId) {
        const payload = { nidn: formData.nidn, nama: formData.nama, spesialisasi: formData.spesialisasi };
        await api.put(`/dosen/${editId}`, payload);
      } else {
        await api.post('/dosen', { ...formData, userId: parseInt(formData.userId) });
      }
      setShowModal(false);
      fetchDosen();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving dosen');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Yakin ingin menghapus?')) return;
    try {
      await api.delete(`/dosen/${id}`);
      fetchDosen();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting dosen');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Data Dosen</h2>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Tambah Dosen
        </button>
      </div>

      <div className="glass-card table-container">
        {loading ? <p>Loading...</p> : (
          <table>
            <thead>
              <tr>
                <th>NIDN</th>
                <th>Nama</th>
                <th>Spesialisasi</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {dosens.map((dosen) => (
                <tr key={dosen.id}>
                  <td style={{ fontWeight: 600 }}>{dosen.nidn}</td>
                  <td>{dosen.nama}</td>
                  <td>{dosen.spesialisasi}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn" style={{ padding: '0.25rem 0.5rem', background: '#fef3c7', color: '#d97706' }} onClick={() => openEditModal(dosen)}>
                        Edit
                      </button>
                      <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(dosen.id)}>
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

      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', background: 'white' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? 'Edit Dosen' : 'Tambah Dosen'}</h3>
            <form onSubmit={handleSave}>
              <div className="input-group">
                <label>NIDN</label>
                <input required className="input-field" value={formData.nidn} onChange={e => setFormData({...formData, nidn: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Nama</label>
                <input required className="input-field" value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Spesialisasi</label>
                <input required className="input-field" value={formData.spesialisasi} onChange={e => setFormData({...formData, spesialisasi: e.target.value})} />
              </div>
              {!isEditing && (
                <div className="input-group">
                  <label>User ID (Terkait login)</label>
                  <input required type="number" className="input-field" value={formData.userId} onChange={e => setFormData({...formData, userId: e.target.value})} />
                </div>
              )}
              
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn" onClick={() => setShowModal(false)} style={{ flex: 1, border: '1px solid #ccc' }}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DosenManagement;
