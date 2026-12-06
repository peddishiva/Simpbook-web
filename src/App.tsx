/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProductShowcase } from './components/ProductShowcase';
import { FeaturesSection } from './components/FeaturesSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { OfflineSecuritySection } from './components/OfflineSecuritySection';
import { LanguageSection } from './components/LanguageSection';
import { FaqSection } from './components/FaqSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { Footer, type ModalKind } from './components/Footer';
import { InfoModal } from './components/InfoModal';

function getInitialDarkMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = localStorage.getItem('simpbook-theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
}

export default function App() {
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkMode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('simpbook-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage access errors in restricted frames
    }
  }, [isDark]);

  const handleCloseModal = useCallback(() => {
    setModalKind(null);
  }, []);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[#FAF9F5] text-[#181A17] dark:bg-[#111310] dark:text-[#F2F1EB] transition-colors duration-200">
          <Navbar
            isDark={isDark}
            onSetTheme={setIsDark}
            onOpenEarlyAccess={() => setModalKind('early-access')}
          />

          <main>
            <HeroSection
              isDark={isDark}
              onOpenEarlyAccess={() => setModalKind('early-access')}
            />
            <ProductShowcase isDark={isDark} />
            <FeaturesSection />
            <HowItWorksSection isDark={isDark} />
            <OfflineSecuritySection isDark={isDark} />
            <LanguageSection />
            <FaqSection />
            <FinalCtaSection
              isDark={isDark}
              onOpenEarlyAccess={() => setModalKind('early-access')}
            />
          </main>

          <Footer
            isDark={isDark}
            onSetTheme={setIsDark}
            onOpenModal={(kind) => setModalKind(kind)}
          />
          <InfoModal kind={modalKind} onClose={handleCloseModal} />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
