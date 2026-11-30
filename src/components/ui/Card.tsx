import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'subtle' | 'interactive' | 'inverted';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  variant = 'default',
  padding = 'md',
  onClick,
}) => {
  const base = "rounded-[8px] transition-all";
  
  const variants = {
    default: "bg-[#FFFFFF] border border-[#E5E5E5]",
    subtle: "bg-[#F5F5F5] border border-[#E5E5E5]",
    interactive: "bg-[#FFFFFF] border border-[#E5E5E5] hover:border-[#111111] cursor-pointer",
    inverted: "bg-[#111111] text-[#FFFFFF] border border-[#111111]",
  };

  const paddings = {
    none: "p-0",
    sm: "p-3",
    md: "p-5",
    lg: "p-6 sm:p-8",
  };

  return (
    <div
      onClick={onClick}
      className={`${base} ${variants[variant]} ${paddings[padding]} ${className}`}
    >
      {children}
    </div>
  );
};
