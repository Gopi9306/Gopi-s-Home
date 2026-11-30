import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { Header } from './Header';
import { MockDataBanner } from '../ui/MockDataBanner';

export const MainLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111] flex flex-col font-sans">
      {/* Visual prototype mock banner */}
      <MockDataBanner />

      {/* Main layout container */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Mobile Header / Navigation */}
        <MobileNav />

        {/* Desktop Dark Sidebar */}
        <Sidebar className="hidden lg:flex" />

        {/* Primary Page Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#FFFFFF]">
          <Header />
          <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
