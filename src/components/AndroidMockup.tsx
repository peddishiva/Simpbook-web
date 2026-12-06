import type { ReactNode } from 'react';
import { Wifi, BatteryFull, Signal } from 'lucide-react';

interface AndroidMockupProps {
  children: ReactNode;
  className?: string;
  time?: string;
  offline?: boolean;
}

export function AndroidMockup({
  children,
  className = '',
  time = '11:24',
  offline = false,
}: AndroidMockupProps) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[332px] rounded-[40px] bg-[#1E201D] dark:bg-[#0B0C0A] p-[10px] shadow-[0_24px_60px_-15px_rgba(24,26,23,0.22)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] ring-1 ring-black/15 dark:ring-white/15 ${className}`}
    >
      {/* Hardware side buttons (right edge) */}
      <span
        aria-hidden="true"
        className="absolute -right-[3px] top-24 h-12 w-[3px] rounded-r bg-[#2F322E] dark:bg-[#252823]"
      />
      <span
        aria-hidden="true"
        className="absolute -right-[3px] top-40 h-8 w-[3px] rounded-r bg-[#2F322E] dark:bg-[#252823]"
      />

      {/* Screen bezel */}
      <div className="relative flex flex-col overflow-hidden rounded-[31px] bg-[#FAF9F5] text-[#181A17] dark:bg-[#141713] dark:text-[#F2F1EB] ring-1 ring-white/10">
        {/* Android Status Bar with punch-hole camera */}
        <div className="relative flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[11px] font-medium text-[#181A17]/80 bg-[#FAF9F5] dark:text-[#F2F1EB]/80 dark:bg-[#141713]">
          <span className="font-mono-num tracking-tight">{time}</span>

          {/* Punch-hole front camera */}
          <span
            aria-hidden="true"
            className="h-3 w-3 rounded-full bg-[#181A17] ring-2 ring-[#2C2F2B]"
          />

          <div className="flex items-center gap-1.5 text-[#181A17]/75 dark:text-[#F2F1EB]/75">
            {offline ? (
              <span className="text-[10px] font-medium text-[#B45309] dark:text-[#FBBF24]">
                Offline
              </span>
            ) : (
              <>
                <Signal className="h-3 w-3" strokeWidth={2} />
                <Wifi className="h-3 w-3" strokeWidth={2} />
              </>
            )}
            <BatteryFull className="h-3.5 w-3.5" strokeWidth={2} />
          </div>
        </div>

        {/* App Viewport */}
        <div className="flex-1 flex flex-col min-h-[540px] max-h-[580px] overflow-hidden">
          {children}
        </div>

        {/* Android Gesture Pill Bar */}
        <div className="flex justify-center py-2 bg-[#FAF9F5] dark:bg-[#141713] border-t border-[#E5E2D9]/60 dark:border-[#2A2F28]/80">
          <span className="h-1 w-24 rounded-full bg-[#181A17]/20 dark:bg-[#F2F1EB]/25" />
        </div>
      </div>
    </div>
  );
}
