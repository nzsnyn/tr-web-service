import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, Clock, GraduationCap, MapPin, User as UserIcon } from 'lucide-react';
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
    id: number;
    kodeMK: string;
    namaMK: string;
    sks: number;
  };
  dosen: {
    id: number;
    nama: string;
  };
}

interface RegistrasiMK {
  id: number;
  kelas: Kelas;
  tanggalRegistrasi: string;
  status: string;
  nilai: string | null;
}

const MahasiswaDashboard: React.FC = () => {
  const { user } = useAuth();
  const [registrasi, setRegistrasi] = useState<RegistrasiMK[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyClasses = async () => {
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

        // 2. Fetch KRS
        const regRes = await api.get(`/registrasi-mk/mahasiswa/${myProfile.id}`);
        setRegistrasi(regRes.data);
      } catch (err) {
        console.error("Gagal mengambil data KRS:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyClasses();
  }, [user]);

  const displayData = registrasi;

  return (
    <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Profile Section */}
      <div 
        className="glass-card" 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '2rem', 
          padding: '2rem',
          background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(124, 58, 237, 0.1))',
          marginBottom: '2rem',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{
          width: '80px', height: '80px', borderRadius: '50%', 
          background: 'var(--primary-color)', display: 'flex', 
          alignItems: 'center', justifyContent: 'center', color: 'white',
          boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.5)'
        }}>
          <UserIcon size={40} />
        </div>
        <div>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', background: 'linear-gradient(to right, #4f46e5, #7c3aed)', WebkitBackgroundClip: 'text', color: 'transparent' }}>
            Selamat datang, {user?.username || 'Mahasiswa'}!
          </h2>
          <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <GraduationCap size={18} /> Tahun Ajaran 2026/2027 Ganjil
          </p>
        </div>
        
        {/* Decorative elements */}
        <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(124, 58, 237, 0.1)', filter: 'blur(20px)' }} />
        <div style={{ position: 'absolute', bottom: '-20px', right: '10%', width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(79, 70, 229, 0.1)', filter: 'blur(20px)' }} />
      </div>

      <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <BookOpen size={24} color="var(--primary-color)" /> Kelas Anda Saat Ini
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {displayData.map((reg) => (
          <div 
            key={reg.id} 
            className="glass-card" 
            style={{ 
              padding: '0', 
              overflow: 'hidden',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(31, 38, 135, 0.07)';
            }}
          >
            <div style={{ background: 'var(--primary-color)', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, opacity: 0.8, letterSpacing: '1px' }}>{reg.kelas.mataKuliah.kodeMK}</span>
                <h4 style={{ margin: '0.5rem 0 0 0', fontSize: '1.25rem' }}>{reg.kelas.mataKuliah.namaMK}</h4>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', opacity: 0.9 }}>{reg.kelas.namaKelas} • {reg.kelas.mataKuliah.sks} SKS</p>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600 }}>
                {reg.status}
              </div>
            </div>
            
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
                  <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '8px' }}>
                    <Calendar size={18} color="var(--primary-color)" />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8rem', margin: 0 }}>Hari</p>
                    <p style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{reg.kelas.hari}</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
                  <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '8px' }}>
                    <Clock size={18} color="#e11d48" />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8rem', margin: 0 }}>Waktu</p>
                    <p style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                      {reg.kelas.jamMulai.substring(0,5)} - {reg.kelas.jamSelesai.substring(0,5)}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
                  <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '8px' }}>
                    <MapPin size={18} color="#059669" />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8rem', margin: 0 }}>Ruangan</p>
                    <p style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{reg.kelas.ruangan}</p>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
                  <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '8px' }}>
                    <UserIcon size={18} color="#d97706" />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8rem', margin: 0 }}>Dosen Pengampu</p>
                    <p style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{reg.kelas.dosen.nama}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MahasiswaDashboard;
