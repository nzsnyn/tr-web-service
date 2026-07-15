import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Home, Users, BookOpen, Layers, Settings, List, FileText } from 'lucide-react';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  const getLinks = () => {
    switch (user?.role) {
      case 'ADMIN':
        return [
          { to: '/admin', icon: <Home size={20} />, label: 'Dashboard' },
          { to: '/admin/users', icon: <Users size={20} />, label: 'Daftar Semua User' },
          { to: '/admin/semester', icon: <Settings size={20} />, label: 'Manajemen Semester' },
          { to: '/admin/mata-kuliah', icon: <BookOpen size={20} />, label: 'Mata Kuliah' },
          { to: '/admin/kelas', icon: <Layers size={20} />, label: 'Kelas' },
          { to: '/admin/mahasiswa', icon: <Users size={20} />, label: 'Mahasiswa' },
          { to: '/admin/dosen', icon: <Users size={20} />, label: 'Dosen' },
          { to: '/admin/persetujuan', icon: <List size={20} />, label: 'Persetujuan KRS' },
        ];
      case 'MAHASISWA':
        return [
          { to: '/mahasiswa', icon: <Home size={20} />, label: 'Dashboard' },
          { to: '/mahasiswa/krs', icon: <List size={20} />, label: 'Isi KRS' },
          { to: '/mahasiswa/transkrip', icon: <FileText size={20} />, label: 'Transkrip & KHS' },
        ];
      case 'DOSEN':
        return [
          { to: '/dosen', icon: <Home size={20} />, label: 'Dashboard' },
          { to: '/dosen/jadwal', icon: <List size={20} />, label: 'Jadwal Mengajar' },
          { to: '/dosen/input-nilai', icon: <FileText size={20} />, label: 'Input Nilai' },
        ];
      default:
        return [];
    }
  };

  return (
    <div style={{
      width: '260px',
      height: '100vh',
      padding: '2rem 1rem',
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid var(--glass-border)',
      background: 'rgba(255,255,255,0.4)',
      backdropFilter: 'blur(12px)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem', padding: '0 0.5rem' }}>
        <div style={{ background: 'var(--primary-color)', color: 'white', padding: '0.5rem', borderRadius: '8px' }}>
          <BookOpen size={24} />
        </div>
        <h2 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 700 }}>Akademik</h2>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {getLinks().map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/admin' || link.to === '/mahasiswa' || link.to === '/dosen'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              textDecoration: 'none',
              color: isActive ? 'var(--primary-color)' : 'var(--text-muted)',
              background: isActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent',
              fontWeight: isActive ? 600 : 500,
              transition: 'all 0.2s',
            })}
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </div>

      <div style={{ borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '1.5rem', marginTop: '1rem' }}>
        <div style={{ padding: '0 1rem', marginBottom: '1rem' }}>
          <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-main)' }}>{user?.username}</p>
          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Role: {user?.role}</p>
        </div>
        <button
          onClick={logout}
          className="btn"
          style={{ width: '100%', color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.1)' }}
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
