import React from 'react';

interface LoadingStateProps {
  message?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Standardized minimalist loading indicator.
 */
export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading...',
  compact = false,
  className = '',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`${
        compact ? 'py-6 px-4' : 'p-12'
      } text-center border border-[#E5E5E5] rounded-[8px] bg-[#FAFAFA] select-none ${className}`}
    >
      <div className="w-5 h-5 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-2.5" />
      <p className="text-xs font-mono uppercase tracking-wider text-[#525252]">
        {message}
      </p>
    </div>
  );
};
