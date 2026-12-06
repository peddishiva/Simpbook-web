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
  History,
  BookOpen,
  LayoutDashboard,
  Users,
  FileEdit,
  Box,
  Smartphone,
} from 'lucide-react';
import { AndroidMockup } from './AndroidMockup';
import { VoiceWaveform } from './VoiceWaveform';
import { INITIAL_CUSTOMERS, INITIAL_TRANSACTIONS } from '../data/simpbookData';

const LazyShowcasePhone3D = lazy(() =>
  import('./three/ShowcasePhone3D').then((m) => ({ default: m.ShowcasePhone3D }))
);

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
  title: string;
  subtitle: string;
  description: string;
  icon: typeof LayoutDashboard;
}

const SCREENS: ScreenMeta[] = [
  {
    id: 'dashboard',
    title: 'Home Dashboard',
    subtitle: 'Daily receivables & cash flow',
    description:
      'Open Simpbook to see total outstanding balances, today’s credit given, and payments collected without digging through notebooks.',
    icon: LayoutDashboard,
  },
  {
    id: 'customers',
    title: 'Customer List',
    subtitle: 'Search & filter accounts',
    description:
      'Find any regular customer in one tap. Filter between accounts with pending udhaar and settled accounts.',
    icon: Users,
  },
  {
    id: 'khata',
    title: 'Customer Khata',
    subtitle: 'Complete party ledger',
    description:
      'Every customer gets a clean chronological ledger with running balances, item notes, and payment reminders.',
    icon: BookOpen,
  },
  {
    id: 'add-tx',
    title: 'Add Transaction',
    subtitle: 'Two-tap manual entry',
    description:
      'Prefer tapping when the shop is noisy? Pick Udhaar or Payment, enter the amount, and save in seconds.',
    icon: Plus,
  },
  {
    id: 'voice',
    title: 'Voice Assistant',
    subtitle: 'Natural speech recognition',
    description:
      'Speak in English, Telugu, or Hindi. Simpbook confirms the customer, amount, and transaction type before saving.',
    icon: Mic,
  },
  {
    id: 'history',
    title: 'Transaction History',
    subtitle: 'Clear audit & corrections',
    description:
      'Review every recorded entry, see whether it was spoken or typed, and inspect correction notes when edits happen.',
    icon: History,
  },
];

