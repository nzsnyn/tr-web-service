import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import UserManagement from './pages/admin/UserManagement';
import MahasiswaPage from './pages/MahasiswaPage';
import DosenPage from './pages/DosenPage';
import MataKuliahPage from './pages/MataKuliahPage';
import KelasPage from './pages/KelasPage';
import RegistrasiMKPage from './pages/RegistrasiMKPage';
import JadwalKuliahPage from './pages/mahasiswa/JadwalKuliahPage';
import HasilStudiPage from './pages/mahasiswa/HasilStudiPage';
import JadwalMengajarPage from './pages/dosen/JadwalMengajarPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes inside Layout */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            
            {/* Admin only route */}
            <Route
              path="/users"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <UserManagement />
                </ProtectedRoute>
              }
            />

            {/* Shared / General Routes */}
            <Route path="/mahasiswa" element={<MahasiswaPage />} />
            <Route path="/dosen" element={<DosenPage />} />
            <Route path="/mata-kuliah" element={<MataKuliahPage />} />
            <Route path="/kelas" element={<KelasPage />} />
            <Route path="/registrasi" element={<RegistrasiMKPage />} />

            {/* Role-Specific Routes */}
            <Route path="/jadwal-kuliah" element={<JadwalKuliahPage />} />
            <Route path="/hasil-studi" element={<HasilStudiPage />} />
            <Route path="/jadwal-mengajar" element={<JadwalMengajarPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
