'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Mail, Lock, Loader2 } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/admin/login', form);
      login(data);
      toast.success('Xush kelibsiz, admin!');
      router.push('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xatolik');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-primary/10 to-white">
      <div className="bg-white border border-gray-border rounded-2xl p-8 w-full max-w-md shadow-lg">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">⭐</div>
          <h1 className="text-2xl font-bold mb-1">TripReview Admin</h1>
          <p className="text-sm text-gray-text">Boshqaruv paneliga kirish</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-text" size={18} />
            <input type="email" required value={form.email}
              onChange={(e) => setForm({...form, email: e.target.value})}
              placeholder="admin@tripreview.ae"
              className="w-full pl-11 pr-4 py-3 border border-gray-border rounded-lg outline-none focus:border-primary text-sm" />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-text" size={18} />
            <input type="password" required value={form.password}
              onChange={(e) => setForm({...form, password: e.target.value})}
              placeholder="Parol"
              className="w-full pl-11 pr-4 py-3 border border-gray-border rounded-lg outline-none focus:border-primary text-sm" />
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark text-white py-3 rounded-lg font-semibold transition disabled:opacity-60 flex items-center justify-center gap-2">
            {loading && <Loader2 className="animate-spin" size={18} />}
            Kirish
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-gray-border text-xs text-gray-text text-center">
          Default: admin@tripreview.ae / Admin@12345
        </div>
      </div>
    </div>
  );
}
