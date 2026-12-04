import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  X,
  Cloud,
  LogOut,
  MoreHorizontal
} from 'lucide-react';
import { OWNER_NAV_SECTIONS, PROFESSOR_NAV_SECTIONS, NavItem } from './Sidebar';
import { useAuth } from '../../context/AuthContext';

const OWNER_PRIMARY_PATHS = ['/home', '/learning-path', '/my-skills', '/progress'];
const PROFESSOR_PRIMARY_PATHS = ['/professor/dashboard', '/learning-path', '/projects', '/progress'];

export const MobileNav: React.FC = () => {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const { user, logout } = useAuth();
  const isOwner = user?.role === 'owner';

  const allItems: NavItem[] = (isOwner ? OWNER_NAV_SECTIONS : PROFESSOR_NAV_SECTIONS).flatMap(
    (section) => section.items
  );
  const primaryPaths = isOwner ? OWNER_PRIMARY_PATHS : PROFESSOR_PRIMARY_PATHS;

  const primaryItems = primaryPaths
    .map((p) => allItems.find((item) => item.path === p))
    .filter((item): item is NavItem => Boolean(item));

  const secondaryItems = allItems.filter((item) => !primaryPaths.includes(item.path));

  const closeMore = () => setIsMoreOpen(false);

  const handleLogout = async () => {
    closeMore();
    const role = user?.role;
    await logout();
    window.location.href = role === 'owner' ? '/owner' : '/';
  };

  return (
    <>
      {/* Slim Mobile Top Header */}
      <header className="lg:hidden bg-[#111111] text-[#FFFFFF] border-b border-[#222222] px-4 py-2.5 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-[4px] bg-[#FFFFFF] text-[#111111] flex items-center justify-center font-bold">
            <Cloud size={15} className="stroke-[2.5]" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-[#FFFFFF]">Gopi&apos;s Home</span>
        </div>
        <span className="text-[10px] font-mono text-[#A3A3A3] uppercase">
          {isOwner ? 'Owner' : 'Read-Only'}
        </span>
      </header>

      {/* Fixed Bottom Navigation (Max 5 Destinations: 4 Primary + More) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[#111111] text-[#FFFFFF] border-t border-[#222222] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMore}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors border-t-2 ${
                    isActive
                      ? 'text-[#FFFFFF] border-[#FFFFFF] bg-[#1A1A1A]'
                      : 'text-[#A3A3A3] border-transparent hover:text-[#FFFFFF]'
                  }`
                }
              >
                <Icon size={18} />
                <span className="leading-none truncate max-w-full px-1">
                  {item.shortName || item.name}
                </span>
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => setIsMoreOpen((prev) => !prev)}
            aria-expanded={isMoreOpen}
            aria-label="More destinations"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors border-t-2 ${
              isMoreOpen
                ? 'text-[#FFFFFF] border-[#FFFFFF] bg-[#1A1A1A]'
                : 'text-[#A3A3A3] border-transparent hover:text-[#FFFFFF]'
            }`}
          >
            <MoreHorizontal size={18} />
            <span className="leading-none">More</span>
          </button>
        </div>
      </nav>

      {/* More Drawer Backdrop */}
      {isMoreOpen && (
        <div
          onClick={closeMore}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 lg:hidden"
        />
      )}

      {/* More Bottom Sheet */}
      <div
        className={`fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-0 right-0 max-h-[75vh] overflow-y-auto bg-[#111111] text-[#FFFFFF] z-50 p-5 border-t border-[#222222] rounded-t-[12px] transform transition-transform duration-200 ease-in-out lg:hidden ${
          isMoreOpen ? 'translate-y-0' : 'translate-y-[120%] pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#222222]">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#A3A3A3]">
              More Destinations
            </p>
            <p className="text-[11px] text-[#737373]">
              {isOwner ? 'Gopinath (Owner · Full Access)' : 'Professor Reviewer (Read-Only)'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeMore}
            aria-label="Close more menu"
            className="p-1.5 rounded text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#222222]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-1.5 mb-4">
          {secondaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMore}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-[6px] text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#262626] text-[#FFFFFF]'
                      : 'text-[#D4D4D4] hover:text-[#FFFFFF] hover:bg-[#1A1A1A]'
                  }`
                }
              >
                <Icon size={16} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-[6px] bg-[#1A1A1A] hover:bg-[#262626] text-xs font-medium text-[#FFFFFF] border border-[#2B2B2B] transition-colors"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );
};
