import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, ArrowRight } from 'lucide-react';

interface Semester {
  id: number;
  namaSemester: string;
  tahunAjaran: string;
  semesterKe: number;
  status: 'PRE_SEMESTER' | 'AKTIF' | 'POST_SEMESTER' | 'SELESAI';
  tanggalMulai: string;
  tanggalSelesai: string;
}

const SemesterManagement: React.FC = () => {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  
  const [formData, setFormData] = useState({
    namaSemester: '',
    tahunAjaran: '',
    semesterKe: 1,
    tanggalMulai: '',
    tanggalSelesai: ''
  });

  const fetchSemesters = async () => {
    try {
      const res = await api.get('/semester');
      setSemesters(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSemesters();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/semester', formData);
      setShowModal(false);
      fetchSemesters();
      setFormData({ namaSemester: '', tahunAjaran: '', semesterKe: 1, tanggalMulai: '', tanggalSelesai: '' });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error creating semester');
    }
  };

  const handleTransition = async (id: number, nextStatus: string) => {
    if (!window.confirm(`Yakin ingin mengubah status ke ${nextStatus}?`)) return;
    try {
      await api.patch(`/semester/${id}/transisi`, { status: nextStatus });
      fetchSemesters();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error transitioning status');
    }
  };

  const getNextStatus = (current: string) => {
    if (current === 'PRE_SEMESTER') return 'AKTIF';
    if (current === 'AKTIF') return 'POST_SEMESTER';
    if (current === 'POST_SEMESTER') return 'SELESAI';
    return null;
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Manajemen Semester</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Buat Semester Baru
        </button>
      </div>

      <div className="glass-card table-container">
        {loading ? <p>Loading...</p> : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Semester</th>
                <th>Tahun Ajaran</th>
                <th>Ke</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {semesters.map((sem) => {
                const nextStatus = getNextStatus(sem.status);
                return (
                  <tr key={sem.id}>
                    <td>{sem.id}</td>
                    <td style={{ fontWeight: 500 }}>{sem.namaSemester}</td>
                    <td>{sem.tahunAjaran}</td>
                    <td>{sem.semesterKe}</td>
                    <td>
                      <span className={`badge ${sem.status}`}>
                        {sem.status}
                      </span>
                    </td>
                    <td>
                      {nextStatus && (
                        <button 
                          className="btn btn-success" 
                          style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}
                          onClick={() => handleTransition(sem.id, nextStatus)}
                        >
                          Lanjut ke {nextStatus} <ArrowRight size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', background: 'white' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Buat Semester Baru</h3>
            <form onSubmit={handleCreate}>
              <div className="input-group">
                <label>Nama Semester (Contoh: 2025/2026 Ganjil)</label>
                <input required className="input-field" value={formData.namaSemester} onChange={e => setFormData({...formData, namaSemester: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Tahun Ajaran</label>
                <input required className="input-field" value={formData.tahunAjaran} onChange={e => setFormData({...formData, tahunAjaran: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Semester Ke (1/2)</label>
                <input required type="number" className="input-field" value={formData.semesterKe} onChange={e => setFormData({...formData, semesterKe: parseInt(e.target.value)})} />
              </div>
              <div className="input-group">
                <label>Tanggal Mulai</label>
                <input required type="date" className="input-field" value={formData.tanggalMulai} onChange={e => setFormData({...formData, tanggalMulai: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Tanggal Selesai</label>
                <input required type="date" className="input-field" value={formData.tanggalSelesai} onChange={e => setFormData({...formData, tanggalSelesai: e.target.value})} />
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

export default SemesterManagement;
