'use client';
import './globals.css';
import { usePathname } from 'next/navigation';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from '../context/AuthContext';
import Sidebar from '../components/layout/Sidebar';

function LayoutInner({ children }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const isLogin = pathname === '/login';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-text">Yuklanmoqda...</div>
      </div>
    );
  }

  if (isLogin) return <>{children}</>;
  if (!user) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <LayoutInner>{children}</LayoutInner>
          <Toaster position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}
