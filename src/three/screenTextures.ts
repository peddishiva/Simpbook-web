import {
  INITIAL_CUSTOMERS,
  INITIAL_TRANSACTIONS,
  type CustomerRecord,
  type LedgerEntry,
} from '../data/simpbookData';
import { getDeviceGraphicsProfile } from './webglUtils';

export type HeroVoiceStage = 'listening' | 'confirming' | 'recorded';
export type ShowcaseScreenId =
  | 'dashboard'
  | 'customers'
  | 'khata'
  | 'add-tx'
  | 'voice'
  | 'history';

interface ThemePalette {
  bg: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  subtle: string;
  border: string;
  green: string;
  greenBg: string;
  amber: string;
  amberBg: string;
  darkCard: string;
  darkCardBorder: string;
}

function getPalette(isDark: boolean): ThemePalette {
  if (isDark) {
    return {
      bg: '#10130F',
      surface: '#1A1F19',
      surfaceAlt: '#242B23',
      ink: '#FFFFFF',
      muted: '#DEE3DA',
      subtle: '#B7BFB2',
      border: '#3C463A',
      green: '#5CEB91',
      greenBg: 'rgba(20, 108, 67, 0.36)',
      amber: '#FCD34D',
      amberBg: 'rgba(245, 158, 11, 0.25)',
      darkCard: '#20261F',
      darkCardBorder: '#434F40',
    };
  }
  return {
    bg: '#FAF9F5',
    surface: '#FFFFFF',
    surfaceAlt: '#F0EDE4',
    ink: '#10120F',
    muted: '#2C312A',
    subtle: '#4D534A',
    border: '#CFCBC0',
    green: '#0F633B',
    greenBg: '#E4F4EB',
    amber: '#A84A06',
    amberBg: '#FEF3C7',
    darkCard: '#151814',
    darkCardBorder: '#2C322A',
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 2.5
): void {
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawCheckVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  lineWidth = 3.8
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.42, cy + size * 0.04);
  ctx.lineTo(cx - size * 0.12, cy + size * 0.34);
  ctx.lineTo(cx + size * 0.44, cy - size * 0.3);
  ctx.stroke();
  ctx.restore();
}

function drawMicVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  drawRoundedRect(ctx, -6.5, -14, 13, 19, 6.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 1, 11.5, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 12.5);
  ctx.lineTo(0, 17);
  ctx.moveTo(-6, 17);
  ctx.lineTo(6, 17);
  ctx.stroke();
  ctx.restore();
}

function drawPencilVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const s = size * 0.45;
  ctx.beginPath();
  ctx.moveTo(-s, s);
  ctx.lineTo(-s * 0.65, s * 0.15);
  ctx.lineTo(s * 0.55, -s);
  ctx.lineTo(s, -s * 0.55);
  ctx.lineTo(-s * 0.15, s * 0.65);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function prepareHiDpiCanvas(
  canvas: HTMLCanvasElement,
  W: number,
  H: number,
  requestedScale = 2
): CanvasRenderingContext2D | null {
  // Adaptive supersampling: 2x on desktop GPUs, 1.5x on mobile/Android GPUs (~44% less VRAM)
  const effectiveScale = Math.min(requestedScale, getDeviceGraphicsProfile().textureScale);
  const targetW = Math.round(W * effectiveScale);
  const targetH = Math.round(H * effectiveScale);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(effectiveScale, 0, 0, effectiveScale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return ctx;
}

function drawAndroidChrome(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: ThemePalette,
  timeStr: string,
  offline = false
): void {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = p.ink;
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(timeStr, 44, 58);

  ctx.textAlign = 'right';
  if (offline) {
    ctx.fillStyle = p.amber;
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('OFFLINE', W - 44, 58);
  } else {
    ctx.fillStyle = p.muted;
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(W - 142 + i * 10, 50 - i * 4.5, 6, 9 + i * 4.5);
    }
    fillRoundedRect(ctx, W - 88, 34, 44, 22, 5, 'transparent', p.muted, 2.8);
    ctx.fillStyle = p.green;
    ctx.fillRect(W - 83, 39, 30, 12);
  }

  fillRoundedRect(ctx, W / 2 - 104, H - 30, 208, 9, 4.5, p.subtle);
}

