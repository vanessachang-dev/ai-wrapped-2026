import React from 'react';
import { DualText, PrivacyMode } from '../types/wrapped';

export function pickText(dual: DualText, mode: PrivacyMode): string {
  return mode === 'safe' ? dual.safe : dual.personal;
}

interface EyebrowProps {
  children: React.ReactNode;
  className?: string;
  bg?: string;
  color?: string;
}

export const EyebrowPill: React.FC<EyebrowProps> = ({
  children,
  className = '',
  bg = 'rgba(255,255,255,0.14)',
  color = '#ffffff',
}) => (
  <span
    style={{ backgroundColor: bg, color }}
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${className}`}
  >
    {children}
  </span>
);
