import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

interface Kelas {
  id: number;
  namaKelas: string;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  ruangan: string;
  kapasitas: number;
  tahunAjaran: string;
  semester: number;
  mataKuliah: { kodeMk: string; namaMk: string; sks: number };
}

export default function JadwalMengajarPage() {
  const { user } = useAuth();
  const [data, setData] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const dosenRes = await api.get(`/dosen/nidn/${user?.username}`);
        const dId = dosenRes.data.id;

        const kelasRes = await api.get(`/kelas/dosen/${dId}`);
        setData(kelasRes.data || []);
      } catch (err: any) {
        if (err.response?.status === 404) {
          setError('Profil Dosen belum dibuat oleh Admin. Silakan hubungi Admin untuk melengkapi data profil Anda.');
        } else {
          setError('Gagal memuat jadwal mengajar.');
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
          🏫 Jadwal Mengajar
        </h1>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Tahun Ajaran</th>
                <th>Kode MK</th>
                <th>Mata Kuliah</th>
                <th>Kelas</th>
                <th>Jadwal</th>
                <th>Ruangan</th>
                <th>Kapasitas</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-icon">🏫</div>
                      <div className="empty-state-text">
                        Belum ada jadwal mengajar.
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((k) => (
                  <tr key={k.id}>
                    <td>{k.tahunAjaran} (Smt {k.semester})</td>
                    <td>
                      <span className="badge badge-accent">{k.mataKuliah.kodeMk}</span>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {k.mataKuliah.namaMk}
                    </td>
                    <td>{k.namaKelas}</td>
                    <td>
                      {k.hari}, {k.jamMulai} - {k.jamSelesai}
                    </td>
                    <td>{k.ruangan}</td>
                    <td>{k.kapasitas} orang</td>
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
