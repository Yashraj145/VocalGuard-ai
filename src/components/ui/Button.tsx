import React from 'react';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background';

  const variantStyles = {
    primary: 'bg-primary text-white hover:bg-primary/90 active:bg-primary/80 focus:ring-primary shadow-button',
    secondary: 'bg-surface text-white hover:bg-surface/90 active:bg-surface/80 focus:ring-primary',
    outline: 'bg-transparent border border-border text-text hover:bg-surface/50 active:bg-surface/70 focus:ring-border',
    ghost: 'bg-transparent text-textSecondary hover:bg-surface/50 active:bg-surface/70 focus:ring-textSecondary',
    danger: 'bg-error text-white hover:bg-error/90 active:bg-error/80 focus:ring-error',
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
    icon: 'h-10 w-10',
  };

  return (
    <button
      className={twMerge(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        props.disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
