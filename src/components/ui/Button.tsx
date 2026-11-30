import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  className = '',
  ...props
}) => {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all focus:outline-none focus:ring-1 focus:ring-[#111111] disabled:opacity-50 disabled:pointer-events-none rounded-[6px] select-none";
  
  const sizeStyles = {
    sm: "text-xs px-2.5 py-1.5 gap-1.5",
    md: "text-sm px-3.5 py-2 gap-2",
    lg: "text-base px-5 py-2.5 gap-2.5",
  };

  const variantStyles = {
    primary: "bg-[#111111] text-[#FFFFFF] hover:bg-[#262626] border border-[#111111]",
    secondary: "bg-[#F5F5F5] text-[#111111] hover:bg-[#EAEAEA] border border-[#E5E5E5]",
    outline: "bg-transparent text-[#111111] border border-[#E5E5E5] hover:border-[#111111] hover:bg-[#FAFAFA]",
    ghost: "bg-transparent text-[#737373] hover:text-[#111111] hover:bg-[#F5F5F5]",
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </button>
  );
};
