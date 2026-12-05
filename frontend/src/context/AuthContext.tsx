import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import api from '../services/api';

interface User {
  username: string;
  role: 'ADMIN' | 'MAHASISWA' | 'DOSEN';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  token: string;
  nama?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
  isMahasiswa: boolean;
  isDosen: boolean;
}

interface RegisterData {
  username: string;
  password: string;
  email: string;
  nim: string;
  nama: string;
  jurusan: string;
  angkatan: number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      // Only attempt to fetch if nama is not set, or if it's identical to username (fallback state)
      if (user && (!user.nama || user.nama === user.username) && user.status === 'APPROVED') {
        try {
          let fetchedNama = user.username;
          if (user.role === 'MAHASISWA') {
            const res = await api.get(`/mahasiswa/nim/${user.username}`);
            fetchedNama = res.data.nama;
          } else if (user.role === 'DOSEN') {
            const res = await api.get(`/dosen/nidn/${user.username}`);
            fetchedNama = res.data.nama;
          } else if (user.role === 'ADMIN') {
            fetchedNama = 'Administrator';
          }
          
          if (user.nama !== fetchedNama) {
            const updatedUser = { ...user, nama: fetchedNama };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
          }
        } catch (e) {
          // If profile not found, fallback to username
          if (user.nama !== user.username) {
            const updatedUser = { ...user, nama: user.username };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
          }
        }
      }
    };
    fetchProfile();
  }, [user?.username, user?.status, user?.role, user?.nama]);

  const login = async (username: string, password: string) => {
    const res = await api.post('/auth/login', { username, password });
    const userData: User = {
      username: res.data.username,
      role: res.data.role,
      status: res.data.status,
      token: res.data.token,
    };
    localStorage.setItem('token', userData.token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const register = async (data: RegisterData) => {
    const res = await api.post('/auth/register', data);
    const userData: User = {
      username: res.data.username,
      role: res.data.role,
      status: res.data.status,
      token: res.data.token,
    };
    localStorage.setItem('token', userData.token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAdmin: user?.role === 'ADMIN',
        isMahasiswa: user?.role === 'MAHASISWA',
        isDosen: user?.role === 'DOSEN',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
