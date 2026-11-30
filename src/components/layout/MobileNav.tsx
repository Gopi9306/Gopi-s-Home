import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Menu,
  X,
  Cloud,
  LogOut,
  Shield,
  GraduationCap
} from 'lucide-react';
import { MAIN_NAV_ITEMS } from './Sidebar';
import { useAuth } from '../../context/AuthContext';

export const MobileNav: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();

  const toggle = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);

  const handleLogout = async () => {
    close();
    const role = user?.role;
    await logout();
    window.location.href = role === 'owner' ? '/owner' : '/';
  };

  return (
    <>
      {/* Mobile Top Header */}
      <header className="lg:hidden bg-[#111111] text-[#FFFFFF] border-b border-[#222222] px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-[4px] bg-[#FFFFFF] text-[#111111] flex items-center justify-center font-bold">
            <Cloud size={16} className="stroke-[2.5]" />
          </div>
          <div>
            <span className="font-semibold text-sm tracking-tight text-[#FFFFFF]">Gopi's Home</span>
            <span className="text-[10px] font-mono text-[#8E8E8E] block leading-none">
              {user?.role === 'owner' ? 'Owner Session' : 'Professor Session'}
            </span>
          </div>
        </div>

        <button
          onClick={toggle}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          className="p-1.5 rounded-[4px] text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#222222] transition-colors"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Slide-over Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={close}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 lg:hidden"
        />
      )}

      {/* Slide-over Drawer Panel */}
      <div
        className={`fixed top-0 bottom-0 left-0 w-72 bg-[#111111] text-[#FFFFFF] z-50 p-5 flex flex-col justify-between transform transition-transform duration-200 ease-in-out lg:hidden border-r border-[#222222] ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Top header in drawer */}
          <div className="flex items-center justify-between pb-4 border-b border-[#222222] mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-[4px] bg-[#FFFFFF] text-[#111111] flex items-center justify-center font-bold">
                <Cloud size={18} />
              </div>
              <div>
                <h2 className="font-semibold text-sm text-[#FFFFFF]">Gopi's Home</h2>
                <p className="text-[10px] font-mono uppercase text-[#A3A3A3]">
                  {user?.role === 'owner' ? 'Owner Console' : 'Professor Portal'}
                </p>
              </div>
            </div>
            <button
              onClick={close}
              className="p-1 rounded text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#222222]"
            >
              <X size={18} />
            </button>
          </div>

          {/* Primary Dashboard Link based on role */}
          <div className="mb-4">
            {user?.role === 'owner' ? (
              <NavLink
                to="/owner/dashboard"
                onClick={close}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs font-semibold bg-[#262626] text-[#FFFFFF]"
              >
                <Shield size={16} />
                <span>Owner Dashboard</span>
              </NavLink>
            ) : (
              <NavLink
                to="/professor/dashboard"
                onClick={close}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs font-semibold bg-[#262626] text-[#FFFFFF]"
              >
                <GraduationCap size={16} />
                <span>Professor Dashboard</span>
              </NavLink>
            )}
          </div>

          {/* Nav items */}
          <div className="text-[10px] font-mono uppercase text-[#737373] px-3 mb-1">
            Learning Records
          </div>
          <nav className="space-y-1">
            {MAIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={close}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2 rounded-[6px] text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-[#262626] text-[#FFFFFF]'
                        : 'text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#1A1A1A]'
                    }`
                  }
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={15} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1F1F1F] text-[#8E8E8E] border border-[#2B2B2B]">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User profile footer & Logout */}
        <div className="pt-4 border-t border-[#222222] space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#262626] border border-[#3A3A3A] flex items-center justify-center text-xs font-mono font-medium text-[#FFFFFF]">
              {user?.role === 'owner' ? 'O' : 'P'}
            </div>
            <div>
              <p className="text-xs font-medium text-[#FFFFFF]">
                {user?.role === 'owner' ? 'Root Owner' : 'Academic Professor'}
              </p>
              <p className="text-[11px] font-mono text-[#737373]">
                {user?.role === 'owner' ? 'Full Authority' : 'Read-Only Records'}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-[4px] bg-[#1A1A1A] hover:bg-[#262626] text-xs font-medium text-[#A3A3A3] hover:text-[#FFFFFF] border border-[#2B2B2B] transition-colors"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );
};
