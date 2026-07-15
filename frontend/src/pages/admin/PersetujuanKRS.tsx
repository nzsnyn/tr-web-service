import React, { useEffect, useState } from 'react';
import { Check, X, Search } from 'lucide-react';
import api from '../../services/api';

interface RegistrasiMK {
  id: number;
  mahasiswa: {
    nim: string;
    nama: string;
    jurusan: string;
  };
  kelas: {
    id: number;
    namaKelas: string;
    mataKuliah: { namaMK: string };
    semesterEntity: { namaSemester: string };
  };
  tanggalRegistrasi: string;
  status: string;
}

const PersetujuanKRS: React.FC = () => {
  const [registrations, setRegistrations] = useState<RegistrasiMK[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('PENDING');

  const fetchRegistrations = async () => {
    try {
      const res = await api.get('/registrasi-mk');
      setRegistrations(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await api.patch(`/registrasi-mk/${id}/status?status=${status}`);
      // Refresh data
      fetchRegistrations();
    } catch (err) {
      alert('Gagal mengupdate status KRS');
    }
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading...</div>;

  const filteredData = registrations.filter(r => 
    filterStatus === 'ALL' || r.status === filterStatus
  );

  return (
    <div style={{ padding: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>Persetujuan KRS</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Kelola pengajuan kelas oleh mahasiswa.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label style={{ fontWeight: 600 }}>Status:</label>
          <select 
            className="input-field" 
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
          >
            <option value="ALL">Semua</option>
            <option value="PENDING">PENDING</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>
      </div>

      <div className="glass-card table-container">
        {filteredData.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Tidak ada data KRS dengan status {filterStatus}.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Mahasiswa</th>
                <th>Mata Kuliah - Kelas</th>
                <th>Semester</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map(reg => (
                <tr key={reg.id}>
                  <td>{reg.tanggalRegistrasi}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{reg.mahasiswa.nim}</div>
                    <div style={{ fontSize: '0.85rem' }}>{reg.mahasiswa.nama}</div>
                  </td>
                  <td>
                    <div>{reg.kelas.mataKuliah.namaMK}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Kelas: {reg.kelas.namaKelas}</div>
                  </td>
                  <td>{reg.kelas.semesterEntity?.namaSemester}</td>
                  <td>
                    <span style={{
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      background: reg.status === 'APPROVED' ? '#dcfce7' : reg.status === 'REJECTED' ? '#fee2e2' : '#fef3c7',
                      color: reg.status === 'APPROVED' ? '#166534' : reg.status === 'REJECTED' ? '#991b1b' : '#b45309'
                    }}>
                      {reg.status}
                    </span>
                  </td>
                  <td>
                    {reg.status === 'PENDING' && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button 
                          className="btn" 
                          style={{ padding: '0.25rem 0.5rem', background: '#dcfce7', color: '#166534' }}
                          onClick={() => handleUpdateStatus(reg.id, 'APPROVED')}
                        >
                          <Check size={16} /> ACC
                        </button>
                        <button 
                          className="btn" 
                          style={{ padding: '0.25rem 0.5rem', background: '#fee2e2', color: '#991b1b' }}
                          onClick={() => handleUpdateStatus(reg.id, 'REJECTED')}
                        >
                          <X size={16} /> Tolak
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default PersetujuanKRS;
