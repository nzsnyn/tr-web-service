import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Trash2, Edit } from 'lucide-react';

interface MataKuliah {
  id: number;
  kodeMk: string;
  namaMk: string;
  sks: number;
  prasyarat: MataKuliah[];
}

const MataKuliahManagement: React.FC = () => {
  const [mataKuliah, setMataKuliah] = useState<MataKuliah[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPrasyaratModal, setShowPrasyaratModal] = useState(false);
  const [selectedMk, setSelectedMk] = useState<MataKuliah | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({ kodeMk: '', namaMk: '', sks: 3 });
  const [selectedPrasyaratIds, setSelectedPrasyaratIds] = useState<number[]>([]);

  const fetchMataKuliah = async () => {
    try {
      const res = await api.get('/mata-kuliah');
      setMataKuliah(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMataKuliah();
  }, []);

  const openCreateModal = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ kodeMk: '', namaMk: '', sks: 3 });
    setShowModal(true);
  };

  const openEditModal = (mk: MataKuliah) => {
    setIsEditing(true);
    setEditId(mk.id);
    setFormData({ kodeMk: mk.kodeMk, namaMk: mk.namaMk, sks: mk.sks });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing && editId) {
        await api.put(`/mata-kuliah/${editId}`, formData);
      } else {
        await api.post('/mata-kuliah', formData);
      }
      setShowModal(false);
      fetchMataKuliah();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving mata kuliah');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Yakin ingin menghapus?')) return;
    try {
      await api.delete(`/mata-kuliah/${id}`);
      fetchMataKuliah();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting mata kuliah');
    }
  };

  const handleSavePrasyarat = async () => {
    if (!selectedMk) return;
    try {
      await api.put(`/mata-kuliah/${selectedMk.id}/prasyarat`, selectedPrasyaratIds);
      setShowPrasyaratModal(false);
      fetchMataKuliah();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving prasyarat');
    }
  };

  const openPrasyaratModal = (mk: MataKuliah) => {
    setSelectedMk(mk);
    setSelectedPrasyaratIds(mk.prasyarat.map(p => p.id));
    setShowPrasyaratModal(true);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Mata Kuliah</h2>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Tambah MK
        </button>
      </div>

      <div className="glass-card table-container">
        {loading ? <p>Loading...</p> : (
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Mata Kuliah</th>
                <th>SKS</th>
                <th>Prasyarat</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {mataKuliah.map((mk) => (
                <tr key={mk.id}>
                  <td style={{ fontWeight: 600 }}>{mk.kodeMk}</td>
                  <td>{mk.namaMk}</td>
                  <td>{mk.sks}</td>
                  <td>
                    {mk.prasyarat.length > 0 ? (
                      mk.prasyarat.map(p => <span key={p.id} className="badge PRE_SEMESTER" style={{marginRight:'4px'}}>{p.kodeMk}</span>)
                    ) : (
                      <span style={{color: 'var(--text-muted)'}}>-</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn" style={{ padding: '0.25rem 0.5rem', background: '#e0e7ff', color: 'var(--primary-color)' }} onClick={() => openPrasyaratModal(mk)}>
                        Set Prasyarat
                      </button>
                      <button className="btn" style={{ padding: '0.25rem 0.5rem', background: '#fef3c7', color: '#d97706' }} onClick={() => openEditModal(mk)}>
                        <Edit size={16} />
                      </button>
                      <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(mk.id)}>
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
            <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah'}</h3>
            <form onSubmit={handleSave}>
              <div className="input-group">
                <label>Kode MK</label>
                <input required className="input-field" value={formData.kodeMk} onChange={e => setFormData({...formData, kodeMk: e.target.value})} placeholder="e.g. IF101" />
              </div>
              <div className="input-group">
                <label>Nama MK</label>
                <input required className="input-field" value={formData.namaMk} onChange={e => setFormData({...formData, namaMk: e.target.value})} placeholder="e.g. Algoritma Dasar" />
              </div>
              <div className="input-group">
                <label>SKS</label>
                <input required type="number" min="1" max="6" className="input-field" value={formData.sks} onChange={e => setFormData({...formData, sks: parseInt(e.target.value)})} />
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn" onClick={() => setShowModal(false)} style={{ flex: 1, border: '1px solid #ccc' }}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPrasyaratModal && selectedMk && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', background: 'white' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Set Prasyarat: {selectedMk.namaMk}</h3>
            <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '1rem' }}>
              {mataKuliah.filter(m => m.id !== selectedMk.id).map(mk => (
                <label key={mk.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderBottom: '1px solid #f3f4f6' }}>
                  <input 
                    type="checkbox" 
                    checked={selectedPrasyaratIds.includes(mk.id)}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedPrasyaratIds([...selectedPrasyaratIds, mk.id]);
                      else setSelectedPrasyaratIds(selectedPrasyaratIds.filter(id => id !== mk.id));
                    }}
                  />
                  <span>{mk.kodeMk} - {mk.namaMk}</span>
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="button" className="btn" onClick={() => setShowPrasyaratModal(false)} style={{ flex: 1, border: '1px solid #ccc' }}>Batal</button>
              <button type="button" className="btn btn-primary" onClick={handleSavePrasyarat} style={{ flex: 1 }}>Simpan Prasyarat</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MataKuliahManagement;
