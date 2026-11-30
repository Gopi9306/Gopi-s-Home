import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  className = '',
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-medium text-[#111111] mb-1.5 uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-3 text-[#737373] pointer-events-none">
            {leftIcon}
          </span>
        )}
        <input
          className={`w-full bg-[#FFFFFF] border text-[#111111] placeholder-[#737373] text-sm rounded-[6px] px-3.5 py-2 transition-all focus:outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111] disabled:bg-[#F5F5F5] disabled:text-[#737373] ${
            leftIcon ? 'pl-9' : ''
          } ${error ? 'border-[#111111]' : 'border-[#E5E5E5]'} ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-[#111111] font-medium">{error}</p>}
      {helperText && !error && <p className="mt-1 text-xs text-[#737373]">{helperText}</p>}
    </div>
  );
};
