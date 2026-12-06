import React from 'react';
import { motion } from 'framer-motion';

interface CompanyHeartBadgeProps {
  platformName: string;
  size?: number;
}

/**
 * Dynamically renders the winning AI company's iconic geometric mark
 * (Anthropic/Claude sunburst, OpenAI/Codex/ChatGPT bloom, Gemini star)
 * nested inside a bold pulsing Spotify-style heart.
 */
export const CompanyHeartBadge: React.FC<CompanyHeartBadgeProps> = ({
  platformName,
  size = 54,
}) => {
  const low = platformName.toLowerCase();
  const isAnthropic = low.includes('claude') || low.includes('anthropic');
  const isOpenAI = low.includes('codex') || low.includes('chatgpt') || low.includes('gpt') || low.includes('openai');

  const heartFill = isAnthropic ? '#FF5A36' : isOpenAI ? '#00E5A3' : '#A855F7';
  const strokeColor = '#121212';

  return (
    <motion.div
      key={platformName}
      initial={{ scale: 0.72, rotate: -10, opacity: 0 }}
      animate={{ scale: [1, 1.07, 1], rotate: [-4, 2, -4], opacity: 1 }}
      transition={{
        scale: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' },
        rotate: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
        opacity: { duration: 0.25 },
      }}
      style={{ width: size, height: size }}
      className="relative flex shrink-0 items-center justify-center drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
      title={`Most used: ${platformName}`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible">
        {/* Bold Graphic Heart */}
        <path
          d="M32 56.5 C29.6 54.4 8 38.6 8 22.8 C8 14.2 14.7 8 22.8 8 C27.6 8 30.8 10.4 32 13.4 C33.2 10.4 36.4 8 41.2 8 C49.3 8 56 14.2 56 22.8 C56 38.6 34.4 54.4 32 56.5 Z"
          fill={heartFill}
          stroke={strokeColor}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Dynamic Company Mark centered inside the heart */}
        {isAnthropic ? (
          /* Claude / Anthropic stylized sunburst spark */
          <g transform="translate(32 29.5)" stroke="#121212" strokeWidth="2.4" strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
              <line
                key={deg}
                x1="0"
                y1={i % 2 === 0 ? '-9.5' : '-7.5'}
                x2="0"
                y2="-3.2"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="2.2" fill="#121212" stroke="none" />
          </g>
        ) : isOpenAI ? (
          /* OpenAI / Codex / ChatGPT stylized hexagonal knot */
          <g transform="translate(32 29.5)" fill="none" stroke="#121212" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <path
                key={deg}
                d="M -2.5 -8.5 C 2 -10.5 7.5 -7.5 7.5 -2.5 C 7.5 1 4.5 3.5 1.5 3.5"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
        ) : (
          /* Gemini / Generic 4-point AI star */
          <path
            d="M32 19 C33.2 25.5 36.5 28.8 43 30 C36.5 31.2 33.2 34.5 32 41 C30.8 34.5 27.5 31.2 21 30 C27.5 28.8 30.8 25.5 32 19 Z"
            fill="#121212"
          />
        )}
      </svg>
    </motion.div>
  );
};
