import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { Header } from './Header';
import { PwaInstallPrompt } from '../ui/PwaInstallPrompt';

export const MainLayout: React.FC = () => {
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
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
