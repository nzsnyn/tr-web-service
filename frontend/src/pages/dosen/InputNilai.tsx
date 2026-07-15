import React, { useEffect, useState } from 'react';
import { Check, Edit3, Search } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface Kelas {
  id: number;
  namaKelas: string;
  mataKuliah: { namaMK: string };
  semesterEntity: { status: string };
}

interface RegistrasiMK {
  id: number;
  mahasiswa: {
    nim: string;
    nama: string;
    jurusan: string;
  };
  kelas: Kelas;
  status: string;
  nilai: string | null;
}

const InputNilai: React.FC = () => {
  const { user } = useAuth();
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [selectedKelas, setSelectedKelas] = useState<number | null>(null);
  const [mahasiswaList, setMahasiswaList] = useState<RegistrasiMK[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchKelas = async () => {
      try {
        if (!user?.username) return;

        const dosenRes = await api.get('/dosen');
        const myProfile = dosenRes.data.find((d: any) => d.user?.username === user.username);
        
        if (myProfile) {
          const kelasRes = await api.get(`/kelas/dosen/${myProfile.id}`);
          setKelasList(kelasRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchKelas();
  }, [user]);

  useEffect(() => {
    if (!selectedKelas) {
      setMahasiswaList([]);
      return;
    }

    const fetchMahasiswa = async () => {
      try {
        const res = await api.get(`/registrasi-mk/kelas/${selectedKelas}`);
        // Hanya tampilkan yang APPROVED
        const approved = res.data.filter((r: any) => r.status === 'APPROVED');
        setMahasiswaList(approved);
      } catch (err) {
        console.error(err);
      }
    };

    fetchMahasiswa();
  }, [selectedKelas]);

  const handleUpdateNilai = async (regId: number, nilai: string) => {
    setSavingId(regId);
    try {
      await api.patch(`/registrasi-mk/${regId}/nilai?nilai=${nilai}`);
      
      // Update local state
      setMahasiswaList(prev => prev.map(m => m.id === regId ? { ...m, nilai } : m));
    } catch (err) {
      alert('Gagal mengupdate nilai');
    } finally {
      setSavingId(null);
    }
  };

  const isInputAllowed = (kelasId: number) => {
    const kls = kelasList.find(k => k.id === kelasId);
    return kls?.semesterEntity?.status === 'POST_SEMESTER' || kls?.semesterEntity?.status === 'SELESAI';
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading...</div>;

  return (
    <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2>Input Nilai Mahasiswa</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Pilih kelas untuk memasukkan nilai akhir mahasiswa. (Hanya dapat diubah saat masa POST_SEMESTER)</p>
      </div>

      <div className="glass-card" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Pilih Kelas:</label>
        <select 
          className="input-field" 
          value={selectedKelas || ''} 
          onChange={(e) => setSelectedKelas(Number(e.target.value))}
        >
          <option value="">-- Pilih Kelas --</option>
          {kelasList.map(k => (
            <option key={k.id} value={k.id}>
              {k.mataKuliah.namaMK} - {k.namaKelas} 
              ({k.semesterEntity?.status || 'N/A'})
            </option>
          ))}
        </select>
      </div>

      {selectedKelas && (
        <div className="glass-card table-container">
          {!isInputAllowed(selectedKelas) && (
            <div style={{ padding: '1rem', background: '#fee2e2', color: '#991b1b', borderRadius: '8px', marginBottom: '1rem' }}>
              Masa input nilai belum dibuka untuk kelas ini. Status semester harus POST_SEMESTER.
            </div>
          )}

          {mahasiswaList.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Tidak ada mahasiswa yang disetujui di kelas ini.
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>NIM</th>
                  <th>Nama Mahasiswa</th>
                  <th>Jurusan</th>
                  <th>Nilai Akhir (A/B/C/D/E)</th>
                </tr>
              </thead>
              <tbody>
                {mahasiswaList.map(mhs => (
                  <tr key={mhs.id}>
                    <td style={{ fontWeight: 600 }}>{mhs.mahasiswa.nim}</td>
                    <td>{mhs.mahasiswa.nama}</td>
                    <td>{mhs.mahasiswa.jurusan}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <select 
                          className="input-field"
                          style={{ width: '100px', padding: '0.25rem' }}
                          value={mhs.nilai || ''}
                          onChange={(e) => handleUpdateNilai(mhs.id, e.target.value)}
                          disabled={!isInputAllowed(selectedKelas) || savingId === mhs.id}
                        >
                          <option value="">-</option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                          <option value="E">E</option>
                        </select>
                        {savingId === mhs.id && <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Menyimpan...</span>}
                        {mhs.nilai && savingId !== mhs.id && <Check size={16} color="#059669" />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default InputNilai;
