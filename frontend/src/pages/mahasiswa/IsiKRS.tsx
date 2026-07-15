import React, { useEffect, useState } from 'react';
import { Plus, Check, Clock, Users, Calendar, MapPin, AlertCircle } from 'lucide-react';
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
  semesterEntity: {
    id: number;
    namaSemester: string;
    status: string;
  };
}

const IsiKRS: React.FC = () => {
  const { user } = useAuth();
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [myMahasiswaId, setMyMahasiswaId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [submitting, setSubmitting] = useState<number | null>(null); // Menyimpan ID kelas yang sedang di-submit

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!user?.username) return;

        // 1. Dapatkan profil mahasiswa
        const mhsRes = await api.get('/mahasiswa');
        const myProfile = mhsRes.data.find((m: any) => m.user?.username === user.username);
        
        if (myProfile) {
          setMyMahasiswaId(myProfile.id);
        }

        // 2. Dapatkan daftar kelas yang tersedia (mungkin difilter berdasarkan PRE_SEMESTER jika API mendukung)
        // Saat ini kita ambil semua kelas
        const kelasRes = await api.get('/kelas');
        setKelasList(kelasRes.data);

      } catch (err) {
        console.error("Gagal mengambil data KRS:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleAmbilKelas = async (kelasId: number) => {
    if (!myMahasiswaId) {
      setMessage({ type: 'error', text: 'Profil mahasiswa tidak ditemukan. Silakan hubungi admin.' });
      return;
    }

    setSubmitting(kelasId);
    setMessage(null);

    try {
      const payload = {
        mahasiswaId: myMahasiswaId,
        kelasId: kelasId
      };
      
      await api.post('/registrasi-mk', payload);
      setMessage({ type: 'success', text: 'Berhasil mendaftar ke kelas. Menunggu persetujuan admin.' });
      
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal mendaftar kelas. Mungkin Anda sudah mendaftar kelas ini.' });
    } finally {
      setSubmitting(null);
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem' }}>Memuat daftar kelas...</div>;
  }

  // Filter hanya kelas pada semester yang berstatus PRE_SEMESTER (atau semua jika tidak ada filter)
  const availableKelas = kelasList.filter(k => k.semesterEntity?.status === 'PRE_SEMESTER' || !k.semesterEntity);

  return (
    <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2>Isi Kartu Rencana Studi (KRS)</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Pilih kelas yang ingin Anda ambil pada semester ini. Pendaftaran Anda akan berstatus PENDING hingga disetujui oleh Admin.
        </p>
      </div>

      {message && (
        <div style={{ 
          padding: '1rem', 
          marginBottom: '2rem', 
          borderRadius: '8px', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem',
          background: message.type === 'success' ? '#dcfce7' : '#fee2e2',
          color: message.type === 'success' ? '#166534' : '#991b1b'
        }}>
          {message.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
          {message.text}
        </div>
      )}

      {availableKelas.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <AlertCircle size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3>Tidak Ada Kelas Tersedia</h3>
          <p>Saat ini tidak ada kelas yang berstatus PRE_SEMESTER atau dibuka untuk pendaftaran.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {availableKelas.map((kelas) => (
            <div key={kelas.id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
              
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary-color)' }}>{kelas.mataKuliah.kodeMK}</span>
                  <span style={{ background: '#f3f4f6', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600 }}>
                    {kelas.mataKuliah.sks} SKS
                  </span>
                </div>
                <h3 style={{ margin: '0.5rem 0' }}>{kelas.mataKuliah.namaMK}</h3>
                <p style={{ margin: 0, fontWeight: 500 }}>{kelas.namaKelas}</p>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem', flexGrow: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <Users size={16} /> <span>Kap: {kelas.kapasitas}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <MapPin size={16} /> <span>{kelas.ruangan}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <Calendar size={16} /> <span>{kelas.hari}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <Clock size={16} /> <span>{kelas.jamMulai?.substring(0,5)}</span>
                </div>
              </div>

              <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '1rem', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  Dosen: <br/><strong>{kelas.dosen.nama}</strong>
                </div>
                
                <button 
                  className="btn btn-primary"
                  disabled={submitting === kelas.id}
                  onClick={() => handleAmbilKelas(kelas.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  {submitting === kelas.id ? 'Memproses...' : <><Plus size={16} /> Ambil Kelas</>}
                </button>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default IsiKRS;
