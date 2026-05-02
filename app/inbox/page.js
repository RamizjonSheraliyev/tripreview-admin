'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bell, X, Check, CheckCheck } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function InboxPage() {
  const [notifs, setNotifs] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | unread

  const fetch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 100 });
      if (filter === 'unread') params.append('unread', 'true');
      const { data } = await api.get(`/notifications?${params}`);
      setNotifs(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filter]);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifs(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(c => Math.max(0, c - 1));
    } catch { toast.error('Xato'); }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      toast.success('Hammasi o\'qildi');
      fetch();
    } catch { toast.error('Xato'); }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifs(prev => prev.filter(n => n._id !== id));
    } catch { toast.error('Xato'); }
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <div className="text-sm text-gray-500 mb-2">📥 Inbox</div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          Notifications
          {unreadCount > 0 && <span className="text-sm bg-red-500 text-white px-2 py-0.5 rounded-full">{unreadCount}</span>}
        </h1>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="text-xs text-primary hover:underline flex items-center gap-1">
            <CheckCheck size={14} /> Hammasini o'qilgan deb belgilash
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-sm ${filter === 'all' ? 'bg-primary-light text-primary font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
          All ({notifs.length})
        </button>
        <button onClick={() => setFilter('unread')}
          className={`px-3 py-1.5 rounded-lg text-sm ${filter === 'unread' ? 'bg-primary-light text-primary font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
          Unread ({unreadCount})
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl">
        {loading ? <div className="p-12 text-center text-gray-500">Yuklanmoqda...</div>
        : notifs.length === 0 ? <div className="p-12 text-center text-gray-500">Yangi xabarlar yo'q</div>
        : <div className="divide-y divide-gray-100">
          {notifs.map(n => (
            <div key={n._id}
              className={`p-4 flex items-start gap-3 hover:bg-gray-50/50 transition ${!n.isRead ? 'bg-blue-50/30' : ''}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                !n.isRead ? 'bg-primary-light text-primary' : 'bg-gray-100 text-gray-400'
              }`}>
                <Bell size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs text-gray-500">{daysAgo(n.createdAt)}</span>
                  <span className="text-[10px] uppercase text-gray-400">{n.type}</span>
                  {!n.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full"></span>}
                </div>
                <div className={`text-sm ${!n.isRead ? 'font-medium' : ''}`}>{n.title || n.message}</div>
                {n.message && n.title && n.message !== n.title && <div className="text-xs text-gray-600 mt-0.5">{n.message}</div>}
                <div className="flex items-center gap-3 mt-2">
                  <Link href={`/inbox/${n._id}`} className="text-xs text-primary hover:underline">View →</Link>
                  {!n.isRead && (
                    <button onClick={() => markRead(n._id)} className="text-xs text-gray-500 hover:text-primary flex items-center gap-1">
                      <Check size={12} /> O'qildi deb belgilash
                    </button>
                  )}
                </div>
              </div>
              <button onClick={() => remove(n._id)}
                className="p-1 hover:bg-gray-100 rounded text-gray-400 flex-shrink-0">
                <X size={14} />
              </button>
            </div>
          ))}
        </div>}
      </div>
    </div>
  );
}

function daysAgo(date) {
  const diff = Math.floor((Date.now() - new Date(date)) / (24 * 3600 * 1000));
  if (diff === 0) return 'today';
  if (diff === 1) return '1 day ago';
  return `${diff} days ago`;
}
