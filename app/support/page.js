'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, Download, MoreHorizontal, MessageCircle } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function SupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [activeTab, setActiveTab] = useState('all');
  const [counts, setCounts] = useState({ all: 0, new: 0, unresolved: 0, resolved: 0 });
  const [openMenu, setOpenMenu] = useState(null);
  const [sortBy, setSortBy] = useState('-createdAt');
  const menuRef = useRef(null);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ type: 'support', page, limit: 15, sort: sortBy });
      if (search) params.append('search', search);
      if (activeTab === 'new') params.append('status', 'New');
      else if (activeTab === 'unresolved') params.append('status', 'Unresolved');
      else if (activeTab === 'resolved') params.append('status', 'Resolved');

      const { data } = await api.get(`/tickets?${params}`);
      setTickets(data.tickets || []);
      setPages(data.pages || 1);
      setCounts(data.counts || counts);
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTickets(); }, [activeTab, page, sortBy]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenu(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const setStatus = async (id, status) => {
    try {
      await api.put(`/tickets/${id}/status`, { status });
      toast.success('Yangilandi');
      fetchTickets();
    } catch { toast.error('Xato'); }
    setOpenMenu(null);
  };

  const remove = async (id) => {
    if (!confirm('O\'chirilsinmi?')) return;
    try {
      await api.delete(`/tickets/${id}`);
      toast.success('O\'chirildi');
      fetchTickets();
    } catch { toast.error('Xato'); }
    setOpenMenu(null);
  };

  const exportCsv = () => {
    const csv = ['Chat ID,Title,Role,Account,Email,Status,Created,Last activity'];
    tickets.forEach(t => {
      csv.push([
        '#' + t._id.slice(-8),
        (t.title || '').replace(/,/g, ';'),
        t.role || 'Customer',
        `${t.user?.firstName || ''} ${t.user?.lastName || ''}`,
        t.email || '',
        t.status,
        new Date(t.createdAt).toLocaleDateString(),
        new Date(t.lastActivity || t.createdAt).toLocaleDateString()
      ].join(','));
    });
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'support-tickets.csv'; a.click();
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1600px]">
      <div className="text-sm text-gray-500 mb-4 flex items-center gap-1">
        💬 Communication <span className="text-gray-300">/</span>
        <span className="flex items-center gap-1">💬 Support</span>
        <span className="ml-auto bg-orange-100 text-orange-700 text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 cursor-pointer hover:bg-orange-200">
          <MessageCircle size={12} /> Chat
        </span>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-1">
          <Tab label="All tickets" icon="🎫" active={activeTab === 'all'} onClick={() => setActiveTab('all')} />
          <Tab label="New" icon="📬" count={counts.new} active={activeTab === 'new'} onClick={() => setActiveTab('new')} />
          <Tab label="Unresolved" icon="✓" count={counts.unresolved} active={activeTab === 'unresolved'} onClick={() => setActiveTab('unresolved')} />
          <Tab label="Resolved" icon="✓" active={activeTab === 'resolved'} onClick={() => setActiveTab('resolved')} />
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-200 rounded px-2 py-1 outline-none">
            <option value="-createdAt">↓ Newest</option>
            <option value="createdAt">↑ Oldest</option>
            <option value="-lastActivity">↓ Last activity</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetchTickets(); }}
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
                <Th>Chat ID</Th><Th>Title</Th><Th>Role</Th><Th>Account</Th>
                <Th>Status</Th><Th>Created</Th><Th>Last activity</Th>
                <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={9} className="text-center py-12 text-gray-500">Yuklanmoqda...</td></tr>
              : tickets.length === 0 ? <tr><td colSpan={9} className="text-center py-12 text-gray-500">Ticketlar yo'q</td></tr>
              : tickets.map(t => (
                <tr key={t._id} className="border-b border-gray-100 hover:bg-gray-50/50">
                  <td className="px-3 py-2.5"><input type="checkbox" /></td>
                  <td className="px-3 py-2.5 text-xs font-mono">#{t._id.slice(-8)}</td>
                  <td className="px-3 py-2.5 text-sm">{t.title || 'Title'}</td>
                  <td className="px-3 py-2.5 text-xs">{t.role || 'Customer'}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary-light text-primary font-bold flex items-center justify-center text-xs">
                        {t.user?.firstName?.[0] || t.fullName?.[0] || 'U'}
                      </div>
                      <span className="text-xs">{t.user ? `${t.user.firstName} ${t.user.lastName || ''}` : t.fullName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5"><StatusChip status={t.status} /></td>
                  <td className="px-3 py-2.5 text-xs text-gray-500">{new Date(t.createdAt).toLocaleDateString('en-GB')}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-500">{new Date(t.lastActivity || t.createdAt).toLocaleDateString('en-GB')}</td>
                  <td className="px-3 py-2.5 text-right relative">
                    <button onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === t._id ? null : t._id); }}
                      className="p-1 hover:bg-gray-100 rounded"><MoreHorizontal size={14} /></button>
                    {openMenu === t._id && (
                      <div ref={menuRef} className="absolute right-0 top-9 z-30 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-44 text-left">
                        <div className="px-3 py-1 text-[10px] uppercase text-gray-400 font-semibold">Set status</div>
                        <BtnDot onClick={() => setStatus(t._id, 'New')} dot="bg-blue-500">New</BtnDot>
                        <BtnDot onClick={() => setStatus(t._id, 'Unresolved')} dot="bg-orange-500">Unresolved</BtnDot>
                        <BtnDot onClick={() => setStatus(t._id, 'Resolved')} dot="bg-green-500">Resolved</BtnDot>
                        <div className="border-t border-gray-100 my-1"></div>
                        <Link href={`/messages/${t._id}`}
                          className="block px-3 py-1.5 text-sm hover:bg-gray-50 text-gray-700">📩 Open chat</Link>
                        <button onClick={() => remove(t._id)}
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

function Tab({ label, icon, count, active, onClick }) {
  return (
    <button onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 transition ${
        active ? 'bg-primary-light text-primary font-medium' : 'text-gray-600 hover:bg-gray-50'
      }`}>
      <span>{icon}</span> {label}
      {count > 0 && <span className="text-[10px] font-semibold">{count}</span>}
    </button>
  );
}

const Th = ({ children }) => <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{children}</th>;

function StatusChip({ status }) {
  if (status === 'Resolved') return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-green-100 text-green-700">Resolved</span>;
  if (status === 'Unresolved') return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-orange-100 text-orange-700">Unresolved</span>;
  return <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-blue-100 text-blue-700">New</span>;
}

function BtnDot({ children, onClick, dot }) {
  return <button onClick={onClick}
    className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
    <span className={`w-2 h-2 rounded-full ${dot}`}></span> {children}
  </button>;
}
