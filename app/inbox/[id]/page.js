'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Bell, ExternalLink, Star, Calendar, MessageSquare, User as UserIcon, FileText } from 'lucide-react';
import api, { IMG } from '../../../lib/api';
import toast from 'react-hot-toast';

export default function NotificationDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [notif, setNotif] = useState(null);
  const [related, setRelated] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetchNotif();
  }, [id]);

  const fetchNotif = async () => {
    setLoading(true);
    try {
      // Notification olish - umumiy ro'yxatdan filtrlash
      const { data } = await api.get('/notifications?limit=200');
      const found = (data.notifications || []).find(n => n._id === id);
      if (!found) {
        toast.error('Topilmadi');
        return;
      }
      setNotif(found);

      // O'qilgan deb belgilash
      if (!found.isRead) {
        api.put(`/notifications/${id}/read`).catch(() => {});
      }

      // Bog'langan obyektni olish (review/booking/ticket)
      if (found.relatedModel && found.relatedId) {
        await loadRelated(found.relatedModel, found.relatedId);
      }
    } catch (e) {
      toast.error('Yuklashda xato');
    } finally { setLoading(false); }
  };

  const loadRelated = async (model, refId) => {
    try {
      let res;
      if (model === 'Review') {
        const all = await api.get('/admin/reviews?limit=100');
        res = (all.data.reviews || []).find(r => r._id === refId);
      } else if (model === 'Booking') {
        const all = await api.get('/admin/bookings?limit=100');
        res = (all.data.bookings || []).find(b => b._id === refId);
      } else if (model === 'Ticket') {
        try { const r = await api.get(`/tickets/${refId}`); res = r.data; } catch {}
      } else if (model === 'Company') {
        try { const r = await api.get(`/companies/${refId}`); res = r.data.company; } catch {}
      } else if (model === 'User') {
        try {
          const r = await api.get(`/admin/users?limit=200`);
          res = (r.data.users || []).find(u => u._id === refId);
        } catch {}
      }
      setRelated(res);
    } catch {}
  };

  if (loading) return <div className="p-8 text-gray-500">Yuklanmoqda...</div>;
  if (!notif) return (
    <div className="p-8">
      <div className="text-gray-500">Bildirishnoma topilmadi</div>
      <Link href="/inbox" className="text-primary hover:underline text-sm mt-2 inline-block">← Inboxga qaytish</Link>
    </div>
  );

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <button onClick={() => router.back()}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-4">
        <ArrowLeft size={14} /> Back
      </button>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-5">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-primary-light text-primary flex items-center justify-center flex-shrink-0">
            <TypeIcon type={notif.type} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] uppercase text-gray-400 font-semibold">{notif.type?.replace(/_/g, ' ')}</span>
              <span className="text-xs text-gray-500">{daysAgo(notif.createdAt)}</span>
              {!notif.isRead && <span className="text-xs text-primary font-semibold">• New</span>}
            </div>
            <h1 className="text-lg font-bold mb-1">{notif.title}</h1>
            {notif.message && notif.message !== notif.title && (
              <p className="text-sm text-gray-600">{notif.message}</p>
            )}
          </div>
        </div>

        {/* Bog'langan obyekt */}
        {related && (
          <div className="border-t border-gray-100 pt-4 mt-4">
            <RelatedBlock model={notif.relatedModel} data={related} />
          </div>
        )}

        {/* Tashqi link */}
        {notif.link && (
          <div className="border-t border-gray-100 pt-4 mt-4">
            <Link href={notif.link}
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
              <ExternalLink size={14} /> Bo'limga o'tish
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function TypeIcon({ type }) {
  if (type?.includes('review')) return <Star size={20} />;
  if (type?.includes('booking')) return <Calendar size={20} />;
  if (type?.includes('support') || type?.includes('message')) return <MessageSquare size={20} />;
  if (type?.includes('user') || type?.includes('signup')) return <UserIcon size={20} />;
  if (type?.includes('report')) return <FileText size={20} />;
  return <Bell size={20} />;
}

function RelatedBlock({ model, data }) {
  if (!data) return null;

  if (model === 'Review') {
    return (
      <div>
        <div className="text-xs text-gray-500 mb-2">Sharh tafsilotlari</div>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-full bg-primary-light text-primary text-xs font-bold flex items-center justify-center">
              {data.user?.firstName?.[0] || 'U'}
            </div>
            <div>
              <div className="text-sm font-medium">{data.user?.firstName} {data.user?.lastName}</div>
              <div className="text-xs text-gray-500">{data.user?.email}</div>
            </div>
            <div className="ml-auto flex items-center gap-1 text-xs">
              <Star size={11} className="text-primary fill-primary" />
              <span className="font-semibold">{(data.overallRating || 0).toFixed(1)}</span>
            </div>
          </div>
          {data.title && <div className="font-semibold text-sm mb-1">{data.title}</div>}
          <p className="text-sm text-gray-700">{data.body}</p>
          {data.car && <div className="text-xs text-primary mt-2">📦 {data.car.title}</div>}
          {data.company && <div className="text-xs text-primary mt-1">🏢 {data.company.name}</div>}
        </div>
        <Link href="/reviews" className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2">
          Barcha sharhlar →
        </Link>
      </div>
    );
  }

  if (model === 'Booking') {
    return (
      <div>
        <div className="text-xs text-gray-500 mb-2">Booking tafsilotlari</div>
        <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-gray-500">Order ID:</span><span className="font-mono">{data.orderId}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Customer:</span><span className="font-medium">{data.fullName}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Email:</span><span>{data.email}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Phone:</span><span>{data.phone}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Vehicle:</span><span>{data.car?.title}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Pick up:</span><span>{data.pickUpDate ? new Date(data.pickUpDate).toLocaleString() : '—'}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Drop off:</span><span>{data.dropOffDate ? new Date(data.dropOffDate).toLocaleString() : '—'}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Location:</span><span className="text-right max-w-[60%] truncate">{data.pickUpLocation}</span></div>
          <div className="flex justify-between border-t border-gray-200 pt-2 mt-2"><span className="font-semibold">Total:</span><span className="font-bold text-primary">{data.currency} {data.total?.toFixed(2)}</span></div>
        </div>
        <a href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'}/bookings/${data._id}/pdf`}
          target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2">
          ⬇ PDF yuklab olish
        </a>
      </div>
    );
  }

  if (model === 'Ticket') {
    return (
      <div>
        <div className="text-xs text-gray-500 mb-2">{data.type === 'report' ? 'Report' : 'Support ticket'} tafsilotlari</div>
        <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
          <div className="font-semibold">{data.title}</div>
          {data.message && <p className="text-gray-700">{data.message}</p>}
          {data.subject && <div className="text-xs text-gray-600">Subject: <span className="font-medium">{data.subject}</span></div>}
          {data.link && <div className="text-xs">Link: <a href={data.link} target="_blank" rel="noreferrer" className="text-primary hover:underline">{data.link}</a></div>}
          <div className="flex justify-between text-xs pt-2 border-t border-gray-200">
            <span className="text-gray-500">From: {data.fullName} ({data.email})</span>
            <span className="text-gray-500">Status: {data.status}</span>
          </div>
        </div>
      </div>
    );
  }

  if (model === 'Company') {
    return (
      <div>
        <div className="text-xs text-gray-500 mb-2">Company</div>
        <div className="bg-gray-50 rounded-lg p-4 flex items-center gap-3">
          <div className="w-12 h-12 bg-white rounded overflow-hidden flex-shrink-0">
            {data.logo && <img src={IMG(data.logo)} alt="" className="w-full h-full object-cover" />}
          </div>
          <div>
            <div className="font-semibold">{data.name}</div>
            <div className="text-xs text-gray-500">{data.email || data.phone}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-xs text-gray-500">Bog'liq ma'lumot mavjud emas</div>
  );
}

function daysAgo(date) {
  const diff = Math.floor((Date.now() - new Date(date)) / (24 * 3600 * 1000));
  if (diff === 0) return 'today';
  if (diff === 1) return '1 day ago';
  return `${diff} days ago`;
}
