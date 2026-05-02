'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ArrowLeft, Mail, Phone, Building2, Calendar, Loader2, Save, Trash2 } from 'lucide-react';
import api from '../../../lib/api';

const statusOptions = [
  { value: 'new', label: 'New', color: 'bg-blue-100 text-blue-700' },
  { value: 'in_progress', label: 'In progress', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'resolved', label: 'Resolved', color: 'bg-green-100 text-green-700' }
];

export default function MessageDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('new');
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get(`/contact/${id}`)
      .then(res => {
        setMessage(res.data);
        setStatus(res.data.status);
        setAdminNotes(res.data.adminNotes || '');
      })
      .catch(() => toast.error('Topilmadi'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/contact/${id}`, { status, adminNotes });
      toast.success('Saqlandi');
    } catch {
      toast.error('Xatolik');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Xabarni o\'chirasizmi?')) return;
    try {
      await api.delete(`/contact/${id}`);
      toast.success('O\'chirildi');
      router.push('/messages');
    } catch {
      toast.error('Xatolik');
    }
  };

  if (loading) {
    return <div className="p-8 flex items-center gap-2 text-gray-text"><Loader2 className="animate-spin" size={18} /> Yuklanmoqda...</div>;
  }

  if (!message) {
    return <div className="p-8">Xabar topilmadi. <Link href="/messages" className="text-primary">Orqaga</Link></div>;
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl">
      <Link href="/messages" className="inline-flex items-center gap-2 text-sm text-gray-text hover:text-dark mb-4">
        <ArrowLeft size={16} /> Xabarlar ro'yxatiga
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Asosiy ma'lumot */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-gray-border rounded-xl p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-xl font-bold mb-1">{message.fullName}</h1>
                <div className="text-sm text-gray-text flex items-center gap-1">
                  <Building2 size={14} /> {message.companyName}
                </div>
              </div>
              <button onClick={handleDelete}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="O'chirish">
                <Trash2 size={16} />
              </button>
            </div>

            <div className="space-y-2 text-sm pb-4 border-b border-gray-border">
              <a href={`mailto:${message.email}`} className="flex items-center gap-2 text-gray-text hover:text-primary">
                <Mail size={14} /> {message.email}
              </a>
              {message.phone && (
                <a href={`tel:${message.phone}`} className="flex items-center gap-2 text-gray-text hover:text-primary">
                  <Phone size={14} /> {message.phone}
                </a>
              )}
              <div className="flex items-center gap-2 text-gray-text">
                <Calendar size={14} /> {new Date(message.createdAt).toLocaleString()}
              </div>
            </div>

            <div className="mt-4">
              <h3 className="font-semibold text-sm mb-2">Xabar:</h3>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap bg-gray-bg/50 p-4 rounded-lg">
                {message.comment}
              </p>
            </div>
          </div>

          {/* Admin notes */}
          <div className="bg-white border border-gray-border rounded-xl p-5">
            <h3 className="font-semibold text-sm mb-3">Admin izohlari (faqat ichki)</h3>
            <textarea rows={4} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Bu xabar haqida o'z izohingizni qoldiring..."
              className="w-full px-3 py-2.5 border border-gray-border rounded-lg outline-none focus:border-primary text-sm resize-none" />
          </div>
        </div>

        {/* Status */}
        <div className="space-y-4">
          <div className="bg-white border border-gray-border rounded-xl p-5">
            <h3 className="font-semibold text-sm mb-3">Status</h3>
            <div className="space-y-2">
              {statusOptions.map(opt => (
                <label key={opt.value}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition ${
                    status === opt.value ? 'border-primary bg-primary-light/30' : 'border-gray-border hover:bg-gray-bg'
                  }`}>
                  <input type="radio" name="status" value={opt.value}
                    checked={status === opt.value} onChange={(e) => setStatus(e.target.value)}
                    className="accent-primary" />
                  <span className={`text-xs font-medium px-2 py-0.5 rounded ${opt.color}`}>{opt.label}</span>
                </label>
              ))}
            </div>

            <button onClick={handleSave} disabled={saving}
              className="w-full mt-4 bg-primary hover:bg-primary-dark text-white py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
              {saving ? <Loader2 className="animate-spin" size={14} /> : <Save size={14} />}
              Saqlash
            </button>
          </div>

          <div className="bg-white border border-gray-border rounded-xl p-5">
            <h3 className="font-semibold text-sm mb-3">Tezkor harakatlar</h3>
            <a href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.companyName)}&body=Hurmatli ${message.fullName},%0D%0A%0D%0A`}
              className="block w-full text-center bg-gray-bg hover:bg-gray-200 text-dark py-2 rounded-lg text-sm font-medium transition">
              📧 Email orqali javob
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
