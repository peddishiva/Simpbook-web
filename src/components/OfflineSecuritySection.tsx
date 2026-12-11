import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Wifi,
  WifiOff,
  Cloud,
  Smartphone,
  CheckCircle2,
  Lock,
  Plus,
  Play,
  RefreshCw,
  HardDrive,
} from 'lucide-react';

interface SyncRecord {
  id: string;
  customer: string;
  amount: string;
  type: 'Udhaar' | 'Payment';
  time: string;
  status: 'Queued in simulation' | 'Synced (simulated)';
}

interface OfflineStageMeta {
  index: number;
  shortLabel: string;
  headline: string;
  deviceStatus: string;
  cloudStatus: string;
  helper: string;
  isOffline: boolean;
  isSyncing: boolean;
}

const OFFLINE_STAGES: OfflineStageMeta[] = [
  {
    index: 0,
    shortLabel: 'Online',
    headline: 'Simulated online state active.',
    deviceStatus: 'Simulated Local Queue · Connected',
    cloudStatus: 'Simulated Cloud Sync · Up to date',
    helper: 'Interactive preview showing sample entries in a normal online state.',
    isOffline: false,
    isSyncing: false,
  },
  {
    index: 1,
    shortLabel: 'Signal Drops',
    headline: 'Simulated connection drop. Zero interruption.',
    deviceStatus: 'Simulated Local Queue · Offline Mode',
    cloudStatus: 'Simulated Cloud · Unreachable',
    helper: 'Previewing how Simpbook stays responsive at the counter when mobile data drops.',
    isOffline: true,
    isSyncing: false,
  },
  {
    index: 2,
    shortLabel: 'Local Queue',
    headline: 'Sample entries queued while offline.',
    deviceStatus: 'Simulated Local Queue · Pending Entry',
    cloudStatus: 'Simulated Cloud · Sync Paused',
    helper: 'Sample entry (Kiran Dairy ₹350 udhaar) added to the simulated local queue in browser memory.',
    isOffline: true,
    isSyncing: false,
  },
  {
    index: 3,
    shortLabel: 'Reconnecting',
    headline: 'Simulating automatic queue sync.',
    deviceStatus: 'Simulating Queue Upload…',
    cloudStatus: 'Simulated Cloud Sync · Receiving',
    helper: 'Previewing how queued sample entries reconcile in chronological order once online.',
    isOffline: false,
    isSyncing: true,
  },
  {
    index: 4,
    shortLabel: 'Synced',
    headline: 'Simulated offline entries reconciled.',
    deviceStatus: 'Simulated Local Queue · Cleared',
    cloudStatus: 'Simulated Cloud Sync · Reconciled',
    helper: 'All simulated queued entries are now marked synced in this browser preview (resets on reload).',
    isOffline: false,
    isSyncing: false,
  },
];

const BASE_SYNCED_RECORDS: SyncRecord[] = [
  {
    id: 'q-1',
    customer: 'Ravi Verma',
    amount: '₹500',
    type: 'Udhaar',
    time: '11:24 AM',
    status: 'Synced (simulated)',
  },
  {
    id: 'q-2',
    customer: 'Priya Hardware',
    amount: '₹1,200',
    type: 'Payment',
    time: '11:18 AM',
    status: 'Synced (simulated)',
  },
];

const LOCAL_QUEUED_RECORD: SyncRecord = {
  id: 'q-0',
  customer: 'Kiran Dairy',
  amount: '₹350',
  type: 'Udhaar',
  time: '11:28 AM',
  status: 'Queued in simulation',
};

const ARCHITECTURE_SPECS = [
  {
    title: 'Offline-first workflow',
    body: 'Designed so merchants can record customers, udhaar, and payments without waiting for network bars.',
  },
  {
    title: 'Automatic cloud backup',
    body: 'Planned cloud synchronization aims to back up pending ledger records once internet returns.',
  },
  {
    title: 'Ordered sync queue',
    body: 'Structured around chronological queue reconciliation so offline entries stay in sequence.',
  },
  {
    title: 'Timestamped history',
    body: 'Every transaction and correction is modeled with timestamps so accounts remain easy to verify.',
  },
];

