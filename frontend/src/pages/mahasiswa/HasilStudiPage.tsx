import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

interface RegistrasiMK {
  id: number;
  kelas: {
    mataKuliah: { kodeMk: string; namaMk: string; sks: number };
    semester: number;
    tahunAjaran: string;
  };
  status: string;
  nilai: string | null;
}

export default function HasilStudiPage() {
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
        
        // Filter only APPROVED for Hasil Studi
        setData(regData.filter((r) => r.status === 'APPROVED'));
      } catch (err: any) {
        if (err.response?.status === 404) {
          setError('Profil Mahasiswa belum dibuat oleh Admin. Silakan hubungi Admin untuk melengkapi data profil Anda.');
        } else {
          setError('Gagal memuat hasil studi.');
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
          📑 Hasil Studi
        </h1>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Tahun Ajaran</th>
                <th>Semester</th>
                <th>Kode MK</th>
                <th>Mata Kuliah</th>
                <th>SKS</th>
                <th>Nilai</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-icon">📑</div>
                      <div className="empty-state-text">
                        Belum ada hasil studi.
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((reg) => (
                  <tr key={reg.id}>
                    <td>{reg.kelas.tahunAjaran}</td>
                    <td>Semester {reg.kelas.semester}</td>
                    <td>
                      <span className="badge badge-accent">{reg.kelas.mataKuliah.kodeMk}</span>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {reg.kelas.mataKuliah.namaMk}
                    </td>
                    <td>{reg.kelas.mataKuliah.sks}</td>
                    <td>
                      {reg.nilai ? (
                        <span
                          className={`badge ${
                            ['A', 'B'].includes(reg.nilai)
                              ? 'badge-success'
                              : reg.nilai === 'C'
                              ? 'badge-warning'
                              : 'badge-danger'
                          }`}
                        >
                          {reg.nilai}
                        </span>
                      ) : (
                        <span className="text-muted" style={{ fontStyle: 'italic' }}>
                          Belum dinilai
                        </span>
                      )}
                    </td>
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