export function paintHeroScreen(
  canvas: HTMLCanvasElement,
  opts: { stage: HeroVoiceStage; isDark: boolean }
): void {
  const W = 768;
  const H = 1580;
  const ctx = prepareHiDpiCanvas(canvas, W, H, 2);
  if (!ctx) return;

  const p = getPalette(opts.isDark);
  drawAndroidChrome(ctx, W, H, p, '11:24');

  const raviBal = opts.stage === 'recorded' ? 1750 : 1250;
  const totalReceive = opts.stage === 'recorded' ? 25350 : 24850;
  const todayUdhaar = opts.stage === 'recorded' ? 2450 : 1950;

  ctx.fillStyle = p.surface;
  ctx.fillRect(0, 86, W, 386);
  ctx.fillStyle = p.border;
  ctx.fillRect(0, 472, W, 3);

  ctx.textAlign = 'left';
  ctx.fillStyle = p.subtle;
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Lakshmi General Store', 40, 140, 450);

  ctx.fillStyle = p.ink;
  ctx.font = '700 48px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Customer Ledger', 40, 198, 450);

  fillRoundedRect(ctx, W - 224, 134, 184, 58, 16, p.bg, p.border, 3);
  ctx.fillStyle = p.ink;
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EN / हिं / తె', W - 132, 173);

  // Dark Receivables Summary Card
  fillRoundedRect(ctx, 38, 232, W - 76, 208, 28, p.darkCard, p.darkCardBorder, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.84)';
  ctx.font = '700 29px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Total to receive', 70, 286);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 64px "JetBrains Mono", monospace';
  ctx.fillText(`₹${totalReceive.toLocaleString('en-IN')}`, 70, 366);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Today', W - 70, 286);

  ctx.fillStyle = '#86EFAC';
  ctx.font = '700 31px "JetBrains Mono", monospace';
  ctx.fillText('+₹3,400 In', W - 70, 338);
  ctx.fillStyle = '#FCD34D';
  ctx.font = '700 29px "JetBrains Mono", monospace';
  ctx.fillText(`₹${todayUdhaar.toLocaleString('en-IN')} Udhaar`, W - 70, 384);

  // Search Bar
  fillRoundedRect(ctx, 38, 498, W - 76, 82, 20, p.surface, p.border, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = p.muted;
  ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Search 42 sample customers...', 108, 549);
  ctx.strokeStyle = p.muted;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(72, 538, 13, 0, Math.PI * 2);
  ctx.moveTo(82, 548);
  ctx.lineTo(91, 557);
  ctx.stroke();

  // 4 High-Legibility Customer Rows
  const rows = [
    {
      name: 'Ravi Verma',
      sub:
        opts.stage === 'recorded'
          ? 'Just now · Voice (+₹500)'
          : 'Today · 10:15 AM',
      amt: `₹${raviBal.toLocaleString('en-IN')}`,
      tag: 'Udhaar due',
      color: p.amber,
      highlight: opts.stage === 'recorded',
    },
    {
      name: 'Anitha Rao',
      sub: 'Today · 09:40 AM',
      amt: '₹4,200',
      tag: 'Udhaar due',
      color: p.amber,
      highlight: false,
    },
    {
      name: 'Priya Hardware',
      sub: 'Today · 11:18 AM',
      amt: '₹850',
      tag: 'Due · Paid ₹1,200',
      color: p.amber,
      highlight: false,
    },
    {
      name: 'Kiran Dairy',
      sub: '3 days ago · Credit',
      amt: '₹2,150',
      tag: 'Udhaar due',
      color: p.amber,
      highlight: false,
    },
  ];

  let ry = 608;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.highlight) {
      fillRoundedRect(ctx, 26, ry - 14, W - 52, 152, 22, p.greenBg);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = p.ink;
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(r.name, 44, ry + 38, 360);

    if (r.highlight) {
      drawCheckVector(ctx, 276, ry + 26, 22, p.green, 4);
      ctx.fillStyle = p.green;
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Updated', 296, ry + 36);
    }

    ctx.fillStyle = p.muted;
    ctx.font = '600 29px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(r.sub, 44, ry + 90, 410);

    ctx.textAlign = 'right';
    ctx.fillStyle = r.color;
    ctx.font = '700 40px "JetBrains Mono", monospace';
    ctx.fillText(r.amt, W - 44, ry + 38);

    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(r.tag, W - 44, ry + 90);

    if (i < rows.length - 1) {
      ctx.fillStyle = p.border;
      ctx.fillRect(44, ry + 132, W - 88, 2.5);
    }
    ry += 164;
  }

  // Bottom Voice Dock Card
  fillRoundedRect(ctx, 34, H - 240, W - 68, 170, 28, p.surface, p.green, 3.5);
  ctx.beginPath();
  ctx.arc(100, H - 155, 38, 0, Math.PI * 2);
  ctx.fillStyle = opts.isDark ? '#198754' : '#146C43';
  ctx.fill();
  drawMicVector(ctx, 100, H - 155, 1.25, '#FFFFFF');

  ctx.textAlign = 'left';
  ctx.fillStyle = p.ink;
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  const dockTitle =
    opts.stage === 'listening'
      ? '“Ravi ke khate mein 500…”'
      : opts.stage === 'confirming'
        ? 'Parsing: Ravi · ₹500'
        : '“₹500 udhaar added”';
  ctx.fillText(dockTitle, 158, H - 164, 410);

  ctx.fillStyle = p.muted;
  ctx.font = '600 29px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    opts.stage === 'recorded'
      ? 'Sample updated · Ravi Verma'
      : opts.stage === 'confirming'
        ? 'Confirming sample entry…'
        : 'Simulated voice preview',
    158,
    H - 116,
    400
  );

  if (opts.stage === 'recorded') {
    ctx.textAlign = 'right';
    ctx.fillStyle = p.green;
    ctx.font = '700 38px "JetBrains Mono", monospace';
    ctx.fillText('+₹500', W - 56, H - 142);
  } else {
    const heights = [22, 42, 56, 32, 48, 24];
    for (let b = 0; b < heights.length; b++) {
      const bh = opts.stage === 'listening' ? heights[b] : 20;
      fillRoundedRect(ctx, W - 150 + b * 15, H - 155 - bh / 2, 8.5, bh, 4, p.green);
    }
  }
}

