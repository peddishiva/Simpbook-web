import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let registered = false;

export function getScrollTrigger(): typeof ScrollTrigger {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    registered = true;
  }
  return ScrollTrigger;
}

/**
 * Attaches a non-blocking GSAP ScrollTrigger progress tracker to a DOM trigger element.
 * Returns a cleanup function that kills the trigger on unmount.
 */
export function observeSectionScroll(
  trigger: HTMLElement,
  onProgress: (progress: number) => void,
  options: { start?: string; end?: string } = {}
): () => void {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    onProgress(0.5);
    return () => {};
  }

  const ST = getScrollTrigger();
  const instance = ST.create({
    trigger,
    start: options.start ?? 'top bottom',
    end: options.end ?? 'bottom top',
    scrub: true,
    onUpdate: (self) => {
      onProgress(self.progress);
    },
  });

  onProgress(instance.progress);

  return () => {
    instance.kill();
  };
}

/**
 * Compositor-only entrance choreography and subtle vertical parallax via GSAP ScrollTrigger.
 * Keeps critical content immediately legible and respects prefers-reduced-motion.
 */
export function animateSectionReveals(root: HTMLElement): () => void {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return () => {};
  }

  getScrollTrigger();
  const ctx = gsap.context(() => {
    const blocks = root.querySelectorAll<HTMLElement>('[data-story-reveal]');
    blocks.forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0.01, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        }
      );
    });

    const parallaxEls = root.querySelectorAll<HTMLElement>('[data-parallax-y]');
    parallaxEls.forEach((el) => {
      const distance = Number(el.dataset.parallaxY) || 24;
      gsap.fromTo(
        el,
        { y: distance },
        {
          y: -distance,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    });
  }, root);

  return () => {
    ctx.revert();
  };
}

export { gsap, ScrollTrigger };
