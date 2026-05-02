'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search, Inbox, Home, Settings, BarChart3, Users, Star, Calendar, List, CreditCard,
  HelpCircle, FileText, LogOut, ChevronDown, ChevronRight, FileEdit
} from 'lucide-react';
import api from '../../lib/api';
import Cookies from 'js-cookie';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [usersOpen, setUsersOpen] = useState(true);
  const [stats, setStats] = useState({ inbox: 0, support: 0, reports: 0 });
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    const u = Cookies.get('user');
    if (u) try { setUserInfo(JSON.parse(u)); } catch {}

    Promise.all([
      api.get('/notifications?unread=true&limit=1').catch(() => ({ data: { unreadCount: 0 } })),
      api.get('/tickets?type=support&limit=1').catch(() => ({ data: { counts: {} } })),
      api.get('/tickets?type=report&limit=1').catch(() => ({ data: { counts: {} } }))
    ]).then(([notif, sup, rep]) => {
      setStats({
        inbox: notif.data?.unreadCount || 0,
        support: (sup.data?.counts?.new || 0) + (sup.data?.counts?.unresolved || 0),
        reports: (rep.data?.counts?.new || 0) + (rep.data?.counts?.unresolved || 0)
      });
    }).catch(() => {});
  }, [pathname]);

  const logout = () => {
    Cookies.remove('token');
    Cookies.remove('user');
    router.push('/login');
  };

  const isActive = (path) => pathname === path || pathname?.startsWith(path + '/');

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-sm">T</div>
          <div className="font-bold text-sm">TripReview<span className="text-primary">.ae</span></div>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5 text-sm">
        {/* Top items */}
        <NavItem href="/search" icon={Search} label="Search" active={isActive('/search')} />
        <NavItem href="/inbox" icon={Inbox} label="Inbox" active={isActive('/inbox')} badge={stats.inbox} />
        <NavItem href="/dashboard" icon={Home} label="Home" active={isActive('/dashboard')} />
        <NavItem href="/settings" icon={Settings} label="Settings" active={isActive('/settings')} />
        <NavItem href="/analytics" icon={BarChart3} label="Analytics" active={isActive('/analytics')} />

        {/* Management */}
        <div className="pt-5 pb-2 px-2 text-xs text-gray-500 font-semibold">Management</div>

        {/* Users dropdown */}
        <button onClick={() => setUsersOpen(!usersOpen)}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
            isActive('/users') ? 'bg-gray-100 text-gray-900' : 'hover:bg-gray-50 text-gray-700'
          }`}>
          <Users size={16} className="flex-shrink-0" />
          <span className="flex-1 text-left">Users</span>
          {usersOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>

        {usersOpen && (
          <div className="ml-7 space-y-0.5 mt-0.5">
            <SubNavItem href="/users/customers" label="Customers" active={isActive('/users/customers')} />
            <SubNavItem href="/users/providers" label="Providers" active={isActive('/users/providers')} />
          </div>
        )}

        <NavItem href="/reviews" icon={Star} label="Reviews" active={isActive('/reviews')} />
        <NavItem href="/bookings" icon={Calendar} label="Bookings" active={isActive('/bookings')} />
        <NavItem href="/listings" icon={List} label="Listings" active={isActive('/listings')} />
        <NavItem href="/transactions" icon={CreditCard} label="Transactions" active={isActive('/transactions')} />

        {/* Posts (saqlanib qoladi) */}
        <NavItem href="/posts" icon={FileEdit} label="Posts" active={isActive('/posts')} />

        {/* Communication */}
        <div className="pt-5 pb-2 px-2 text-xs text-gray-500 font-semibold">Communication</div>
        <NavItem href="/support" icon={HelpCircle} label="Support" active={isActive('/support')} badge={stats.support} />
        <NavItem href="/reports" icon={FileText} label="Reports" active={isActive('/reports')} badge={stats.reports} />
      </div>

      {/* User block */}
      <div className="border-t border-gray-100 p-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-primary-light text-primary font-bold flex items-center justify-center text-xs flex-shrink-0">
            {userInfo?.firstName?.[0] || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">
              {userInfo?.firstName || 'Vladislav'} {userInfo?.lastName || 'Topal'}
            </div>
          </div>
          <button onClick={logout} className="p-1 hover:bg-gray-100 rounded text-gray-500" title="Logout">
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function NavItem({ href, icon: Icon, label, active, badge }) {
  return (
    <Link href={href}
      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
        active ? 'bg-gray-100 text-gray-900' : 'hover:bg-gray-50 text-gray-700'
      }`}>
      <Icon size={16} className="flex-shrink-0" />
      <span className="flex-1 truncate">{label}</span>
      {badge > 0 && (
        <span className="text-[10px] font-semibold bg-red-500 text-white px-1.5 py-0.5 rounded-full">
          {badge}
        </span>
      )}
    </Link>
  );
}

function SubNavItem({ href, label, active }) {
  return (
    <Link href={href}
      className={`block px-3 py-1.5 rounded-lg text-sm transition ${
        active ? 'bg-primary-light text-primary font-medium' : 'hover:bg-gray-50 text-gray-600'
      }`}>
      {label}
    </Link>
  );
}