export function ProductShowcase({ isDark }: ProductShowcaseProps) {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('dashboard');
  const [viewMode, setViewMode] = useState<'3d' | 'touch'>('3d');

  // Interactive states inside the showcase phone
  const [customerFilter, setCustomerFilter] = useState<'All' | 'Due' | 'Settled'>('All');
  const [customerSearch, setCustomerSearch] = useState('');
  const [txType, setTxType] = useState<'udhaar' | 'payment'>('udhaar');
  const [txAmount, setTxAmount] = useState('450');
  const [txNote, setTxNote] = useState('Cooking oil & sugar');
  const [txSaved, setTxSaved] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [voiceExampleIdx, setVoiceExampleIdx] = useState(0);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const voiceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (voiceTimerRef.current) clearTimeout(voiceTimerRef.current);
    };
  }, []);

  const voiceExamples = [
    {
      spoken: '“Ravi ki khata mein 500 rupaye udhaar add karo.”',
      parsed: 'Ravi Verma · ₹500 Udhaar',
    },
    {
      spoken: '“Anitha paid 1,200 rupees today.”',
      parsed: 'Anitha Rao · ₹1,200 Payment Received',
    },
    {
      spoken: '“రవి ఖాతాలో 500 రూపాయలు ఉదార్ జమ చేయండి.”',
      parsed: 'Ravi Verma · ₹500 Udhaar',
    },
  ];

  const filteredCustomers = INITIAL_CUSTOMERS.filter((c) => {
    const matchesStatus = customerFilter === 'All' || c.status === customerFilter;
    const matchesSearch =
      customerSearch.trim() === '' ||
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.shop.toLowerCase().includes(customerSearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const currentMeta = SCREENS.find((s) => s.id === activeScreen) ?? SCREENS[0];

  const handleSaveDemoTx = () => {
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

  return (
    <section
      id="showcase"
      className="border-b border-[#E5E2D9] dark:border-[#2A2F28] bg-[#F3F1EA]/65 dark:bg-[#161915] py-16 sm:py-24 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#146C43] dark:text-[#4ADE80]">
            Interactive Product Showcase
          </p>
          <h2 className="mt-2 font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-tight tracking-tight text-[#181A17] dark:text-[#F2F1EB]">
            Built like a real shopkeeper’s desk, not a complex spreadsheet.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4B5048] dark:text-[#B8BCB3]">
            Select any screen below and interact directly with the Simpbook mobile interface.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Navigation List of 6 Screens */}
          <div className="lg:col-span-5 space-y-2.5">
            {SCREENS.map((screen, index) => {
              const Icon = screen.icon;
              const isSelected = activeScreen === screen.id;
              return (
                <button
                  key={screen.id}
                  type="button"
                  onClick={() => setActiveScreen(screen.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-[#146C43] dark:border-[#4ADE80] bg-white dark:bg-[#1C201B] shadow-[0_6px_20px_-8px_rgba(20,108,67,0.18)] dark:shadow-none'
                      : 'border-[#E5E2D9] dark:border-[#2A2F28] bg-[#FAF9F5]/80 dark:bg-[#141713] hover:bg-white dark:hover:bg-[#1C201B]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isSelected
                          ? 'bg-[#146C43] dark:bg-[#198754] text-white'
                          : 'bg-[#EFECE4] dark:bg-[#232822] text-[#4B5048] dark:text-[#B8BCB3]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                          0{index + 1}. {screen.title}
                        </span>
                        <span className="text-xs text-[#6E736A] dark:text-[#8B9186]">
                          {screen.subtitle}
                        </span>
                      </div>
                      {isSelected && (
                        <p className="mt-1.5 text-sm leading-relaxed text-[#4B5048] dark:text-[#B8BCB3]">
                          {screen.description}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Live Interactive Android Stage */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="w-full rounded-3xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-[#FAF9F5] dark:bg-[#111310] p-6 sm:p-10">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2D9] dark:border-[#2A2F28] pb-4">
                <div>
                  <span className="text-xs font-medium text-[#6E736A] dark:text-[#8B9186]">
                    Active screen
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#181A17] dark:text-[#F2F1EB]">
                    {currentMeta.title}
                  </h3>
                </div>
                <div
                  role="tablist"
                  aria-label="Showcase preview mode"
                  className="inline-flex items-center rounded-xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-[#EFECE4]/70 dark:bg-[#161915] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === '3d'}
                    onClick={() => setViewMode('3d')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === '3d'
                        ? 'bg-white dark:bg-[#232822] text-[#181A17] dark:text-[#F2F1EB] shadow-sm'
                        : 'text-[#6E736A] dark:text-[#8B9186] hover:text-[#181A17] dark:hover:text-[#F2F1EB]'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5 text-[#146C43] dark:text-[#4ADE80]" />
                    3D Device
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'touch'}
                    onClick={() => setViewMode('touch')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === 'touch'
                        ? 'bg-white dark:bg-[#232822] text-[#181A17] dark:text-[#F2F1EB] shadow-sm'
                        : 'text-[#6E736A] dark:text-[#8B9186] hover:text-[#181A17] dark:hover:text-[#F2F1EB]'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5 text-[#146C43] dark:text-[#4ADE80]" />
                    Touch UI
                  </button>
                </div>
              </div>

              {viewMode === '3d' ? (
                <div className="space-y-4">
                  <Suspense fallback={<div className="h-[460px] sm:h-[520px]" />}>
                    <LazyShowcasePhone3D
                      screenState={{
                        activeScreen,
                        customerFilter,
                        customerSearch,
                        txType,
                        txAmount,
                        txNote,
                        txSaved,
                        voiceActive,
                        voiceExampleIdx,
                        isDark,
                      }}
                    />
                  </Suspense>

                  {/* Live Controls Synced with the 3D Phone Display */}
                  {activeScreen === 'customers' && (
                    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-3">
                      <input
                        type="text"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        placeholder="Filter 3D customer list..."
                        aria-label="Filter customers on 3D screen"
                        className="min-w-[160px] flex-1 rounded-lg border border-[#E5E2D9] dark:border-[#343A31] bg-[#FAF9F5] dark:bg-[#141713] px-3 py-1.5 text-xs text-[#181A17] dark:text-[#F2F1EB] focus:outline-none"
                      />
                      <div className="flex gap-1">
                        {(['All', 'Due', 'Settled'] as const).map((tab) => (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setCustomerFilter(tab)}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                              customerFilter === tab
                                ? 'bg-[#146C43] text-white'
                                : 'bg-[#EFECE4] dark:bg-[#232822] text-[#4B5048] dark:text-[#B8BCB3]'
                            }`}
                          >
                            {tab}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeScreen === 'add-tx' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-3">
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setTxType('udhaar')}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                            txType === 'udhaar'
                              ? 'bg-[#B45309] text-white'
                              : 'bg-[#EFECE4] dark:bg-[#232822] text-[#4B5048] dark:text-[#B8BCB3]'
                          }`}
                        >
                          Udhaar
                        </button>
                        <button
                          type="button"
                          onClick={() => setTxType('payment')}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                            txType === 'payment'
                              ? 'bg-[#146C43] text-white'
                              : 'bg-[#EFECE4] dark:bg-[#232822] text-[#4B5048] dark:text-[#B8BCB3]'
                          }`}
                        >
                          Payment
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {['100', '250', '500', '1000'].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setTxAmount(amt)}
                            className={`rounded-lg px-2.5 py-1.5 font-mono-num text-xs font-medium cursor-pointer ${
                              txAmount === amt
                                ? 'bg-[#181A17] text-white dark:bg-[#F2F1EB] dark:text-[#181A17]'
                                : 'bg-[#EFECE4] dark:bg-[#232822] text-[#4B5048] dark:text-[#B8BCB3]'
                            }`}
                          >
                            ₹{amt}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveDemoTx}
                        className="rounded-lg bg-[#146C43] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        {txSaved ? 'Saved on 3D!' : 'Save Entry'}
                      </button>
                    </div>
                  )}

                  {activeScreen === 'voice' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-3">
                      <span className="text-xs font-medium text-[#4B5048] dark:text-[#B8BCB3]">
                        Test voice command on 3D screen:
                      </span>
                      <div className="flex gap-1.5">
                        {['Hindi', 'English', 'Telugu'].map((lbl, idx) => (
                          <button
                            key={lbl}
                            type="button"
                            onClick={() => triggerVoiceSample(idx)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                              voiceExampleIdx === idx
                                ? 'bg-[#146C43] text-white'
                                : 'bg-[#EFECE4] dark:bg-[#232822] text-[#4B5048] dark:text-[#B8BCB3]'
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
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
                            <p className="text-[11px] text-[#6E736A] dark:text-[#8B9186]">
                              Thursday · 5 Dec
                            </p>
                            <p className="font-display text-base font-bold text-[#181A17] dark:text-[#F2F1EB]">
                              Lakshmi General Store
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveScreen('history')}
                            className="rounded-lg border border-[#E5E2D9] dark:border-[#343A31] bg-white dark:bg-[#1C201B] px-2.5 py-1 text-[11px] font-medium text-[#181A17] dark:text-[#F2F1EB] cursor-pointer"
                          >
                            Audit Log
                          </button>
                        </div>

                        <div className="mt-3 rounded-2xl bg-[#181A17] dark:bg-[#232822] p-3.5 text-white">
                          <p className="text-[11px] text-white/70">Net Outstanding Receivables</p>
                          <p className="mt-0.5 font-mono-num text-2xl font-semibold">₹24,850</p>
                          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/15 pt-2.5 text-[11px]">
                            <div>
                              <span className="text-white/65">Today In</span>
                              <p className="font-mono-num font-semibold text-[#86EFAC]">+₹3,400</p>
                            </div>
                            <div>
                              <span className="text-white/65">Today Udhaar</span>
                              <p className="font-mono-num font-semibold text-[#FCD34D]">₹1,950</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveScreen('voice')}
                            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#146C43] dark:bg-[#198754] py-2.5 text-xs font-semibold text-white cursor-pointer"
                          >
                            <Mic className="h-3.5 w-3.5" />
                            Voice Entry
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveScreen('add-tx')}
                            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E2D9] dark:border-[#343A31] bg-white dark:bg-[#1C201B] py-2.5 text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Manual Entry
                          </button>
                        </div>

                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                            <span>Due today</span>
                            <button
                              type="button"
                              onClick={() => setActiveScreen('customers')}
                              className="text-[11px] font-medium text-[#146C43] dark:text-[#4ADE80] cursor-pointer"
                            >
                              View all
                            </button>
                          </div>
                          <div className="mt-2 divide-y divide-[#EFECE4] dark:divide-[#2A2F28] rounded-xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] px-3">
                            {INITIAL_CUSTOMERS.slice(0, 3).map((cust) => (
                              <button
                                key={cust.id}
                                type="button"
                                onClick={() => setActiveScreen('khata')}
                                className="flex w-full items-center justify-between py-2.5 text-left cursor-pointer"
                              >
                                <div>
                                  <p className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                                    {cust.name}
                                  </p>
                                  <p className="text-[10px] text-[#6E736A] dark:text-[#8B9186]">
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

                      <div className="mt-3 flex items-center justify-between border-t border-[#E5E2D9] dark:border-[#2A2F28] pt-2.5 text-[11px] text-[#6E736A] dark:text-[#8B9186]">
                        <span>42 active khatas</span>
                        <span>Synced locally &amp; cloud</span>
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
                      <h4 className="font-display text-base font-bold text-[#181A17] dark:text-[#F2F1EB]">
                        Customers
                      </h4>
                      <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#E5E2D9] dark:border-[#343A31] bg-white dark:bg-[#1C201B] px-3 py-2">
                        <Search className="h-3.5 w-3.5 text-[#6E736A] dark:text-[#8B9186]" />
                        <input
                          type="text"
                          value={customerSearch}
                          onChange={(e) => setCustomerSearch(e.target.value)}
                          placeholder="Search name or shop..."
                          aria-label="Search customers in demo"
                          className="w-full bg-transparent text-xs text-[#181A17] dark:text-[#F2F1EB] placeholder:text-[#6E736A] dark:placeholder:text-[#8B9186] focus:outline-none"
                        />
                      </div>

                      <div className="mt-2.5 flex items-center gap-1 rounded-xl bg-[#EFECE4] dark:bg-[#1C201B] p-1">
                        {(['All', 'Due', 'Settled'] as const).map((tab) => (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setCustomerFilter(tab)}
                            className={`flex-1 rounded-lg py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                              customerFilter === tab
                                ? 'bg-white dark:bg-[#2A2F28] text-[#181A17] dark:text-[#F2F1EB] shadow-sm'
                                : 'text-[#4B5048] dark:text-[#B8BCB3]'
                            }`}
                          >
                            {tab}
                          </button>
                        ))}
                      </div>

                      <div className="mt-3 flex-1 divide-y divide-[#EFECE4] dark:divide-[#2A2F28] overflow-y-auto rounded-xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] px-3">
                        {filteredCustomers.length === 0 ? (
                          <p className="py-8 text-center text-xs text-[#6E736A] dark:text-[#8B9186]">
                            No matching customers found.
                          </p>
                        ) : (
                          filteredCustomers.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setActiveScreen('khata')}
                              className="flex w-full items-center justify-between py-2.5 text-left cursor-pointer"
                            >
                              <div>
                                <p className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                                  {c.name}
                                </p>
                                <p className="text-[10px] text-[#6E736A] dark:text-[#8B9186]">
                                  {c.shop} · {c.lastActivity}
                                </p>
                              </div>
                              <div className="text-right">
                                <p
                                  className={`font-mono-num text-xs font-semibold ${
                                    c.status === 'Due'
                                      ? 'text-[#B45309] dark:text-[#FBBF24]'
                                      : 'text-[#146C43] dark:text-[#4ADE80]'
                                  }`}
                                >
                                  ₹{c.balanceDue.toLocaleString('en-IN')}
                                </p>
                                <p className="text-[10px] text-[#6E736A] dark:text-[#8B9186]">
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
                      <div className="flex items-start justify-between border-b border-[#E5E2D9] dark:border-[#2A2F28] pb-3">
                        <div>
                          <p className="text-[10px] font-medium text-[#6E736A] dark:text-[#8B9186]">
                            Customer Khata
                          </p>
                          <h4 className="font-display text-base font-bold text-[#181A17] dark:text-[#F2F1EB]">
                            Ravi Verma
                          </h4>
                          <p className="text-[11px] text-[#6E736A] dark:text-[#8B9186]">
                            Verma Tea &amp; Snacks
                          </p>
                        </div>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] text-[#146C43] dark:text-[#4ADE80]">
                          <Phone className="h-3.5 w-3.5" />
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between rounded-xl bg-[#FEF3C7]/70 dark:bg-[#F59E0B]/15 px-3.5 py-2.5">
                        <div>
                          <p className="text-[10px] font-medium text-[#92400E] dark:text-[#FCD34D]">
                            Balance Due
                          </p>
                          <p className="font-mono-num text-lg font-bold text-[#92400E] dark:text-[#FBBF24]">
                            ₹1,750
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveScreen('add-tx')}
                          className="rounded-lg bg-[#181A17] dark:bg-[#F2F1EB] px-2.5 py-1.5 text-[11px] font-semibold text-white dark:text-[#181A17] cursor-pointer"
                        >
                          Record Payment
                        </button>
                      </div>

                      <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
                        <div className="rounded-xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#B45309] dark:text-[#FBBF24]">
                              Udhaar Given · Voice
                            </span>
                            <span className="font-mono-num text-xs font-bold text-[#B45309] dark:text-[#FBBF24]">
                              +₹500
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#4B5048] dark:text-[#B8BCB3]">
                            “Ravi ki khata mein 500 rupaye udhaar add karo.”
                          </p>
                          <p className="mt-1 text-[10px] text-[#6E736A] dark:text-[#8B9186]">
                            Today, 11:24 AM · Balance: ₹1,750
                          </p>
                        </div>

                        <div className="rounded-xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#146C43] dark:text-[#4ADE80]">
                              Payment Received · Manual
                            </span>
                            <span className="font-mono-num text-xs font-bold text-[#146C43] dark:text-[#4ADE80]">
                              -₹400
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#4B5048] dark:text-[#B8BCB3]">
                            Morning cash payment
                          </p>
                          <p className="mt-1 text-[10px] text-[#6E736A] dark:text-[#8B9186]">
                            Yesterday, 09:10 AM · Balance: ₹1,250
                          </p>
                        </div>

                        <div className="rounded-xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#B45309] dark:text-[#FBBF24]">
                              Udhaar Given · Manual
                            </span>
                            <span className="font-mono-num text-xs font-bold text-[#B45309] dark:text-[#FBBF24]">
                              +₹1,650
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#4B5048] dark:text-[#B8BCB3]">
                            Sugar 10kg &amp; tea dust cartons
                          </p>
                          <p className="mt-1 text-[10px] text-[#6E736A] dark:text-[#8B9186]">
                            2 Dec, 04:35 PM · Balance: ₹1,650
                          </p>
                        </div>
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
                        <p className="text-[10px] font-medium text-[#6E736A] dark:text-[#8B9186]">
                          New Entry · Anitha Rao
                        </p>
                        <h4 className="font-display text-base font-bold text-[#181A17] dark:text-[#F2F1EB]">
                          Add Transaction
                        </h4>

                        {/* Segmented toggle */}
                        <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#EFECE4] dark:bg-[#1C201B] p-1">
                          <button
                            type="button"
                            onClick={() => setTxType('udhaar')}
                            className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                              txType === 'udhaar'
                                ? 'bg-white dark:bg-[#2A2F28] text-[#B45309] dark:text-[#FBBF24] shadow-sm'
                                : 'text-[#4B5048] dark:text-[#B8BCB3]'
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
                                ? 'bg-white dark:bg-[#2A2F28] text-[#146C43] dark:text-[#4ADE80] shadow-sm'
                                : 'text-[#4B5048] dark:text-[#B8BCB3]'
                            }`}
                          >
                            <ArrowDownLeft className="h-3.5 w-3.5" />
                            Payment In
                          </button>
                        </div>

                        <div className="mt-3 rounded-xl border border-[#E5E2D9] dark:border-[#343A31] bg-white dark:bg-[#1C201B] p-3">
                          <label
                            htmlFor="demo-amount"
                            className="block text-[10px] font-medium text-[#6E736A] dark:text-[#8B9186]"
                          >
                            Amount (INR)
                          </label>
                          <div className="mt-1 flex items-center gap-1">
                            <span className="font-mono-num text-xl font-bold text-[#181A17] dark:text-[#F2F1EB]">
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
                              className="w-full bg-transparent font-mono-num text-2xl font-bold text-[#181A17] dark:text-[#F2F1EB] focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Quick amount presets */}
                        <div className="mt-2 flex gap-1.5">
                          {['100', '250', '500', '1000'].map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => setTxAmount(amt)}
                              className="flex-1 rounded-lg border border-[#E5E2D9] dark:border-[#343A31] bg-white dark:bg-[#1C201B] py-1.5 font-mono-num text-[11px] font-medium text-[#4B5048] dark:text-[#B8BCB3] hover:bg-[#F3F1EA] dark:hover:bg-[#252A23] cursor-pointer"
                            >
                              +₹{amt}
                            </button>
                          ))}
                        </div>

                        <div className="mt-3 rounded-xl border border-[#E5E2D9] dark:border-[#343A31] bg-white dark:bg-[#1C201B] p-3">
                          <label
                            htmlFor="demo-note"
                            className="block text-[10px] font-medium text-[#6E736A] dark:text-[#8B9186]"
                          >
                            Item or note (optional)
                          </label>
                          <input
                            id="demo-note"
                            type="text"
                            value={txNote}
                            onChange={(e) => setTxNote(e.target.value)}
                            className="mt-1 w-full bg-transparent text-xs text-[#181A17] dark:text-[#F2F1EB] focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleSaveDemoTx}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#146C43] dark:bg-[#198754] py-3 text-xs font-semibold text-white transition-colors hover:bg-[#0F5132] dark:hover:bg-[#1FA063] cursor-pointer"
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
                        <p className="text-[10px] font-medium text-[#146C43] dark:text-[#4ADE80]">
                          Multilingual Voice Assistant
                        </p>
                        <h4 className="font-display text-base font-bold text-[#181A17] dark:text-[#F2F1EB]">
                          Speak naturally
                        </h4>

                        <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-4 text-center">
                          <button
                            type="button"
                            onClick={() => triggerVoiceSample((voiceExampleIdx + 1) % 3)}
                            aria-label="Simulate voice command"
                            className="flex h-14 w-14 items-center justify-center rounded-full bg-[#146C43] dark:bg-[#198754] text-white shadow-sm transition-transform active:scale-95 cursor-pointer"
                          >
                            <Mic className="h-6 w-6" />
                          </button>
                          <div className="mt-3">
                            <VoiceWaveform active={voiceActive} barCount={14} />
                          </div>
                          <p className="mt-2.5 text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                            {voiceExamples[voiceExampleIdx].spoken}
                          </p>
                          <p className="mt-1 text-[11px] font-medium text-[#146C43] dark:text-[#4ADE80]">
                            Parsed: {voiceExamples[voiceExampleIdx].parsed}
                          </p>
                        </div>

                        <div className="mt-3 space-y-1.5">
                          <p className="text-[10px] font-medium text-[#6E736A] dark:text-[#8B9186]">
                            Try another voice phrase:
                          </p>
                          {['Hindi / Hinglish', 'English', 'Telugu'].map((label, i) => (
                            <button
                              key={label}
                              type="button"
                              onClick={() => triggerVoiceSample(i)}
                              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer ${
                                voiceExampleIdx === i
                                  ? 'border-[#146C43] dark:border-[#4ADE80] bg-[#E8F3EC]/50 dark:bg-[#146C43]/20 text-[#146C43] dark:text-[#4ADE80]'
                                  : 'border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] text-[#181A17] dark:text-[#F2F1EB]'
                              }`}
                            >
                              <span>{label} sample</span>
                              <span>Test</span>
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
                        <h4 className="font-display text-base font-bold text-[#181A17] dark:text-[#F2F1EB]">
                          Transaction History
                        </h4>
                        <span className="text-[10px] text-[#6E736A] dark:text-[#8B9186]">
                          Audit log active
                        </span>
                      </div>

                      <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
                        {INITIAL_TRANSACTIONS.map((tx) => (
                          <div
                            key={tx.id}
                            className="rounded-xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                                {tx.customerName}
                              </p>
                              <span
                                className={`font-mono-num text-xs font-semibold ${
                                  tx.type === 'payment'
                                    ? 'text-[#146C43] dark:text-[#4ADE80]'
                                    : 'text-[#B45309] dark:text-[#FBBF24]'
                                }`}
                              >
                                {tx.type === 'payment' ? '+' : '-'}₹
                                {tx.amount.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-[#4B5048] dark:text-[#B8BCB3]">
                              {tx.note}
                            </p>
                            <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#6E736A] dark:text-[#8B9186]">
                              <span>
                                {tx.time} · {tx.entryMethod}
                              </span>
                              <span>{tx.syncState}</span>
                            </div>
                            {tx.correctedNote && (
                              <div className="mt-1.5 flex items-center gap-1 border-t border-[#EFECE4] dark:border-[#2A2F28] pt-1.5 text-[10px] text-[#4B5048] dark:text-[#B8BCB3]">
                                <FileEdit className="h-3 w-3 shrink-0 text-[#146C43] dark:text-[#4ADE80]" />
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
        </div>
      </div>
    </section>
  );
}
