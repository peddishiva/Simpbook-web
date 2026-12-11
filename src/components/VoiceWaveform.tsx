import { motion } from 'motion/react';

interface VoiceWaveformProps {
  active: boolean;
  barCount?: number;
  className?: string;
  tone?: 'accent' | 'light';
}

const HEIGHT_PATTERNS = [0.32, 0.72, 0.96, 0.52, 0.88, 0.44, 0.84, 0.62, 0.92, 0.38, 0.7, 0.48];

export function VoiceWaveform({
  active,
  barCount = 12,
  className = '',
  tone = 'accent',
}: VoiceWaveformProps) {
  const bars = Array.from({ length: barCount }, (_, i) => HEIGHT_PATTERNS[i % HEIGHT_PATTERNS.length]);
  const barColor =
    tone === 'light'
      ? 'bg-[#2997FF]'
      : 'bg-[#0066CC] dark:bg-[#2997FF]';

  return (
    <div
      className={`flex items-center gap-[3px] h-5 ${className}`}
      aria-hidden="true"
    >
      {bars.map((peak, index) => (
        <motion.span
          key={index}
          className={`w-[2.5px] rounded-full ${barColor} origin-center`}
          style={{ height: '18px' }}
          animate={
            active
              ? {
                  scaleY: [0.24, peak, 0.34, Math.min(1, peak + 0.14), 0.24],
                  opacity: [0.65, 1, 0.75, 1, 0.65],
                }
              : {
                  scaleY: 0.22,
                  opacity: 0.4,
                }
          }
          transition={
            active
              ? {
                  duration: 0.88 + (index % 3) * 0.14,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: index * 0.045,
                }
              : { duration: 0.2 }
          }
        />
      ))}
    </div>
  );
}
