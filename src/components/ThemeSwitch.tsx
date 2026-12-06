import { Sun, Moon } from 'lucide-react';

interface ThemeSwitchProps {
  isDark: boolean;
  onSetTheme: (dark: boolean) => void;
  variant?: 'compact' | 'labeled';
}

export function ThemeSwitch({
  isDark,
  onSetTheme,
  variant = 'compact',
}: ThemeSwitchProps) {
  if (variant === 'labeled') {
    return (
      <div
        role="group"
        aria-label="Appearance"
        className="inline-flex items-center rounded-[10px] border border-[#E2DFD5] dark:border-[#2A2F28] bg-[#EFECE4]/85 dark:bg-[#181B17] p-[3px]"
      >
        <button
          type="button"
          onClick={() => onSetTheme(false)}
          aria-pressed={!isDark}
          className={`inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
            !isDark
              ? 'bg-white text-[#181A17] shadow-[0_1px_2px_rgba(24,26,23,0.08)]'
              : 'text-[#6E736A] hover:text-[#181A17] dark:text-[#8B9186] dark:hover:text-[#F2F1EB]'
          }`}
        >
          <Sun className="h-3.5 w-3.5" strokeWidth={1.85} />
          <span>Light</span>
        </button>

        <button
          type="button"
          onClick={() => onSetTheme(true)}
          aria-pressed={isDark}
          className={`inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
            isDark
              ? 'bg-[#2C312A] text-[#F2F1EB] shadow-[0_1px_2px_rgba(0,0,0,0.35)]'
              : 'text-[#6E736A] hover:text-[#181A17] dark:text-[#8B9186] dark:hover:text-[#F2F1EB]'
          }`}
        >
          <Moon className="h-3.5 w-3.5" strokeWidth={1.85} />
          <span>Dark</span>
        </button>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="relative inline-flex h-9 items-center rounded-[10px] border border-[#E2DFD5] dark:border-[#2A2F28] bg-[#EFECE4]/85 dark:bg-[#181B17] p-[3px] shrink-0"
    >
      {/* Sliding active thumb */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-[3px] top-[3px] h-7 w-7 rounded-[7px] bg-white dark:bg-[#2C312A] shadow-[0_1px_2px_rgba(24,26,23,0.1)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.45)] ring-1 ring-black/[0.04] dark:ring-white/[0.06] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isDark ? 'translate-x-7' : 'translate-x-0'
        }`}
      />

      <button
        type="button"
        onClick={() => onSetTheme(false)}
        aria-label="Light mode"
        aria-pressed={!isDark}
        title="Light mode"
        className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-[7px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#146C43] dark:focus-visible:outline-[#4ADE80] cursor-pointer ${
          !isDark
            ? 'text-[#181A17]'
            : 'text-[#767B71] hover:text-[#181A17] dark:text-[#8B9186] dark:hover:text-[#F2F1EB]'
        }`}
      >
        <Sun className="h-3.5 w-3.5" strokeWidth={1.9} />
      </button>

      <button
        type="button"
        onClick={() => onSetTheme(true)}
        aria-label="Dark mode"
        aria-pressed={isDark}
        title="Dark mode"
        className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-[7px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#146C43] dark:focus-visible:outline-[#4ADE80] cursor-pointer ${
          isDark
            ? 'text-[#F2F1EB]'
            : 'text-[#767B71] hover:text-[#181A17] dark:text-[#8B9186] dark:hover:text-[#F2F1EB]'
        }`}
      >
        <Moon className="h-3.5 w-3.5" strokeWidth={1.9} />
      </button>
    </div>
  );
}
