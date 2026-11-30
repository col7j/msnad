import React from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export interface AttentionItem {
  id: string;
  title: string;
  description: string;
  actionLabel: string;
  actionUrl: string;
  count?: number;
  severity?: 'critical' | 'warning' | 'info';
}

interface AttentionBannerProps {
  roleTitle: string;
  items: AttentionItem[];
}

export const AttentionBanner: React.FC<AttentionBannerProps> = ({ items }) => {
  const { isRTL } = useLanguage();

  if (items.length === 0) {
    return null;
  }

  const totalActions = items.reduce((acc, it) => acc + (it.count || 1), 0);

  return (
    <div
      style={{
        backgroundColor: 'var(--surface-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        padding: '16px 20px',
        boxShadow: 'var(--shadow-sm)',
        marginBottom: '24px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '26px',
              height: '26px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(255, 198, 59, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--musnad-yellow-800)',
              flexShrink: 0,
            }}
          >
            <AlertCircle size={16} />
          </div>
          <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--musnad-midnight-900)' }}>
            {isRTL ? 'إجراءات تتطلب المتابعة الفورية' : 'Actions Requiring Attention'}
          </h3>
        </div>

        <span
          style={{
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(255, 198, 59, 0.18)',
            color: 'var(--musnad-yellow-900)',
            fontSize: '12px',
            fontWeight: 700,
          }}
        >
          {totalActions} {isRTL ? 'إجراء مطلوب' : 'Required'}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              backgroundColor: 'var(--surface-subtle)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 14px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {item.title}
                </h4>
                {item.count && (
                  <span
                    style={{
                      padding: '1px 6px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: 'rgba(105, 132, 237, 0.12)',
                      color: 'var(--musnad-blue-900)',
                      fontSize: '11px',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {item.count}
                  </span>
                )}
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.4 }}>
                {item.description}
              </p>
            </div>

            <Link
              href={item.actionUrl}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '12.5px',
                fontWeight: 600,
                color: 'var(--musnad-blue-600)',
                textDecoration: 'none',
                alignSelf: 'flex-start',
                marginTop: '4px',
              }}
            >
              <span>{item.actionLabel}</span>
              {isRTL ? <ArrowLeft size={13} /> : <ArrowRight size={13} />}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};
