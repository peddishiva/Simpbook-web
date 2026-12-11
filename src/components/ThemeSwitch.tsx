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
        className="inline-flex items-center rounded-full border border-black/[0.08] dark:border-white/[0.12] bg-black/[0.03] dark:bg-white/[0.06] p-[3px]"
      >
        <button
          type="button"
          onClick={() => onSetTheme(false)}
          aria-pressed={!isDark}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
            !isDark
              ? 'bg-white text-[#111214] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
              : 'text-[#6E6E73] hover:text-[#111214] dark:text-[#86868B] dark:hover:text-[#F5F5F7]'
          }`}
        >
          <Sun className="h-3.5 w-3.5" strokeWidth={1.85} />
          <span>Light</span>
        </button>

        <button
          type="button"
          onClick={() => onSetTheme(true)}
          aria-pressed={isDark}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
            isDark
              ? 'bg-[#1D1F24] text-[#F5F5F7] shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
              : 'text-[#6E6E73] hover:text-[#111214] dark:text-[#86868B] dark:hover:text-[#F5F5F7]'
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
      className="relative inline-flex h-8 items-center rounded-full border border-black/[0.08] dark:border-white/[0.12] bg-black/[0.03] dark:bg-white/[0.06] p-[3px] shrink-0"
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-[3px] top-[3px] h-6 w-6 rounded-full bg-white dark:bg-[#23262E] shadow-[0_1px_3px_rgba(0,0,0,0.12)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.45)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isDark ? 'translate-x-6' : 'translate-x-0'
        }`}
      />

      <button
        type="button"
        onClick={() => onSetTheme(false)}
        aria-label="Light mode"
        aria-pressed={!isDark}
        title="Light mode"
        className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
          !isDark
            ? 'text-[#111214]'
            : 'text-[#6E6E73] hover:text-[#111214] dark:text-[#86868B] dark:hover:text-[#F5F5F7]'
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
        className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
          isDark
            ? 'text-[#F5F5F7]'
            : 'text-[#6E6E73] hover:text-[#111214] dark:text-[#86868B] dark:hover:text-[#F5F5F7]'
        }`}
      >
        <Moon className="h-3.5 w-3.5" strokeWidth={1.9} />
      </button>
    </div>
  );
}
