import React, { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface Kelas {
  id: number;
  namaKelas: string;
  kapasitas: number;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  ruangan: string;
  mataKuliah: {
    kodeMK: string;
    namaMK: string;
    sks: number;
  };
  semesterEntity: {
    namaSemester: string;
    status: string;
  };
}

const JadwalMengajar: React.FC = () => {
  const { user } = useAuth();
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!user?.username) return;

        // 1. Dapatkan profil dosen
        const dosenRes = await api.get('/dosen');
        const myProfile = dosenRes.data.find((d: any) => d.user?.username === user.username);
        
        if (!myProfile) {
          console.warn("Profil dosen tidak ditemukan.");
          setLoading(false);
          return;
        }

        // 2. Dapatkan jadwal mengajar
        const kelasRes = await api.get(`/kelas/dosen/${myProfile.id}`);
        setKelasList(kelasRes.data);

      } catch (err) {
        console.error("Gagal mengambil jadwal:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) {
    return <div style={{ padding: '2rem' }}>Memuat jadwal mengajar...</div>;
  }

  return (
    <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2>Jadwal Mengajar</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Daftar kelas yang Anda ampu.</p>
      </div>

      {kelasList.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <Calendar size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3>Tidak Ada Jadwal</h3>
          <p>Anda belum ditugaskan untuk mengajar kelas mana pun saat ini.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {kelasList.map((kelas) => (
            <div key={kelas.id} className="glass-card" style={{ padding: '1.5rem', borderTop: '4px solid #d97706' }}>
              <div style={{ marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#d97706' }}>{kelas.mataKuliah.kodeMK}</span>
                <h3 style={{ margin: '0.5rem 0' }}>{kelas.mataKuliah.namaMK}</h3>
                <p style={{ margin: 0, fontWeight: 500 }}>{kelas.namaKelas} • {kelas.mataKuliah.sks} SKS</p>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Semester: {kelas.semesterEntity?.namaSemester}</p>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: '#f9fafb', padding: '1rem', borderRadius: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <Calendar size={16} color="#d97706" /> <span>{kelas.hari}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <Clock size={16} color="#e11d48" /> <span>{kelas.jamMulai?.substring(0,5)} - {kelas.jamSelesai?.substring(0,5)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <MapPin size={16} color="#059669" /> <span>{kelas.ruangan}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <Users size={16} color="#4f46e5" /> <span>Kapasitas: {kelas.kapasitas}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JadwalMengajar;
