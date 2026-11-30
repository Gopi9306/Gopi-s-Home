import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LucideIcon,
  Home,
  Map,
  Terminal,
  FolderGit2,
  Award,
  FileText,
  BarChart3,
  Cloud,
  LogOut,
  Shield,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  className?: string;
}

export interface NavItem {
  name: string;
  path: string;
  icon: LucideIcon;
  badge?: string;
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  { name: 'Home', path: '/home', icon: Home },
  { name: 'Learning Path', path: '/learning-path', icon: Map },
  { name: 'Practical Labs', path: '/practical-labs', icon: Terminal },
  { name: 'Projects', path: '/projects', icon: FolderGit2 },
  { name: 'My Skills', path: '/my-skills', icon: Award },
  { name: 'My Notes', path: '/my-notes', icon: FileText },
  { name: 'Progress', path: '/progress', icon: BarChart3 },
];

export const Sidebar: React.FC<SidebarProps> = ({ className = '' }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    const role = user?.role;
    await logout();
    window.location.href = role === 'owner' ? '/owner' : '/';
  };

  return (
    <aside className={`w-64 bg-[#111111] text-[#FFFFFF] flex flex-col shrink-0 select-none border-r border-[#222222] ${className}`}>
      {/* Brand Identity */}
      <div className="p-6 border-b border-[#222222]">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-[6px] bg-[#FFFFFF] text-[#111111] flex items-center justify-center font-bold">
            <Cloud size={20} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-semibold text-base tracking-tight text-[#FFFFFF] leading-tight">
              Gopi's Home
            </h1>
            <p className="text-[11px] font-mono tracking-wider text-[#A3A3A3] uppercase">
              Learn. Build. Grow.
            </p>
          </div>
        </div>
        <p className="text-xs text-[#8E8E8E] leading-relaxed mt-2.5">
          Personal Cloud Engineering Workspace
        </p>
      </div>

      {/* Role-Specific Navigation Partition */}
      <div className="flex-1 py-4 px-3 overflow-y-auto">
        <div className="text-[11px] font-mono uppercase tracking-wider text-[#737373] px-3 mb-2">
          {user?.role === 'owner' ? 'Owner Console' : 'Professor Review'}
        </div>

        <nav className="space-y-1 mb-6">
          {user?.role === 'owner' ? (
            <NavLink
              to="/owner/dashboard"
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-[6px] text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#262626] text-[#FFFFFF]'
                    : 'text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#1A1A1A]'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Shield size={17} />
                <span>Owner Dashboard</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1F1F1F] text-[#8E8E8E] border border-[#2B2B2B]">
                Full Access
              </span>
            </NavLink>
          ) : (
            <NavLink
              to="/professor/dashboard"
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-[6px] text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#262626] text-[#FFFFFF]'
                    : 'text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#1A1A1A]'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <GraduationCap size={17} />
                <span>Evaluation Dashboard</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1F1F1F] text-[#8E8E8E] border border-[#2B2B2B]">
                Review
              </span>
            </NavLink>
          )}
        </nav>

        {/* Permitted Learning Records */}
        <div className="text-[11px] font-mono uppercase tracking-wider text-[#737373] px-3 mb-2">
          {user?.role === 'owner' ? 'Curriculum & Learning Data' : 'Permitted Learning Records (Read-Only)'}
        </div>

        <nav className="space-y-1">
          {MAIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-[6px] text-xs font-medium transition-all group ${
                    isActive
                      ? 'bg-[#262626] text-[#FFFFFF]'
                      : 'text-[#8E8E8E] hover:text-[#FFFFFF] hover:bg-[#1A1A1A]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-2.5">
                      <Icon
                        size={15}
                        className={`transition-colors ${
                          isActive ? 'text-[#FFFFFF]' : 'text-[#737373] group-hover:text-[#FFFFFF]'
                        }`}
                      />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1F1F1F] text-[#8E8E8E] border border-[#2B2B2B]">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Authenticated User Profile & Logout */}
      <div className="p-4 border-t border-[#222222] bg-[#0D0D0D]">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#262626] border border-[#3A3A3A] flex items-center justify-center text-xs font-mono font-medium text-[#FFFFFF] shrink-0">
              {user?.role === 'owner' ? 'O' : 'P'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#FFFFFF] truncate">
                {user?.role === 'owner' ? 'Workspace Owner' : 'Professor Reviewer'}
              </p>
              <p className="text-[11px] font-mono text-[#737373] truncate">
                {user?.role === 'owner' ? 'Full Authority' : 'Read-Only Access'}
              </p>
            </div>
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
    </aside>
  );
};
