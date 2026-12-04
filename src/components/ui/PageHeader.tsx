import React from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}

/**
 * Standardized minimalist page header with consistent heading hierarchy,
 * spacing, bottom divider, and responsive action alignment.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  eyebrow,
  icon,
  actions,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E5E5E5]">
      <div className="min-w-0">
        {(eyebrow || icon) && (
          <div className="flex items-center gap-2 mb-1">
            {icon && <span className="text-[#111111] shrink-0">{icon}</span>}
            {eyebrow && (
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#525252]">
                {eyebrow}
              </span>
            )}
          </div>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-[#525252] mt-1 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
};
