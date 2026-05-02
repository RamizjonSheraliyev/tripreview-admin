'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, Download, MoreHorizontal } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [openMenu, setOpenMenu] = useState(null);
  const [sortBy, setSortBy] = useState('-createdAt');
  const [filterStatus, setFilterStatus] = useState('');
  const menuRef = useRef(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15, sort: sortBy });
      if (search) params.append('search', search);
      if (filterStatus) params.append('status', filterStatus);
      const { data } = await api.get(`/admin/bookings?${params}`);
      setBookings(data.bookings || []);
      setPages(data.pages || 1);
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page, sortBy, filterStatus]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenu(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const setStatus = async (id, status) => {
    try {
      await api.put(`/admin/bookings/${id}/status`, { status });
      toast.success('Yangilandi');
      fetch();
    } catch { toast.error('Xato'); }
    setOpenMenu(null);
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1600px]">
      <div className="text-sm text-gray-500 mb-4">👥 Management <span className="text-gray-300">/</span> 📅 Bookings</div>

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
              t.label === 'Bookings' ? 'border-gray-900 text-gray-900 font-semibold' : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}>{t.label}</Link>
        ))}
      </div>

      <div className="flex items-center justify-end gap-2 text-xs mb-3">
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
          className="border border-gray-200 rounded px-2 py-1 outline-none">
          <option value="-createdAt">↓ Newest</option>
          <option value="createdAt">↑ Oldest</option>
          <option value="-total">↓ Highest amount</option>
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded px-2 py-1 outline-none">
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Contacted">Contacted</option>
          <option value="Resolved">Resolved</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetch(); }}
          className="flex items-center bg-white border border-gray-200 rounded-lg overflow-hidden flex-1 max-w-md">
          <Search className="ml-3 text-gray-400" size={14} />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search" className="flex-1 px-3 py-2 text-sm outline-none" />
        </form>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <Th>Order ID</Th><Th>Customer</Th><Th>Email</Th><Th>Listing</Th><Th>Company</Th>
                <Th>Pick up</Th><Th>Drop off</Th><Th>Location</Th>
                <Th>Total</Th><Th>Status</Th><Th>Payment</Th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={12} className="text-center py-12 text-gray-500">Yuklanmoqda...</td></tr>
              : bookings.length === 0 ? <tr><td colSpan={12} className="text-center py-12 text-gray-500">Bookinglar yo'q</td></tr>
              : bookings.map(b => (
                <tr key={b._id} className="border-b border-gray-100 hover:bg-gray-50/50">
                  <td className="px-3 py-2.5 text-xs font-mono">{b.orderId}</td>
                  <td className="px-3 py-2.5 text-sm">{b.fullName}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-600">{b.email}</td>
                  <td className="px-3 py-2.5 text-xs">{b.car?.title || '—'}</td>
                  <td className="px-3 py-2.5 text-xs">{b.company?.name || '—'}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-500 whitespace-nowrap">
                    {b.pickUpDate ? new Date(b.pickUpDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-gray-500 whitespace-nowrap">
                    {b.dropOffDate ? new Date(b.dropOffDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-gray-500 truncate max-w-[150px]" title={b.pickUpLocation}>{b.pickUpLocation || '—'}</td>
                  <td className="px-3 py-2.5 font-semibold text-sm">{b.currency} {b.total?.toFixed(2)}</td>
                  <td className="px-3 py-2.5"><StatusChip status={b.status} /></td>
                  <td className="px-3 py-2.5"><PayChip status={b.paymentStatus} /></td>
                  <td className="px-3 py-2.5 text-right relative">
                    <div className="flex items-center gap-1 justify-end">
                      <a href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'}/bookings/${b._id}/pdf`}
                        target="_blank" rel="noreferrer"
                        className="text-primary hover:underline text-xs px-2">⬇ PDF</a>
                      <button onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === b._id ? null : b._id); }}
                        className="p-1 hover:bg-gray-100 rounded"><MoreHorizontal size={14} /></button>
                    </div>
                    {openMenu === b._id && (
                      <div ref={menuRef} className="absolute right-0 top-9 z-30 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-40 text-left">
                        <div className="px-3 py-1 text-[10px] uppercase text-gray-400 font-semibold">Set status</div>
                        <BtnSt onClick={() => setStatus(b._id, 'Active')} dot="bg-blue-500">Active</BtnSt>
                        <BtnSt onClick={() => setStatus(b._id, 'Contacted')} dot="bg-yellow-500">Contacted</BtnSt>
                        <BtnSt onClick={() => setStatus(b._id, 'Resolved')} dot="bg-green-500">Resolved</BtnSt>
                        <BtnSt onClick={() => setStatus(b._id, 'Cancelled')} dot="bg-red-500">Cancelled</BtnSt>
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

function BtnSt({ children, onClick, dot }) {
  return <button onClick={onClick}
    className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
    <span className={`w-2 h-2 rounded-full ${dot}`}></span> {children}
  </button>;
}

function StatusChip({ status }) {
  const colors = { Active: 'bg-blue-100 text-blue-700', Contacted: 'bg-yellow-100 text-yellow-700',
    Resolved: 'bg-green-100 text-green-700', Cancelled: 'bg-red-100 text-red-700' };
  return <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${colors[status] || 'bg-gray-100 text-gray-700'}`}>{status}</span>;
}

function PayChip({ status }) {
  const colors = { paid: 'bg-green-100 text-green-700', pending: 'bg-yellow-100 text-yellow-700', refunded: 'bg-gray-100 text-gray-700' };
  return <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${colors[status] || 'bg-gray-100 text-gray-700'}`}>{status}</span>;
}
