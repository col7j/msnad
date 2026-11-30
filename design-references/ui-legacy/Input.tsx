import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  helperText,
  error,
  icon,
  className = '',
  id,
  style,
  ...props
}) => {
  const inputId = id || (label ? `input-${label.replace(/\s+/g, '-')}` : undefined);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {label}
          {props.required && <span style={{ color: 'var(--musnad-red-500)' }}>*</span>}
        </label>
      )}

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {icon && (
          <div
            style={{
              position: 'absolute',
              right: '12px',
              display: 'flex',
              alignItems: 'center',
              pointerEvents: 'none',
              color: 'var(--text-muted)',
            }}
          >
            {icon}
          </div>
        )}

        <input
          id={inputId}
          style={{
            width: '100%',
            height: '42px',
            padding: icon ? '0 38px 0 14px' : '0 14px',
            fontSize: '14px',
            backgroundColor: 'var(--surface-card)',
            color: 'var(--text-primary)',
            border: `1px solid ${error ? 'var(--musnad-red-500)' : 'var(--border-default)'}`,
            borderRadius: 'var(--radius-md)',
            transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
            outline: 'none',
            ...style,
          }}
          className={className}
          {...props}
        />
      </div>

      {error && (
        <span style={{ fontSize: '12px', color: 'var(--musnad-red-700)' }}>{error}</span>
      )}
      {!error && helperText && (
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{helperText}</span>
      )}
    </div>
  );
};

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options?: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({
  label,
  helperText,
  error,
  options = [],
  children,
  id,
  style,
  className = '',
  ...props
}) => {
  const selectId = id || (label ? `select-${label.replace(/\s+/g, '-')}` : undefined);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <label
          htmlFor={selectId}
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {label}
          {props.required && <span style={{ color: 'var(--musnad-red-500)' }}>*</span>}
        </label>
      )}

      <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
        <select
          id={selectId}
          className={`musnad-custom-select ${className}`}
          style={{
            width: '100%',
            height: '42px',
            paddingInlineStart: '14px',
            paddingInlineEnd: '38px',
            fontSize: '13.5px',
            fontWeight: 500,
            backgroundColor: 'var(--surface-card)',
            color: 'var(--text-primary)',
            border: `1px solid ${error ? 'var(--musnad-red-500)' : 'var(--border-default)'}`,
            borderRadius: 'var(--radius-md)',
            outline: 'none',
            cursor: 'pointer',
            appearance: 'none',
            WebkitAppearance: 'none',
            MozAppearance: 'none',
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03)',
            transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast), background-color var(--transition-fast)',
            ...style,
          }}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} style={{ backgroundColor: 'var(--surface-card)', color: 'var(--text-primary)' }}>
              {opt.label}
            </option>
          ))}
          {children}
        </select>

        {/* Custom Musnad Chevron Indicator */}
        <div
          style={{
            position: 'absolute',
            insetInlineEnd: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: error ? 'var(--musnad-red-500)' : 'var(--text-muted)',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
      </div>

      {error && (
        <span style={{ fontSize: '12px', color: 'var(--musnad-red-700)' }}>{error}</span>
      )}
      {!error && helperText && (
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{helperText}</span>
      )}
    </div>
  );
};

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  helperText,
  error,
  id,
  style,
  ...props
}) => {
  const textareaId = id || (label ? `textarea-${label.replace(/\s+/g, '-')}` : undefined);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <label
          htmlFor={textareaId}
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {label}
          {props.required && <span style={{ color: 'var(--musnad-red-500)' }}>*</span>}
        </label>
      )}

      <textarea
        id={textareaId}
        style={{
          width: '100%',
          minHeight: '80px',
          padding: '10px 14px',
          fontSize: '14px',
          backgroundColor: 'var(--surface-card)',
          color: 'var(--text-primary)',
          border: `1px solid ${error ? 'var(--musnad-red-500)' : 'var(--border-default)'}`,
          borderRadius: 'var(--radius-md)',
          outline: 'none',
          fontFamily: 'inherit',
          ...style,
        }}
        {...props}
      />

      {error && (
        <span style={{ fontSize: '12px', color: 'var(--musnad-red-700)' }}>{error}</span>
      )}
      {!error && helperText && (
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{helperText}</span>
      )}
    </div>
  );
};