export interface ShowcaseTextureState {
  activeScreen: ShowcaseScreenId;
  customerFilter: 'All' | 'Due' | 'Settled';
  customerSearch: string;
  selectedCustomerId?: string;
  customers?: CustomerRecord[];
  transactions?: LedgerEntry[];
  totalReceive?: number;
  todayIn?: number;
  todayUdhaar?: number;
  txType: 'udhaar' | 'payment';
  txAmount: string;
  txNote: string;
  txSaved: boolean;
  voiceActive: boolean;
  voiceExampleIdx: number;
  isDark: boolean;
}

export function paintShowcaseScreen(
  canvas: HTMLCanvasElement,
  state: ShowcaseTextureState
): void {
  const W = 768;
  const H = 1580;
  const ctx = prepareHiDpiCanvas(canvas, W, H, 2);
  if (!ctx) return;

  const p = getPalette(state.isDark);
  const liveCustomers = state.customers ?? INITIAL_CUSTOMERS;
  const liveTransactions = state.transactions ?? INITIAL_TRANSACTIONS;
  const selectedCustomer =
    liveCustomers.find((c) => c.id === state.selectedCustomerId) ?? liveCustomers[0];
  const totalReceive = state.totalReceive ?? 24850;
  const todayIn = state.todayIn ?? 3400;
  const todayUdhaar = state.todayUdhaar ?? 1950;
  drawAndroidChrome(ctx, W, H, p, '12:05');

  if (state.activeScreen === 'dashboard') {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.muted;
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Today · Sample Ledger', 38, 138);
    ctx.fillStyle = p.ink;
    ctx.font = '700 44px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Lakshmi General Store', 38, 196, 460);

    fillRoundedRect(ctx, W - 216, 138, 178, 60, 16, p.surface, p.border, 3);
    ctx.fillStyle = p.ink;
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Audit Log', W - 127, 178);

    fillRoundedRect(ctx, 38, 232, W - 76, 272, 28, p.darkCard, p.darkCardBorder, 3);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.84)';
    ctx.font = '700 29px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Net Outstanding Receivables', 70, 284);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 68px "JetBrains Mono", monospace';
    ctx.fillText(`₹${totalReceive.toLocaleString('en-IN')}`, 70, 366);

    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(70, 396, W - 140, 2.5);

    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Today In', 70, 438);
    ctx.fillText('Today Udhaar', W / 2 + 16, 438);

    ctx.fillStyle = '#86EFAC';
    ctx.font = '700 36px "JetBrains Mono", monospace';
    ctx.fillText(`+₹${todayIn.toLocaleString('en-IN')}`, 70, 482);

    ctx.fillStyle = '#FCD34D';
    ctx.fillText(`₹${todayUdhaar.toLocaleString('en-IN')}`, W / 2 + 16, 482);

    fillRoundedRect(ctx, 38, 534, (W - 96) / 2, 98, 22, state.isDark ? '#198754' : '#146C43');
    drawMicVector(ctx, 94, 583, 0.95, '#FFFFFF');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Voice Entry', 128, 594);

    fillRoundedRect(ctx, W / 2 + 10, 534, (W - 96) / 2, 98, 22, p.surface, p.border, 3);
    ctx.fillStyle = p.ink;
    ctx.textAlign = 'center';
    ctx.fillText('+ Manual Entry', W / 2 + 10 + (W - 96) / 4, 594);

    ctx.textAlign = 'left';
    ctx.fillStyle = p.ink;
    ctx.font = '700 35px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Due today', 38, 692);
    ctx.textAlign = 'right';
    ctx.fillStyle = p.green;
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('View all', W - 38, 692);

    fillRoundedRect(ctx, 38, 720, W - 76, 560, 26, p.surface, p.border, 3);
    const list = liveCustomers.slice(0, 3);
    list.forEach((c, i) => {
      const y = 774 + i * 180;
      ctx.textAlign = 'left';
      ctx.fillStyle = p.ink;
      ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(c.name, 70, y + 26, 390);
      ctx.fillStyle = p.muted;
      ctx.font = '700 29px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(c.shop, 70, y + 74, 390);

      ctx.textAlign = 'right';
      ctx.fillStyle = p.amber;
      ctx.font = '700 40px "JetBrains Mono", monospace';
      ctx.fillText(`₹${c.balanceDue.toLocaleString('en-IN')}`, W - 70, y + 48);

      if (i < list.length - 1) {
        ctx.fillStyle = p.border;
        ctx.fillRect(70, y + 124, W - 140, 2.5);
      }
    });

    ctx.textAlign = 'left';
    ctx.fillStyle = p.muted;
    ctx.font = '700 29px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('5 of 42 sample khatas', 38, H - 88);
    ctx.textAlign = 'right';
    ctx.fillText('Interactive preview · Sample data', W - 38, H - 88, 390);
  } else if (state.activeScreen === 'customers') {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.ink;
    ctx.font = '700 48px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Customers', 38, 160);
    ctx.textAlign = 'right';
    ctx.fillStyle = p.muted;
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('5 of 42 sample accounts', W - 38, 160);

    fillRoundedRect(ctx, 38, 196, W - 76, 88, 20, p.surface, p.border, 3);
    ctx.fillStyle = state.customerSearch ? p.ink : p.muted;
    ctx.font = '700 31px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(state.customerSearch || 'Search name or shop...', 70, 250);

    fillRoundedRect(ctx, 38, 308, W - 76, 84, 18, p.surfaceAlt);
    const tabs: Array<'All' | 'Due' | 'Settled'> = ['All', 'Due', 'Settled'];
    const tw = (W - 96) / 3;
    tabs.forEach((tab, idx) => {
      const tx = 48 + idx * tw;
      if (state.customerFilter === tab) {
        fillRoundedRect(ctx, tx, 316, tw, 68, 14, p.surface);
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = state.customerFilter === tab ? p.ink : p.muted;
      ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tab, tx + tw / 2, 360);
    });

    const filtered = liveCustomers.filter((c) => {
      const mStatus = state.customerFilter === 'All' || c.status === state.customerFilter;
      const q = state.customerSearch.trim().toLowerCase();
      const mSearch = !q || c.name.toLowerCase().includes(q) || c.shop.toLowerCase().includes(q);
      return mStatus && mSearch;
    });

    fillRoundedRect(ctx, 38, 420, W - 76, 1000, 26, p.surface, p.border, 3);
    if (filtered.length === 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = p.muted;
      ctx.font = '700 33px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('No matching customers found.', W / 2, 590);
    } else {
      filtered.slice(0, 5).forEach((c, i) => {
        const y = 474 + i * 192;
        ctx.textAlign = 'left';
        ctx.fillStyle = p.ink;
        ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(c.name, 70, y + 26, 390);
        ctx.fillStyle = p.muted;
        ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(`${c.shop} · ${c.lastActivity}`, 70, y + 74, 390);

        ctx.textAlign = 'right';
        ctx.fillStyle = c.status === 'Due' ? p.amber : p.green;
        ctx.font = '700 40px "JetBrains Mono", monospace';
        ctx.fillText(`₹${c.balanceDue.toLocaleString('en-IN')}`, W - 70, y + 28);

        ctx.fillStyle = c.status === 'Due' ? p.amber : p.green;
        ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(c.status, W - 70, y + 74);

        if (i < Math.min(filtered.length, 5) - 1) {
          ctx.fillStyle = p.border;
          ctx.fillRect(70, y + 126, W - 140, 2.5);
        }
      });
    }
  } else if (state.activeScreen === 'khata') {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.muted;
    ctx.font = '700 29px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Customer Khata', 38, 140);
    ctx.fillStyle = p.ink;
    ctx.font = '700 48px "Bricolage Grotesque", sans-serif';
    ctx.fillText(selectedCustomer.name, 38, 198);
    ctx.fillStyle = p.muted;
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(selectedCustomer.shop, 38, 242);

    ctx.fillStyle = p.border;
    ctx.fillRect(38, 270, W - 76, 3);

    fillRoundedRect(
      ctx,
      38,
      298,
      W - 76,
      178,
      24,
      selectedCustomer.balanceDue > 0 ? p.amberBg : p.greenBg
    );
    ctx.fillStyle = selectedCustomer.balanceDue > 0 ? p.amber : p.green;
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(selectedCustomer.balanceDue > 0 ? 'Balance Due' : 'Account Settled', 68, 350);
    ctx.font = '700 56px "JetBrains Mono", monospace';
    ctx.fillText(`₹${selectedCustomer.balanceDue.toLocaleString('en-IN')}`, 68, 424);

    fillRoundedRect(ctx, W - 318, 344, 250, 82, 18, state.isDark ? '#F2F1EB' : '#181A17');
    ctx.fillStyle = state.isDark ? '#181A17' : '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Record Payment', W - 193, 395);

    const customerTxs = liveTransactions.filter(
      (t) => t.customerName === selectedCustomer.name
    );
    let runningBal = selectedCustomer.balanceDue;
    const entries = customerTxs.slice(0, 3).map((t) => {
      const balLabel = `₹${runningBal.toLocaleString('en-IN')}`;
      runningBal =
        t.type === 'udhaar'
          ? Math.max(0, runningBal - t.amount)
          : runningBal + t.amount;
      return {
        title: `${t.type === 'payment' ? 'Payment' : 'Udhaar'} · ${t.entryMethod}`,
        amt: `${t.type === 'payment' ? 'Paid ' : 'Udhaar '}₹${t.amount.toLocaleString('en-IN')}`,
        note: t.note,
        time: `${t.time} · Bal: ${balLabel}`,
        color: t.type === 'payment' ? p.green : p.amber,
      };
    });

    if (entries.length === 0) {
      fillRoundedRect(ctx, 38, 512, W - 76, 180, 24, p.surface, p.border, 3);
      ctx.textAlign = 'center';
      ctx.fillStyle = p.muted;
      ctx.font = '700 31px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('No sample entries for this account yet.', W / 2, 612);
    } else {
      entries.forEach((e, idx) => {
        const y = 512 + idx * 276;
        fillRoundedRect(ctx, 38, y, W - 76, 244, 24, p.surface, p.border, 3);
        ctx.textAlign = 'left';
        ctx.fillStyle = e.color;
        ctx.font = '700 31px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(e.title, 68, y + 58, 340);

        ctx.textAlign = 'right';
        ctx.font = '700 34px "JetBrains Mono", monospace';
        ctx.fillText(e.amt, W - 68, y + 58, 290);

        ctx.textAlign = 'left';
        ctx.fillStyle = p.ink;
        ctx.font = '700 31px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(e.note, 68, y + 124, W - 136);

        ctx.fillStyle = p.muted;
        ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(e.time, 68, y + 190, W - 136);
      });
    }
  } else if (state.activeScreen === 'add-tx') {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.muted;
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`New Entry · ${selectedCustomer.name}`, 38, 142);
    ctx.fillStyle = p.ink;
    ctx.font = '700 48px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Add Transaction', 38, 202);

    fillRoundedRect(ctx, 38, 244, W - 76, 98, 22, p.surfaceAlt);
    const halfW = (W - 100) / 2;
    if (state.txType === 'udhaar') {
      fillRoundedRect(ctx, 50, 254, halfW, 78, 16, p.surface);
    } else {
      fillRoundedRect(ctx, 50 + halfW, 254, halfW, 78, 16, p.surface);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = state.txType === 'udhaar' ? p.amber : p.muted;
    ctx.font = '700 31px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('↗ Udhaar Given', 50 + halfW / 2, 304);

    ctx.fillStyle = state.txType === 'payment' ? p.green : p.muted;
    ctx.fillText('↙ Payment In', 50 + halfW * 1.5, 304);

    fillRoundedRect(ctx, 38, 376, W - 76, 206, 26, p.surface, p.border, 3);
    ctx.textAlign = 'left';
    ctx.fillStyle = p.muted;
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Amount (INR)', 70, 430);
    ctx.fillStyle = p.ink;
    ctx.font = '700 76px "JetBrains Mono", monospace';
    ctx.fillText(`₹ ${state.txAmount || '0'}`, 70, 526);

    const presets = ['₹100', '₹250', '₹500', '₹1000'];
    const pw = (W - 112) / 4;
    presets.forEach((label, idx) => {
      const px = 38 + idx * (pw + 12);
      fillRoundedRect(ctx, px, 616, pw, 84, 18, p.surface, p.border, 3);
      ctx.textAlign = 'center';
      ctx.fillStyle = p.ink;
      ctx.font = '700 29px "JetBrains Mono", monospace';
      ctx.fillText(label, px + pw / 2, 668);
    });

    fillRoundedRect(ctx, 38, 736, W - 76, 178, 26, p.surface, p.border, 3);
    ctx.textAlign = 'left';
    ctx.fillStyle = p.muted;
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Item or note (optional)', 70, 790);
    ctx.fillStyle = p.ink;
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(state.txNote || 'Groceries', 70, 860);

    fillRoundedRect(ctx, 38, H - 224, W - 76, 118, 26, state.isDark ? '#198754' : '#146C43');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 35px "Plus Jakarta Sans", sans-serif';
    const saveText = state.txSaved
      ? `Saved ₹${state.txAmount || '0'} ${state.txType === 'udhaar' ? 'Udhaar' : 'Payment'}`
      : `Save ${state.txType === 'udhaar' ? 'Udhaar' : 'Payment'} Entry`;
    ctx.fillText(saveText, W / 2, H - 152);
  } else if (state.activeScreen === 'voice') {
    const samples = [
      {
        spoken: '“Ravi ke khate mein 500 udhaar”',
        parsed: 'Preview: Ravi Verma · ₹500 Udhaar',
      },
      {
        spoken: '“Anitha Rao paid 1,200 rupees today.”',
        parsed: 'Preview: Anitha Rao · ₹1,200 Paid',
      },
      {
        spoken: '“రవి ఖాతాలో 500 బాకీ రాయండి”',
        parsed: 'Preview: Ravi Verma · ₹500 Udhaar',
      },
    ];
    const ex = samples[state.voiceExampleIdx % samples.length];

    ctx.textAlign = 'left';
    ctx.fillStyle = p.green;
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Voice Preview · Sample Phrases', 38, 142);
    ctx.fillStyle = p.ink;
    ctx.font = '700 48px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Preset voice examples', 38, 202);

    fillRoundedRect(ctx, 38, 250, W - 76, 548, 30, p.surface, p.border, 3);
    ctx.beginPath();
    ctx.arc(W / 2, 386, 82, 0, Math.PI * 2);
    ctx.fillStyle = state.isDark ? '#198754' : '#146C43';
    ctx.fill();
    drawMicVector(ctx, W / 2, 386, 2.05, '#FFFFFF');

    const bars = [26, 48, 68, 40, 76, 52, 64, 34, 54, 30];
    bars.forEach((h, i) => {
      const bh = state.voiceActive ? h : 22;
      fillRoundedRect(ctx, W / 2 - 110 + i * 22, 522 - bh / 2, 12, bh, 6, p.green);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = p.ink;
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(ex.spoken, W / 2, 634, W - 120);
    ctx.fillStyle = p.green;
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(ex.parsed, W / 2, 706, W - 120);

    const labels = ['Hindi / Hinglish sample', 'English sample', 'Telugu sample'];
    labels.forEach((lbl, idx) => {
      const y = 846 + idx * 136;
      const active = state.voiceExampleIdx === idx;
      fillRoundedRect(
        ctx,
        38,
        y,
        W - 76,
        112,
        24,
        active ? p.greenBg : p.surface,
        active ? p.green : p.border,
        3
      );
      ctx.textAlign = 'left';
      ctx.fillStyle = active ? p.green : p.ink;
      ctx.font = '700 33px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(lbl, 70, y + 68);

      ctx.textAlign = 'right';
      ctx.fillText('Preview', W - 70, y + 68);
    });
  } else {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.ink;
    ctx.font = '700 46px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Transaction History', 38, 160);
    ctx.textAlign = 'right';
    ctx.fillStyle = p.green;
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Sample audit log', W - 38, 160);

    liveTransactions.slice(0, 3).forEach((tx, idx) => {
      const y = 216 + idx * 340;
      fillRoundedRect(ctx, 38, y, W - 76, 308, 26, p.surface, p.border, 3);
      ctx.textAlign = 'left';
      ctx.fillStyle = p.ink;
      ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tx.customerName, 70, y + 64, 340);

      ctx.textAlign = 'right';
      ctx.fillStyle = tx.type === 'payment' ? p.green : p.amber;
      ctx.font = '700 34px "JetBrains Mono", monospace';
      ctx.fillText(
        `${tx.type === 'payment' ? 'Paid ' : 'Udhaar '}₹${tx.amount.toLocaleString('en-IN')}`,
        W - 70,
        y + 64,
        290
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = p.ink;
      ctx.font = '700 31px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tx.note, 70, y + 128, W - 140);

      ctx.fillStyle = p.muted;
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${tx.time} · ${tx.entryMethod}`, 70, y + 188, 370);

      ctx.textAlign = 'right';
      ctx.fillStyle = p.green;
      ctx.fillText(tx.syncState, W - 70, y + 188);

      if (tx.correctedNote) {
        ctx.fillStyle = p.border;
        ctx.fillRect(70, y + 216, W - 140, 2.5);
        drawPencilVector(ctx, 86, y + 258, 22, p.green);
        ctx.textAlign = 'left';
        ctx.fillStyle = p.green;
        ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(tx.correctedNote, 116, y + 268, W - 186);
      }
    });
  }
}
