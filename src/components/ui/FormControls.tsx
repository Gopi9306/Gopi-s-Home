import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  helperText,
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
      <textarea
        className={`w-full bg-[#FFFFFF] border text-[#111111] placeholder-[#737373] text-sm rounded-[6px] px-3.5 py-2 transition-all focus:outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111] disabled:bg-[#F5F5F5] disabled:text-[#737373] ${
          error ? 'border-[#111111]' : 'border-[#E5E5E5]'
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#111111] font-medium">{error}</p>}
      {helperText && !error && <p className="mt-1 text-xs text-[#525252]">{helperText}</p>}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  helperText,
  className = '',
  children,
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-medium text-[#111111] mb-1.5 uppercase tracking-wide">
          {label}
        </label>
      )}
      <select
        className={`w-full bg-[#FFFFFF] border text-[#111111] text-sm rounded-[6px] px-3.5 py-2 transition-all focus:outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111] disabled:bg-[#F5F5F5] disabled:text-[#737373] ${
          error ? 'border-[#111111]' : 'border-[#E5E5E5]'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-[#111111] font-medium">{error}</p>}
      {helperText && !error && <p className="mt-1 text-xs text-[#525252]">{helperText}</p>}
    </div>
  );
};
