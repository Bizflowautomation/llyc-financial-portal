import React, { useState, useRef, useEffect } from 'react';
import { cn, getInitials, formatRelativeTime } from '@/utils';
import { useUIStore } from '@/store/index';
import { useAuthStore } from '@/store/authStore';
import { useIsMobile } from '@/hooks';
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '@/hooks/useApi';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Menu, Bell, Search, LogOut, User, ChevronDown,
  X, CheckCheck, Info, CheckCircle, AlertTriangle, AlertCircle,
} from 'lucide-react';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/invoices': 'Invoices',
  '/documents': 'Documents',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

export function Header() {
  const { toggleSidebar } = useUIStore();
  const { user, logout } = useAuthStore();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const location = useLocation();

  const { data: notifications = [] } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const pageTitle = pageTitles[location.pathname] || 'LLYC Portal';

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const notifIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'error': return <AlertCircle className="w-4 h-4 text-danger" />;
      default: return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const handleGlobalSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (q.includes('inv') || q.includes('bill') || q.includes('vendor')) {
        navigate(`/invoices`);
      } else if (q.includes('doc') || q.includes('upload') || q.includes('w-9') || q.includes('contract')) {
        navigate(`/documents`);
      } else if (q.includes('report') || q.includes('p&l') || q.includes('cash') || q.includes('chart')) {
        navigate(`/reports`);
      } else if (q.includes('setting') || q.includes('profile') || q.includes('password') || q.includes('notification')) {
        navigate(`/settings`);
      } else {
        navigate(`/invoices`);
      }
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 h-16">
      <div className="flex items-center h-full px-4 lg:px-6 gap-3">
        {isMobile && (
          <button
            onClick={toggleSidebar}
            className="p-2 -ml-2 rounded-lg text-content-secondary hover:bg-gray-100 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <h2 className="text-lg font-semibold text-content-primary hidden sm:block">{pageTitle}</h2>

        <div className="flex-1 max-w-md mx-auto sm:mx-0 sm:ml-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
            <input
              type="text"
              placeholder="Search invoices, documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleGlobalSearch}
              className="w-full pl-9 pr-3 py-2 text-sm bg-surface-secondary rounded-lg border-0 focus:ring-2 focus:ring-brand-red/20 focus:bg-white placeholder:text-content-muted transition-all"
              aria-label="Search"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-content-muted hover:text-content-secondary"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setShowNotif(!showNotif)}
              className="relative p-2 rounded-lg text-content-secondary hover:bg-gray-100 transition-colors"
              aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4.5 h-4.5 bg-brand-red text-white text-[10px] font-bold rounded-full flex items-center justify-center min-w-[18px] h-[18px]">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotif && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-elevated border border-gray-200 overflow-hidden animate-fadeIn">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <h3 className="text-sm font-semibold text-content-primary">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => markAllRead.mutate()}
                      className="text-xs text-brand-red hover:underline flex items-center gap-1"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                  {notifications.slice(0, 5).map((n) => (
                    <button
                      key={n.id}
                      onClick={() => {
                        markRead.mutate(n.id);
                        if (n.link) navigate(n.link);
                        setShowNotif(false);
                      }}
                      className={cn(
                        'w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex gap-3',
                        !n.read && 'bg-blue-50/30'
                      )}
                    >
                      <div className="mt-0.5">{notifIcon(n.type)}</div>
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-sm', !n.read ? 'font-medium text-content-primary' : 'text-content-secondary')}>
                          {n.title}
                        </p>
                        <p className="text-xs text-content-tertiary mt-0.5 truncate">{n.message}</p>
                        <p className="text-xs text-content-muted mt-1">{formatRelativeTime(n.createdAt)}</p>
                      </div>
                      {!n.read && <span className="w-2 h-2 bg-brand-red rounded-full flex-shrink-0 mt-2" />}
                    </button>
                  ))}
                  {notifications.length === 0 && (
                    <div className="px-4 py-6 text-center text-sm text-content-muted">
                      No notifications yet
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div ref={profileRef} className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="User menu"
            >
              <div className="w-8 h-8 rounded-full bg-navy-700 text-white flex items-center justify-center text-xs font-semibold">
                {user ? getInitials(user.name) : 'U'}
              </div>
              {!isMobile && (
                <>
                  <div className="text-left hidden md:block">
                    <p className="text-sm font-medium text-content-primary leading-tight">{user?.name}</p>
                    <p className="text-xs text-content-muted leading-tight">{user?.role}</p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-content-muted hidden md:block" />
                </>
              )}
            </button>

            {showProfile && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-elevated border border-gray-200 overflow-hidden animate-fadeIn">
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-semibold text-content-primary">{user?.name}</p>
                  <p className="text-xs text-content-tertiary">{user?.email}</p>
                </div>
                <div className="py-1">
                  <button
                    onClick={() => { navigate('/settings'); setShowProfile(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-content-secondary hover:bg-gray-50 flex items-center gap-2"
                  >
                    <User className="w-4 h-4" /> Profile & Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
