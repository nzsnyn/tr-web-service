import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BookOpen, GraduationCap } from 'lucide-react';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { username, password });
      const { token, role, username: resUsername } = response.data;
      
      if (!role) {
        throw new Error("Role not found in response");
      }

      login(token, { id: 0, username: resUsername, role: role });
      
      // Redirect based on role
      if (role === 'ADMIN') navigate('/admin');
      else if (role === 'MAHASISWA') navigate('/mahasiswa');
      else if (role === 'DOSEN') navigate('/dosen');
      else navigate('/');

    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', padding: '2rem' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', padding: '1rem', background: 'var(--primary-color)', borderRadius: '16px', marginBottom: '1rem', color: 'white' }}>
            <BookOpen size={32} />
          </div>
          <h2>Sistem Akademik</h2>
          <p>Login to your account</p>
        </div>

        {error && (
          <div style={{ padding: '0.75rem', background: 'var(--danger)', color: 'white', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>Username</label>
            <input 
              type="text" 
              className="input-field" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required 
              placeholder="e.g. admin"
            />
          </div>
          
          <div className="input-group">
            <label>Password</label>
            <input 
              type="password" 
              className="input-field" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', justifyContent: 'center', marginTop: '1rem', padding: '0.75rem' }}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
          
          <div style={{ marginTop: '1.5rem', borderTop: '1px solid #e5e7eb', paddingTop: '1.5rem' }}>
            <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>Akses Cepat (Demo):</p>
            <button 
              type="button" 
              className="btn" 
              style={{ 
                width: '100%', 
                justifyContent: 'center', 
                padding: '0.75rem',
                background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(124, 58, 237, 0.1))',
                color: 'var(--primary-color)',
                border: '1px solid rgba(79, 70, 229, 0.2)',
                transition: 'all 0.2s'
              }}
              onClick={() => {
                setUsername('mahasiswa');
                setPassword('password');
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(79, 70, 229, 0.15)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(124, 58, 237, 0.1))'}
            >
              <GraduationCap size={18} style={{ marginRight: '0.5rem' }} /> Login sebagai Mahasiswa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
