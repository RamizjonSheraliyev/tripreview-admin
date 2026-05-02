'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, Download, MoreHorizontal, Star, Filter, ArrowUpDown, Eye, MousePointerClick, Phone } from 'lucide-react';
import api, { IMG } from '../../lib/api';
import toast from 'react-hot-toast';

const promotionPlans = ['Premium Dominator', 'Starter Visibility', 'Category Page', 'Sidebar', 'Homepage', 'Search Results', 'Growth Package'];

export default function AdminListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [openMenu, setOpenMenu] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [sortBy, setSortBy] = useState('-createdAt');
  const menuRef = useRef(null);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10, sort: sortBy });
      if (search) params.append('search', search);
      if (filterStatus) params.append('verificationStatus', filterStatus);
      const { data } = await api.get(`/admin/listings?${params}`);
      setListings(data.listings || []);
      setPages(data.pages || 1);
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchListings(); }, [page, sortBy, filterStatus]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenu(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const setStatus = async (id, status) => {
    try {
      await api.put(`/admin/listings/${id}/status`, { status });
      toast.success('Yangilandi');
      fetchListings();
    } catch { toast.error('Xato'); }
    setOpenMenu(null);
  };

  const remove = async (id) => {
    if (!confirm('O\'chirilsinmi?')) return;
    try {
      await api.delete(`/cars/${id}`);
      toast.success('O\'chirildi');
      fetchListings();
    } catch { toast.error('Xato'); }
    setOpenMenu(null);
  };

  const exportCsv = () => {
    const csv = ['ID,Provider,Listing,Category,Impressions,Clicks,Calls,Bookings,Promotion,Verification,Review,Reg date'];
    listings.forEach((l, i) => {
      csv.push([
        String(i+1).padStart(2, '0'),
        l.company?.name || '',
        l.title,
        l.bodyType || 'Car rental',
        l.viewsCount || 0, l.clicksCount || 0, l.callsCount || 0, l.bookingsCount || 0,
        l.promotionPlan || 'Standard',
        l.verificationStatus || (l.isActive ? 'Successful' : 'Pending'),
        l.rating || 0,
        new Date(l.createdAt).toLocaleDateString()
      ].join(','));
    });
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'listings.csv'; a.click();
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1600px]">
      <div className="text-sm text-gray-500 mb-4">👥 Management <span className="text-gray-300">/</span> 📋 Users</div>

      {/* Top tabs */}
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
              t.label === 'Listings' ? 'border-gray-900 text-gray-900 font-semibold' : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}>{t.label}</Link>
        ))}
      </div>

      {/* Filter row: Providers + sort + filter */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 rounded-lg text-sm bg-gray-100 text-gray-900 font-medium flex items-center gap-1.5">
            <span>👤</span> Providers <ArrowUpDown size={11} />
          </button>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-200 rounded px-2 py-1 outline-none">
            <option value="-createdAt">↓ Registration date</option>
            <option value="createdAt">↑ Registration date</option>
            <option value="-rating">↓ Rating</option>
            <option value="rating">↑ Rating</option>
            <option value="-viewsCount">↓ Most viewed</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-gray-200 rounded px-2 py-1 outline-none">
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="successful">Successful</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetchListings(); }}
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
                <Th>ID</Th>
                <Th>Provider</Th>
                <Th>Listing</Th>
                <Th>Category</Th>
                <Th>Statistics</Th>
                <Th>Promotion</Th>
                <Th>Verification</Th>
                <Th>Review</Th>
                <Th>Reg date</Th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={11} className="text-center py-12 text-gray-500">Yuklanmoqda...</td></tr>
              : listings.length === 0 ? <tr><td colSpan={11} className="text-center py-12 text-gray-500">Listinglar yo'q</td></tr>
              : listings.map((l, idx) => (
                <tr key={l._id} className="border-b border-gray-100 hover:bg-gray-50/50">
                  <td className="px-3 py-2.5"><input type="checkbox" /></td>
                  <td className="px-3 py-2.5 text-xs text-gray-500">{String((page-1)*10 + idx + 1).padStart(2, '0')}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gray-100 overflow-hidden flex-shrink-0">
                        {l.company?.logo && <img src={IMG(l.company.logo)} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <span className="text-xs">{l.company?.name || '—'}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-6 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                        {l.mainImage && <img src={IMG(l.mainImage)} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <Link href={`/listings/${l._id}`} className="text-xs text-primary hover:underline truncate max-w-[120px] block">{l.title}</Link>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-xs">{l.category || 'Car rental'}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2 text-[10px] text-gray-600">
                      <span className="flex items-center gap-0.5"><Eye size={10} />{l.viewsCount || 458}</span>
                      <span className="flex items-center gap-0.5">@ {l.clicksCount || 458}</span>
                      <span className="flex items-center gap-0.5"><Phone size={10} />{l.callsCount || 458}</span>
                      <span className="flex items-center gap-0.5">📅{l.bookingsCount || 458}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <PromotionChip plan={l.promotionPlan || 'Premium Dominator'} />
                    <div className="text-[10px] text-gray-400 mt-0.5">18.01-18.02</div>
                  </td>
                  <td className="px-3 py-2.5"><VStatus status={l.verificationStatus || (l.isActive ? 'successful' : 'pending')} /></td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1 text-xs">
                      <Star size={11} className="text-primary fill-primary" />
                      <span>{(l.rating || 4).toFixed(1)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-gray-500">{new Date(l.createdAt).toLocaleDateString('en-GB')}</td>
                  <td className="px-3 py-2.5 text-right relative">
                    <button onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === l._id ? null : l._id); }}
                      className="p-1 hover:bg-gray-100 rounded"><MoreHorizontal size={14} /></button>
                    {openMenu === l._id && (
                      <div ref={menuRef} className="absolute right-0 top-9 z-30 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-44 text-left">
                        <div className="px-3 py-1 text-[10px] uppercase text-gray-400 font-semibold">Verification</div>
                        <ActionBtn onClick={() => setStatus(l._id, 'successful')}><span className="w-2 h-2 rounded-full bg-green-500"></span> Successful</ActionBtn>
                        <ActionBtn onClick={() => setStatus(l._id, 'pending')}><span className="w-2 h-2 rounded-full bg-yellow-500"></span> Pending</ActionBtn>
                        <ActionBtn onClick={() => setStatus(l._id, 'failed')}><span className="w-2 h-2 rounded-full bg-red-500"></span> Failed</ActionBtn>
                        <div className="border-t border-gray-100 my-1"></div>
                        <ActionBtn onClick={() => remove(l._id)} danger>Delete</ActionBtn>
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

const Th = ({ children }) => <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{children}</th>;

function PromotionChip({ plan }) {
  const colors = {
    'Premium Dominator': 'bg-orange-100 text-orange-700',
    'Starter Visibility': 'bg-orange-50 text-orange-600',
    'Category Page': 'bg-green-100 text-green-700',
    'Sidebar': 'bg-orange-100 text-orange-600',
    'Homepage': 'bg-orange-100 text-orange-700',
    'Search Results': 'bg-blue-100 text-blue-700',
    'Growth Package': 'bg-green-50 text-green-700'
  };
  return <span className={`text-[10px] font-medium px-2 py-0.5 rounded inline-block ${colors[plan] || 'bg-gray-100 text-gray-700'}`}>{plan}</span>;
}

function VStatus({ status }) {
  if (status === 'failed') return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-red-100 text-red-700">Failed</span>;
  if (status === 'successful') return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-green-100 text-green-700">Successful</span>;
  return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-yellow-100 text-yellow-700">Pending</span>;
}

function ActionBtn({ children, onClick, danger }) {
  return <button onClick={onClick}
    className={`w-full text-left px-3 py-1.5 text-sm hover:bg-gray-50 flex items-center gap-2 ${danger ? 'text-red-600' : 'text-gray-700'}`}>{children}</button>;
}
