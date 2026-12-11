interface Phone3DPlaceholderProps {
  visible: boolean;
  compact?: boolean;
}

/**
 * Subtle studio silhouette shown only for the brief moments while WebGL
 * prepares its first frame. Matches Simpbook's titanium hardware proportion
 * without layout shift, pulsating indicators, or flashing a 2D UI screenshot.
 */
export function Phone3DPlaceholder({ visible, compact = false }: Phone3DPlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-200 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`relative aspect-[156/320] rounded-[34px] sm:rounded-[40px] border border-black/[0.08] dark:border-white/[0.11] bg-gradient-to-b from-[#F5F5F7] via-[#ECECEE] to-[#E5E5EA]/85 dark:from-[#1B1D24] dark:via-[#14161C] dark:to-[#0E1014] shadow-[0_26px_54px_-28px_rgba(0,0,0,0.22)] dark:shadow-[0_28px_60px_-24px_rgba(0,0,0,0.75)] ${
          compact ? 'h-[72%]' : 'h-[76%]'
        }`}
      >
        <div className="absolute inset-[5px] rounded-[29px] sm:rounded-[35px] border border-black/[0.05] dark:border-white/[0.06] bg-white/80 dark:bg-[#0D0F13]/90" />
        <div className="absolute top-3.5 left-1/2 h-[3px] w-10 -translate-x-1/2 rounded-full bg-black/[0.1] dark:bg-white/[0.14]" />
      </div>
      <div className="mt-4 h-3 w-36 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(10,12,16,0.14)_0%,rgba(10,12,16,0)_72%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0)_72%)]" />
    </div>
  );
}
