import { useEffect, useState } from 'react';
import api from '../../services/api';

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  status: string;
  createdAt?: string;
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'DOSEN',
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      // Handle paginated response
      setUsers(res.data.content || res.data || []);
    } catch (err: any) {
      setError('Gagal memuat data users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus user ini?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch {
      setError('Gagal menghapus user.');
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await api.patch(`/users/${id}/status?status=${status}`);
      fetchUsers();
    } catch {
      setError(`Gagal mengubah status menjadi ${status}.`);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/users', {
        ...form,
        status: 'APPROVED', // Auto approve for admin-created users
      });
      setShowModal(false);
      setForm({ username: '', email: '', password: '', role: 'DOSEN' });
      fetchUsers();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal membuat user.');
    }
  };

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <div className="card-header">
        <h1 className="card-title" style={{ fontSize: '20px' }}>
          👤 User Management
        </h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Tambah User
        </button>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-icon">👤</div>
                      <div className="empty-state-text">Belum ada user.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                      {u.username}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span
                        className={`badge ${
                          u.role === 'ADMIN'
                            ? 'badge-danger'
                            : u.role === 'DOSEN'
                            ? 'badge-info'
                            : 'badge-success'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          u.status === 'APPROVED'
                            ? 'badge-success'
                            : u.status === 'PENDING'
                            ? 'badge-warning'
                            : 'badge-danger'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {u.status === 'PENDING' && (
                          <>
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleStatusChange(u.id, 'APPROVED')}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-warning btn-sm"
                              onClick={() => handleStatusChange(u.id, 'REJECTED')}
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(u.id)}
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Tambah User Baru</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleCreateUser}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select
                    className="form-input"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="DOSEN">Dosen</option>
                    <option value="MAHASISWA">Mahasiswa</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Username (Gunakan NIDN untuk Dosen / NIM untuk Mahasiswa)
                  </label>
                  <input
                    className="form-input"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    required
                    minLength={3}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-input"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    minLength={6}
                  />
                </div>
                <div className="alert alert-info mt-3" style={{ fontSize: '13px' }}>
                  💡 <strong>Catatan Penting:</strong> Setelah membuat akun login ini, pastikan Anda juga 
                  menambahkan profil {form.role.toLowerCase()} tersebut di menu <strong>Data Master</strong> dengan 
                  NIDN/NIM yang <strong>sama persis</strong> agar datanya tersinkronisasi.
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Simpan User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
