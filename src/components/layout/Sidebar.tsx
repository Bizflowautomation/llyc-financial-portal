import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/utils';
import { useAppStore } from '@/store/appStore';
import { useIsMobile } from '@/hooks';
import {
  LayoutDashboard,
  FileText,
  FolderOpen,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  Shield,
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/invoices', label: 'Invoices', icon: FileText },
  { path: '/documents', label: 'Documents', icon: FolderOpen },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const { sidebarOpen, sidebarCollapsed, toggleSidebarCollapse, setSidebarOpen } = useAppStore();
  const isMobile = useIsMobile();
  const location = useLocation();

  const isVisible = isMobile ? sidebarOpen : true;

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 h-full bg-navy-700 text-white z-50 flex flex-col transition-all duration-300 ease-in-out',
          isMobile
            ? cn('w-64', sidebarOpen ? 'translate-x-0' : '-translate-x-full')
            : cn(sidebarCollapsed ? 'w-16' : 'w-60')
        )}
      >
        {/* Logo */}
        <div className={cn(
          'flex items-center h-16 border-b border-white/10',
          sidebarCollapsed && !isMobile ? 'justify-center px-2' : 'px-5'
        )}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-brand-red rounded-lg flex items-center justify-center flex-shrink-0">
              <Shield className="w-4.5 h-4.5 text-white" />
            </div>
            {(!sidebarCollapsed || isMobile) && (
              <div className="overflow-hidden">
                <h1 className="text-base font-bold tracking-tight leading-none">LLYC</h1>
                <p className="text-[10px] text-white/50 font-medium">Client Portal</p>
              </div>
            )}
          </div>
          {isMobile && (
            <button
              onClick={() => setSidebarOpen(false)}
              className="ml-auto p-1 rounded hover:bg-white/10 transition-colors"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto" role="navigation" aria-label="Main navigation">
          <ul className="space-y-1 px-2">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={() => isMobile && setSidebarOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg transition-all duration-200 group',
                      sidebarCollapsed && !isMobile ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5',
                      isActive
                        ? 'bg-white/15 text-white font-medium'
                        : 'text-white/60 hover:bg-white/10 hover:text-white'
                    )
                  }
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {(!sidebarCollapsed || isMobile) && (
                    <span className="text-sm">{item.label}</span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Collapse toggle - desktop only */}
        {!isMobile && (
          <div className="p-3 border-t border-white/10">
            <button
              onClick={toggleSidebarCollapse}
              className="w-full flex items-center justify-center p-2 rounded-lg text-white/50 hover:bg-white/10 hover:text-white transition-colors"
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
