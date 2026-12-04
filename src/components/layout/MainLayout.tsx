import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Wrench, Info } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { Header } from './Header';
import { PwaInstallPrompt } from '../ui/PwaInstallPrompt';
import { MaintenanceScreen } from '../ui/MaintenanceScreen';
import { useAuth } from '../../context/AuthContext';
import { useAppMode } from '../../context/AppModeContext';

export const MainLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { settings, isLoading, refreshSettings } = useAppMode();

  const isProfessor = user?.role === 'professor';
  const isOwner = user?.role === 'owner';

  const handleProfessorLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  // Maintenance Mode: Hide normal professor application content & show maintenance screen
  if (isProfessor && settings.maintenance_mode) {
    return (
      <MaintenanceScreen
        message={settings.announcement_message}
        updatedAt={settings.updated_at}
        isRefreshing={isLoading}
        onRefresh={refreshSettings}
        onLogout={handleProfessorLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111] flex flex-col font-sans">
      {/* Main layout container */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Mobile Header / Navigation */}
        <MobileNav />

        {/* Desktop Dark Sidebar */}
        <Sidebar className="hidden lg:flex" />

        {/* Primary Page Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#FFFFFF]">
          <Header />
          <main className="flex-1 p-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:p-6 sm:pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:p-8 lg:pb-8 max-w-7xl w-full mx-auto min-w-0">
            <PwaInstallPrompt />

            {/* Subtle Development Banner for Professor users when Development Mode is ON */}
            {isProfessor && settings.development_mode && (
              <div
                role="status"
                aria-label="Development mode notice"
                className="mb-4 rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-3 flex items-start gap-3"
              >
                <Info size={16} className="text-[#111111] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#111111]">
                    Application Update in Progress (Development Mode)
                  </p>
                  <p className="text-xs text-[#525252] mt-0.5">
                    {settings.announcement_message?.trim()
                      ? settings.announcement_message
                      : 'The owner is actively updating content and features. You can continue reviewing normally.'}
                  </p>
                </div>
              </div>
            )}

            {/* Unobtrusive status indicator for Owner when Maintenance Mode is active */}
            {isOwner && settings.maintenance_mode && (
              <div
                role="status"
                aria-label="Owner maintenance mode notice"
                className="mb-4 rounded-xl border border-[#111111] bg-[#FAFAFA] px-4 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Wrench size={14} className="text-[#111111] shrink-0" />
                  <p className="text-xs text-[#111111] truncate">
                    <span className="font-semibold">Maintenance Mode is ON:</span> Professor access is currently paused.
                  </p>
                </div>
                <Link
                  to="/owner/dashboard"
                  className="text-xs font-mono underline text-[#111111] shrink-0"
                >
                  Manage
                </Link>
              </div>
            )}

            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
