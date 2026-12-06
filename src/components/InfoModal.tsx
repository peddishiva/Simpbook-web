import { useEffect, useState, type FormEvent } from 'react';
import { X, CheckCircle2, Mail } from 'lucide-react';
import type { ModalKind } from './Footer';

interface InfoModalProps {
  kind: ModalKind;
  onClose: () => void;
}

export function InfoModal({ kind, onClose }: InfoModalProps) {
  const [name, setName] = useState('');
  const [shopName, setShopName] = useState('');
  const [contact, setContact] = useState('');
  const [language, setLanguage] = useState('English');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!kind) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    setSubmitted(false);
    setError('');

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [kind, onClose]);

  if (!kind) return null;

  const handleEarlyAccessSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedContact = contact.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[+]?[0-9\s-]{8,15}$/;

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!emailPattern.test(trimmedContact) && !phonePattern.test(trimmedContact)) {
      setError('Please enter a valid email address or mobile number.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 dark:bg-black/75 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-[#FAF9F5] dark:bg-[#1C201B] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E2D9] dark:border-[#343A31] bg-white dark:bg-[#141713] text-[#4B5048] dark:text-[#B8BCB3] hover:text-[#181A17] dark:hover:text-[#F2F1EB] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {kind === 'early-access' && (
          <>
            <p className="text-xs font-semibold text-[#146C43] dark:text-[#4ADE80]">
              Simpbook Android Early Access
            </p>
            <h2
              id="modal-title"
              className="mt-1 font-display text-2xl font-bold text-[#181A17] dark:text-[#F2F1EB]"
            >
              Get Early Access to Simpbook
            </h2>
            <p className="mt-2 text-sm text-[#4B5048] dark:text-[#B8BCB3]">
              Reserve your spot for the Android beta release. The interactive web showcase on
              this site is live today for previewing voice and khata workflows.
            </p>

            {submitted ? (
              <div className="mt-6 rounded-2xl border border-[#CBE4D4] dark:border-[#4ADE80]/30 bg-[#E8F3EC]/65 dark:bg-[#146C43]/25 p-5 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#146C43] dark:text-[#4ADE80]" />
                <p className="mt-2 font-display text-lg font-bold text-[#181A17] dark:text-[#F2F1EB]">
                  Early Access Request Received
                </p>
                <p className="mt-1 text-sm text-[#4B5048] dark:text-[#B8BCB3]">
                  Thank you, {name}. We will send your Android beta invite to {contact} for{' '}
                  {language}.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 rounded-xl bg-[#146C43] dark:bg-[#198754] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0F5132] dark:hover:bg-[#1FA063] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleEarlyAccessSubmit} noValidate className="mt-5 space-y-3.5">
                <div>
                  <label
                    htmlFor="modal-name"
                    className="block text-xs font-medium text-[#181A17] dark:text-[#F2F1EB]"
                  >
                    Your name
                  </label>
                  <input
                    id="modal-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    className="mt-1 w-full rounded-xl border border-[#D8D4C8] dark:border-[#343A31] bg-white dark:bg-[#141713] px-3.5 py-2.5 text-sm text-[#181A17] dark:text-[#F2F1EB] placeholder:text-[#6E736A] dark:placeholder:text-[#8B9186] focus:border-[#146C43] dark:focus:border-[#4ADE80] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-shop"
                    className="block text-xs font-medium text-[#181A17] dark:text-[#F2F1EB]"
                  >
                    Business or shop name (optional)
                  </label>
                  <input
                    id="modal-shop"
                    type="text"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g. Sri Lakshmi Stores"
                    className="mt-1 w-full rounded-xl border border-[#D8D4C8] dark:border-[#343A31] bg-white dark:bg-[#141713] px-3.5 py-2.5 text-sm text-[#181A17] dark:text-[#F2F1EB] placeholder:text-[#6E736A] dark:placeholder:text-[#8B9186] focus:border-[#146C43] dark:focus:border-[#4ADE80] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-contact"
                    className="block text-xs font-medium text-[#181A17] dark:text-[#F2F1EB]"
                  >
                    Email or mobile number
                  </label>
                  <input
                    id="modal-contact"
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+91 98490 00000 or name@shop.com"
                    className="mt-1 w-full rounded-xl border border-[#D8D4C8] dark:border-[#343A31] bg-white dark:bg-[#141713] px-3.5 py-2.5 text-sm text-[#181A17] dark:text-[#F2F1EB] placeholder:text-[#6E736A] dark:placeholder:text-[#8B9186] focus:border-[#146C43] dark:focus:border-[#4ADE80] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-language"
                    className="block text-xs font-medium text-[#181A17] dark:text-[#F2F1EB]"
                  >
                    Preferred language
                  </label>
                  <select
                    id="modal-language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D8D4C8] dark:border-[#343A31] bg-white dark:bg-[#141713] px-3.5 py-2.5 text-sm text-[#181A17] dark:text-[#F2F1EB] focus:border-[#146C43] dark:focus:border-[#4ADE80] focus:outline-none"
                  >
                    <option value="English">English</option>
                    <option value="తెలుగు (Telugu)">తెలుగు (Telugu)</option>
                    <option value="हिन्दी (Hindi)">हिन्दी (Hindi)</option>
                  </select>
                </div>

                {error && (
                  <p className="text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">{error}</p>
                )}

                <button
                  type="submit"
                  className="mt-2 w-full rounded-xl bg-[#146C43] dark:bg-[#198754] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0F5132] dark:hover:bg-[#1FA063] cursor-pointer"
                >
                  Request Beta Access
                </button>
              </form>
            )}
          </>
        )}

        {kind === 'privacy' && (
          <div>
            <h2
              id="modal-title"
              className="font-display text-2xl font-bold text-[#181A17] dark:text-[#F2F1EB]"
            >
              Privacy Policy
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4B5048] dark:text-[#B8BCB3]">
              <p>
                Simpbook stores customer khata records on your device first so you can record
                entries reliably without an active connection.
              </p>
              <p>
                When cloud backup is enabled, ledger entries and voice transcripts used to
                parse transactions are transmitted over encrypted connections solely to keep your
                business books synchronized across your devices.
              </p>
              <p>
                We do not sell merchant or customer ledger information to third-party lenders
                or advertisers.
              </p>
            </div>
          </div>
        )}

        {kind === 'terms' && (
          <div>
            <h2
              id="modal-title"
              className="font-display text-2xl font-bold text-[#181A17] dark:text-[#F2F1EB]"
            >
              Terms of Use
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4B5048] dark:text-[#B8BCB3]">
              <p>
                Simpbook is a digital bookkeeping tool designed to help small businesses track
                customer credit, payments, and balances.
              </p>
              <p>
                Merchants retain full ownership of their customer records and should verify
                voice-parsed entries and correction logs before closing daily accounts.
              </p>
              <p>
                Early Access Android features are tested iteratively and clearly marked prior
                to general Play Store availability.
              </p>
            </div>
          </div>
        )}

        {kind === 'contact' && (
          <div>
            <h2
              id="modal-title"
              className="font-display text-2xl font-bold text-[#181A17] dark:text-[#F2F1EB]"
            >
              Contact Simpbook
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4B5048] dark:text-[#B8BCB3]">
              Questions about Early Access, regional language support, or merchant onboarding?
              Reach our team directly.
            </p>
            <div className="mt-5 rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#141713] p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3EC] dark:bg-[#146C43]/25 text-[#146C43] dark:text-[#4ADE80]">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs text-[#6E736A] dark:text-[#8B9186]">
                    Merchant Support &amp; Feedback
                  </p>
                  <a
                    href="mailto:hello@simpbook.in"
                    className="text-sm font-semibold text-[#181A17] dark:text-[#F2F1EB] hover:text-[#146C43] dark:hover:text-[#4ADE80]"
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
