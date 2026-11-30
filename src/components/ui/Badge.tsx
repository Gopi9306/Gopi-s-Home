import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'outline' | 'subtle' | 'solid' | 'code';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'subtle',
  size = 'md',
  className = '',
}) => {
  const base = "inline-flex items-center font-medium rounded-[4px] whitespace-nowrap transition-colors";
  
  const sizeStyles = {
    sm: "text-[11px] px-1.5 py-0.5",
    md: "text-xs px-2.5 py-1",
  };

  const variants = {
    subtle: "bg-[#F5F5F5] text-[#111111] border border-[#E5E5E5]",
    outline: "bg-transparent text-[#111111] border border-[#E5E5E5]",
    solid: "bg-[#111111] text-[#FFFFFF] border border-[#111111]",
    code: "bg-[#F5F5F5] text-[#111111] border border-[#E5E5E5] font-mono text-[11px]",
  };

  return (
    <span className={`${base} ${sizeStyles[size]} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};
