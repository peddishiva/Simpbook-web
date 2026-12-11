import { useEffect } from 'react';
import { X, Mail } from 'lucide-react';
import type { ModalKind } from './Footer';

interface InfoModalProps {
  kind: ModalKind;
  onClose: () => void;
}

export function InfoModal({ kind, onClose }: InfoModalProps) {
  useEffect(() => {
    if (!kind) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [kind, onClose]);

  if (!kind) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#12141A] p-7 sm:p-9 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[#111214] dark:text-[#F5F5F7] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {kind === 'privacy' && (
          <div>
            <h2
              id="modal-title"
              className="font-display text-2xl font-bold tracking-[-0.02em] text-[#111214] dark:text-[#F5F5F7]"
            >
              Privacy Notice (Draft)
            </h2>
            <p className="mt-1.5 text-xs text-[#6E6E73] dark:text-[#86868B]">
              Effective Date: [To be confirmed prior to Android V1 launch]
            </p>
            <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#6E6E73] dark:text-[#86868B]">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111214] dark:text-[#F5F5F7]">
                  1. This Website (Interactive Preview)
                </h3>
                <p className="mt-1.5">
                  This website is a client-side product preview using sample bookkeeping data.
                  It does not collect account signups, record microphone audio, or send your
                  interactions to a backend server.
                </p>
                <p className="mt-2">
                  <strong className="font-medium text-[#111214] dark:text-[#F5F5F7]">
                    Browser storage:
                  </strong>{' '}
                  This website stores only your Light or Dark appearance preference in your
                  browser’s <code className="font-mono-num text-xs">localStorage</code> under
                  the key <code className="font-mono-num text-xs">simpbook-theme</code>. All
                  sample ledger entries and simulated sync states stay in temporary memory and
                  reset when you refresh the page.
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111214] dark:text-[#F5F5F7]">
                  2. Simpbook Android App (Upcoming Version 1)
                </h3>
                <p className="mt-1.5">
                  The Simpbook Android application is not yet publicly released. Full details on
                  app data handling — including local storage, cloud backup behavior, voice
                  audio or speech-recognition processing, data retention, and account deletion —
                  will be finalized and published before Version 1 launches.
                </p>
              </div>

              <div className="rounded-2xl bg-[#F5F5F7] dark:bg-[#1B1E26] p-4 text-xs leading-relaxed">
                <p className="font-semibold text-[#111214] dark:text-[#F5F5F7]">
                  Pending Legal &amp; Contact Details (To Be Confirmed)
                </p>
                <ul className="mt-2 space-y-1 text-[#6E6E73] dark:text-[#86868B]">
                  <li>• Legal Entity / Data Fiduciary: [Legal Entity Name — Pending]</li>
                  <li>• Privacy &amp; Grievance Contact: [Grievance Contact — Pending]</li>
                  <li>• Data Retention &amp; Export Policy: [To be published with Android V1]</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {kind === 'terms' && (
          <div>
            <h2
              id="modal-title"
              className="font-display text-2xl font-bold tracking-[-0.02em] text-[#111214] dark:text-[#F5F5F7]"
            >
              Terms of Use (Draft)
            </h2>
            <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#6E6E73] dark:text-[#86868B]">
              <p>
                This website provides an interactive preview of Simpbook using fictional sample
                customers and transactions for demonstration purposes only.
              </p>
              <p>
                Simpbook for Android is currently being prepared for its Version 1 release.
                Final product capabilities, pricing, and legally binding Terms of Service will
                be published prior to general availability.
              </p>
              <p>
                Legal Entity: [Legal Entity Name — Pending] · Effective Date: [To be confirmed
                prior to Android V1 launch].
              </p>
            </div>
          </div>
        )}

        {kind === 'contact' && (
          <div>
            <h2
              id="modal-title"
              className="font-display text-2xl font-bold tracking-[-0.02em] text-[#111214] dark:text-[#F5F5F7]"
            >
              Contact Simpbook
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6E6E73] dark:text-[#86868B]">
              Questions about Simpbook for Android, regional language support, or the upcoming
              Version 1 launch? Reach out via email below.
            </p>
            <div className="mt-6 rounded-2xl bg-[#F5F5F7] dark:bg-[#1B1E26] p-5">
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0066CC]/10 dark:bg-[#2997FF]/15 text-[#0066CC] dark:text-[#2997FF]">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs text-[#6E6E73] dark:text-[#86868B]">
                    General Inquiries
                  </p>
                  <a
                    href="mailto:hello@simpbook.in"
                    className="text-sm font-semibold text-[#111214] dark:text-[#F5F5F7] hover:text-[#0066CC] dark:hover:text-[#2997FF] transition-colors"
                  >
                    hello@simpbook.in
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
