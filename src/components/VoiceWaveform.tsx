import { motion } from 'motion/react';

interface VoiceWaveformProps {
  active: boolean;
  barCount?: number;
  className?: string;
}

const HEIGHT_PATTERNS = [0.35, 0.72, 0.95, 0.55, 0.88, 0.45, 0.82, 0.6, 0.9, 0.4, 0.7, 0.5];

export function VoiceWaveform({
  active,
  barCount = 12,
  className = '',
}: VoiceWaveformProps) {
  const bars = Array.from({ length: barCount }, (_, i) => HEIGHT_PATTERNS[i % HEIGHT_PATTERNS.length]);

  return (
    <div
      className={`flex items-center gap-[3px] h-5 ${className}`}
      aria-hidden="true"
    >
      {bars.map((peak, index) => (
        <motion.span
          key={index}
          className="w-[2.5px] rounded-full bg-[#146C43] dark:bg-[#4ADE80] origin-center"
          style={{ height: '18px' }}
          animate={
            active
              ? {
                  scaleY: [0.25, peak, 0.35, Math.min(1, peak + 0.15), 0.25],
                  opacity: [0.65, 1, 0.75, 1, 0.65],
                }
              : {
                  scaleY: 0.22,
                  opacity: 0.45,
                }
          }
          transition={
            active
              ? {
                  duration: 0.9 + (index % 3) * 0.15,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: index * 0.05,
                }
              : { duration: 0.2 }
          }
        />
      ))}
    </div>
  );
}
