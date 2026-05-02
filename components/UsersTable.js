'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Search, Download, MoreHorizontal, Star, ArrowUpDown } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

export default function UsersTable({ role, subTabs }) {
  const pathname = usePathname();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [openMenu, setOpenMenu] = useState(null);
  const [sortBy, setSortBy] = useState('-createdAt');
  const [filterStatus, setFilterStatus] = useState('');
  const menuRef = useRef(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ role, page, limit: 10, sort: sortBy });
      if (search) params.append('search', search);
      if (filterStatus) params.append('verificationStatus', filterStatus);
      const { data } = await api.get(`/admin/users?${params}`);
      setUsers(data.users || []);
      setPages(data.pages || 1);
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [role, page, sortBy, filterStatus]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenu(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const exportCsv = () => {
    const csv = ['ID,Name,Phone,Email,Subscription,Verification,Listings,Rating,Reg date'];
    users.forEach((u, i) => {
      csv.push([
        u._id.slice(-4),
        `${u.firstName || ''} ${u.lastName || ''}`,
        u.phone || '',
        u.email,
        u.businessCompanyData?.plan || 'Basic',
        u.isBlocked ? 'Failed' : (u.isVerified ? 'Successful' : 'Pending'),
        u.listingsCount || 0,
        u.rating || 0,
        new Date(u.createdAt).toLocaleDateString()
      ].join(','));
    });
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${role}.csv`; a.click();
  };

  const loginAs = async (userId) => {
    try {
      const { data } = await api.post(`/admin/users/${userId}/login-as`);
      Cookies.set('token', data.token, { expires: 30 });
      const userObj = {
        _id: data._id, firstName: data.firstName, lastName: data.lastName,
        email: data.email, role: data.role, businessCompany: data.businessCompany,
        avatar: data.avatar, preferredCurrency: data.preferredCurrency
      };
      Cookies.set('user', JSON.stringify(userObj), { expires: 30 });
      const url = (process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000') + (data.role === 'business' ? '/business/dashboard' : '/profile');
      window.open(url, '_blank');
      toast.success('Kirildi');
    } catch (err) { toast.error(err.response?.data?.message || 'Xato'); }
    setOpenMenu(null);
  };

  const setStatus = async (userId, status) => {
    try {
      await api.put(`/admin/users/${userId}/status`, { status });
      toast.success('Status yangilandi');
      fetchUsers();
    } catch { toast.error('Xato'); }
    setOpenMenu(null);
  };

  const action = async (userId, type) => {
    const messages = { block: 'Bloklash?', restrict: 'Cheklov?', delete: 'O\'chirish?' };
    if (!confirm(messages[type])) return;
    try {
      if (type === 'delete') await api.delete(`/admin/users/${userId}`);
      else await api.put(`/admin/users/${userId}/${type}`);
      toast.success('Bajarildi');
      fetchUsers();
    } catch { toast.error('Xato'); }
    setOpenMenu(null);
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1600px]">
      <div className="text-sm text-gray-500 mb-4">👥 Management <span className="text-gray-300">/</span> 👥 Users</div>

      <div className="flex items-center gap-6 border-b border-gray-200 mb-5">
        {[
          { label: 'Users', href: pathname },
          { label: 'Reviews', href: '/reviews' },
          { label: 'Bookings', href: '/bookings' },
          { label: 'Listings', href: '/listings' },
          { label: 'Transactions', href: '/transactions' }
        ].map(t => (
          <Link key={t.label} href={t.href}
            className={`pb-3 px-1 text-sm border-b-2 -mb-px ${
              t.label === 'Users' ? 'border-gray-900 text-gray-900 font-semibold' : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}>{t.label}</Link>
        ))}
      </div>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          {subTabs.map(s => (
            <Link key={s.label} href={s.href}
              className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 ${
                pathname === s.href ? 'bg-gray-100 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-50'
              }`}>
              <span>{s.icon}</span> {s.label}
              <ArrowUpDown size={11} />
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-200 rounded px-2 py-1 outline-none">
            <option value="-createdAt">↓ Registration date</option>
            <option value="createdAt">↑ Registration date</option>
            <option value="-rating">↓ Rating</option>
            <option value="rating">↑ Rating</option>
            <option value="firstName">A-Z</option>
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
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetchUsers(); }}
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
                <Th>ID</Th><Th>Name</Th><Th>Phone</Th><Th>Email</Th>
                {role === 'providers' && <Th>Subscription</Th>}
                <Th>Verification</Th>
                {role === 'providers' && <Th>Listings</Th>}
                <Th>Review</Th><Th>Reg date</Th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={11} className="text-center py-12 text-gray-500">Yuklanmoqda...</td></tr>
              : users.length === 0 ? <tr><td colSpan={11} className="text-center py-12 text-gray-500">Topilmadi</td></tr>
              : users.map((u, idx) => (
                <tr key={u._id} className="border-b border-gray-100 hover:bg-gray-50/50">
                  <td className="px-3 py-2.5"><input type="checkbox" /></td>
                  <td className="px-3 py-2.5 text-xs text-gray-500">{String((page-1)*10 + idx + 1).padStart(2, '0')}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary-light text-primary font-bold flex items-center justify-center text-xs">
                        {u.firstName?.[0] || 'U'}
                      </div>
                      <span className="text-sm">{u.firstName} {u.lastName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-gray-600">{u.phone || '+956 9898 989 654'}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-600 truncate max-w-[180px]">{u.email}</td>
                  {role === 'providers' && (
                    <td className="px-3 py-2.5"><Chip text={u.businessCompanyData?.plan || 'Basic'} /></td>
                  )}
                  <td className="px-3 py-2.5"><VChip user={u} /></td>
                  {role === 'providers' && <td className="px-3 py-2.5 text-xs">{u.listingsCount || 0}</td>}
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1 text-xs">
                      <Star size={11} className="text-primary fill-primary" />
                      <span>{(u.rating || 4).toFixed(1)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-gray-500">{new Date(u.createdAt).toLocaleDateString('en-GB')}</td>
                  <td className="px-3 py-2.5 text-right relative">
                    <button onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === u._id ? null : u._id); }}
                      className="p-1 hover:bg-gray-100 rounded">
                      <MoreHorizontal size={14} />
                    </button>
                    {openMenu === u._id && (
                      <div ref={menuRef} className="absolute right-0 top-9 z-30 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-48 text-left">
                        <div className="px-3 py-1 text-[10px] uppercase text-gray-400 font-semibold">Verification</div>
                        <ActionBtn onClick={() => setStatus(u._id, 'successful')}><span className="w-2 h-2 rounded-full bg-green-500"></span> Successful</ActionBtn>
                        <ActionBtn onClick={() => setStatus(u._id, 'pending')}><span className="w-2 h-2 rounded-full bg-yellow-500"></span> Pending</ActionBtn>
                        <ActionBtn onClick={() => setStatus(u._id, 'failed')}><span className="w-2 h-2 rounded-full bg-red-500"></span> Failed</ActionBtn>
                        <div className="border-t border-gray-100 my-1"></div>
                        <ActionBtn onClick={() => loginAs(u._id)}>🔑 Login as "{u.firstName}"</ActionBtn>
                        <ActionBtn onClick={() => action(u._id, 'block')}>{u.isBlocked ? '🔓 Unblock' : '🚫 Block'}</ActionBtn>
                        <ActionBtn onClick={() => action(u._id, 'restrict')}>{u.isRestricted ? '✓ Unrestrict' : '⚠️ Restrict'}</ActionBtn>
                        <div className="border-t border-gray-100 my-1"></div>
                        <ActionBtn onClick={() => action(u._id, 'delete')} danger>🗑 Delete</ActionBtn>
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

function Chip({ text }) {
  const colors = { 'Free': 'bg-gray-100 text-gray-700', 'Basic': 'bg-gray-100 text-gray-700',
    'Professional': 'bg-blue-100 text-blue-700', 'Premium': 'bg-purple-100 text-purple-700' };
  return <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${colors[text] || colors['Basic']}`}>{text}</span>;
}

function VChip({ user }) {
  if (user.isBlocked) return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-red-100 text-red-700">Failed</span>;
  if (user.isVerified) return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-green-100 text-green-700">Successful</span>;
  return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-yellow-100 text-yellow-700">Pending</span>;
}

function ActionBtn({ children, onClick, danger }) {
  return <button onClick={onClick}
    className={`w-full text-left px-3 py-1.5 text-sm hover:bg-gray-50 flex items-center gap-2 ${danger ? 'text-red-600' : 'text-gray-700'}`}>{children}</button>;
}
