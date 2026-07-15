import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Trash2 } from 'lucide-react';

interface Mahasiswa {
  id: number;
  nim: string;
  nama: string;
  jurusan: string;
  angkatan: number;
}

const MahasiswaManagement: React.FC = () => {
  const [mahasiswas, setMahasiswas] = useState<Mahasiswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({ nim: '', nama: '', jurusan: '', angkatan: new Date().getFullYear(), userId: '' });

  const fetchMahasiswa = async () => {
    try {
      const res = await api.get('/mahasiswa');
      setMahasiswas(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMahasiswa();
  }, []);

  const openCreateModal = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ nim: '', nama: '', jurusan: '', angkatan: new Date().getFullYear(), userId: '' });
    setShowModal(true);
  };

  const openEditModal = (mhs: Mahasiswa) => {
    setIsEditing(true);
    setEditId(mhs.id);
    // User ID is not returned in the standard MHS list without expanding, so we might need to leave it or fetch it.
    // For now we just allow editing the other fields.
    setFormData({ nim: mhs.nim, nama: mhs.nama, jurusan: mhs.jurusan, angkatan: mhs.angkatan, userId: '' });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing && editId) {
        // Exclude userId if empty for update, or handle it as required by API
        const payload = { nim: formData.nim, nama: formData.nama, jurusan: formData.jurusan, angkatan: formData.angkatan };
        await api.put(`/mahasiswa/${editId}`, payload);
      } else {
        await api.post('/mahasiswa', { ...formData, userId: parseInt(formData.userId) });
      }
      setShowModal(false);
      fetchMahasiswa();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving mahasiswa');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Yakin ingin menghapus?')) return;
    try {
      await api.delete(`/mahasiswa/${id}`);
      fetchMahasiswa();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting mahasiswa');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Data Mahasiswa</h2>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Tambah Mahasiswa
        </button>
      </div>

      <div className="glass-card table-container">
        {loading ? <p>Loading...</p> : (
          <table>
            <thead>
              <tr>
                <th>NIM</th>
                <th>Nama</th>
                <th>Jurusan</th>
                <th>Angkatan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {mahasiswas.map((mhs) => (
                <tr key={mhs.id}>
                  <td style={{ fontWeight: 600 }}>{mhs.nim}</td>
                  <td>{mhs.nama}</td>
                  <td>{mhs.jurusan}</td>
                  <td>{mhs.angkatan}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn" style={{ padding: '0.25rem 0.5rem', background: '#fef3c7', color: '#d97706' }} onClick={() => openEditModal(mhs)}>
                        Edit
                      </button>
                      <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(mhs.id)}>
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
            <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? 'Edit Mahasiswa' : 'Tambah Mahasiswa'}</h3>
            <form onSubmit={handleSave}>
              <div className="input-group">
                <label>NIM</label>
                <input required className="input-field" value={formData.nim} onChange={e => setFormData({...formData, nim: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Nama</label>
                <input required className="input-field" value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Jurusan</label>
                <input required className="input-field" value={formData.jurusan} onChange={e => setFormData({...formData, jurusan: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Angkatan</label>
                <input required type="number" className="input-field" value={formData.angkatan} onChange={e => setFormData({...formData, angkatan: parseInt(e.target.value)})} />
              </div>
              
              {!isEditing && (
                <div className="input-group">
                  <label>User ID (Terkait dengan sistem login)</label>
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

export default MahasiswaManagement;
