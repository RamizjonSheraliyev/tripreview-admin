'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Download } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminTransactionsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.append('search', search);
      const { data } = await api.get(`/admin/transactions?${params}`);
      setItems(data.transactions || []);
      setPages(data.pages || 1);
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page]);

  return (
    <div className="p-6 lg:p-8 max-w-[1600px]">
      <div className="text-sm text-gray-500 mb-4">👥 Management <span className="text-gray-300">/</span> 💳 Transactions</div>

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
              t.label === 'Transactions' ? 'border-gray-900 text-gray-900 font-semibold' : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}>{t.label}</Link>
        ))}
      </div>

      <div className="flex items-center gap-3 mb-4">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetch(); }}
          className="flex items-center bg-white border border-gray-200 rounded-lg overflow-hidden flex-1 max-w-md">
          <Search className="ml-3 text-gray-400" size={14} />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID or customer" className="flex-1 px-3 py-2 text-sm outline-none" />
        </form>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <Th>Order ID</Th><Th>Customer</Th><Th>Email</Th><Th>Listing</Th><Th>Company</Th><Th>Date</Th><Th>Method</Th><Th>Amount</Th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase">PDF</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={9} className="text-center py-12 text-gray-500">Yuklanmoqda...</td></tr>
              : items.length === 0 ? <tr><td colSpan={9} className="text-center py-12 text-gray-500">Tranziksiyalar yo'q</td></tr>
              : items.map(t => (
                <tr key={t._id} className="border-b border-gray-100 hover:bg-gray-50/50">
                  <td className="px-3 py-2.5 text-xs font-mono">{t.orderId}</td>
                  <td className="px-3 py-2.5 text-sm">{t.fullName}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-600 truncate max-w-[180px]">{t.email}</td>
                  <td className="px-3 py-2.5 text-xs">{t.car?.title || '—'}</td>
                  <td className="px-3 py-2.5 text-xs">{t.company?.name || '—'}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-500">{new Date(t.createdAt).toLocaleDateString('en-GB')}</td>
                  <td className="px-3 py-2.5 text-xs">{t.paymentMethod}</td>
                  <td className="px-3 py-2.5 font-bold text-sm text-primary">{t.currency} {t.total?.toFixed(2)}</td>
                  <td className="px-3 py-2.5 text-right">
                    <a href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'}/bookings/${t._id}/pdf`}
                      target="_blank" rel="noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline text-xs">
                      <Download size={12} /> PDF
                    </a>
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
