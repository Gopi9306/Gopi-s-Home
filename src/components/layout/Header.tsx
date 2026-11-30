import React from 'react';
import { useLocation } from 'react-router-dom';
import { Shield, GraduationCap, LogOut, CheckCircle2 } from 'lucide-react';
import { STUDENT_PROFILE } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../ui/Badge';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    const role = user?.role;
    await logout();
    window.location.href = role === 'owner' ? '/owner' : '/';
  };

  const getContextInfo = () => {
    switch (location.pathname) {
      case '/home':
        return { title: 'Personal Workspace', subtitle: `${STUDENT_PROFILE.degree} • ${STUDENT_PROFILE.targetRole}` };
      case '/learning-path':
        return { title: '12-Week Cloud Curriculum', subtitle: 'Structured roadmap from Linux to Production Kubernetes & GitOps' };
      case '/practical-labs':
        return { title: 'Practical Engineering Labs', subtitle: 'Hands-on validation across AWS, Docker, Kubernetes & Terraform' };
      case '/projects':
        return { title: 'Cloud & DevOps Projects', subtitle: 'Production-grade portfolio implementations with architecture blueprints' };
      case '/my-skills':
        return { title: 'Technical Competency Matrix', subtitle: 'Verified skill ratings backed by completed labs and code deliverables' };
      case '/my-notes':
        return { title: 'Engineering Notes & Cheatsheets', subtitle: 'Technical synthesis, debugging playbooks, and CLI references' };
      case '/progress':
        return { title: '12-Week Progress Analytics', subtitle: 'Sprint metrics, velocity tracking, and completion milestones' };
      case '/professor/dashboard':
        return { title: 'Professor Evaluation Dashboard', subtitle: 'Academic oversight, code review, and milestone sign-offs' };
      case '/owner/dashboard':
        return { title: 'Owner Administration Workspace', subtitle: 'System controls, curriculum authoring, and platform configurations' };
      default:
        return { title: "Gopi's Home", subtitle: 'Personal Cloud Engineering Workspace' };
    }
  };

  const current = getContextInfo();
  const displayTitle = title || current.title;
  const displaySubtitle = subtitle || current.subtitle;

  return (
    <header className="bg-[#FFFFFF] border-b border-[#E5E5E5] px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-[#111111]">
          {displayTitle}
        </h2>
        <p className="text-xs text-[#737373] mt-0.5">
          {displaySubtitle}
        </p>
      </div>

      {/* Role and session status */}
      <div className="flex items-center flex-wrap gap-3">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#F5F5F5] border border-[#E5E5E5] text-xs font-mono text-[#111111]">
          <CheckCircle2 size={13} className="text-[#111111]" />
          <span>Server Session Verified</span>
        </div>

        {/* Current Role Indicator */}
        <Badge variant={user?.role === 'owner' ? 'solid' : 'subtle'} size="md">
          {user?.role === 'owner' ? (
            <span className="flex items-center gap-1">
              <Shield size={12} />
              <span>OWNER · FULL ACCESS</span>
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <GraduationCap size={12} />
              <span>PROFESSOR · READ-ONLY</span>
            </span>
          )}
        </Badge>

        {/* Sign Out Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-[#E5E5E5] hover:border-[#111111] bg-[#FFFFFF] text-xs font-medium text-[#737373] hover:text-[#111111] transition-colors"
        >
          <LogOut size={12} />
          <span>Sign Out</span>
        </button>
      </div>
    </header>
  );
};
