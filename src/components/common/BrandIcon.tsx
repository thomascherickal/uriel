import React from 'react';

interface BrandIconProps {
  size?: number;
  className?: string;
}

export const BrandIcon: React.FC<BrandIconProps> = ({ size = 38, className = '' }) => (
  <img
    src={`${import.meta.env.BASE_URL}icons/icon.svg`}
    alt="Uriel icon"
    width={size}
    height={size}
    className={className}
    style={{ width: size, height: size, borderRadius: Math.round(size * 0.24), display: 'block', flexShrink: 0 }}
  />
);
