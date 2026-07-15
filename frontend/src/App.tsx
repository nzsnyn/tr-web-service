import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import SemesterManagement from './pages/admin/SemesterManagement';

import MataKuliahManagement from './pages/admin/MataKuliahManagement';
import MahasiswaManagement from './pages/admin/MahasiswaManagement';
import DosenManagement from './pages/admin/DosenManagement';
import KelasManagement from './pages/admin/KelasManagement';
import MahasiswaDashboard from './pages/mahasiswa/MahasiswaDashboard';

import PersetujuanKRS from './pages/admin/PersetujuanKRS';
import UserManagement from './pages/admin/UserManagement';
import IsiKRS from './pages/mahasiswa/IsiKRS';
import TranskripKHS from './pages/mahasiswa/TranskripKHS';
import DosenDashboard from './pages/dosen/DosenDashboard';
import JadwalMengajar from './pages/dosen/JadwalMengajar';
import InputNilai from './pages/dosen/InputNilai';

// Placeholder for Dashboards
const AdminDashboard = () => <div style={{padding:'2rem'}}><h2>Admin Dashboard</h2><p>Selamat datang di panel admin.</p></div>;
const Unauthorized = () => <div style={{padding:'2rem'}}><h2>Unauthorized</h2><p>You don't have access to this page.</p></div>;


function App() {
  return (
    <AuthProvider>
      <div className="app-container">
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route element={<Layout />}>
              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<UserManagement />} />
                <Route path="/admin/semester" element={<SemesterManagement />} />
                <Route path="/admin/mata-kuliah" element={<MataKuliahManagement />} />
                <Route path="/admin/kelas" element={<KelasManagement />} />
                <Route path="/admin/mahasiswa" element={<MahasiswaManagement />} />
                <Route path="/admin/dosen" element={<DosenManagement />} />
                <Route path="/admin/persetujuan" element={<PersetujuanKRS />} />
              </Route>
              
              <Route element={<ProtectedRoute allowedRoles={['MAHASISWA']} />}>
                <Route path="/mahasiswa" element={<MahasiswaDashboard />} />
                <Route path="/mahasiswa/krs" element={<IsiKRS />} />
                <Route path="/mahasiswa/transkrip" element={<TranskripKHS />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['DOSEN']} />}>
                <Route path="/dosen" element={<DosenDashboard />} />
                <Route path="/dosen/jadwal" element={<JadwalMengajar />} />
                <Route path="/dosen/input-nilai" element={<InputNilai />} />
              </Route>
            </Route>

            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </div>
    </AuthProvider>
  );
}

export default App;
