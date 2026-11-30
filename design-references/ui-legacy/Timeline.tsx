import React from 'react';
import { Check, Clock, Circle } from 'lucide-react';

export interface TimelineStep {
  id: string;
  title: string;
  description?: string;
  status: 'completed' | 'current' | 'upcoming';
  date?: string;
  actor?: string;
  isConfidential?: boolean;
}

interface TimelineProps {
  steps: TimelineStep[];
  canViewCommercial: boolean;
  currentActionText?: string;
  currentActorText?: string;
}

export const Timeline: React.FC<TimelineProps> = ({
  steps,
  canViewCommercial,
  currentActionText,
  currentActorText,
}) => {
  // Filter confidential steps if user is not authorized
  const visibleSteps = steps.filter((s) => !s.isConfidential || canViewCommercial);

  return (
    <div
      style={{
        backgroundColor: 'var(--surface-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-xl)',
        padding: '24px',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      {(currentActionText || currentActorText) && (
        <div
          style={{
            backgroundColor: 'rgba(105, 132, 237, 0.08)',
            border: '1px solid var(--musnad-blue-100)',
            borderRadius: 'var(--radius-lg)',
            padding: '14px 18px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>
              المحطة الحالية
            </span>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--musnad-blue-900)' }}>
              {currentActionText || 'قيد المتابعة'}
            </span>
          </div>

          {currentActorText && (
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>
                المسؤول عن الإجراء
              </span>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  backgroundColor: '#FFFFFF',
                  padding: '2px 10px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {currentActorText}
              </span>
            </div>
          )}
        </div>
      )}

      <div style={{ position: 'relative', paddingRight: '28px' }}>
        {/* Continuous vertical timeline line */}
        <div
          style={{
            position: 'absolute',
            right: '11px',
            top: '12px',
            bottom: '12px',
            width: '2px',
            backgroundColor: 'var(--musnad-neutral-200)',
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {visibleSteps.map((step) => {
            const isCompleted = step.status === 'completed';
            const isCurrent = step.status === 'current';

            return (
              <div
                key={step.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  position: 'relative',
                  opacity: step.status === 'upcoming' ? 0.6 : 1,
                }}
              >
                {/* Step Marker Node */}
                <div
                  style={{
                    position: 'absolute',
                    right: '-28px',
                    top: '2px',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isCompleted
                      ? 'var(--musnad-green-500)'
                      : isCurrent
                      ? 'var(--musnad-blue-500)'
                      : 'var(--surface-card)',
                    color: isCompleted || isCurrent ? '#FFFFFF' : 'var(--musnad-neutral-400)',
                    border: isCompleted || isCurrent ? 'none' : '2px solid var(--musnad-neutral-300)',
                    boxShadow: isCurrent ? '0 0 0 4px rgba(105, 132, 237, 0.2)' : 'none',
                    zIndex: 2,
                  }}
                >
                  {isCompleted && <Check size={14} strokeWidth={3} />}
                  {isCurrent && <Clock size={13} strokeWidth={2.5} />}
                  {!isCompleted && !isCurrent && <Circle size={8} fill="currentColor" />}
                </div>

                {/* Step Content */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span
                      style={{
                        fontSize: '14px',
                        fontWeight: isCurrent ? 700 : 600,
                        color: isCurrent ? 'var(--musnad-blue-900)' : 'var(--text-primary)',
                      }}
                    >
                      {step.title}
                    </span>

                    {step.date && (
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {step.date}
                      </span>
                    )}
                  </div>

                  {step.description && (
                    <p
                      style={{
                        fontSize: '13px',
                        color: 'var(--text-secondary)',
                        marginTop: '3px',
                        lineHeight: 1.4,
                      }}
                    >
                      {step.description}
                    </p>
                  )}

                  {step.actor && (
                    <span
                      style={{
                        display: 'inline-block',
                        fontSize: '11px',
                        color: 'var(--text-muted)',
                        marginTop: '4px',
                      }}
                    >
                      بواسطة: {step.actor}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
