import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Trash2 } from 'lucide-react';

interface Kelas {
  id: number;
  namaKelas: string;
  kapasitas: number;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  ruangan: string;
  mataKuliah: { kodeMk: string; namaMk: string };
  dosen: { nama: string };
  semesterEntity: { namaSemester: string; status: string } | null;
}

const KelasManagement: React.FC = () => {
  const [kelas, setKelas] = useState<Kelas[]>([]);
  const [mkList, setMkList] = useState<any[]>([]);
  const [dosenList, setDosenList] = useState<any[]>([]);
  const [semesterList, setSemesterList] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({ 
    namaKelas: '', kapasitas: 30, 
    mataKuliahId: '', dosenId: '', semesterId: '', hari: 'SENIN', jamMulai: '08:00', jamSelesai: '10:00', ruangan: '' 
  });

  const fetchData = async () => {
    try {
      const [resKelas, resMk, resDosen, resSem] = await Promise.all([
        api.get('/kelas'),
        api.get('/mata-kuliah'),
        api.get('/dosen'),
        api.get('/semester')
      ]);
      setKelas(resKelas.data);
      setMkList(resMk.data);
      setDosenList(resDosen.data);
      setSemesterList(resSem.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ 
      namaKelas: '', kapasitas: 30, 
      mataKuliahId: '', dosenId: '', semesterId: '', hari: 'SENIN', jamMulai: '08:00', jamSelesai: '10:00', ruangan: '' 
    });
    setShowModal(true);
  };

  const openEditModal = (k: Kelas) => {
    setIsEditing(true);
    setEditId(k.id);
    setFormData({
      namaKelas: k.namaKelas,
      kapasitas: k.kapasitas,
      mataKuliahId: k.mataKuliah?.kodeMk ? mkList.find(m => m.kodeMk === k.mataKuliah.kodeMk)?.id || '' : '',
      dosenId: k.dosen?.nama ? dosenList.find(d => d.nama === k.dosen.nama)?.id || '' : '',
      semesterId: k.semesterEntity ? k.semesterEntity.namaSemester ? semesterList.find(s => s.namaSemester === k.semesterEntity?.namaSemester)?.id || '' : '' : '',
      hari: k.hari || 'SENIN',
      jamMulai: k.jamMulai || '08:00',
      jamSelesai: k.jamSelesai || '10:00',
      ruangan: k.ruangan || ''
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        mataKuliahId: parseInt(formData.mataKuliahId),
        dosenId: parseInt(formData.dosenId),
        semesterId: formData.semesterId ? parseInt(formData.semesterId) : null
      };
      
      if (isEditing && editId) {
        await api.put(`/kelas/${editId}`, payload);
      } else {
        await api.post('/kelas', payload);
      }
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving kelas');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Yakin ingin menghapus kelas ini?')) return;
    try {
      await api.delete(`/kelas/${id}`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting kelas');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Manajemen Kelas</h2>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Tambah Kelas
        </button>
      </div>

      <div className="glass-card table-container">
        {loading ? <p>Loading...</p> : (
          <table>
            <thead>
              <tr>
                <th>Kelas</th>
                <th>Mata Kuliah</th>
                <th>Dosen</th>
                <th>Semester</th>
                <th>Jadwal & Ruangan</th>
                <th>Kapasitas</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {kelas.map((k) => (
                <tr key={k.id}>
                  <td style={{ fontWeight: 600 }}>{k.namaKelas}</td>
                  <td>{k.mataKuliah?.kodeMk} - {k.mataKuliah?.namaMk}</td>
                  <td>{k.dosen?.nama}</td>
                  <td>
                    {k.semesterEntity ? (
                      <span className={`badge ${k.semesterEntity.status}`}>{k.semesterEntity.namaSemester}</span>
                    ) : '-'}
                  </td>
                  <td>{k.hari ? `${k.hari}, ${k.jamMulai}-${k.jamSelesai} (${k.ruangan})` : '-'}</td>
                  <td>{k.kapasitas}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn" style={{ padding: '0.25rem 0.5rem', background: '#fef3c7', color: '#d97706' }} onClick={() => openEditModal(k)}>
                        Edit
                      </button>
                      <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(k.id)}>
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
          <div className="glass-card" style={{ width: '100%', maxWidth: '600px', background: 'white', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? 'Edit Kelas' : 'Tambah Kelas'}</h3>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>Nama Kelas</label>
                  <input required className="input-field" value={formData.namaKelas} onChange={e => setFormData({...formData, namaKelas: e.target.value})} placeholder="e.g. IF101-A" />
                </div>
                <div className="input-group">
                  <label>Kapasitas</label>
                  <input required type="number" className="input-field" value={formData.kapasitas} onChange={e => setFormData({...formData, kapasitas: parseInt(e.target.value)})} />
                </div>
                <div className="input-group">
                  <label>Mata Kuliah</label>
                  <select required className="input-field" value={formData.mataKuliahId} onChange={e => setFormData({...formData, mataKuliahId: e.target.value})}>
                    <option value="">Pilih MK</option>
                    {mkList.map(mk => <option key={mk.id} value={mk.id}>{mk.kodeMk} - {mk.namaMk}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label>Dosen</label>
                  <select required className="input-field" value={formData.dosenId} onChange={e => setFormData({...formData, dosenId: e.target.value})}>
                    <option value="">Pilih Dosen</option>
                    {dosenList.map(d => <option key={d.id} value={d.id}>{d.nama}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label>Semester (Periode)</label>
                  <select required className="input-field" value={formData.semesterId} onChange={e => setFormData({...formData, semesterId: e.target.value})}>
                    <option value="">Pilih Semester</option>
                    {semesterList.map(s => <option key={s.id} value={s.id}>{s.namaSemester} ({s.status})</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label>Hari</label>
                  <select required className="input-field" value={formData.hari} onChange={e => setFormData({...formData, hari: e.target.value})}>
                    <option value="SENIN">Senin</option><option value="SELASA">Selasa</option><option value="RABU">Rabu</option>
                    <option value="KAMIS">Kamis</option><option value="JUMAT">Jumat</option><option value="SABTU">Sabtu</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Jam Mulai</label>
                  <input required type="time" className="input-field" value={formData.jamMulai} onChange={e => setFormData({...formData, jamMulai: e.target.value})} />
                </div>
                <div className="input-group">
                  <label>Jam Selesai</label>
                  <input required type="time" className="input-field" value={formData.jamSelesai} onChange={e => setFormData({...formData, jamSelesai: e.target.value})} />
                </div>
                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Ruangan</label>
                  <input required className="input-field" value={formData.ruangan} onChange={e => setFormData({...formData, ruangan: e.target.value})} />
                </div>
              </div>
              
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

export default KelasManagement;
