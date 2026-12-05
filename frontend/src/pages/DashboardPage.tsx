import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

interface Stats {
  mahasiswa: number;
  dosen: number;
  mataKuliah: number;
  kelas: number;
}

interface MahasiswaProfile {
  id: number;
  nim: string;
  nama: string;
  email: string;
  programStudi: string;
  angkatan: number;
}

interface DosenProfile {
  id: number;
  nidn: string;
  nama: string;
  email: string;
  departemen: string;
}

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

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  
  // Admin stats state
  const [stats, setStats] = useState<Stats>({ mahasiswa: 0, dosen: 0, mataKuliah: 0, kelas: 0 });
  const [loadingStats, setLoadingStats] = useState(false);

  // Mahasiswa states
  const [mhsProfile, setMhsProfile] = useState<MahasiswaProfile | null>(null);
  const [mhsJadwal, setMhsJadwal] = useState<RegistrasiMK[]>([]);
  const [loadingMhs, setLoadingMhs] = useState(false);
  const [mhsError, setMhsError] = useState('');

  // Dosen states
  const [dsnProfile, setDsnProfile] = useState<DosenProfile | null>(null);
  const [dsnJadwal, setDsnJadwal] = useState<Kelas[]>([]);
  const [loadingDsn, setLoadingDsn] = useState(false);
  const [dsnError, setDsnError] = useState('');

  const today = new Date();
  const daysIndo = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const todayName = daysIndo[today.getDay()];

  useEffect(() => {
    if (user?.status === 'PENDING') return;

    if (isAdmin) {
      const fetchStats = async () => {
        setLoadingStats(true);
        try {
          const [mhs, dsn, mk, kls] = await Promise.all([
            api.get('/mahasiswa').catch(() => ({ data: [] })),
            api.get('/dosen').catch(() => ({ data: [] })),
            api.get('/mata-kuliah').catch(() => ({ data: [] })),
            api.get('/kelas').catch(() => ({ data: [] })),
          ]);
          setStats({
            mahasiswa: mhs.data.totalElements ?? (Array.isArray(mhs.data) ? mhs.data.length : (mhs.data.content?.length || 0)),
            dosen: dsn.data.totalElements ?? (Array.isArray(dsn.data) ? dsn.data.length : (dsn.data.content?.length || 0)),
            mataKuliah: mk.data.totalElements ?? (Array.isArray(mk.data) ? mk.data.length : (mk.data.content?.length || 0)),
            kelas: kls.data.totalElements ?? (Array.isArray(kls.data) ? kls.data.length : (kls.data.content?.length || 0)),
          });
        } catch {
          // stats remain 0
        } finally {
          setLoadingStats(false);
        }
      };
      fetchStats();
    } else if (user?.role === 'MAHASISWA') {
      const fetchMhsData = async () => {
        setLoadingMhs(true);
        try {
          const mhsRes = await api.get(`/mahasiswa/nim/${user?.username}`);
          setMhsProfile(mhsRes.data);
          const mId = mhsRes.data.id;

          const regRes = await api.get(`/registrasi-mk/mahasiswa/${mId}`);
          const regData: RegistrasiMK[] = regRes.data.content || regRes.data || [];
          setMhsJadwal(regData.filter((r) => r.status === 'APPROVED'));
        } catch (err: any) {
          if (err.response?.status === 404) {
            setMhsError('Profil Mahasiswa belum dibuat oleh Admin.');
          } else {
            setMhsError('Gagal memuat data dashboard mahasiswa.');
          }
        } finally {
          setLoadingMhs(false);
        }
      };
      fetchMhsData();
    } else if (user?.role === 'DOSEN') {
      const fetchDsnData = async () => {
        setLoadingDsn(true);
        try {
          const dsnRes = await api.get(`/dosen/nidn/${user?.username}`);
          setDsnProfile(dsnRes.data);
          const dId = dsnRes.data.id;

          const kelasRes = await api.get(`/kelas/dosen/${dId}`);
          setDsnJadwal(kelasRes.data || []);
        } catch (err: any) {
          if (err.response?.status === 404) {
            setDsnError('Profil Dosen belum dibuat oleh Admin.');
          } else {
            setDsnError('Gagal memuat data dashboard dosen.');
          }
        } finally {
          setLoadingDsn(false);
        }
      };
      fetchDsnData();
    }
  }, [user, isAdmin]);

  if (user?.status === 'PENDING') {
    return (
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>
          Selamat Datang, {user?.nama || user?.username}! 👋
        </h1>
        <div style={{ background: 'var(--warning-muted)', border: '1px solid var(--warning)', borderRadius: '8px', padding: '16px', color: 'var(--warning)' }}>
          <h3 style={{ margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>⏳</span> Menunggu Persetujuan Admin
          </h3>
          <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5 }}>
            Akun Anda saat ini sedang dalam status <strong>PENDING</strong>. Anda belum dapat mengakses fitur akademik sampai Administrator menyetujui pendaftaran Anda.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>
        Selamat Datang, {user?.nama || user?.username}! 👋
      </h1>
      <p className="text-muted mb-4" style={{ fontSize: '14px' }}>
        {isAdmin
          ? 'Anda login sebagai Administrator. Kelola seluruh data akademik di sini.'
          : `Anda login sebagai ${user?.role?.toLowerCase()}.`}
      </p>

      {isAdmin && (
        loadingStats ? (
          <div className="loading-page"><div className="spinner" /></div>
        ) : (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-icon" style={{ background: 'var(--accent-muted)', color: 'var(--accent-hover)' }}>🎓</div>
              <div className="stat-card-value">{stats.mahasiswa}</div>
              <div className="stat-card-label">Mahasiswa</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-icon" style={{ background: 'var(--success-muted)', color: 'var(--success)' }}>👨‍🏫</div>
              <div className="stat-card-value">{stats.dosen}</div>
              <div className="stat-card-label">Dosen</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-icon" style={{ background: 'var(--info-muted)', color: 'var(--info)' }}>📚</div>
              <div className="stat-card-value">{stats.mataKuliah}</div>
              <div className="stat-card-label">Mata Kuliah</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-icon" style={{ background: 'var(--warning-muted)', color: 'var(--warning)' }}>🏫</div>
              <div className="stat-card-value">{stats.kelas}</div>
              <div className="stat-card-label">Kelas</div>
            </div>
          </div>
        )
      )}

      {user?.role === 'MAHASISWA' && !isAdmin && (
        loadingMhs ? (
          <div className="loading-page"><div className="spinner" /></div>
        ) : mhsError ? (
          <div className="alert alert-error">⚠️ {mhsError}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Profil Mahasiswa */}
            {mhsProfile && (
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Informasi Pribadi</h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', padding: '16px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>NIM</div>
                    <div style={{ fontWeight: 600 }}>{mhsProfile.nim}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Nama</div>
                    <div style={{ fontWeight: 600 }}>{mhsProfile.nama}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Email</div>
                    <div style={{ fontWeight: 600 }}>{mhsProfile.email}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Program Studi</div>
                    <div style={{ fontWeight: 600 }}>{mhsProfile.programStudi}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Angkatan</div>
                    <div style={{ fontWeight: 600 }}>{mhsProfile.angkatan}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Jadwal Kuliah Summary */}
            <div className="card">
              <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="card-title">Ringkasan Jadwal Kuliah</h3>
                <span className="badge badge-accent">Hari ini: {todayName}</span>
              </div>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Hari</th>
                      <th>Jam</th>
                      <th>Mata Kuliah</th>
                      <th>Ruangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mhsJadwal.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)' }}>
                          Belum ada jadwal kuliah.
                        </td>
                      </tr>
                    ) : (
                      mhsJadwal
                        .sort((a, b) => {
                          const hariOrder: Record<string, number> = { Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6, Minggu: 7 };
                          if (hariOrder[a.kelas.hari] !== hariOrder[b.kelas.hari]) {
                            return (hariOrder[a.kelas.hari] || 99) - (hariOrder[b.kelas.hari] || 99);
                          }
                          return a.kelas.jamMulai.localeCompare(b.kelas.jamMulai);
                        })
                        .map((reg) => {
                          const isToday = reg.kelas.hari.toLowerCase() === todayName.toLowerCase();
                          return (
                            <tr key={reg.id} style={isToday ? { background: 'var(--accent-muted)', fontWeight: 600 } : {}}>
                              <td>
                                {isToday && <span style={{ marginRight: '8px' }}>👉</span>}
                                {reg.kelas.hari}
                              </td>
                              <td>{reg.kelas.jamMulai} - {reg.kelas.jamSelesai}</td>
                              <td>{reg.kelas.mataKuliah.namaMk}</td>
                              <td>{reg.kelas.ruangan}</td>
                            </tr>
                          );
                        })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}

      {user?.role === 'DOSEN' && !isAdmin && (
        loadingDsn ? (
          <div className="loading-page"><div className="spinner" /></div>
        ) : dsnError ? (
          <div className="alert alert-error">⚠️ {dsnError}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Profil Dosen */}
            {dsnProfile && (
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Informasi Pribadi</h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', padding: '16px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>NIDN</div>
                    <div style={{ fontWeight: 600 }}>{dsnProfile.nidn}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Nama</div>
                    <div style={{ fontWeight: 600 }}>{dsnProfile.nama}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Email</div>
                    <div style={{ fontWeight: 600 }}>{dsnProfile.email}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Departemen</div>
                    <div style={{ fontWeight: 600 }}>{dsnProfile.departemen}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Jadwal Mengajar Summary */}
            <div className="card">
              <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="card-title">Ringkasan Jadwal Mengajar</h3>
                <span className="badge badge-accent">Hari ini: {todayName}</span>
              </div>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Hari</th>
                      <th>Jam</th>
                      <th>Mata Kuliah</th>
                      <th>Kelas</th>
                      <th>Ruangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dsnJadwal.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)' }}>
                          Belum ada jadwal mengajar.
                        </td>
                      </tr>
                    ) : (
                      dsnJadwal
                        .sort((a, b) => {
                          const hariOrder: Record<string, number> = { Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6, Minggu: 7 };
                          if (hariOrder[a.hari] !== hariOrder[b.hari]) {
                            return (hariOrder[a.hari] || 99) - (hariOrder[b.hari] || 99);
                          }
                          return a.jamMulai.localeCompare(b.jamMulai);
                        })
                        .map((kls) => {
                          const isToday = kls.hari.toLowerCase() === todayName.toLowerCase();
                          return (
                            <tr key={kls.id} style={isToday ? { background: 'var(--accent-muted)', fontWeight: 600 } : {}}>
                              <td>
                                {isToday && <span style={{ marginRight: '8px' }}>👉</span>}
                                {kls.hari}
                              </td>
                              <td>{kls.jamMulai} - {kls.jamSelesai}</td>
                              <td>{kls.mataKuliah.namaMk}</td>
                              <td>{kls.namaKelas}</td>
                              <td>{kls.ruangan}</td>
                            </tr>
                          );
                        })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
