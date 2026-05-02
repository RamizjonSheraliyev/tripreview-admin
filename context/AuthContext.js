'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Cookies from 'js-cookie';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const saved = Cookies.get('admin_user');
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch (e) {}
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) {
      const isPublic = pathname === '/login';
      if (!user && !isPublic) router.push('/login');
      if (user && isPublic) router.push('/dashboard');
    }
  }, [loading, user, pathname]);

  const login = (userData) => {
    const { token, ...u } = userData;
    Cookies.set('admin_token', token, { expires: 7 });
    Cookies.set('admin_user', JSON.stringify(u), { expires: 7 });
    setUser(u);
  };

  const logout = () => {
    Cookies.remove('admin_token');
    Cookies.remove('admin_user');
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
