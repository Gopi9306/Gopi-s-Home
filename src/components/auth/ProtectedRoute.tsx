import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, UserRole } from '../../context/AuthContext';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex flex-col items-center justify-center p-6 select-none">
        <div className="w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
          Validating Security Session...
        </p>
      </div>
    );
  }

  // Not authenticated: Redirect to appropriate login screen
  if (!isAuthenticated || !user) {
    if (allowedRoles.includes('owner') && !allowedRoles.includes('professor')) {
      // Owner route -> redirect to /owner
      return <Navigate to="/owner" state={{ from: location }} replace />;
    }
    // Professor / general protected route -> redirect to /
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Cross-role restriction: Authenticated, but role not in allowedRoles
  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-[6px] bg-[#111111] text-[#FFFFFF] flex items-center justify-center mx-auto mb-4">
          <ShieldAlert size={24} />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#111111] mb-1">
          403 — Cross-Role Access Restricted
        </h1>
        <p className="text-xs text-[#737373] max-w-md mx-auto mb-6 leading-relaxed">
          Your current session role (<span className="font-mono font-semibold text-[#111111]">{user.role}</span>) does not possess authorization to access this workspace partition.
        </p>
        <Button
          variant="primary"
          size="md"
          icon={<ArrowLeft size={14} />}
          onClick={() => {
            window.location.href = user.role === 'owner' ? '/owner/dashboard' : '/professor/dashboard';
          }}
        >
          Return to Authorized Dashboard
        </Button>
      </div>
    );
  }

  return <>{children}</>;
};
