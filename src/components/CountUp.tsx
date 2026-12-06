import React, { useEffect, useState } from 'react';

interface CountUpProps {
  end: number;
  duration?: number;
  delay?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  formatter?: (val: number) => string;
  className?: string;
}

/**
 * Smooth spring-eased numeric odometer matching Spotify Wrapped's kinetic counters.
 */
export const CountUp: React.FC<CountUpProps> = ({
  end,
  duration = 1400,
  delay = 180,
  decimals = 0,
  prefix = '',
  suffix = '',
  formatter,
  className = '',
}) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let rafId = 0;
    let startTime: number | null = null;
    const timeoutId = window.setTimeout(() => {
      const step = (now: number) => {
        if (startTime === null) startTime = now;
        const progress = Math.min(1, (now - startTime) / duration);
        // Expo ease-out for dramatic deceleration at the final digit
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        setValue(end * eased);
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setValue(end);
        }
      };
      rafId = requestAnimationFrame(step);
    }, delay);

    return () => {
      window.clearTimeout(timeoutId);
      cancelAnimationFrame(rafId);
    };
  }, [end, duration, delay]);

  const display = formatter
    ? formatter(value)
    : decimals > 0
      ? value.toFixed(decimals)
      : Math.round(value).toLocaleString();

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
};
