'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search, User, Building2, Star, Calendar } from 'lucide-react';
import api from '../../lib/api';

export default function GlobalSearchPage() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    setLoading(true);
    try {
      const [users, bookings, listings, reviews] = await Promise.all([
        api.get(`/admin/users?search=${q}&limit=5`).catch(() => ({ data: { users: [] } })),
        api.get(`/admin/bookings?search=${q}&limit=5`).catch(() => ({ data: { bookings: [] } })),
        api.get(`/admin/listings?search=${q}&limit=5`).catch(() => ({ data: { listings: [] } })),
        api.get(`/admin/reviews?search=${q}&limit=5`).catch(() => ({ data: { reviews: [] } }))
      ]);
      setResults({
        users: users.data.users || [],
        bookings: bookings.data.bookings || [],
        listings: listings.data.listings || [],
        reviews: reviews.data.reviews || []
      });
    } catch {} finally { setLoading(false); }
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Search</h1>

      <form onSubmit={handleSearch} className="flex items-center bg-white border border-gray-200 rounded-lg overflow-hidden mb-6">
        <Search className="ml-3 text-gray-400" size={16} />
        <input value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search users, bookings, listings, reviews..."
          className="flex-1 px-3 py-3 text-sm outline-none" autoFocus />
        <button type="submit" className="bg-primary text-white px-5 text-sm">Search</button>
      </form>

      {loading && <div className="text-gray-500 text-center">Qidirilmoqda...</div>}

      {results && (
        <div className="space-y-5">
          <Section title="Users" icon={User} count={results.users.length}>
            {results.users.map(u => (
              <Link key={u._id} href={`/users/${u.role === 'business' ? 'providers' : 'customers'}`}
                className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded">
                <div className="w-7 h-7 rounded-full bg-primary-light text-primary text-xs font-bold flex items-center justify-center">
                  {u.firstName?.[0] || 'U'}
                </div>
                <div className="text-sm">{u.firstName} {u.lastName}</div>
                <div className="text-xs text-gray-500 ml-auto">{u.email}</div>
              </Link>
            ))}
          </Section>

          <Section title="Bookings" icon={Calendar} count={results.bookings.length}>
            {results.bookings.map(b => (
              <Link key={b._id} href="/bookings" className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded">
                <div className="text-sm font-mono">{b.orderId}</div>
                <div className="text-sm">{b.fullName}</div>
                <div className="text-xs text-gray-500 ml-auto">{b.currency} {b.total}</div>
              </Link>
            ))}
          </Section>

          <Section title="Listings" icon={Building2} count={results.listings.length}>
            {results.listings.map(l => (
              <Link key={l._id} href="/listings" className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded">
                <div className="text-sm">{l.title}</div>
                <div className="text-xs text-gray-500 ml-auto">{l.bodyType}</div>
              </Link>
            ))}
          </Section>

          <Section title="Reviews" icon={Star} count={results.reviews.length}>
            {results.reviews.map(r => (
              <Link key={r._id} href="/reviews" className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded">
                <div className="text-sm font-medium">{r.user?.firstName}</div>
                <div className="text-xs text-gray-500 truncate flex-1">{r.body}</div>
              </Link>
            ))}
          </Section>
        </div>
      )}
    </div>
  );
}

function Section({ title, icon: Icon, count, children }) {
  if (!count) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Icon size={14} className="text-gray-500" />
        <h3 className="font-bold text-sm">{title} ({count})</h3>
      </div>
      <div>{children}</div>
    </div>
  );
}
