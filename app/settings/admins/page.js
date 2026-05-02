'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, Download, MoreHorizontal, Plus, ArrowUpDown } from 'lucide-react';
import api from '../../../lib/api';
import toast from 'react-hot-toast';

export default function SettingsAdminsPage() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [openMenu, setOpenMenu] = useState(null);
  const menuRef = useRef(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ role: 'admin', page, limit: 10 });
      if (search) params.append('search', search);
      const { data } = await api.get(`/admin/users?${params}`);
      setAdmins(data.users || []);
      setPages(data.pages || 1);
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenu(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const remove = async (id) => {
    if (!confirm('Adminni o\'chirish?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('O\'chirildi');
      fetch();
    } catch { toast.error('Xato'); }
    setOpenMenu(null);
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1600px]">
      <div className="text-sm text-gray-500 mb-2">⚙️ Settings <span className="text-gray-300">/</span> Admins</div>

      <div className="flex items-center justify-between border-b border-gray-200 mb-6">
        <div className="flex items-center gap-6">
          <Link href="/settings" className="pb-3 text-sm text-gray-500 hover:text-gray-900">My account</Link>
          <Link href="/settings/admins" className="pb-3 border-b-2 border-gray-900 text-gray-900 font-semibold text-sm -mb-px">Admins</Link>
        </div>
        <Link href="/settings/new-admin"
          className="text-xs text-primary hover:underline flex items-center gap-1 mb-2">
          <Plus size={12} /> Add new admin
        </Link>
      </div>

      <h2 className="text-lg font-bold mb-5">Admins</h2>

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <button className="px-3 py-1.5 rounded-lg text-sm bg-gray-100 text-gray-900 font-medium flex items-center gap-1.5">
          👤 Admins <ArrowUpDown size={11} />
        </button>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetch(); }}
          className="flex items-center bg-white border border-gray-200 rounded-lg overflow-hidden flex-1 max-w-md">
          <Search className="ml-3 text-gray-400" size={14} />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search" className="flex-1 px-3 py-2 text-sm outline-none" />
        </form>
        <button className="flex items-center gap-1.5 border border-gray-200 rounded-lg px-3 py-2 text-sm hover:bg-gray-50">
          <Download size={14} /> Export csv
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-3 py-2.5"><input type="checkbox" /></th>
                <Th>ID</Th><Th>Name</Th><Th>Email</Th><Th>Phone</Th><Th>Country</Th><Th>Position</Th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={8} className="text-center py-12 text-gray-500">Yuklanmoqda...</td></tr>
              : admins.length === 0 ? <tr><td colSpan={8} className="text-center py-12 text-gray-500">Adminlar yo'q</td></tr>
              : admins.map((u, idx) => (
                <tr key={u._id} className="border-b border-gray-100 hover:bg-gray-50/50">
                  <td className="px-3 py-2.5"><input type="checkbox" /></td>
                  <td className="px-3 py-2.5 text-xs text-gray-500">{String(idx + 1).padStart(2, '0')}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary-light text-primary font-bold flex items-center justify-center text-xs">
                        {u.firstName?.[0] || 'A'}
                      </div>
                      <span className="text-sm">{u.firstName} {u.lastName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-gray-600">{u.email}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-600">{u.phone || '+99****74851'}</td>
                  <td className="px-3 py-2.5 text-xs">{u.country || 'Uzbekistan'}</td>
                  <td className="px-3 py-2.5 text-xs">Admin</td>
                  <td className="px-3 py-2.5 text-right relative">
                    <button onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === u._id ? null : u._id); }}
                      className="p-1 hover:bg-gray-100 rounded"><MoreHorizontal size={14} /></button>
                    {openMenu === u._id && (
                      <div ref={menuRef} className="absolute right-0 top-9 z-30 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-36 text-left">
                        <Link href={`/settings/new-admin?id=${u._id}`}
                          className="block px-3 py-1.5 text-sm hover:bg-gray-50 text-gray-700">✏️ Edit</Link>
                        <button onClick={() => remove(u._id)}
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
