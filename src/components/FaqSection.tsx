import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../data/simpbookData';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-t border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#0E1014] py-24 sm:py-32 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[820px] px-5 sm:px-6 lg:px-8">
        <div data-story-reveal className="text-center">
          <p className="text-[13px] font-medium text-[#0066CC] dark:text-[#2997FF]">
            Questions &amp; Answers
          </p>
          <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.15rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#111214] dark:text-[#F5F5F7]">
            Clear answers before you switch.
          </h2>
        </div>

        <div className="mt-14 divide-y divide-black/[0.08] dark:divide-white/[0.1] border-y border-black/[0.08] dark:border-white/[0.1]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="py-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-6 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF]"
                >
                  <span className="font-display text-[17px] sm:text-[19px] font-semibold tracking-[-0.015em] text-[#111214] dark:text-[#F5F5F7]">
                    {item.question}
                  </span>
                  <Plus
                    className={`h-5 w-5 shrink-0 text-[#6E6E73] dark:text-[#86868B] transition-transform duration-250 ${
                      isOpen ? 'rotate-45 text-[#111214] dark:text-[#F5F5F7]' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${idx}`}
                      role="region"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="mt-3.5 pr-8 text-[15px] sm:text-[16px] leading-[1.65] text-[#6E6E73] dark:text-[#86868B]">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
