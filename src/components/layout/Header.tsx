import React from 'react';
import { useLocation } from 'react-router-dom';
import { Shield, GraduationCap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../ui/Badge';

interface HeaderProps {
  title?: string;
}

export const Header: React.FC<HeaderProps> = ({ title }) => {
  const location = useLocation();
  const { user } = useAuth();

  const getSectionLabel = () => {
    if (location.pathname.startsWith('/learning-path/day/') && location.pathname.endsWith('/explore')) {
      return 'Explore';
    }
    switch (location.pathname) {
      case '/home':
        return 'Home';
      case '/learning-path':
        return 'Learning Path';
      case '/practical-labs':
        return 'Practical Labs';
      case '/projects':
        return 'Projects';
      case '/my-skills':
        return 'Skills';
      case '/my-notes':
        return 'Notes';
      case '/professor/dashboard':
        return 'Overview';
      case '/owner/dashboard':
        return 'Settings';
      default:
        return 'Workspace';
    }
  };

  const displayTitle = title || getSectionLabel();

  return (
    <header className="hidden lg:flex items-center justify-between bg-[#FAFAFA] border-b border-[#E5E5E5] px-8 py-3">
      <div className="flex items-center gap-2 text-xs font-mono text-[#525252]">
        <span>Gopi&apos;s Home</span>
        <span className="text-[#A3A3A3]">/</span>
        <span className="font-semibold text-[#111111]">{displayTitle}</span>
      </div>

      <Badge variant={user?.role === 'owner' ? 'solid' : 'subtle'} size="sm">
        {user?.role === 'owner' ? (
          <span className="flex items-center gap-1.5">
            <Shield size={11} />
            <span>OWNER · FULL ACCESS</span>
          </span>
        ) : (
          <span className="flex items-center gap-1.5">
            <GraduationCap size={11} />
            <span>G2R2 · READ-ONLY</span>
          </span>
        )}
      </Badge>
    </header>
  );
};
