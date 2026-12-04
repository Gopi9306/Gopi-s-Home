import React from 'react';
import { Wrench, RefreshCw, LogOut, Cloud } from 'lucide-react';
import { Button } from './Button';

interface MaintenanceScreenProps {
  message?: string;
  updatedAt?: string;
  isRefreshing?: boolean;
  onRefresh: () => void;
  onLogout: () => void;
}

export const MaintenanceScreen: React.FC<MaintenanceScreenProps> = ({
  message,
  updatedAt,
  isRefreshing = false,
  onRefresh,
  onLogout,
}) => {
  const formattedTime = updatedAt
    ? new Date(updatedAt).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-[#FFFFFF] text-[#111111] flex flex-col items-center justify-center p-6 font-sans"
    >
      <div className="w-full max-w-md border border-[#E5E5E5] rounded-xl bg-[#FFFFFF] p-8 text-center shadow-xs">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-[6px] bg-[#111111] text-[#FFFFFF] flex items-center justify-center">
            <Cloud size={16} className="stroke-[2.5]" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-[#111111]">
            Gopi&apos;s Home
          </span>
        </div>

        <div className="w-12 h-12 rounded-xl bg-[#F5F5F5] border border-[#E5E5E5] text-[#111111] flex items-center justify-center mx-auto mb-5">
          <Wrench size={22} />
        </div>

        <h1 className="text-xl font-bold tracking-tight text-[#111111] mb-2">
          Scheduled Maintenance
        </h1>

        <p className="text-sm text-[#525252] leading-relaxed mb-6">
          {message && message.trim().length > 0
            ? message
            : "Gopi's Home is currently undergoing scheduled maintenance and updates. Normal access will resume shortly."}
        </p>

        {formattedTime && (
          <p className="text-[11px] font-mono text-[#737373] mb-6">
            Last updated: {formattedTime}
          </p>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Button
            variant="primary"
            size="md"
            onClick={onRefresh}
            disabled={isRefreshing}
            icon={<RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />}
            className="w-full sm:w-auto"
          >
            {isRefreshing ? 'Checking...' : 'Check Status'}
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={onLogout}
            icon={<LogOut size={14} />}
            className="w-full sm:w-auto"
          >
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
};
