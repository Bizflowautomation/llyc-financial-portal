import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { cn } from '@/utils';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/index';
import { useIsMobile } from '@/hooks';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { AIChatbot } from '@/components/ui/AIChatbot';

export function Layout() {
  const { isAuthenticated } = useAuthStore();
  const { sidebarCollapsed } = useUIStore();
  const isMobile = useIsMobile();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-surface-primary">
      <Sidebar />
      <div
        className={cn(
          'transition-all duration-300 ease-in-out min-h-screen flex flex-col',
          isMobile ? 'ml-0' : sidebarCollapsed ? 'ml-16' : 'ml-60'
        )}
      >
        <Header />
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
      <AIChatbot />
    </div>
  );
}
