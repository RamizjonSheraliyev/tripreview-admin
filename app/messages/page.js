'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Mail, Loader2, Trash2 } from 'lucide-react';
import api from '../../lib/api';

const statusColors = {
  new: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  resolved: 'bg-green-100 text-green-700'
};

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/contact');
      setMessages(data.messages || []);
    } catch {
      toast.error('Xatolik');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMessages(); }, []);

  const handleDelete = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Xabarni o\'chirasizmi?')) return;
    try {
      await api.delete(`/contact/${id}`);
      toast.success('O\'chirildi');
      fetchMessages();
    } catch {
      toast.error('Xatolik');
    }
  };

  const filtered = messages.filter(m => {
    if (filter === 'unread') return !m.isRead;
    if (filter === 'resolved') return m.status === 'resolved';
    return true;
  });

  const counts = {
    all: messages.length,
    unread: messages.filter(m => !m.isRead).length,
    resolved: messages.filter(m => m.status === 'resolved').length
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Contact messages</h1>
        <p className="text-sm text-gray-text">Foydalanuvchilardan kelgan xabarlar</p>
      </div>

      <div className="flex gap-2 mb-4 border-b border-gray-border">
        {[
          { key: 'all', label: 'Barchasi' },
          { key: 'unread', label: 'O\'qilmagan' },
          { key: 'resolved', label: 'Hal qilingan' }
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
          <Loader2 className="animate-spin mx-auto mb-2" size={24} /> Yuklanmoqda...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-gray-border rounded-xl p-12 text-center">
          <Mail className="mx-auto text-gray-text mb-3" size={40} />
          <p className="text-gray-text">Xabar yo'q</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-border rounded-xl overflow-hidden">
          {filtered.map((m) => (
            <Link key={m._id} href={`/messages/${m._id}`}
              className={`block border-b border-gray-border last:border-0 hover:bg-gray-bg/40 transition p-4 ${
                !m.isRead ? 'bg-blue-50/30' : ''
              }`}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {!m.isRead && <span className="w-2 h-2 bg-primary rounded-full"></span>}
                    <span className={`font-semibold text-sm truncate ${!m.isRead ? 'text-dark' : 'text-gray-700'}`}>
                      {m.fullName}
                    </span>
                    <span className="text-xs text-gray-text">·</span>
                    <span className="text-xs text-gray-text truncate">{m.companyName}</span>
                  </div>
                  <p className="text-sm text-gray-text line-clamp-1 mb-1">{m.comment}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-text">
                    <span>{m.email}</span>
                    <span>·</span>
                    <span>{new Date(m.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded ${statusColors[m.status]}`}>
                    {m.status === 'new' ? 'New' : m.status === 'in_progress' ? 'In progress' : 'Resolved'}
                  </span>
                  <button onClick={(e) => handleDelete(m._id, e)}
                    className="p-1.5 hover:bg-red-50 text-red-600 rounded">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
