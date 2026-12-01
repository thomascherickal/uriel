import React from 'react';
import type { ThemeMode } from '../../types';

interface BrandCompassIconProps {
  theme: ThemeMode;
  size?: number;
  className?: string;
}

export const BrandCompassIcon: React.FC<BrandCompassIconProps> = ({
  theme,
  size = 38,
  className = '',
}) => (
  <img
    src={theme === 'light' ? '/icons/icon-light.svg' : '/icons/icon-dark.svg'}
    alt="Digital Supervisor compass icon"
    width={size}
    height={size}
    className={className}
    style={{ width: size, height: size, borderRadius: Math.round(size * 0.24), display: 'block', flexShrink: 0 }}
  />
);
