import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Mic,
  ArrowUpRight,
  ArrowDownLeft,
  Phone,
  CheckCircle2,
  Plus,
  FileEdit,
  Box,
  Smartphone,
} from 'lucide-react';
import { AndroidMockup } from './AndroidMockup';
import { VoiceWaveform } from './VoiceWaveform';
import {
  INITIAL_CUSTOMERS,
  INITIAL_TRANSACTIONS,
  type CustomerRecord,
  type LedgerEntry,
} from '../data/simpbookData';

import { Phone3DPlaceholder } from './three/Phone3DPlaceholder';

const loadShowcasePhone3D = () =>
  import('./three/ShowcasePhone3D').then((m) => ({ default: m.ShowcasePhone3D }));

const LazyShowcasePhone3D = lazy(loadShowcasePhone3D);

interface ProductShowcaseProps {
  isDark: boolean;
}

type ScreenId =
  | 'dashboard'
  | 'customers'
  | 'khata'
  | 'add-tx'
  | 'voice'
  | 'history';

interface ScreenMeta {
  id: ScreenId;
  shortLabel: string;
  title: string;
  headline: string;
  description: string;
  detail: string;
}

const SCREENS: ScreenMeta[] = [
  {
    id: 'dashboard',
    shortLabel: 'Dashboard',
    title: 'Home Dashboard',
    headline: 'Every rupee accounted for at a glance.',
    description:
      'Open Simpbook to see total outstanding balances, today’s credit given, and payments collected — without digging through paper notebooks.',
    detail: 'Net receivables and daily cashflow update the moment an entry is spoken or tapped.',
  },
  {
    id: 'customers',
    shortLabel: 'Customers',
    title: 'Customer Directory',
    headline: 'Find any regular customer in one tap.',
    description:
      'Search by name or shop and filter between pending udhaar accounts and settled balances instantly during busy hours.',
    detail: 'Showing 5 sample accounts from a 42-customer demo store with instant filtering.',
  },
  {
    id: 'khata',
    shortLabel: 'Khata',
    title: 'Customer Khata',
    headline: 'A clean chronological ledger for every party.',
    description:
      'Review running balances, item notes, voice timestamps, and one-tap payment settlements without flipping through torn pages.',
    detail: 'Every line shows whether it was recorded by voice or manual tap.',
  },
  {
    id: 'add-tx',
    shortLabel: 'Add Entry',
    title: 'Two-Tap Transaction',
    headline: 'Fast manual entry when the shop is noisy.',
    description:
      'Pick Udhaar Given or Payment Received, tap a preset amount or enter any figure, add an optional note, and save in under three seconds.',
    detail: 'Try saving a sample entry below — it updates the preview device immediately (resets on reload).',
  },
  {
    id: 'voice',
    shortLabel: 'Voice',
    title: 'Voice Assistant',
    headline: 'Speak naturally. Simpbook confirms before saving.',
    description:
      'Speak in English, Telugu, or Hindi while packing an order. Simpbook parses the customer name, amount, and transaction direction cleanly.',
    detail: 'Select a preset Hindi, English, or Telugu sample phrase to preview how Simpbook parses spoken commands.',
  },
  {
    id: 'history',
    shortLabel: 'History',
    title: 'Audit History',
    headline: 'Complete transparency on every recorded edit.',
    description:
      'Inspect every transaction across your store, see entry methods, and verify timestamped correction notes whenever figures are adjusted.',
    detail: 'Zero silent overwrites — every adjustment keeps its original trail.',
  },
];

