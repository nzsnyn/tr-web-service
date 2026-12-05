import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 99,
          }}
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">SA</div>
          <span className="sidebar-brand-text">Sistem Akademik</span>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section">
            <div className="sidebar-section-title">Menu</div>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              onClick={closeSidebar}
            >
              <span className="sidebar-link-icon">📊</span>
              Dashboard
            </NavLink>
          </div>

          {user?.status !== 'PENDING' && (
            <>
              {isAdmin && (
                <>
                  <div className="sidebar-section">
                    <div className="sidebar-section-title">Admin Panel</div>
                    <NavLink
                      to="/users"
                      className={({ isActive }) =>
                        `sidebar-link ${isActive ? 'active' : ''}`
                      }
                      onClick={closeSidebar}
                    >
                      <span className="sidebar-link-icon">👤</span>
                      User Management
                    </NavLink>
                  </div>
                  <div className="sidebar-section">
                    <div className="sidebar-section-title">Data Master</div>
                    <NavLink to="/mahasiswa" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                      <span className="sidebar-link-icon">🎓</span> Mahasiswa
                    </NavLink>
                    <NavLink to="/dosen" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                      <span className="sidebar-link-icon">👨‍🏫</span> Dosen
                    </NavLink>
                    <NavLink to="/mata-kuliah" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                      <span className="sidebar-link-icon">📚</span> Mata Kuliah
                    </NavLink>
                    <NavLink to="/kelas" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                      <span className="sidebar-link-icon">🏫</span> Kelas
                    </NavLink>
                  </div>
                  <div className="sidebar-section">
                    <div className="sidebar-section-title">Data Transaksi</div>
                    <NavLink to="/registrasi" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                      <span className="sidebar-link-icon">📝</span> Semua Registrasi
                    </NavLink>
                  </div>
                </>
              )}

              {user?.role === 'MAHASISWA' && (
                <div className="sidebar-section">
                  <div className="sidebar-section-title">Akademik</div>
                  <NavLink to="/registrasi" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                    <span className="sidebar-link-icon">📝</span> Registrasi Matakuliah
                  </NavLink>
                  <NavLink to="/jadwal-kuliah" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                    <span className="sidebar-link-icon">📅</span> Jadwal Kuliah
                  </NavLink>
                  <NavLink to="/hasil-studi" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                    <span className="sidebar-link-icon">📑</span> Hasil Studi
                  </NavLink>
                </div>
              )}

              {user?.role === 'DOSEN' && (
                <div className="sidebar-section">
                  <div className="sidebar-section-title">Mengajar</div>
                  <NavLink to="/jadwal-mengajar" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                    <span className="sidebar-link-icon">🏫</span> Jadwal Mengajar
                  </NavLink>
                  <NavLink to="/registrasi" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                    <span className="sidebar-link-icon">👥</span> Mahasiswa & Nilai
                  </NavLink>
                </div>
              )}
            </>
          )}
        </nav>

        <div className="sidebar-user">
          <div className="sidebar-user-avatar">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.nama || user?.username}</div>
            <div className="sidebar-user-role">{user?.role?.toLowerCase()}</div>
          </div>
          <button
            className="btn btn-ghost btn-icon"
            onClick={handleLogout}
            title="Logout"
          >
            🚪
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        <header className="main-header">
          <button
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
          <div />
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="badge badge-accent">{user?.role}</span>
          </div>
        </header>
        <main className="main-body fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
