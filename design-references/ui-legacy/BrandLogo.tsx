import React from 'react';
import Image from 'next/image';

export type LogoVariant = 'primary' | 'horizontal' | 'vertical' | 'symbol' | 'wordmark' | 'favicon';

interface BrandLogoProps {
  variant?: LogoVariant;
  height?: number;
  width?: number;
  className?: string;
  alt?: string;
}

const LOGO_PATHS: Record<LogoVariant, { src: string; defaultW: number; defaultH: number }> = {
  primary: { src: '/brand/logo/musnad-logo-primary.svg', defaultW: 160, defaultH: 42 },
  horizontal: { src: '/brand/logo/musnad-logo-horizontal.svg', defaultW: 180, defaultH: 40 },
  vertical: { src: '/brand/logo/musnad-logo-vertical.svg', defaultW: 100, defaultH: 100 },
  symbol: { src: '/brand/logo/musnad-symbol.svg', defaultW: 40, defaultH: 40 },
  wordmark: { src: '/brand/logo/musnad-wordmark.svg', defaultW: 140, defaultH: 36 },
  favicon: { src: '/brand/logo/musnad-favicon.svg', defaultW: 32, defaultH: 32 },
};

/**
 * Musnad Brand Logo Component.
 * Strictly adheres to Musnad Design Laws: Uses official SVG assets directly,
 * never redrawn, never typed as text.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'horizontal',
  height,
  width,
  className = '',
  alt = 'شعار منصة مُسند',
}) => {
  const logo = LOGO_PATHS[variant] || LOGO_PATHS.horizontal;
  const w = width || (height ? Math.round((height / logo.defaultH) * logo.defaultW) : logo.defaultW);
  const h = height || logo.defaultH;

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logo.src}
        alt={alt}
        width={w}
        height={h}
        style={{
          height: `${h}px`,
          width: 'auto',
          maxWidth: '100%',
          display: 'block',
          objectFit: 'contain',
        }}
      />
    </div>
  );
};
