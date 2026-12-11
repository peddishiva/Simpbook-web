/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProductShowcase } from './components/ProductShowcase';
import { FeaturesSection } from './components/FeaturesSection';
import { VoiceAssistantSection } from './components/VoiceAssistantSection';
import { LanguageSection } from './components/LanguageSection';
import { OfflineSecuritySection } from './components/OfflineSecuritySection';
import { FaqSection } from './components/FaqSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { Footer, type ModalKind } from './components/Footer';
import { InfoModal } from './components/InfoModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { animateSectionReveals } from './utils/scrollRig';

const THEME_STORAGE_KEY = 'simpbook-theme';

function getInitialDarkState(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Ignore storage errors in restricted frames
  }
  return (
    document.documentElement.classList.contains('dark') ||
    (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
}

export function App() {
  const [activeModal, setActiveModal] = useState<ModalKind>(null);
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkState);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted frames
    }
  }, [isDark]);

  // Subtle compositor-only editorial reveals & parallax (respects prefers-reduced-motion)
  useEffect(() => {
    if (!mainRef.current) return;
    return animateSectionReveals(mainRef.current);
  }, []);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-white text-[#111214] dark:bg-black dark:text-[#F5F5F7] transition-colors duration-200">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-[#0066CC] focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-white focus:outline-none dark:focus:bg-[#2997FF] dark:focus:text-black"
          >
            Skip to main content
          </a>
          <Navbar
            isDark={isDark}
            onSetTheme={setIsDark}
          />

          <main id="main-content" ref={mainRef}>
            <HeroSection isDark={isDark} />
            <ProductShowcase isDark={isDark} />
            <FeaturesSection />
            <VoiceAssistantSection />
            <LanguageSection />
            <OfflineSecuritySection />
            <FaqSection />
            <FinalCtaSection
              onOpenContact={() => setActiveModal('contact')}
            />
          </main>

          <Footer
            isDark={isDark}
            onSetTheme={setIsDark}
            onOpenModal={(kind) => setActiveModal(kind)}
          />

          <InfoModal kind={activeModal} onClose={() => setActiveModal(null)} />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
