import React, { useEffect, useState } from 'react';
import { Award, BookOpen, GraduationCap } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface IpkResponse {
  mahasiswaId: number;
  nim: string;
  nama: string;
  ipk: number;
  totalSks: number;
}

interface Kelas {
  id: number;
  namaKelas: string;
  mataKuliah: {
    kodeMK: string;
    namaMK: string;
    sks: number;
  };
  semesterEntity: {
    namaSemester: string;
    tahunAjaran: string;
    semesterKe: number;
  };
}

interface RegistrasiMK {
  id: number;
  kelas: Kelas;
  status: string;
  nilai: string | null;
}

const TranskripKHS: React.FC = () => {
  const { user } = useAuth();
  const [ipkData, setIpkData] = useState<IpkResponse | null>(null);
  const [riwayatMK, setRiwayatMK] = useState<RegistrasiMK[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!user?.username) return;

        // 1. Find Mahasiswa profile
        const mhsRes = await api.get('/mahasiswa');
        const myProfile = mhsRes.data.find((m: any) => m.user?.username === user.username);
        
        if (!myProfile) {
          console.warn("Profil mahasiswa tidak ditemukan untuk user ini.");
          setLoading(false);
          return;
        }

        // 2. Fetch IPK
        const ipkRes = await api.get(`/mahasiswa/${myProfile.id}/ipk`);
        setIpkData(ipkRes.data);

        // 3. Fetch KRS history (only showing those with grades / completed)
        const regRes = await api.get(`/registrasi-mk/mahasiswa/${myProfile.id}`);
        setRiwayatMK(regRes.data);

      } catch (err) {
        console.error("Gagal mengambil data KHS/Transkrip:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) {
    return <div style={{ padding: '2rem' }}>Memuat data akademik...</div>;
  }

  const getNilaiColor = (nilai: string | null) => {
    if (!nilai) return '#9ca3af';
    switch (nilai.toUpperCase()) {
      case 'A': return '#16a34a';
      case 'B': return '#2563eb';
      case 'C': return '#eab308';
      case 'D': return '#ea580c';
      case 'E': return '#dc2626';
      default: return '#9ca3af';
    }
  };

  const completedMK = riwayatMK.filter(r => r.nilai && r.status === 'APPROVED');

  return (
    <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2>Transkrip & Kartu Hasil Studi (KHS)</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Rekapitulasi nilai dan indeks prestasi kumulatif Anda.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-card" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(124, 58, 237, 0.1))' }}>
          <div style={{ background: 'var(--primary-color)', color: 'white', padding: '1rem', borderRadius: '50%' }}>
            <Award size={32} />
          </div>
          <div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Indeks Prestasi Kumulatif</p>
            <h2 style={{ margin: 0, fontSize: '2.5rem', color: 'var(--primary-color)' }}>
              {ipkData?.ipk ? ipkData.ipk.toFixed(2) : '0.00'}
            </h2>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(5, 150, 105, 0.1))' }}>
          <div style={{ background: '#059669', color: 'white', padding: '1rem', borderRadius: '50%' }}>
            <BookOpen size={32} />
          </div>
          <div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total SKS Diselesaikan</p>
            <h2 style={{ margin: 0, fontSize: '2.5rem', color: '#059669' }}>
              {ipkData?.totalSks || 0}
            </h2>
          </div>
        </div>
      </div>

      <div className="glass-card">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <GraduationCap size={24} color="var(--primary-color)" /> Detail Mata Kuliah Diambil
        </h3>

        {completedMK.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>Belum ada riwayat nilai mata kuliah yang diselesaikan.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Kode MK</th>
                  <th>Mata Kuliah</th>
                  <th>Semester</th>
                  <th>SKS</th>
                  <th>Nilai</th>
                </tr>
              </thead>
              <tbody>
                {completedMK.map(reg => (
                  <tr key={reg.id}>
                    <td style={{ fontWeight: 600 }}>{reg.kelas.mataKuliah.kodeMK}</td>
                    <td>{reg.kelas.mataKuliah.namaMK}</td>
                    <td>{reg.kelas.semesterEntity?.namaSemester || 'N/A'}</td>
                    <td>{reg.kelas.mataKuliah.sks}</td>
                    <td>
                      <span style={{ 
                        background: getNilaiColor(reg.nilai) + '22',
                        color: getNilaiColor(reg.nilai),
                        padding: '0.25rem 0.75rem',
                        borderRadius: '999px',
                        fontWeight: 'bold'
                      }}>
                        {reg.nilai}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TranskripKHS;
