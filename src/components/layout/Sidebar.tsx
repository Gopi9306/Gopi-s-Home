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
  shortName?: string;
  path: string;
  icon: LucideIcon;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const OWNER_NAV_SECTIONS: NavSection[] = [
  {
    title: 'Learning',
    items: [
      { name: 'Home', shortName: 'Home', path: '/home', icon: Home },
      { name: 'Learning Path', shortName: 'Learning', path: '/learning-path', icon: Map },
      { name: 'Practical Labs', shortName: 'Labs', path: '/practical-labs', icon: Terminal },
      { name: 'Notes', shortName: 'Notes', path: '/my-notes', icon: FileText },
    ],
  },
  {
    title: 'Portfolio & Progress',
    items: [
      { name: 'Skills', shortName: 'Skills', path: '/my-skills', icon: Award },
      { name: 'Projects', shortName: 'Projects', path: '/projects', icon: FolderGit2 },
      { name: 'Progress', shortName: 'Progress', path: '/progress', icon: BarChart3 },
    ],
  },
  {
    title: 'Workspace',
    items: [
      { name: 'Overview & Settings', shortName: 'Workspace', path: '/owner/dashboard', icon: Shield },
    ],
  },
];

export const PROFESSOR_NAV_SECTIONS: NavSection[] = [
  {
    title: 'Review',
    items: [
      { name: 'Overview', shortName: 'Overview', path: '/professor/dashboard', icon: GraduationCap },
    ],
  },
  {
    title: 'Learning Progress',
    items: [
      { name: 'Learning Path', shortName: 'Learning', path: '/learning-path', icon: Map },
      { name: 'Practical Labs', shortName: 'Labs', path: '/practical-labs', icon: Terminal },
      { name: 'Projects', shortName: 'Projects', path: '/projects', icon: FolderGit2 },
      { name: 'Skills', shortName: 'Skills', path: '/my-skills', icon: Award },
      { name: 'Progress', shortName: 'Progress', path: '/progress', icon: BarChart3 },
      { name: 'Notes', shortName: 'Notes', path: '/my-notes', icon: FileText },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ className = '' }) => {
  const { user, logout } = useAuth();
  const isOwner = user?.role === 'owner';
  const sections = isOwner ? OWNER_NAV_SECTIONS : PROFESSOR_NAV_SECTIONS;

  const handleLogout = async () => {
    const role = user?.role;
    await logout();
    window.location.href = role === 'owner' ? '/owner' : '/';
  };

  return (
    <aside className={`w-64 bg-[#111111] text-[#FFFFFF] flex flex-col shrink-0 select-none border-r border-[#222222] ${className}`}>
      {/* Brand Identity */}
      <div className="p-5 border-b border-[#222222]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[6px] bg-[#FFFFFF] text-[#111111] flex items-center justify-center font-bold shrink-0">
            <Cloud size={20} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-semibold text-base tracking-tight text-[#FFFFFF] leading-tight">
              Gopi&apos;s Home
            </h1>
            <p className="text-[11px] font-mono tracking-wider text-[#A3A3A3] uppercase">
              Learn. Build. Grow.
            </p>
          </div>
        </div>
      </div>

      {/* Role-Based Navigation Sections */}
      <nav aria-label="Main navigation" className="flex-1 py-4 px-3 overflow-y-auto space-y-5">
        {sections.map((section) => (
          <div key={section.title}>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#A3A3A3] px-3 mb-2">
              {section.title}
            </div>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs font-medium transition-all group ${
                        isActive
                          ? 'bg-[#262626] text-[#FFFFFF] border-l-2 border-[#FFFFFF]'
                          : 'text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#1A1A1A]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          size={15}
                          className={`transition-colors shrink-0 ${
                            isActive ? 'text-[#FFFFFF]' : 'text-[#A3A3A3] group-hover:text-[#FFFFFF]'
                          }`}
                        />
                        <span>{item.name}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Authenticated User Profile & Logout */}
      <div className="p-4 border-t border-[#222222] bg-[#0D0D0D]">
        <div className="flex items-center gap-2.5 mb-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[#262626] border border-[#3A3A3A] flex items-center justify-center text-xs font-mono font-medium text-[#FFFFFF] shrink-0">
            {isOwner ? 'G' : 'P'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#FFFFFF] truncate">
              {isOwner ? 'Gopinath (Owner)' : 'Professor Reviewer'}
            </p>
            <p className="text-[11px] font-mono text-[#A3A3A3] truncate">
              {isOwner ? 'Full Access' : 'Read-Only Access'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-[4px] bg-[#1A1A1A] hover:bg-[#262626] text-xs font-medium text-[#D4D4D4] hover:text-[#FFFFFF] border border-[#2B2B2B] transition-colors"
        >
          <LogOut size={13} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
