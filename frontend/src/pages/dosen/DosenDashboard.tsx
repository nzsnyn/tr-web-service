import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, Users, Briefcase } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DosenDashboard: React.FC = () => {
  const { user } = useAuth();
  const [dosenProfile, setDosenProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!user?.username) return;

        const res = await api.get('/dosen');
        const profile = res.data.find((d: any) => d.user?.username === user.username);
        
        if (profile) {
          setDosenProfile(profile);
        }
      } catch (err) {
        console.error("Gagal mengambil profil dosen:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  return (
    <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div 
        className="glass-card" 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '2rem', 
          padding: '2rem',
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(217, 119, 6, 0.1))',
          marginBottom: '2rem',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{
          width: '80px', height: '80px', borderRadius: '50%', 
          background: '#d97706', display: 'flex', 
          alignItems: 'center', justifyContent: 'center', color: 'white',
          boxShadow: '0 10px 25px -5px rgba(217, 119, 6, 0.5)'
        }}>
          <Briefcase size={40} />
        </div>
        <div>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: '#b45309' }}>
            Selamat datang, {dosenProfile?.nama || user?.username || 'Dosen'}!
          </h2>
          {dosenProfile?.nidn && (
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>NIDN: {dosenProfile.nidn}</p>
          )}
        </div>
        
        <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(217, 119, 6, 0.1)', filter: 'blur(20px)' }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <Calendar size={48} color="#d97706" style={{ margin: '0 auto 1rem' }} />
          <h3>Jadwal Mengajar</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Lihat jadwal kelas yang Anda ampu semester ini.</p>
        </div>
        
        <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <BookOpen size={48} color="#059669" style={{ margin: '0 auto 1rem' }} />
          <h3>Input Nilai</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Berikan nilai akhir kepada mahasiswa di kelas Anda.</p>
        </div>
      </div>
    </div>
  );
};

export default DosenDashboard;
