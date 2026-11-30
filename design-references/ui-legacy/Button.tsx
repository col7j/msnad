'use client';

import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'destructive' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  rounded?: 'default' | 'pill' | 'sm' | 'md' | 'lg' | 'full';
  isLoading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'start' | 'end';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  rounded = 'default',
  isLoading = false,
  icon,
  iconPosition = 'start',
  className = '',
  disabled,
  style,
  ...props
}) => {
  const radiusMap: Record<string, string> = {
    default: 'var(--radius-lg)',
    sm: 'var(--radius-sm)',
    md: 'var(--radius-md)',
    lg: 'var(--radius-lg)',
    pill: 'var(--radius-full)',
    full: 'var(--radius-full)',
  };

  const sizeStyles: Record<string, React.CSSProperties> = {
    sm: { height: '36px', padding: '0 14px', fontSize: '13px', borderRadius: radiusMap[rounded] },
    md: { height: '40px', padding: '0 18px', fontSize: '13.5px', borderRadius: radiusMap[rounded] },
    lg: { height: '46px', padding: '0 24px', fontSize: '15px', borderRadius: radiusMap[rounded] },
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: 'var(--musnad-blue-500)',
      color: '#FFFFFF',
      fontWeight: 500,
      border: '1px solid transparent',
      boxShadow: 'var(--shadow-sm)',
    },
    secondary: {
      backgroundColor: 'var(--surface-card)',
      color: 'var(--text-primary)',
      fontWeight: 500,
      border: '1px solid var(--border-default)',
      boxShadow: 'var(--shadow-sm)',
    },
    outline: {
      backgroundColor: 'transparent',
      color: 'var(--musnad-blue-700)',
      fontWeight: 500,
      border: '1px solid var(--musnad-blue-300)',
    },
    destructive: {
      backgroundColor: 'var(--musnad-red-500)',
      color: '#FFFFFF',
      fontWeight: 500,
      border: '1px solid transparent',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--text-secondary)',
      fontWeight: 500,
      border: '1px solid transparent',
    },
  };

  return (
    <button
      disabled={disabled || isLoading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
        opacity: disabled || isLoading ? 0.6 : 1,
        transition: 'all var(--transition-fast)',
        fontFamily: 'var(--font-musnad)',
        ...sizeStyles[size],
        ...variantStyles[variant],
      }}
      className={className}
      {...props}
    >
      {isLoading && (
        <span
          style={{
            width: '16px',
            height: '16px',
            border: '2px solid currentColor',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            display: 'inline-block',
            animation: 'spin 0.8s linear infinite',
          }}
        />
      )}
      {!isLoading && icon && iconPosition === 'start' && icon}
      <span>{children}</span>
      {!isLoading && icon && iconPosition === 'end' && icon}

      <style jsx>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </button>
  );
};
