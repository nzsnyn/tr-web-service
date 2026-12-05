import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    password: '',
    email: '',
    nim: '',
    nama: '',
    jurusan: '',
    angkatan: new Date().getFullYear(),
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        ...form,
        username: form.nim, // Force username to be NIM
        angkatan: Number(form.angkatan),
      });
      navigate('/dashboard');
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Registrasi gagal. Periksa kembali data Anda.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card slide-up">
        <div className="auth-brand">
          <div className="auth-brand-icon">SA</div>
          <h1>Daftar Akun</h1>
          <p>Registrasi sebagai Mahasiswa</p>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-nim">
              NIM (Nomor Induk Mahasiswa) / Username
            </label>
            <input
              id="reg-nim"
              className="form-input"
              type="text"
              name="nim"
              placeholder="Masukkan NIM Anda"
              value={form.nim}
              onChange={handleChange}
              required
              minLength={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">
                Password
              </label>
              <input
                id="reg-password"
                className="form-input"
                type="password"
                name="password"
                placeholder="Min. 6 karakter"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Email
            </label>
            <input
              id="reg-email"
              className="form-input"
              type="email"
              name="email"
              placeholder="email@contoh.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-nama">
                Nama Lengkap
              </label>
              <input
                id="reg-nama"
                className="form-input"
                type="text"
                name="nama"
                placeholder="Nama lengkap"
                value={form.nama}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-jurusan">
                Jurusan
              </label>
              <input
                id="reg-jurusan"
                className="form-input"
                type="text"
                name="jurusan"
                placeholder="Informatika"
                value={form.jurusan}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-angkatan">
                Angkatan
              </label>
              <input
                id="reg-angkatan"
                className="form-input"
                type="number"
                name="angkatan"
                placeholder="2024"
                value={form.angkatan}
                onChange={handleChange}
                required
                min={2000}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block btn-lg mt-2"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner" /> Memproses...
              </>
            ) : (
              'Daftar'
            )}
          </button>
        </form>

        <p className="text-center mt-3 text-muted" style={{ fontSize: '13px' }}>
          Sudah punya akun? <Link to="/login">Masuk</Link>
        </p>
      </div>
    </div>
  );
}
