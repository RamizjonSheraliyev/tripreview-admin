'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { TrendingUp, Users, ShieldCheck, BadgeCheck, Bell, X, ChevronRight } from 'lucide-react';
import api, { IMG } from '../../lib/api';

export default function AdminHomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hiddenNotifs, setHiddenNotifs] = useState(new Set());

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(res => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-gray-500">Yuklanmoqda...</div>;
  if (!data) return <div className="p-8 text-gray-500">Ma'lumot yuklanmadi</div>;

  const { stats, latestLeads = [], notifications = [] } = data;
  const visibleNotifs = notifications.filter(n => !hiddenNotifs.has(n._id));

  return (
    <div className="p-6 lg:p-8 max-w-[1600px]">
      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-2 flex items-center gap-1">
        <span>🏠</span> Home
      </div>

      <h1 className="text-2xl font-bold mb-6">Hello, Account</h1>

      {/* 4 stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={Users}
          label="Active leads"
          value={stats.activeLeads.value.toLocaleString()}
          change={`+${stats.activeLeads.change}% from last month`}
          changeType="up"
        />
        <StatCard
          icon={BadgeCheck}
          label="Subscriptions"
          value={stats.subscriptions.value.toLocaleString()}
          change={`${stats.subscriptions.total.toLocaleString()} total users`}
        />
        <StatCard
          icon={TrendingUp}
          label="All users"
          value={stats.allUsers.value.toLocaleString()}
          change={`+${stats.allUsers.change}% from last month`}
          changeType="up"
        />
        <StatCard
          icon={ShieldCheck}
          label="Verification requests"
          value={`+${stats.verificationRequests.value}`}
          change={`+${stats.verificationRequests.sinceLast} since last host`}
        />
      </div>

      {/* Leads + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads */}
        <div className="bg-white border border-gray-200 rounded-xl">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-bold">Leads</h3>
            <p className="text-xs text-gray-500">Latest leads</p>
          </div>

          {latestLeads.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">Hali leadlar yo'q</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-4 py-2 text-xs font-semibold uppercase text-gray-500">User</th>
                    <th className="text-left px-4 py-2 text-xs font-semibold uppercase text-gray-500">Listing</th>
                    <th className="text-right px-4 py-2 text-xs font-semibold uppercase text-gray-500">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {latestLeads.slice(0, 10).map((lead) => (
                    <tr key={lead._id} className="border-t border-gray-100">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary-light text-primary flex items-center justify-center text-xs font-bold">
                            {lead.user?.firstName?.[0] || 'U'}
                          </div>
                          <span className="text-xs">{lead.user?.firstName} {lead.user?.lastName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <Link href="/listings" className="text-xs text-primary hover:underline truncate max-w-[180px] inline-block">
                          {lead.listing}
                        </Link>
                      </td>
                      <td className="px-4 py-2.5 text-right text-xs text-gray-500 whitespace-nowrap">
                        {new Date(lead.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}, {new Date(lead.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="bg-white border border-gray-200 rounded-xl">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-bold">Notifications</h3>
            <p className="text-xs text-gray-500">Latest notifications</p>
          </div>

          {visibleNotifs.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">Hozircha bildirishnomalar yo'q</div>
          ) : (
            <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
              {visibleNotifs.slice(0, 12).map((n) => (
                <div key={n._id} className="p-4 flex items-start gap-3 hover:bg-gray-50/50">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <Bell size={14} className="text-gray-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-gray-500 mb-0.5">{daysAgo(n.createdAt)}</div>
                    <div className="text-sm">{n.message}{n.target ? `: ${n.target}` : ''}</div>
                    <Link href={`/inbox/${n._id}`} className="text-xs text-primary hover:underline mt-1 inline-block">
                      View
                    </Link>
                  </div>
                  <button onClick={() => setHiddenNotifs(prev => new Set([...prev, n._id]))}
                    className="p-1 hover:bg-gray-100 rounded text-gray-400 flex-shrink-0">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, change, changeType }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-500">{label}</span>
        <Icon size={16} className="text-gray-400" />
      </div>
      <div className="text-2xl font-bold mb-1">{value}</div>
      <div className={`text-xs ${changeType === 'up' ? 'text-green-600' : 'text-gray-500'}`}>
        {change}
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
