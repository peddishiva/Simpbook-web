import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/simpbookData';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-b border-[#E5E2D9] dark:border-[#2A2F28] bg-[#FAF9F5] dark:bg-[#111310] py-16 sm:py-24 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-medium text-[#146C43] dark:text-[#4ADE80]">
            Frequently Asked Questions
          </p>
          <h2 className="mt-2 font-display text-[clamp(1.85rem,3.2vw,2.65rem)] font-bold leading-tight tracking-tight text-[#181A17] dark:text-[#F2F1EB]">
            Clear answers before you switch your khata.
          </h2>
        </div>

        <div className="mt-10 divide-y divide-[#E5E2D9] dark:divide-[#2A2F28] rounded-3xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] px-6 sm:px-8 shadow-[0_10px_30px_-18px_rgba(24,26,23,0.1)] dark:shadow-none">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#146C43] dark:focus-visible:outline-[#4ADE80]"
                >
                  <span className="font-display text-base font-semibold text-[#181A17] dark:text-[#F2F1EB] sm:text-lg">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#4B5048] dark:text-[#B8BCB3] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#146C43] dark:text-[#4ADE80]' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <p className="mt-3 pr-8 text-sm leading-relaxed text-[#4B5048] dark:text-[#B8BCB3] sm:text-base">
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
