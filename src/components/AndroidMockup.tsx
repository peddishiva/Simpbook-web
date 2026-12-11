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
      className={`relative mx-auto w-full max-w-[332px] rounded-[44px] bg-[#16171A] dark:bg-[#1A1C21] p-[10px] shadow-[0_32px_70px_-24px_rgba(0,0,0,0.28)] dark:shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)] ring-1 ring-black/15 dark:ring-white/15 ${className}`}
    >
      {/* Precision hardware side buttons */}
      <span
        aria-hidden="true"
        className="absolute -right-[2.5px] top-24 h-12 w-[2.5px] rounded-r bg-[#2B2D33]"
      />
      <span
        aria-hidden="true"
        className="absolute -right-[2.5px] top-40 h-8 w-[2.5px] rounded-r bg-[#2B2D33]"
      />

      {/* Screen bezel */}
      <div className="relative flex flex-col overflow-hidden rounded-[34px] bg-[#FFFFFF] text-[#111214] dark:bg-[#0D0F13] dark:text-[#F5F5F7] ring-1 ring-white/10">
        {/* Android Status Bar with punch-hole camera */}
        <div className="relative flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[11px] font-medium text-[#111214]/80 bg-[#FFFFFF] dark:text-[#F5F5F7]/80 dark:bg-[#0D0F13]">
          <span className="font-mono-num tracking-tight">{time}</span>

          <span
            aria-hidden="true"
            className="h-3 w-3 rounded-full bg-[#111214] ring-2 ring-[#23252A]"
          />

          <div className="flex items-center gap-1.5 text-[#111214]/75 dark:text-[#F5F5F7]/75">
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
        <div className="flex-1 flex flex-col min-h-[536px] max-h-[576px] overflow-hidden">
          {children}
        </div>

        {/* Android Gesture Bar */}
        <div className="flex justify-center py-2 bg-[#FFFFFF] dark:bg-[#0D0F13] border-t border-black/[0.06] dark:border-white/[0.08]">
          <span className="h-1 w-24 rounded-full bg-[#111214]/20 dark:bg-[#F5F5F7]/25" />
        </div>
      </div>
    </div>
  );
}
