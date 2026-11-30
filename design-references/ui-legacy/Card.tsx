import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  variant?: 'default' | 'tinted' | 'subtle';
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  header,
  footer,
  padding = 'md',
  variant = 'default',
  className = '',
  style,
  ...props
}) => {
  const paddingMap = {
    none: '0px',
    sm: '14px 18px',
    md: '20px 24px',
    lg: '28px 32px',
  };

  const bgMap = {
    default: 'var(--surface-card)',
    tinted: 'linear-gradient(180deg, #FFFFFF 0%, rgba(195, 207, 249, 0.08) 100%)',
    subtle: 'var(--surface-subtle)',
  };

  return (
    <div
      style={{
        background: bgMap[variant],
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        ...style,
      }}
      className={className}
      {...props}
    >
      {header && (
        <div
          style={{
            padding: '16px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {header}
        </div>
      )}
      <div style={{ padding: paddingMap[padding], flex: 1 }}>{children}</div>
      {footer && (
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--border-subtle)',
            backgroundColor: 'rgba(249, 250, 252, 0.6)',
            borderBottomLeftRadius: 'var(--radius-xl)',
            borderBottomRightRadius: 'var(--radius-xl)',
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
};
