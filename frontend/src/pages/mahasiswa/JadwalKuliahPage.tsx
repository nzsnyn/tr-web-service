import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

interface RegistrasiMK {
  id: number;
  kelas: {
    id: number;
    namaKelas: string;
    hari: string;
    jamMulai: string;
    jamSelesai: string;
    ruangan: string;
    mataKuliah: { kodeMk: string; namaMk: string; sks: number };
    dosen: { nama: string };
  };
  status: string;
}

export default function JadwalKuliahPage() {
  const { user } = useAuth();
  const [data, setData] = useState<RegistrasiMK[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const mhsRes = await api.get(`/mahasiswa/nim/${user?.username}`);
        const mId = mhsRes.data.id;

        const regRes = await api.get(`/registrasi-mk/mahasiswa/${mId}`);
        const regData: RegistrasiMK[] = regRes.data.content || regRes.data || [];
        
        // Filter only APPROVED for Jadwal Kuliah
        setData(regData.filter((r) => r.status === 'APPROVED'));
      } catch (err: any) {
        if (err.response?.status === 404) {
          setError('Profil Mahasiswa belum dibuat oleh Admin. Silakan hubungi Admin untuk melengkapi data profil Anda.');
        } else {
          setError('Gagal memuat jadwal kuliah.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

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
        <h1 className="card-title" style={{ fontSize: '20px' }}>
          📅 Jadwal Kuliah
        </h1>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Mata Kuliah</th>
                <th>SKS</th>
                <th>Kelas</th>
                <th>Jadwal</th>
                <th>Ruangan</th>
                <th>Dosen</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-icon">📅</div>
                      <div className="empty-state-text">
                        Belum ada jadwal kuliah yang disetujui. Silakan registrasi mata kuliah terlebih dahulu.
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((reg) => (
                  <tr key={reg.id}>
                    <td>
                      <span className="badge badge-accent">{reg.kelas.mataKuliah.kodeMk}</span>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {reg.kelas.mataKuliah.namaMk}
                    </td>
                    <td>{reg.kelas.mataKuliah.sks}</td>
                    <td>{reg.kelas.namaKelas}</td>
                    <td>
                      {reg.kelas.hari}, {reg.kelas.jamMulai} - {reg.kelas.jamSelesai}
                    </td>
                    <td>{reg.kelas.ruangan}</td>
                    <td>{reg.kelas.dosen.nama}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