export function ProductShowcase({ isDark }: ProductShowcaseProps) {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('dashboard');
  const [viewMode, setViewMode] = useState<'3d' | 'touch'>('3d');

  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [transactions, setTransactions] = useState<LedgerEntry[]>(INITIAL_TRANSACTIONS);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('ravi');
  const [todayIn, setTodayIn] = useState(3400);
  const [todayUdhaar, setTodayUdhaar] = useState(1950);

  const [customerFilter, setCustomerFilter] = useState<'All' | 'Due' | 'Settled'>('All');
  const [customerSearch, setCustomerSearch] = useState('');
  const [txType, setTxType] = useState<'udhaar' | 'payment'>('udhaar');
  const [txAmount, setTxAmount] = useState('450');
  const [txNote, setTxNote] = useState('Cooking oil & sugar');
  const [txSaved, setTxSaved] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [voiceExampleIdx, setVoiceExampleIdx] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [shouldMount3D, setShouldMount3D] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const voiceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (voiceTimerRef.current) clearTimeout(voiceTimerRef.current);
    };
  }, []);

  // Warm up the ShowcasePhone3D chunk in idle time without competing with Hero 3D init,
  // and mount its WebGL context once the visitor scrolls near the showcase stage.
  useEffect(() => {
    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const warmModule = () => {
      void loadShowcasePhone3D();
    };

    if (typeof idleWin.requestIdleCallback === 'function') {
      idleId = idleWin.requestIdleCallback(warmModule, { timeout: 1500 });
    } else {
      fallbackTimer = setTimeout(warmModule, 500);
    }

    const target = stageRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setShouldMount3D(true);
      return () => {
        if (idleId !== null) idleWin.cancelIdleCallback?.(idleId);
        if (fallbackTimer) clearTimeout(fallbackTimer);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMount3D(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );
    observer.observe(target);

    return () => {
      observer.disconnect();
      if (idleId !== null) idleWin.cancelIdleCallback?.(idleId);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, []);

  const voiceExamples = [
    {
      spoken: '“Ravi ke khate mein 500 rupaye udhaar add karo.”',
      parsed: 'Ravi Verma · ₹500 Udhaar Given',
    },
    {
      spoken: '“Anitha Rao paid 1,200 rupees today.”',
      parsed: 'Anitha Rao · ₹1,200 Payment Received',
    },
    {
      spoken: '“రవి ఖాతాలో 500 రూపాయలు బాకీ రాయండి.”',
      parsed: 'Ravi Verma · ₹500 Udhaar Given',
    },
  ];

  const selectedCustomer =
    customers.find((c) => c.id === selectedCustomerId) ?? customers[0];

  const selectedCustomerKhataEntries = (() => {
    const customerTxs = transactions.filter(
      (t) => t.customerName === selectedCustomer.name
    );
    let runningBal = selectedCustomer.balanceDue;
    return customerTxs.slice(0, 3).map((t) => {
      const balanceAfter = runningBal;
      runningBal =
        t.type === 'udhaar'
          ? Math.max(0, runningBal - t.amount)
          : runningBal + t.amount;
      return { ...t, balanceAfter };
    });
  })();

  const baseDelta = customers.reduce((sum, c) => sum + c.balanceDue, 0) - 8450;
  const totalReceive = Math.max(0, 24850 + baseDelta);

  const filteredCustomers = customers.filter((c) => {
    const matchesStatus = customerFilter === 'All' || c.status === customerFilter;
    const matchesSearch =
      customerSearch.trim() === '' ||
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.shop.toLowerCase().includes(customerSearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const currentIdx = SCREENS.findIndex((s) => s.id === activeScreen);
  const currentMeta = SCREENS[currentIdx] ?? SCREENS[0];

  const handleSaveDemoTx = () => {
    const numericAmount = Math.max(1, parseInt(txAmount || '0', 10) || 450);
    const target = selectedCustomer;

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== target.id) return c;
        const nextBal =
          txType === 'udhaar'
            ? c.balanceDue + numericAmount
            : Math.max(0, c.balanceDue - numericAmount);
        return {
          ...c,
          balanceDue: nextBal,
          lastActivity: 'Just now',
          status: nextBal > 0 ? 'Due' : 'Settled',
        };
      })
    );

    if (txType === 'udhaar') {
      setTodayUdhaar((v) => v + numericAmount);
    } else {
      setTodayIn((v) => v + numericAmount);
    }

    const newTx: LedgerEntry = {
      id: `tx-${Date.now()}`,
      customerName: target.name,
      type: txType,
      amount: numericAmount,
      note: txNote.trim() || (txType === 'udhaar' ? 'Store credit' : 'Cash settlement'),
      time: 'Just now',
      entryMethod: 'Manual',
      syncState: 'Saved in preview',
    };
    setTransactions((prev) => [newTx, ...prev.slice(0, 29)]);

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setTxSaved(true);
    saveTimerRef.current = setTimeout(() => setTxSaved(false), 2000);
  };

  const triggerVoiceSample = (idx: number) => {
    if (voiceTimerRef.current) clearTimeout(voiceTimerRef.current);
    setVoiceExampleIdx(idx);
    setVoiceActive(true);
    voiceTimerRef.current = setTimeout(() => setVoiceActive(false), 1600);
  };

  const openCustomerKhata = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setActiveScreen('khata');
  };

  return (
    <section
      id="showcase"
      className="border-t border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#0E1014] py-24 sm:py-32 lg:py-36 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 lg:px-8">
        {/* Centered Editorial Intro */}
        <div className="mx-auto max-w-3xl text-center" data-story-reveal>
          <p className="text-[13px] font-medium text-[#0066CC] dark:text-[#2997FF]">
            Interactive Product Tour
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.15rem,4.5vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#111214] dark:text-[#F5F5F7]">
            Built like a shopkeeper’s desk.
          </h2>
          <p className="mx-auto mt-5 max-w-[50ch] text-[17px] leading-[1.55] text-[#6E6E73] dark:text-[#86868B]">
            Explore all six screens of Simpbook live. Inspect the Android device in 3D or
            switch to Touch UI to tap directly inside the app.
          </p>
        </div>

        {/* Clean Horizontal Chapter Strip (Apple-style underline tabs) */}
        <div className="mt-12 sm:mt-14 border-b border-black/[0.08] dark:border-white/[0.1]">
          <div
            role="tablist"
            aria-label="Simpbook app screens"
            className="no-scrollbar flex items-center justify-start sm:justify-center gap-6 sm:gap-9 overflow-x-auto pb-0.5"
          >
            {SCREENS.map((screen) => {
              const isSelected = activeScreen === screen.id;
              return (
                <button
                  key={screen.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveScreen(screen.id)}
                  className={`relative pb-3.5 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] ${
                    isSelected
                      ? 'text-[#111214] dark:text-[#F5F5F7]'
                      : 'text-[#6E6E73] dark:text-[#86868B] hover:text-[#111214] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  {screen.shortLabel}
                  {isSelected && (
                    <motion.span
                      layoutId="showcase-tab-underline"
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#111214] dark:bg-[#F5F5F7]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Cinematic Gallery Stage */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left / Center: Large Product Hardware Display */}
          <div className="lg:col-span-7 flex flex-col items-center">
            {/* Minimal Mode Switch */}
            <div className="mb-5 flex w-full flex-wrap items-center justify-between gap-3">
              <span className="font-mono-num text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                0{currentIdx + 1} / 0{SCREENS.length} · {currentMeta.title}
              </span>

              <div
                role="tablist"
                aria-label="Preview mode"
                className="inline-flex items-center rounded-full bg-black/[0.05] dark:bg-white/[0.08] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === '3d'}
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                    viewMode === '3d'
                      ? 'bg-white dark:bg-[#23262F] text-[#111214] dark:text-[#F5F5F7] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                      : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#111214] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  3D Device
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'touch'}
                  onClick={() => setViewMode('touch')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                    viewMode === 'touch'
                      ? 'bg-white dark:bg-[#23262F] text-[#111214] dark:text-[#F5F5F7] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                      : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#111214] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  Touch UI
                </button>
              </div>
            </div>

            {/* Clean Studio Canvas */}
            <div
              ref={stageRef}
              className="w-full overflow-hidden rounded-[32px] bg-white dark:bg-[#14171E] px-2.5 py-6 sm:p-10 shadow-[0_24px_64px_-32px_rgba(0,0,0,0.12)] dark:shadow-none border border-black/[0.04] dark:border-white/[0.06]"
            >
              {viewMode === '3d' ? (
                shouldMount3D ? (
                  <Suspense
                    fallback={
                      <div className="relative w-full">
                        <div className="relative h-[440px] w-full sm:h-[540px] lg:h-[560px]">
                          <Phone3DPlaceholder visible compact />
                        </div>
                        <p className="mt-1 text-center text-[11px] font-medium text-[#6E6E73] dark:text-[#86868B]">
                          Drag to inspect 360° · Double-click to recenter
                        </p>
                      </div>
                    }
                  >
                    <LazyShowcasePhone3D
                      screenState={{
                        activeScreen,
                        customerFilter,
                        customerSearch,
                        selectedCustomerId,
                        customers,
                        transactions,
                        totalReceive,
                        todayIn,
                        todayUdhaar,
                        txType,
                        txAmount,
                        txNote,
                        txSaved,
                        voiceActive,
                        voiceExampleIdx,
                        isDark,
                      }}
                      fallback={
                        <div className="flex min-h-[380px] w-full flex-col items-center justify-center p-6 text-center">
                          <Smartphone className="h-7 w-7 text-[#0066CC] dark:text-[#2997FF]" />
                          <p className="mt-4 font-display text-lg font-bold text-[#111214] dark:text-[#F5F5F7]">
                            {currentMeta.title}
                          </p>
                          <p className="mt-2 max-w-sm text-sm text-[#6E6E73] dark:text-[#86868B]">
                            3D graphics are unavailable in this context. Switch to Touch UI to
                            interact directly with all six Simpbook screens.
                          </p>
                          <button
                            type="button"
                            onClick={() => setViewMode('touch')}
                            className="mt-5 rounded-full bg-[#0066CC] dark:bg-[#2997FF] px-5 py-2.5 text-xs font-medium text-white dark:text-black cursor-pointer"
                          >
                            Switch to Touch UI
                          </button>
                        </div>
                      }
                    />
                  </Suspense>
                ) : (
                  <div className="relative w-full">
                    <div className="relative h-[440px] w-full sm:h-[540px] lg:h-[560px]">
                      <Phone3DPlaceholder visible compact />
                    </div>
                    <p className="mt-1 text-center text-[11px] font-medium text-[#6E6E73] dark:text-[#86868B]">
                      Drag to inspect 360° · Double-click to recenter
                    </p>
                  </div>
                )
              ) : (
                <AndroidMockup time="12:05">
                  <AnimatePresence mode="wait">
                    {activeScreen === 'dashboard' && (
                      <motion.div
                        key="dashboard"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="flex flex-1 flex-col justify-between p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-[11px] text-[#6E6E73] dark:text-[#86868B]">
                                Today · Sample Ledger
                              </p>
                              <p className="font-display text-base font-bold text-[#111214] dark:text-[#F5F5F7]">
                                Lakshmi General Store
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setActiveScreen('history')}
                              className="rounded-lg border border-black/[0.1] dark:border-white/[0.12] px-2.5 py-1 text-[11px] font-medium text-[#111214] dark:text-[#F5F5F7] cursor-pointer"
                            >
                              Audit Log
                            </button>
                          </div>

                          <div className="mt-3 rounded-2xl bg-[#111214] dark:bg-[#1B1E26] p-3.5 text-white">
                            <p className="text-[11px] text-white/65">Net Outstanding Receivables</p>
                            <p className="mt-0.5 font-mono-num text-2xl font-semibold">
                              ₹{totalReceive.toLocaleString('en-IN')}
                            </p>
                            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/15 pt-2.5 text-[11px]">
                              <div>
                                <span className="text-white/60">Today In</span>
                                <p className="font-mono-num font-semibold text-[#66B2FF]">
                                  +₹{todayIn.toLocaleString('en-IN')}
                                </p>
                              </div>
                              <div>
                                <span className="text-white/60">Today Udhaar</span>
                                <p className="font-mono-num font-semibold text-[#FCD34D]">
                                  ₹{todayUdhaar.toLocaleString('en-IN')}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setActiveScreen('voice')}
                              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#0066CC] dark:bg-[#2997FF] py-2.5 text-xs font-semibold text-white dark:text-black cursor-pointer"
                            >
                              <Mic className="h-3.5 w-3.5" />
                              Voice Entry
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveScreen('add-tx')}
                              className="flex items-center justify-center gap-1.5 rounded-xl border border-black/[0.1] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#171920] py-2.5 text-xs font-semibold text-[#111214] dark:text-[#F5F5F7] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Manual Entry
                            </button>
                          </div>

                          <div className="mt-4">
                            <div className="flex items-center justify-between text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                              <span>Due today</span>
                              <button
                                type="button"
                                onClick={() => setActiveScreen('customers')}
                                className="text-[11px] font-medium text-[#0066CC] dark:text-[#2997FF] cursor-pointer"
                              >
                                View all
                              </button>
                            </div>
                            <div className="mt-2 divide-y divide-black/[0.06] dark:divide-white/[0.08] rounded-xl border border-black/[0.07] dark:border-white/[0.08] px-3">
                              {customers.slice(0, 3).map((cust) => (
                                <button
                                  key={cust.id}
                                  type="button"
                                  onClick={() => openCustomerKhata(cust.id)}
                                  className="flex w-full items-center justify-between py-2.5 text-left cursor-pointer"
                                >
                                  <div>
                                    <p className="text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                                      {cust.name}
                                    </p>
                                    <p className="text-[10px] text-[#6E6E73] dark:text-[#86868B]">
                                      {cust.shop}
                                    </p>
                                  </div>
                                  <span className="font-mono-num text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                                    ₹{cust.balanceDue.toLocaleString('en-IN')}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-black/[0.06] dark:border-white/[0.08] pt-2.5 text-[11px] text-[#6E6E73] dark:text-[#86868B]">
                          <span>5 of 42 sample khatas</span>
                          <span>Interactive preview · Sample data</span>
                        </div>
                      </motion.div>
                    )}

                    {activeScreen === 'customers' && (
                      <motion.div
                        key="customers"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="flex flex-1 flex-col p-4"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <h4 className="font-display text-base font-bold text-[#111214] dark:text-[#F5F5F7]">
                            Customers
                          </h4>
                          <span className="text-[10px] font-medium text-[#6E6E73] dark:text-[#86868B]">
                            5 of 42 sample accounts
                          </span>
                        </div>
                        <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F5F5F7] dark:bg-[#171920] px-3 py-2">
                          <Search className="h-3.5 w-3.5 text-[#6E6E73] dark:text-[#86868B]" />
                          <input
                            type="text"
                            value={customerSearch}
                            onChange={(e) => setCustomerSearch(e.target.value)}
                            placeholder="Search name or shop..."
                            aria-label="Search customers in demo"
                            className="w-full bg-transparent text-xs text-[#111214] dark:text-[#F5F5F7] placeholder:text-[#6E6E73] dark:placeholder:text-[#86868B] focus:outline-none"
                          />
                        </div>

                        <div className="mt-2.5 flex items-center gap-1 rounded-xl bg-[#F5F5F7] dark:bg-[#171920] p-1">
                          {(['All', 'Due', 'Settled'] as const).map((tab) => (
                            <button
                              key={tab}
                              type="button"
                              onClick={() => setCustomerFilter(tab)}
                              className={`flex-1 rounded-lg py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                                customerFilter === tab
                                  ? 'bg-white dark:bg-[#242832] text-[#111214] dark:text-[#F5F5F7] shadow-xs'
                                  : 'text-[#6E6E73] dark:text-[#86868B]'
                              }`}
                            >
                              {tab}
                            </button>
                          ))}
                        </div>

                        <div className="mt-3 flex-1 divide-y divide-black/[0.06] dark:divide-white/[0.08] overflow-y-auto rounded-xl border border-black/[0.07] dark:border-white/[0.08] px-3">
                          {filteredCustomers.length === 0 ? (
                            <p className="py-8 text-center text-xs text-[#6E6E73] dark:text-[#86868B]">
                              No matching customers found.
                            </p>
                          ) : (
                            filteredCustomers.map((c) => (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => openCustomerKhata(c.id)}
                                className="flex w-full items-center justify-between py-2.5 text-left cursor-pointer"
                              >
                                <div>
                                  <p className="text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                                    {c.name}
                                  </p>
                                  <p className="text-[10px] text-[#6E6E73] dark:text-[#86868B]">
                                    {c.shop} · {c.lastActivity}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p
                                    className={`font-mono-num text-xs font-semibold ${
                                      c.status === 'Due'
                                        ? 'text-[#B45309] dark:text-[#FBBF24]'
                                        : 'text-[#0066CC] dark:text-[#2997FF]'
                                    }`}
                                  >
                                    ₹{c.balanceDue.toLocaleString('en-IN')}
                                  </p>
                                  <p className="text-[10px] text-[#6E6E73] dark:text-[#86868B]">
                                    {c.status}
                                  </p>
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}

                    {activeScreen === 'khata' && (
                      <motion.div
                        key="khata"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="flex flex-1 flex-col p-4"
                      >
                        <div className="flex items-start justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
                          <div>
                            <p className="text-[10px] font-medium text-[#6E6E73] dark:text-[#86868B]">
                              Customer Khata
                            </p>
                            <h4 className="font-display text-base font-bold text-[#111214] dark:text-[#F5F5F7]">
                              {selectedCustomer.name}
                            </h4>
                            <p className="text-[11px] text-[#6E6E73] dark:text-[#86868B]">
                              {selectedCustomer.shop}
                            </p>
                          </div>
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F5F7] dark:bg-[#171920] text-[#0066CC] dark:text-[#2997FF]">
                            <Phone className="h-3.5 w-3.5" />
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#FEF3C7]/70 dark:bg-[#F59E0B]/15 px-3.5 py-2.5">
                          <div>
                            <p className="text-[10px] font-medium text-[#92400E] dark:text-[#FCD34D]">
                              {selectedCustomer.balanceDue > 0 ? 'Balance Due' : 'Settled'}
                            </p>
                            <p className="font-mono-num text-lg font-bold text-[#92400E] dark:text-[#FBBF24]">
                              ₹{selectedCustomer.balanceDue.toLocaleString('en-IN')}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setTxType('payment');
                              setActiveScreen('add-tx');
                            }}
                            className="rounded-full bg-[#111214] dark:bg-[#F5F5F7] px-3 py-1.5 text-[11px] font-semibold text-white dark:text-[#111214] cursor-pointer"
                          >
                            Record Payment
                          </button>
                        </div>

                        <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
                          {selectedCustomerKhataEntries.map((t) => (
                            <div
                              key={t.id}
                              className="rounded-xl border border-black/[0.07] dark:border-white/[0.08] p-2.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`text-[11px] font-semibold ${
                                    t.type === 'payment'
                                      ? 'text-[#0066CC] dark:text-[#2997FF]'
                                      : 'text-[#B45309] dark:text-[#FBBF24]'
                                  }`}
                                >
                                  {t.type === 'payment' ? 'Payment Received' : 'Udhaar Given'} ·{' '}
                                  {t.entryMethod}
                                </span>
                                <span
                                  className={`font-mono-num text-xs font-bold whitespace-nowrap ${
                                    t.type === 'payment'
                                      ? 'text-[#0066CC] dark:text-[#2997FF]'
                                      : 'text-[#B45309] dark:text-[#FBBF24]'
                                  }`}
                                >
                                  {t.type === 'payment' ? 'Paid ' : 'Udhaar '}₹
                                  {t.amount.toLocaleString('en-IN')}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-[#6E6E73] dark:text-[#86868B]">
                                {t.note}
                              </p>
                              <p className="mt-1 text-[10px] text-[#6E6E73]/80 dark:text-[#86868B]/80">
                                {t.time} · Bal: ₹{t.balanceAfter.toLocaleString('en-IN')}
                              </p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {activeScreen === 'add-tx' && (
                      <motion.div
                        key="add-tx"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="flex flex-1 flex-col justify-between p-4"
                      >
                        <div>
                          <p className="text-[10px] font-medium text-[#6E6E73] dark:text-[#86868B]">
                            New Entry · {selectedCustomer.name}
                          </p>
                          <h4 className="font-display text-base font-bold text-[#111214] dark:text-[#F5F5F7]">
                            Add Transaction
                          </h4>

                          <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#F5F5F7] dark:bg-[#171920] p-1">
                            <button
                              type="button"
                              onClick={() => setTxType('udhaar')}
                              className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                txType === 'udhaar'
                                  ? 'bg-white dark:bg-[#242832] text-[#B45309] dark:text-[#FBBF24] shadow-xs'
                                  : 'text-[#6E6E73] dark:text-[#86868B]'
                              }`}
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" />
                              Udhaar Given
                            </button>
                            <button
                              type="button"
                              onClick={() => setTxType('payment')}
                              className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                txType === 'payment'
                                  ? 'bg-white dark:bg-[#242832] text-[#0066CC] dark:text-[#2997FF] shadow-xs'
                                  : 'text-[#6E6E73] dark:text-[#86868B]'
                              }`}
                            >
                              <ArrowDownLeft className="h-3.5 w-3.5" />
                              Payment In
                            </button>
                          </div>

                          <div className="mt-3 rounded-xl border border-black/[0.08] dark:border-white/[0.1] p-3">
                            <label
                              htmlFor="demo-amount"
                              className="block text-[10px] font-medium text-[#6E6E73] dark:text-[#86868B]"
                            >
                              Amount (INR)
                            </label>
                            <div className="mt-1 flex items-center gap-1">
                              <span className="font-mono-num text-xl font-bold text-[#111214] dark:text-[#F5F5F7]">
                                ₹
                              </span>
                              <input
                                id="demo-amount"
                                type="text"
                                inputMode="numeric"
                                value={txAmount}
                                onChange={(e) =>
                                  setTxAmount(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))
                                }
                                className="w-full bg-transparent font-mono-num text-2xl font-bold text-[#111214] dark:text-[#F5F5F7] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="mt-2 flex gap-1.5">
                            {['100', '250', '500', '1000'].map((amt) => (
                              <button
                                key={amt}
                                type="button"
                                onClick={() => setTxAmount(amt)}
                                className="flex-1 rounded-lg border border-black/[0.08] dark:border-white/[0.1] py-1.5 font-mono-num text-[11px] font-medium text-[#6E6E73] dark:text-[#86868B] hover:text-[#111214] dark:hover:text-[#F5F5F7] cursor-pointer"
                              >
                                ₹{amt}
                              </button>
                            ))}
                          </div>

                          <div className="mt-3 rounded-xl border border-black/[0.08] dark:border-white/[0.1] p-3">
                            <label
                              htmlFor="demo-note"
                              className="block text-[10px] font-medium text-[#6E6E73] dark:text-[#86868B]"
                            >
                              Item or note (optional)
                            </label>
                            <input
                              id="demo-note"
                              type="text"
                              value={txNote}
                              onChange={(e) => setTxNote(e.target.value)}
                              className="mt-1 w-full bg-transparent text-xs text-[#111214] dark:text-[#F5F5F7] focus:outline-none"
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleSaveDemoTx}
                          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#0066CC] dark:bg-[#2997FF] py-3 text-xs font-semibold text-white dark:text-black cursor-pointer"
                        >
                          {txSaved ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              Saved ₹{txAmount || '0'} {txType === 'udhaar' ? 'Udhaar' : 'Payment'}
                            </>
                          ) : (
                            <span>
                              Save {txType === 'udhaar' ? 'Udhaar' : 'Payment'} Entry
                            </span>
                          )}
                        </button>
                      </motion.div>
                    )}

                    {activeScreen === 'voice' && (
                      <motion.div
                        key="voice"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="flex flex-1 flex-col justify-between p-4"
                      >
                        <div>
                          <p className="text-[10px] font-medium text-[#0066CC] dark:text-[#2997FF]">
                            Voice Preview · Sample Phrases
                          </p>
                          <h4 className="font-display text-base font-bold text-[#111214] dark:text-[#F5F5F7]">
                            Preset voice examples
                          </h4>

                          <div className="mt-4 flex flex-col items-center rounded-2xl bg-[#F5F5F7] dark:bg-[#171920] p-4 text-center">
                            <button
                              type="button"
                              onClick={() => triggerVoiceSample((voiceExampleIdx + 1) % 3)}
                              aria-label="Preview next sample voice phrase"
                              className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0066CC] dark:bg-[#2997FF] text-white dark:text-black shadow-sm transition-transform active:scale-95 cursor-pointer"
                            >
                              <Mic className="h-6 w-6" />
                            </button>
                            <div className="mt-3">
                              <VoiceWaveform active={voiceActive} barCount={14} />
                            </div>
                            <p className="mt-2.5 text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                              {voiceExamples[voiceExampleIdx].spoken}
                            </p>
                            <p className="mt-1 text-[11px] font-medium text-[#0066CC] dark:text-[#2997FF]">
                              Preview: {voiceExamples[voiceExampleIdx].parsed}
                            </p>
                          </div>

                          <div className="mt-3 space-y-1.5">
                            {['Hindi / Hinglish', 'English', 'Telugu'].map((label, i) => (
                              <button
                                key={label}
                                type="button"
                                onClick={() => triggerVoiceSample(i)}
                                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer ${
                                  voiceExampleIdx === i
                                    ? 'border-[#0066CC] dark:border-[#2997FF] text-[#0066CC] dark:text-[#2997FF]'
                                    : 'border-black/[0.08] dark:border-white/[0.1] text-[#111214] dark:text-[#F5F5F7]'
                                }`}
                              >
                                <span>{label} sample</span>
                                <span>Preview</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {activeScreen === 'history' && (
                      <motion.div
                        key="history"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="flex flex-1 flex-col p-4"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="font-display text-base font-bold text-[#111214] dark:text-[#F5F5F7]">
                            Transaction History
                          </h4>
                          <span className="text-[10px] text-[#6E6E73] dark:text-[#86868B]">
                            Sample audit log
                          </span>
                        </div>

                        <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
                          {transactions.slice(0, 6).map((tx) => (
                            <div
                              key={tx.id}
                              className="rounded-xl border border-black/[0.07] dark:border-white/[0.08] p-2.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-[#111214] dark:text-[#F5F5F7]">
                                  {tx.customerName}
                                </p>
                                <span
                                  className={`font-mono-num text-xs font-semibold whitespace-nowrap ${
                                    tx.type === 'payment'
                                      ? 'text-[#0066CC] dark:text-[#2997FF]'
                                      : 'text-[#B45309] dark:text-[#FBBF24]'
                                  }`}
                                >
                                  {tx.type === 'payment' ? 'Paid ' : 'Udhaar '}₹
                                  {tx.amount.toLocaleString('en-IN')}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-[#6E6E73] dark:text-[#86868B]">
                                {tx.note}
                              </p>
                              <div className="mt-1 flex items-center justify-between text-[10px] text-[#6E6E73]/80 dark:text-[#86868B]/80">
                                <span>
                                  {tx.time} · {tx.entryMethod}
                                </span>
                                <span>{tx.syncState}</span>
                              </div>
                              {tx.correctedNote && (
                                <div className="mt-1.5 flex items-center gap-1 border-t border-black/[0.06] dark:border-white/[0.08] pt-1.5 text-[10px] font-medium text-[#0066CC] dark:text-[#2997FF]">
                                  <FileEdit className="h-3 w-3 shrink-0" />
                                  <span>{tx.correctedNote}</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </AndroidMockup>
              )}
            </div>
          </div>

          {/* Right: Editorial Chapter Copy & Contextual Live Controls */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentMeta.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="text-[13px] font-medium text-[#0066CC] dark:text-[#2997FF]">
                  {currentMeta.title}
                </p>
                <h3 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#111214] dark:text-[#F5F5F7]">
                  {currentMeta.headline}
                </h3>
                <p className="mt-5 text-[16px] leading-[1.6] text-[#6E6E73] dark:text-[#86868B]">
                  {currentMeta.description}
                </p>
                <p className="mt-4 border-t border-black/[0.07] dark:border-white/[0.08] pt-4 text-sm text-[#111214]/80 dark:text-[#F5F5F7]/80">
                  {currentMeta.detail}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Contextual Live Controls synced directly with the 3D/Touch device */}
            <div className="mt-8">
              {activeScreen === 'dashboard' && (
                <div className="grid grid-cols-2 gap-6 border-t border-black/[0.07] dark:border-white/[0.08] pt-6">
                  <div>
                    <p className="text-xs text-[#6E6E73] dark:text-[#86868B]">Net Receivables</p>
                    <p className="mt-1 font-mono-num text-2xl font-semibold tracking-tight text-[#111214] dark:text-[#F5F5F7]">
                      ₹{totalReceive.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#6E6E73] dark:text-[#86868B]">Collected Today</p>
                    <p className="mt-1 font-mono-num text-2xl font-semibold tracking-tight text-[#0066CC] dark:text-[#2997FF]">
                      +₹{todayIn.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              )}

              {activeScreen === 'customers' && (
                <div className="space-y-3 border-t border-black/[0.07] dark:border-white/[0.08] pt-6">
                  <p className="text-xs font-medium text-[#6E6E73] dark:text-[#86868B]">
                    Filter the live device screen
                  </p>
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Type a customer name (e.g. Ravi, Anitha)…"
                    aria-label="Filter customers on screen"
                    className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.12] bg-white dark:bg-[#14171E] px-4 py-2.5 text-sm text-[#111214] dark:text-[#F5F5F7] placeholder:text-[#6E6E73] focus:border-[#0066CC] dark:focus:border-[#2997FF] focus:outline-none"
                  />
                  <div className="flex gap-2">
                    {(['All', 'Due', 'Settled'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setCustomerFilter(tab)}
                        className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                          customerFilter === tab
                            ? 'bg-[#111214] dark:bg-[#F5F5F7] text-white dark:text-[#111214]'
                            : 'bg-white dark:bg-[#14171E] text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#111214] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeScreen === 'khata' && (
                <div className="space-y-3 border-t border-black/[0.07] dark:border-white/[0.08] pt-6">
                  <p className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                    Inspect another customer khata
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {customers.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCustomerId(c.id)}
                        className={`rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                          selectedCustomerId === c.id
                            ? 'bg-[#111214] dark:bg-[#F5F5F7] text-white dark:text-[#111214]'
                            : 'bg-white dark:bg-[#14171E] text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#111214] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeScreen === 'add-tx' && (
                <div className="space-y-4 border-t border-black/[0.07] dark:border-white/[0.08] pt-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTxType('udhaar')}
                      className={`rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                        txType === 'udhaar'
                          ? 'bg-[#B45309] text-white'
                          : 'bg-white dark:bg-[#14171E] text-[#6E6E73] dark:text-[#A1A1A6]'
                      }`}
                    >
                      Udhaar Given
                    </button>
                    <button
                      type="button"
                      onClick={() => setTxType('payment')}
                      className={`rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                        txType === 'payment'
                          ? 'bg-[#0066CC] dark:bg-[#2997FF] text-white dark:text-black'
                          : 'bg-white dark:bg-[#14171E] text-[#6E6E73] dark:text-[#A1A1A6]'
                      }`}
                    >
                      Payment Received
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {['100', '250', '500', '1000'].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTxAmount(amt)}
                        className={`rounded-full px-3.5 py-1.5 font-mono-num text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                          txAmount === amt
                            ? 'bg-[#111214] dark:bg-[#F5F5F7] text-white dark:text-[#111214]'
                            : 'bg-white dark:bg-[#14171E] text-[#6E6E73] dark:text-[#A1A1A6]'
                        }`}
                      >
                        ₹{amt}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveDemoTx}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0066CC] dark:bg-[#2997FF] px-6 py-2.5 text-sm font-medium text-white dark:text-black transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer"
                  >
                    {txSaved ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Saved ₹{txAmount} to {selectedCustomer.name}
                      </>
                    ) : (
                      <span>
                        Save ₹{txAmount} to {selectedCustomer.name}
                      </span>
                    )}
                  </button>
                </div>
              )}

              {activeScreen === 'voice' && (
                <div className="space-y-3 border-t border-black/[0.07] dark:border-white/[0.08] pt-6">
                  <p className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                    Preview a sample voice phrase on the device
                  </p>
                  <p className="text-[11px] text-[#6E6E73]/85 dark:text-[#86868B]">
                    Select a preset sample phrase below (simulated preview — no microphone access).
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {['Hindi / Hinglish', 'English', 'తెలుగు (Telugu)'].map((lbl, idx) => (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => triggerVoiceSample(idx)}
                        className={`rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer ${
                          voiceExampleIdx === idx
                            ? 'bg-[#111214] dark:bg-[#F5F5F7] text-white dark:text-[#111214]'
                            : 'bg-white dark:bg-[#14171E] text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#111214] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeScreen === 'history' && (
                <div className="border-t border-black/[0.07] dark:border-white/[0.08] pt-6">
                  <button
                    type="button"
                    onClick={() => setViewMode(viewMode === '3d' ? 'touch' : '3d')}
                    className="text-sm font-medium text-[#0066CC] dark:text-[#2997FF] hover:opacity-80 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer"
                  >
                    {viewMode === '3d'
                      ? 'Switch to Touch UI to scroll the full audit log ›'
                      : 'Return to 3D Device view ›'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
