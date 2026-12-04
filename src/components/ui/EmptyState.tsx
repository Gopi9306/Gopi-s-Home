import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  variant?: 'default' | 'highlight' | 'compact';
  className?: string;
}

/**
 * Standardized monochrome empty state container.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  variant = 'default',
  className = '',
}) => {
  if (variant === 'highlight') {
    return (
      <div
        className={`p-4 bg-[#FAFAFA] border border-[#111111] rounded-[8px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}
      >
        <div className="flex items-start sm:items-center gap-3">
          {icon && <span className="text-[#111111] shrink-0 mt-0.5 sm:mt-0">{icon}</span>}
          <div className="text-xs">
            <p className="text-sm font-semibold text-[#111111]">{title}</p>
            {description && <p className="text-[#525252] mt-0.5">{description}</p>}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    );
  }

  const padding = variant === 'compact' ? 'p-6' : 'p-10';

  return (
    <div
      className={`${padding} text-center border border-[#E5E5E5] rounded-[8px] bg-[#FFFFFF] ${className}`}
    >
      {icon && (
        <div className="mx-auto text-[#737373] mb-2.5 flex justify-center">
          {icon}
        </div>
      )}
      <p className="text-sm font-medium text-[#111111]">{title}</p>
      {description && (
        <p className="text-xs text-[#525252] mt-1 max-w-md mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
};
