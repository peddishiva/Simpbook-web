import { lazy, Suspense, useState } from 'react';
import { Wifi, WifiOff, CloudUpload, CheckCircle2, Lock, History, Plus } from 'lucide-react';
import { Tilt3DCard } from './three/Tilt3DCard';

const LazyOfflineSync3D = lazy(() =>
  import('./three/OfflineSync3D').then((m) => ({ default: m.OfflineSync3D }))
);

interface OfflineSecuritySectionProps {
  isDark: boolean;
}

interface SyncRecord {
  id: string;
  customer: string;
  amount: string;
  type: 'Udhaar' | 'Payment';
  time: string;
  status: 'Pending local save' | 'Encrypted & synced';
}

const INITIAL_QUEUE: SyncRecord[] = [
  {
    id: 'q-1',
    customer: 'Ravi Verma',
    amount: '₹500',
    type: 'Udhaar',
    time: '11:24 AM',
    status: 'Encrypted & synced',
  },
  {
    id: 'q-2',
    customer: 'Priya Hardware',
    amount: '₹1,200',
    type: 'Payment',
    time: '11:18 AM',
    status: 'Encrypted & synced',
  },
];

export function OfflineSecuritySection({ isDark }: OfflineSecuritySectionProps) {
  const [isOffline, setIsOffline] = useState(true);
  const [records, setRecords] = useState<SyncRecord[]>([
    {
      id: 'q-0',
      customer: 'Kiran Dairy',
      amount: '₹350',
      type: 'Udhaar',
      time: '11:28 AM',
      status: 'Pending local save',
    },
    ...INITIAL_QUEUE,
  ]);

  const toggleConnectivity = () => {
    const nextOffline = !isOffline;
    setIsOffline(nextOffline);
    if (!nextOffline) {
      setRecords((prev) =>
        prev.map((item) => ({
          ...item,
          status: 'Encrypted & synced',
        }))
      );
    }
  };

  const addLocalTransaction = () => {
    const sampleNames = ['Anitha Rao', 'Suresh Textiles', 'Meena Provisions', 'Balaji Stores'];
    const name = sampleNames[records.length % sampleNames.length];
    const newEntry: SyncRecord = {
      id: `q-${Date.now()}`,
      customer: name,
      amount: '₹450',
      type: records.length % 2 === 0 ? 'Payment' : 'Udhaar',
      time: 'Just now',
      status: isOffline ? 'Pending local save' : 'Encrypted & synced',
    };
    setRecords((prev) => [newEntry, ...prev.slice(0, 3)]);
  };

  return (
    <section
      id="security"
      className="border-b border-[#E5E2D9] dark:border-[#2A2F28] bg-[#FAF9F5] dark:bg-[#111310] py-16 sm:py-24 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Narrative & Reliability Principles */}
          <div className="lg:col-span-6">
            <p className="text-sm font-medium text-[#146C43] dark:text-[#4ADE80]">
              Offline-First &amp; Data Reliability
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-tight tracking-tight text-[#181A17] dark:text-[#F2F1EB]">
              Your business doesn’t stop when the internet does.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4B5048] dark:text-[#B8BCB3]">
              Shop counters rarely have perfect signal. Simpbook writes every transaction to
              reliable local storage on your device first, then syncs encrypted backups to the
              cloud automatically once connectivity returns.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Tilt3DCard maxTiltDeg={5}>
                <div className="h-full rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-4">
                  <WifiOff className="h-4 w-4 text-[#146C43] dark:text-[#4ADE80]" />
                  <h3 className="mt-2 font-display text-base font-bold text-[#181A17] dark:text-[#F2F1EB]">
                    Offline-first recording
                  </h3>
                  <p className="mt-1 text-sm text-[#4B5048] dark:text-[#B8BCB3]">
                    Add customers, record udhaar, and accept payments without waiting for network bars.
                  </p>
                </div>
              </Tilt3DCard>

              <Tilt3DCard maxTiltDeg={5}>
                <div className="h-full rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-4">
                  <Lock className="h-4 w-4 text-[#146C43] dark:text-[#4ADE80]" />
                  <h3 className="mt-2 font-display text-base font-bold text-[#181A17] dark:text-[#F2F1EB]">
                    Encrypted cloud backup
                  </h3>
                  <p className="mt-1 text-sm text-[#4B5048] dark:text-[#B8BCB3]">
                    Backups are encrypted in transit and stored so your ledger stays recoverable across phones.
                  </p>
                </div>
              </Tilt3DCard>

              <Tilt3DCard maxTiltDeg={5}>
                <div className="h-full rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-4">
                  <CloudUpload className="h-4 w-4 text-[#146C43] dark:text-[#4ADE80]" />
                  <h3 className="mt-2 font-display text-base font-bold text-[#181A17] dark:text-[#F2F1EB]">
                    Automatic sync queue
                  </h3>
                  <p className="mt-1 text-sm text-[#4B5048] dark:text-[#B8BCB3]">
                    Queued offline entries reconcile safely in order as soon as mobile data or Wi-Fi returns.
                  </p>
                </div>
              </Tilt3DCard>

              <Tilt3DCard maxTiltDeg={5}>
                <div className="h-full rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-4">
                  <History className="h-4 w-4 text-[#146C43] dark:text-[#4ADE80]" />
                  <h3 className="mt-2 font-display text-base font-bold text-[#181A17] dark:text-[#F2F1EB]">
                    Correction history
                  </h3>
                  <p className="mt-1 text-sm text-[#4B5048] dark:text-[#B8BCB3]">
                    Every edit keeps a clear timestamped log so customer disputes are easy to resolve.
                  </p>
                </div>
              </Tilt3DCard>
            </div>
          </div>

          {/* Right Interactive Offline-to-Sync Simulator */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-white dark:bg-[#1C201B] p-6 sm:p-8 shadow-[0_14px_40px_-16px_rgba(24,26,23,0.1)] dark:shadow-none">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2D9] dark:border-[#2A2F28] pb-4">
                <div>
                  <span className="text-xs text-[#6E736A] dark:text-[#8B9186]">
                    Interactive Sync Simulation
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#181A17] dark:text-[#F2F1EB]">
                    {isOffline ? 'Device Offline — Local Storage Active' : 'Back Online — Cloud Synced'}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={toggleConnectivity}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isOffline
                      ? 'bg-[#146C43] dark:bg-[#198754] text-white hover:bg-[#0F5132] dark:hover:bg-[#1FA063]'
                      : 'border border-[#E5E2D9] dark:border-[#343A31] bg-[#FAF9F5] dark:bg-[#141713] text-[#181A17] dark:text-[#F2F1EB] hover:bg-[#F3F1EA] dark:hover:bg-[#252A23]'
                  }`}
                >
                  {isOffline ? (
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

              {/* 3D Offline Storage & Encrypted Sync Visualization */}
              <div className="mt-4 rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-[#FAF9F5] dark:bg-[#141713] px-2 pt-2">
                <Suspense fallback={<div className="h-[240px] sm:h-[265px]" />}>
                  <LazyOfflineSync3D
                    isOffline={isOffline}
                    records={records}
                    isDark={isDark}
                  />
                </Suspense>
              </div>

              {/* Action bar */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-[#FAF9F5] dark:bg-[#141713] p-3.5 border border-[#E5E2D9] dark:border-[#2A2F28]">
                <span className="text-xs text-[#4B5048] dark:text-[#B8BCB3]">
                  {isOffline
                    ? 'Internet disconnected. Try recording a new entry.'
                    : 'Connection active. Pending entries synchronized.'}
                </span>
                <button
                  type="button"
                  onClick={addLocalTransaction}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D4C8] dark:border-[#343A31] bg-white dark:bg-[#1C201B] px-3 py-1.5 text-xs font-semibold text-[#181A17] dark:text-[#F2F1EB] hover:bg-[#F3F1EA] dark:hover:bg-[#252A23] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#146C43] dark:text-[#4ADE80]" />
                  Add ₹450 entry
                </button>
              </div>

              {/* Queue list */}
              <div className="mt-4 space-y-2.5">
                {records.map((rec) => {
                  const isPending = rec.status === 'Pending local save';
                  return (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-[#E5E2D9] dark:border-[#2A2F28] bg-[#FAF9F5] dark:bg-[#141713] px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#181A17] dark:text-[#F2F1EB]">
                          {rec.customer} · <span className="font-mono-num">{rec.amount}</span>
                        </p>
                        <p className="text-xs text-[#6E736A] dark:text-[#8B9186]">
                          {rec.type} · {rec.time}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0">
                        {isPending ? (
                          <span className="text-[#B45309] dark:text-[#FBBF24]">
                            Saved locally · Queued
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#146C43] dark:text-[#4ADE80]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Encrypted &amp; synced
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
      </div>
    </section>
  );
}
