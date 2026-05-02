'use client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, XCircle, ExternalLink, Loader2, Building2, User, Mail, Phone } from 'lucide-react';
import api from '../../lib/api';

export default function AdminCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/companies/submitted/list');
      setCompanies(data || []);
    } catch {
      toast.error('Xatolik');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompanies(); }, []);

  const handleApprove = async (id) => {
    if (!confirm('Bu kompaniyani tasdiqlaysizmi? Foydalanuvchiga "business" role beriladi.')) return;
    setActionLoading(id);
    try {
      await api.put(`/companies/${id}/approve`);
      toast.success('Tasdiqlandi! User business akkauntga ega bo\'ldi.');
      fetchCompanies();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xatolik');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRevoke = async (id) => {
    if (!confirm('Tasdiqni bekor qilasizmi? User\'dan business role olib tashlanadi.')) return;
    setActionLoading(id);
    try {
      await api.put(`/companies/${id}/revoke`);
      toast.success('Bekor qilindi');
      fetchCompanies();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xatolik');
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = companies.filter(c => {
    if (filter === 'pending') return c.isPending;
    if (filter === 'approved') return !c.isPending && c.isVerified;
    return true;
  });

  const counts = {
    all: companies.length,
    pending: companies.filter(c => c.isPending).length,
    approved: companies.filter(c => !c.isPending && c.isVerified).length
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Companies</h1>
        <p className="text-sm text-gray-text">Foydalanuvchilar tomonidan yuborilgan kompaniyalar</p>
      </div>

      <div className="flex gap-2 mb-4 border-b border-gray-border">
        {[
          { key: 'all', label: 'Barchasi' },
          { key: 'pending', label: 'Kutilmoqda' },
          { key: 'approved', label: 'Tasdiqlangan' }
        ].map(t => (
          <button key={t.key} onClick={() => setFilter(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
              filter === t.key ? 'border-primary text-primary' : 'border-transparent text-gray-text hover:text-dark'
            }`}>
            {t.label} <span className="text-xs ml-1 opacity-70">({counts[t.key]})</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white border border-gray-border rounded-xl p-12 text-center text-gray-text">
          <Loader2 className="animate-spin mx-auto mb-2" size={24} />
          Yuklanmoqda...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-gray-border rounded-xl p-12 text-center">
          <Building2 className="mx-auto text-gray-text mb-3" size={40} />
          <p className="text-gray-text">Hech narsa topilmadi</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const isApproved = !c.isPending && c.isVerified;
            const isLoading = actionLoading === c._id;
            return (
              <div key={c._id} className="bg-white border border-gray-border rounded-xl p-5">
                <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <h3 className="font-bold text-base">{c.name}</h3>
                      {isApproved ? (
                        <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                          <CheckCircle2 size={12} /> Tasdiqlangan
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                          ⏳ Kutilmoqda
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-text mb-3">
                      <a href={c.website} target="_blank" rel="noreferrer"
                        className="flex items-center gap-1 hover:text-primary truncate max-w-xs">
                        <ExternalLink size={14} /> {c.website}
                      </a>
                      <span className="bg-gray-bg px-2 py-0.5 rounded text-xs">{c.businessArea}</span>
                    </div>

                    {c.submittedBy && (
                      <div className="border-t border-gray-border pt-3 text-xs text-gray-text space-y-1">
                        <div className="flex items-center gap-2">
                          <User size={12} className="text-gray-text" />
                          <span className="font-medium text-dark">
                            {c.submittedBy.firstName} {c.submittedBy.lastName}
                          </span>
                          {c.submittedBy.role === 'business' && (
                            <span className="text-[10px] bg-primary-light text-primary px-2 py-0.5 rounded-full">🏢 Business</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail size={12} /> {c.submittedBy.email}
                        </div>
                        {c.submittedBy.phone && (
                          <div className="flex items-center gap-2">
                            <Phone size={12} /> {c.submittedBy.phone}
                          </div>
                        )}
                        <div className="text-xs text-gray-text mt-1">
                          Yuborilgan: {new Date(c.createdAt).toLocaleString()}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 flex-shrink-0">
                    {isApproved ? (
                      <>
                        <span className="px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-medium">
                          ✓ Tasdiqlangan
                        </span>
                        <button onClick={() => handleRevoke(c._id)} disabled={isLoading}
                          className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-60">
                          {isLoading ? <Loader2 className="animate-spin" size={14} /> : <XCircle size={14} />}
                          Bekor qilish
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => handleApprove(c._id)} disabled={isLoading}
                          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-60">
                          {isLoading ? <Loader2 className="animate-spin" size={14} /> : <CheckCircle2 size={14} />}
                          Tasdiqlash
                        </button>
                        <button onClick={() => handleRevoke(c._id)} disabled={isLoading}
                          className="flex items-center gap-2 border border-gray-border hover:bg-gray-bg text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-60">
                          <XCircle size={14} /> Bekor
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
