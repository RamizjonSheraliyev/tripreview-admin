'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, Download, MoreHorizontal, Star, Filter } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [openMenu, setOpenMenu] = useState(null);
  const menuRef = useRef(null);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.append('search', search);
      const { data } = await api.get(`/admin/reviews?${params}`);
      setReviews(data.reviews || []);
      setPages(data.pages || 1);
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReviews(); }, [page]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenu(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const setStatus = async (id, status) => {
    try {
      await api.put(`/admin/reviews/${id}/status`, { status });
      toast.success('Yangilandi');
      fetchReviews();
    } catch { toast.error('Xato'); }
    setOpenMenu(null);
  };

  const remove = async (id) => {
    if (!confirm('O\'chirilsinmi?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success('O\'chirildi');
      fetchReviews();
    } catch { toast.error('Xato'); }
    setOpenMenu(null);
  };

  const exportCsv = () => {
    const csv = ['ID,From,Email,To,Email,Review,Rating,Verification,Date'];
    reviews.forEach((r, i) => {
      csv.push([
        r._id.slice(-4),
        `${r.user?.firstName || ''} ${r.user?.lastName || ''}`,
        r.user?.email || '',
        r.company?.name || r.car?.title || '',
        r.car?.company?.email || '',
        (r.body || '').replace(/,/g, ';').slice(0, 80),
        r.overallRating,
        r.isApproved ? 'Approved' : 'Pending',
        new Date(r.createdAt).toLocaleDateString()
      ].join(','));
    });
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'reviews.csv'; a.click();
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1600px]">
      <div className="text-sm text-gray-500 mb-4">👥 Management <span className="text-gray-300">/</span> ⭐ Reviews</div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-gray-200 mb-5">
        {[
          { label: 'Users', href: '/users/providers' },
          { label: 'Reviews', href: '/reviews' },
          { label: 'Bookings', href: '/bookings' },
          { label: 'Listings', href: '/listings' },
          { label: 'Transactions', href: '/transactions' }
        ].map(t => (
          <Link key={t.label} href={t.href}
            className={`pb-3 px-1 text-sm border-b-2 -mb-px ${
              t.label === 'Reviews' ? 'border-gray-900 text-gray-900 font-semibold' : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}>{t.label}</Link>
        ))}
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
        <Filter size={11} /> Filters
        <span className="bg-primary-light text-primary px-2 py-1 rounded ml-1">📅 13 June 2023 - 14 July 2023 ✕</span>
        <span className="ml-2">≡ Sorts</span>
        <span className="bg-primary-light text-primary px-2 py-1 rounded">↓ Registration date ✕</span>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetchReviews(); }}
          className="flex items-center bg-white border border-gray-200 rounded-lg overflow-hidden flex-1 max-w-md">
          <Search className="ml-3 text-gray-400" size={14} />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search" className="flex-1 px-3 py-2 text-sm outline-none" />
        </form>
        <button onClick={exportCsv} className="flex items-center gap-1.5 border border-gray-200 rounded-lg px-3 py-2 text-sm hover:bg-gray-50">
          <Download size={14} /> Export csv
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-3 py-2.5"><input type="checkbox" /></th>
                <Th>ID</Th><Th>From</Th><Th>Email</Th><Th>To</Th><Th>Email</Th><Th>Review</Th><Th>Rating</Th><Th>Verification</Th><Th>Date</Th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={11} className="text-center py-12 text-gray-500">Yuklanmoqda...</td></tr>
              : reviews.length === 0 ? <tr><td colSpan={11} className="text-center py-12 text-gray-500">Sharhlar yo'q</td></tr>
              : reviews.map((r, idx) => (
                <tr key={r._id} className="border-b border-gray-100 hover:bg-gray-50/50">
                  <td className="px-3 py-2.5"><input type="checkbox" /></td>
                  <td className="px-3 py-2.5 text-xs text-gray-500">{String((page-1)*10 + idx + 1).padStart(2, '0')}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary-light text-primary font-bold flex items-center justify-center text-xs">
                        {r.user?.firstName?.[0] || 'U'}
                      </div>
                      <span className="text-xs">{r.user?.firstName} {r.user?.lastName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-gray-600 truncate max-w-[140px]">{r.user?.email}</td>
                  <td className="px-3 py-2.5 text-xs">{r.company?.name || r.car?.title || '—'}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-600 truncate max-w-[140px]">{r.car?.company?.email || '—'}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-600 max-w-[200px] truncate">{r.body}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1 text-xs">
                      <Star size={11} className="text-primary fill-primary" />
                      <span>{(r.overallRating || 0).toFixed(1)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    {r.isApproved
                      ? <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-green-100 text-green-700">Approved</span>
                      : <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-yellow-100 text-yellow-700">Pending</span>}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-gray-500">{new Date(r.createdAt).toLocaleDateString('en-GB')}</td>
                  <td className="px-3 py-2.5 text-right relative">
                    <button onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === r._id ? null : r._id); }}
                      className="p-1 hover:bg-gray-100 rounded"><MoreHorizontal size={14} /></button>
                    {openMenu === r._id && (
                      <div ref={menuRef} className="absolute right-0 top-9 z-30 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-44 text-left">
                        <div className="px-3 py-1 text-[10px] uppercase text-gray-400 font-semibold">Verification</div>
                        <button onClick={() => setStatus(r._id, 'successful')}
                          className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                          <span className="w-2 h-2 rounded-full bg-green-500"></span> Successful
                        </button>
                        <button onClick={() => setStatus(r._id, 'pending')}
                          className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                          <span className="w-2 h-2 rounded-full bg-yellow-500"></span> Pending
                        </button>
                        <button onClick={() => setStatus(r._id, 'failed')}
                          className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                          <span className="w-2 h-2 rounded-full bg-red-500"></span> Failed
                        </button>
                        <div className="border-t border-gray-100 my-1"></div>
                        <button onClick={() => remove(r._id)}
                          className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-50 text-red-600">🗑 Delete</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
          <button onClick={() => setPage(Math.max(1, page-1))} disabled={page === 1}
            className="text-xs px-3 py-1.5 border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-40">Previous</button>
          <span className="text-xs text-gray-500">Page {page} of {pages}</span>
          <button onClick={() => setPage(Math.min(pages, page+1))} disabled={page === pages}
            className="text-xs px-3 py-1.5 border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>
  );
}

const Th = ({ children }) => <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase">{children}</th>;