export function OfflineSecuritySection() {
  const [stageIdx, setStageIdx] = useState<number>(2);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [records, setRecords] = useState<SyncRecord[]>([
    LOCAL_QUEUED_RECORD,
    ...BASE_SYNCED_RECORDS,
  ]);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => {
    return clearTimers;
  }, []);

  const stage = OFFLINE_STAGES[stageIdx] ?? OFFLINE_STAGES[2];

  const applyStage = (nextIdx: number) => {
    setStageIdx(nextIdx);
    if (nextIdx === 0 || nextIdx === 1) {
      setRecords(BASE_SYNCED_RECORDS);
    } else if (nextIdx === 2) {
      setRecords((prev) => {
        const hasLocal = prev.some((r) => r.status === 'Queued in simulation');
        return hasLocal ? prev : [LOCAL_QUEUED_RECORD, ...BASE_SYNCED_RECORDS];
      });
    } else if (nextIdx === 3) {
      setRecords((prev) => {
        const hasLocal = prev.some((r) => r.id === 'q-0');
        return hasLocal ? prev : [LOCAL_QUEUED_RECORD, ...BASE_SYNCED_RECORDS];
      });
    } else if (nextIdx === 4) {
      setRecords((prev) => {
        const list = prev.length >= 3 ? prev : [LOCAL_QUEUED_RECORD, ...BASE_SYNCED_RECORDS];
        return list.map((item) => ({
          ...item,
          status: 'Synced (simulated)',
        }));
      });
    }
  };

  const handleSelectStage = (nextIdx: number) => {
    clearTimers();
    setAutoPlaying(false);
    applyStage(nextIdx);
  };

  const handlePlayStory = () => {
    clearTimers();
    setAutoPlaying(true);
    applyStage(0);
    timersRef.current.push(setTimeout(() => applyStage(1), 1100));
    timersRef.current.push(setTimeout(() => applyStage(2), 2300));
    timersRef.current.push(setTimeout(() => applyStage(3), 3700));
    timersRef.current.push(
      setTimeout(() => {
        applyStage(4);
        setAutoPlaying(false);
      }, 5200)
    );
  };

  const toggleConnectivity = () => {
    clearTimers();
    setAutoPlaying(false);
    if (stage.isOffline) {
      applyStage(3);
      timersRef.current.push(setTimeout(() => applyStage(4), 1100));
    } else {
      applyStage(2);
    }
  };

  const addLocalTransaction = () => {
    clearTimers();
    setAutoPlaying(false);
    const sampleNames = ['Anitha Rao', 'Suresh Textiles', 'Meena Provisions', 'Balaji Stores'];
    const name = sampleNames[records.length % sampleNames.length];
    const newEntry: SyncRecord = {
      id: `q-${Date.now()}`,
      customer: name,
      amount: '₹450',
      type: records.length % 2 === 0 ? 'Payment' : 'Udhaar',
      time: 'Just now',
      status: stage.isOffline ? 'Queued in simulation' : 'Synced (simulated)',
    };
    setRecords((prev) => [newEntry, ...prev.slice(0, 2)]);
    if (stage.isOffline && stageIdx < 2) {
      setStageIdx(2);
    }
  };

  const pendingCount = records.filter((r) => r.status === 'Queued in simulation').length;

  return (
    <section
      id="security"
      className="border-t border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-black py-24 sm:py-32 lg:py-36 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 lg:px-8">
        {/* Centered Monumental Header */}
        <div className="mx-auto max-w-3xl text-center" data-story-reveal>
          <p className="text-[13px] font-medium text-[#0066CC] dark:text-[#2997FF]">
            Interactive Offline-Sync Simulation
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.15rem,4.6vw,3.85rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[#111214] dark:text-[#F5F5F7]">
            No signal.
            <br />
            No interruption.
          </h2>
          <p className="mx-auto mt-5 max-w-[54ch] text-[17px] leading-[1.55] text-[#6E6E73] dark:text-[#86868B]">
            Shop counters rarely have perfect reception. Step through this interactive demo to
            preview how Simpbook’s offline-first workflow is designed to queue entries locally
            and reconcile them when connectivity returns.
          </p>
        </div>

        {/* Interactive Offline-to-Cloud Architecture Studio (Crisp HTML/SVG/Motion — zero WebGL overhead) */}
        <div
          data-story-reveal
          className="mt-14 sm:mt-16 rounded-[28px] sm:rounded-[32px] bg-[#F5F5F7] dark:bg-[#0E1014] p-4 sm:p-10 lg:p-12"
        >
          {/* Top Controls Bar */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between border-b border-black/[0.08] dark:border-white/[0.1] pb-6">
            <div>
              <p className="font-mono-num text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                Stage 0{stage.index + 1} / 05 · {stage.shortLabel}
              </p>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#111214] dark:text-[#F5F5F7]">
                {stage.headline}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handlePlayStory}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white dark:bg-[#191C24] border border-black/[0.08] dark:border-white/[0.1] px-4 text-xs font-medium text-[#111214] dark:text-[#F5F5F7] hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] whitespace-nowrap cursor-pointer"
              >
                {autoPlaying ? (
                  <RefreshCw className="h-3.5 w-3.5 motion-safe:animate-spin text-[#0066CC] dark:text-[#2997FF]" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-[#0066CC] dark:text-[#2997FF]" />
                )}
                {autoPlaying ? 'Playing…' : 'Play 5-Step Story'}
              </button>

              <button
                type="button"
                onClick={toggleConnectivity}
                className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] whitespace-nowrap cursor-pointer ${
                  stage.isOffline
                    ? 'bg-[#0066CC] dark:bg-[#2997FF] text-white dark:text-black'
                    : 'bg-[#111214] dark:bg-[#F5F5F7] text-white dark:text-[#111214]'
                }`}
              >
                {stage.isOffline ? (
                  <>
                    <Wifi className="h-3.5 w-3.5" />
                    Restore Internet
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3.5 w-3.5" />
                    Simulate Offline
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 5-Stage Timeline Selector */}
          <div
            role="tablist"
            aria-label="Offline sync visual stages"
            className="mt-6 grid grid-cols-5 gap-1.5 sm:gap-2"
          >
            {OFFLINE_STAGES.map((item) => {
              const isActive = item.index === stageIdx;
              const isComplete = item.index < stageIdx;
              return (
                <button
                  key={item.shortLabel}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Stage 0${item.index + 1}: ${item.shortLabel}`}
                  onClick={() => handleSelectStage(item.index)}
                  className="group text-left py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] cursor-pointer"
                >
                  <span
                    className={`block h-[3px] w-full rounded-full transition-all duration-300 ${
                      isActive
                        ? item.isOffline
                          ? 'bg-[#D97706] dark:bg-[#FBBF24]'
                          : 'bg-[#0066CC] dark:bg-[#2997FF]'
                        : isComplete
                          ? 'bg-[#111214]/40 dark:bg-[#F5F5F7]/40'
                          : 'bg-black/[0.08] dark:bg-white/[0.1]'
                    }`}
                  />
                  <span
                    className={`mt-2 block text-center sm:text-left text-[11px] sm:text-xs font-medium transition-colors ${
                      isActive
                        ? 'text-[#111214] dark:text-[#F5F5F7]'
                        : 'text-[#6E6E73] dark:text-[#A1A1A6] group-hover:text-[#111214] dark:group-hover:text-[#F5F5F7]'
                    }`}
                  >
                    <span className="font-mono-num">0{item.index + 1}</span>
                    <span className="hidden sm:inline"> · {item.shortLabel}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Crisp Device-to-Cloud Architecture Schematic */}
          <div className="mt-6 sm:mt-8 rounded-[22px] sm:rounded-[24px] bg-white dark:bg-[#14171E] p-4 sm:p-10 border border-black/[0.05] dark:border-white/[0.06]">
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-11">
              {/* Node 1: Android Device Local Vault */}
              <div className="md:col-span-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#0E1014] p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white dark:bg-[#1A1D26] text-[#111214] dark:text-[#F5F5F7] shadow-xs">
                    <Smartphone className="h-5 w-5" />
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      stage.isOffline
                        ? 'text-[#B45309] dark:text-[#FBBF24]'
                        : 'text-[#0066CC] dark:text-[#2997FF]'
                    }`}
                  >
                    <HardDrive className="h-3.5 w-3.5" />
                    {pendingCount > 0 ? `${pendingCount} Queued` : 'Synced'}
                  </span>
                </div>
                <p className="mt-5 font-display text-lg font-bold text-[#111214] dark:text-[#F5F5F7]">
                  Simulated Local Queue
                </p>
                <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#86868B]">
                  {stage.deviceStatus}
                </p>
              </div>

              {/* Center Bridge: Vertical on mobile, Horizontal on desktop */}
              <div className="md:col-span-3 flex flex-col items-center justify-center py-1 md:py-2">
                <div className="relative flex h-16 w-full items-center justify-center md:h-auto">
                  <div
                    className={`h-full w-0 md:h-0 md:w-full transition-colors duration-300 ${
                      stage.isOffline
                        ? 'border-l-2 md:border-l-0 md:border-t-2 border-dashed border-[#D97706]/65 dark:border-[#FBBF24]/65'
                        : 'border-l-2 md:border-l-0 md:border-t-2 border-[#0066CC]/40 dark:border-[#2997FF]/40'
                    }`}
                  />

                  {/* Animated Sync Pulse when Simulating Sync */}
                  {stage.isSyncing && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ x: '-44%', opacity: 0 }}
                      animate={{ x: '44%', opacity: [0, 1, 1, 0] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="hidden md:block absolute h-2.5 w-8 rounded-full bg-[#0066CC] dark:bg-[#2997FF]"
                    />
                  )}

                  <span
                    className={`absolute flex h-10 w-10 items-center justify-center rounded-full border bg-white dark:bg-[#14171E] transition-colors ${
                      stage.isOffline
                        ? 'border-[#D97706]/40 text-[#B45309] dark:text-[#FBBF24]'
                        : 'border-[#0066CC]/35 text-[#0066CC] dark:text-[#2997FF]'
                    }`}
                  >
                    {stage.isOffline ? (
                      <WifiOff className="h-4 w-4" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </span>
                </div>
                <p className="mt-3 md:mt-6 text-center text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                  {stage.isOffline
                    ? 'Offline — Simulated local queue'
                    : stage.isSyncing
                      ? 'Simulated Cloud Sync…'
                      : 'Simulated Online State'}
                </p>
              </div>

              {/* Node 2: Simulated Cloud Sync */}
              <div
                className={`md:col-span-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#0E1014] p-6 transition-opacity duration-300 ${
                  stage.isOffline ? 'opacity-70' : 'opacity-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white dark:bg-[#1A1D26] text-[#0066CC] dark:text-[#2997FF] shadow-xs">
                    <Cloud className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                    {stage.isOffline ? 'Standby' : stage.isSyncing ? 'Simulating' : 'Synced'}
                  </span>
                </div>
                <p className="mt-5 font-display text-lg font-bold text-[#111214] dark:text-[#F5F5F7]">
                  Simulated Cloud Sync
                </p>
                <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                  {stage.cloudStatus}
                </p>
              </div>
            </div>

            {/* Action & Simulated Sync Queue */}
            <div className="mt-8 border-t border-black/[0.06] dark:border-white/[0.08] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p aria-live="polite" className="text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                  {stage.helper}
                </p>
                <button
                  type="button"
                  onClick={addLocalTransaction}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.12] dark:border-white/[0.14] px-4 text-xs font-medium text-[#111214] dark:text-[#F5F5F7] hover:bg-[#F5F5F7] dark:hover:bg-[#1B1F28] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066CC] dark:focus-visible:outline-[#2997FF] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#0066CC] dark:text-[#2997FF]" />
                  Add ₹450 sample entry
                </button>
              </div>

              <div className="mt-5 divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                {records.map((rec) => {
                  const isPending = rec.status === 'Queued in simulation';
                  return (
                    <div
                      key={rec.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#111214] dark:text-[#F5F5F7]">
                          {rec.customer} · <span className="font-mono-num">{rec.amount}</span>
                        </p>
                        <p className="text-xs text-[#6E6E73] dark:text-[#86868B]">
                          {rec.type} · {rec.time}
                        </p>
                      </div>

                      <div className="text-xs font-medium whitespace-nowrap shrink-0">
                        {isPending ? (
                          <span className="text-[#B45309] dark:text-[#FBBF24]">
                            {stage.isSyncing ? 'Syncing (simulated)…' : 'Queued in simulation'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[#0066CC] dark:text-[#2997FF]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Synced (simulated)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Clean 4-Column Architectural Specs Bar */}
        <div
          data-story-reveal
          className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 border-t border-black/[0.08] dark:border-white/[0.1] pt-10"
        >
          {ARCHITECTURE_SPECS.map((spec) => (
            <div key={spec.title}>
              <h3 className="font-display text-base font-bold text-[#111214] dark:text-[#F5F5F7]">
                {spec.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6E6E73] dark:text-[#86868B]">
                {spec.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
