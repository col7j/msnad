import React from 'react';

export type StatusType = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

interface StatusChipProps {
  type?: StatusType;
  label: string;
  dot?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export const StatusChip: React.FC<StatusChipProps> = ({
  type = 'neutral',
  label,
  dot = true,
  size = 'md',
  className = '',
}) => {
  const styles: Record<StatusType, { bg: string; text: string; dotColor: string; border: string }> = {
    neutral: {
      bg: 'var(--musnad-neutral-100)',
      text: 'var(--text-secondary)',
      dotColor: 'var(--musnad-neutral-400)',
      border: 'var(--border-subtle)',
    },
    primary: {
      bg: 'rgba(105, 132, 237, 0.12)',
      text: 'var(--musnad-blue-900)',
      dotColor: 'var(--musnad-blue-500)',
      border: 'rgba(105, 132, 237, 0.25)',
    },
    success: {
      bg: 'rgba(185, 248, 221, 0.45)',
      text: 'var(--musnad-green-900)',
      dotColor: 'var(--musnad-green-700)',
      border: '#85F0B8',
    },
    warning: {
      bg: 'rgba(255, 234, 181, 0.5)',
      text: 'var(--musnad-yellow-900)',
      dotColor: 'var(--musnad-yellow-700)',
      border: '#FFD569',
    },
    danger: {
      bg: 'rgba(251, 167, 191, 0.4)',
      text: 'var(--musnad-red-900)',
      dotColor: 'var(--musnad-red-500)',
      border: '#FF7F98',
    },
    info: {
      bg: 'rgba(164, 224, 252, 0.4)',
      text: 'var(--musnad-azure-900)',
      dotColor: 'var(--musnad-azure-500)',
      border: '#63C0F9',
    },
  };

  const current = styles[type] || styles.neutral;
  const isSm = size === 'sm';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSm ? '5px' : '7px',
        padding: isSm ? '2px 9px' : '4px 13px',
        fontSize: isSm ? '12px' : '13px',
        fontWeight: 500,
        borderRadius: 'var(--radius-full)',
        backgroundColor: current.bg,
        color: current.text,
        border: `1px solid ${current.border}`,
        whiteSpace: 'nowrap',
        userSelect: 'none',
        fontFamily: 'var(--font-musnad)',
      }}
      className={className}
    >
      {dot && (
        <span
          style={{
            width: isSm ? '6px' : '7px',
            height: isSm ? '6px' : '7px',
            borderRadius: '50%',
            backgroundColor: current.dotColor,
            flexShrink: 0,
          }}
        />
      )}
      <span>{label}</span>
    </span>
  );
};
