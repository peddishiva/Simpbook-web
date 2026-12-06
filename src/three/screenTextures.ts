import { INITIAL_CUSTOMERS, INITIAL_TRANSACTIONS } from '../data/simpbookData';

export type HeroVoiceStage = 'listening' | 'confirming' | 'recorded';
export type ShowcaseScreenId =
  | 'dashboard'
  | 'customers'
  | 'khata'
  | 'add-tx'
  | 'voice'
  | 'history';

export type HeroPlaqueKind = 'payment' | 'balance' | 'voice' | 'cloud' | 'ledger';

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
      bg: '#131612',
      surface: '#1C201B',
      surfaceAlt: '#242A23',
      ink: '#F7F6F0',
      muted: '#C8CCC3',
      subtle: '#9EA499',
      border: '#323930',
      green: '#4ADE80',
      greenBg: 'rgba(20, 108, 67, 0.32)',
      amber: '#FBBF24',
      amberBg: 'rgba(245, 158, 11, 0.22)',
      darkCard: '#232822',
      darkCardBorder: '#384035',
    };
  }
  return {
    bg: '#FAF9F5',
    surface: '#FFFFFF',
    surfaceAlt: '#F2EFE6',
    ink: '#151714',
    muted: '#3F443D',
    subtle: '#5E635A',
    border: '#DFDCD2',
    green: '#146C43',
    greenBg: '#E6F4EC',
    amber: '#B45309',
    amberBg: '#FEF3C7',
    darkCard: '#171916',
    darkCardBorder: '#2A2E28',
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

function drawArrowDownLeftVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  lineWidth = 4.6
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = size * 0.36;
  ctx.beginPath();
  ctx.moveTo(cx + r, cy - r);
  ctx.lineTo(cx - r, cy + r);
  ctx.moveTo(cx - r, cy - r * 0.25);
  ctx.lineTo(cx - r, cy + r);
  ctx.lineTo(cx + r * 0.25, cy + r);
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

function drawCloudVector(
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
  ctx.beginPath();
  ctx.moveTo(-11, 10);
  ctx.lineTo(12, 10);
  ctx.arc(12, 2, 8, Math.PI / 2, -Math.PI * 0.55, true);
  ctx.arc(-1, -4, 11, -Math.PI * 0.15, Math.PI * 0.92, true);
  ctx.arc(-11, 3, 7, -Math.PI * 0.65, Math.PI / 2, true);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawClockVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.52);
  ctx.lineTo(cx, cy);
  ctx.lineTo(cx + r * 0.42, cy + r * 0.24);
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

function drawUserPlusVector(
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
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(-3, -6, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-13, 12);
  ctx.quadraticCurveTo(-13, 3, -3, 3);
  ctx.quadraticCurveTo(7, 3, 7, 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(12, 4);
  ctx.moveTo(8, 0);
  ctx.lineTo(16, 0);
  ctx.stroke();
  ctx.restore();
}

function prepareHiDpiCanvas(
  canvas: HTMLCanvasElement,
  W: number,
  H: number,
  SCALE = 2
): CanvasRenderingContext2D | null {
  if (canvas.width !== W * SCALE || canvas.height !== H * SCALE) {
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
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
  ctx.fillRect(0, 86, W, 362);
  ctx.fillStyle = p.border;
  ctx.fillRect(0, 448, W, 2.5);

  ctx.textAlign = 'left';
  ctx.fillStyle = p.subtle;
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Lakshmi General Store', 42, 140, 440);

  ctx.fillStyle = p.ink;
  ctx.font = '700 44px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Customer Ledger', 42, 194, 440);

  fillRoundedRect(ctx, W - 224, 134, 182, 54, 16, p.bg, p.border, 2.5);
  ctx.fillStyle = p.muted;
  ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EN / हिं / తె', W - 133, 169);

  // Dark Receivables Summary Card
  fillRoundedRect(ctx, 40, 224, W - 80, 192, 26, p.darkCard, p.darkCardBorder, 2.5);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Total to receive', 72, 274);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 56px "JetBrains Mono", monospace';
  ctx.fillText(`₹${totalReceive.toLocaleString('en-IN')}`, 72, 344);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Today', W - 72, 274);

  ctx.fillStyle = '#86EFAC';
  ctx.font = '700 27px "JetBrains Mono", monospace';
  ctx.fillText(`+₹3,400 In`, W - 72, 322);
  ctx.fillStyle = '#FCD34D';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(`₹${todayUdhaar.toLocaleString('en-IN')} Out`, W - 72, 362);

  // Search Bar
  fillRoundedRect(ctx, 40, 476, W - 80, 78, 20, p.surface, p.border, 2.5);
  ctx.textAlign = 'left';
  ctx.fillStyle = p.subtle;
  ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Search 42 customers...', 104, 524);
  ctx.strokeStyle = p.subtle;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(72, 514, 12, 0, Math.PI * 2);
  ctx.moveTo(81, 523);
  ctx.lineTo(89, 531);
  ctx.stroke();

  // 4 Spacious High-Legibility Customer Rows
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
      tag: 'Paid ₹1,200',
      color: p.green,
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

  let ry = 588;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.highlight) {
      fillRoundedRect(ctx, 28, ry - 14, W - 56, 152, 22, p.greenBg);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = p.ink;
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(r.name, 46, ry + 36, 360);

    if (r.highlight) {
      drawCheckVector(ctx, 256, ry + 26, 20, p.green, 3.5);
      ctx.fillStyle = p.green;
      ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Updated', 274, ry + 35);
    }

    ctx.fillStyle = p.subtle;
    ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(r.sub, 46, ry + 84, 390);

    ctx.textAlign = 'right';
    ctx.fillStyle = r.color;
    ctx.font = '700 35px "JetBrains Mono", monospace';
    ctx.fillText(r.amt, W - 46, ry + 36);

    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(r.tag, W - 46, ry + 82);

    if (i < rows.length - 1) {
      ctx.fillStyle = p.border;
      ctx.fillRect(46, ry + 132, W - 92, 2);
    }
    ry += 166;
  }

  // Bottom Voice Dock Card
  fillRoundedRect(ctx, 36, H - 232, W - 72, 162, 28, p.surface, p.green, 3);
  ctx.beginPath();
  ctx.arc(100, H - 151, 36, 0, Math.PI * 2);
  ctx.fillStyle = opts.isDark ? '#198754' : '#146C43';
  ctx.fill();
  drawMicVector(ctx, 100, H - 151, 1.15, '#FFFFFF');

  ctx.textAlign = 'left';
  ctx.fillStyle = p.ink;
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  const dockTitle =
    opts.stage === 'listening'
      ? '“Ravi khata mein 500…”'
      : '“₹500 udhaar added”';
  ctx.fillText(dockTitle, 156, H - 160, 410);

  ctx.fillStyle = p.subtle;
  ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    opts.stage === 'recorded' ? 'Saved to Ravi Verma' : 'Voice assistant active',
    156,
    H - 116,
    400
  );

  if (opts.stage === 'recorded') {
    ctx.textAlign = 'right';
    ctx.fillStyle = p.green;
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.fillText('+₹500', W - 62, H - 140);
  } else {
    const heights = [20, 38, 52, 30, 46, 22];
    for (let b = 0; b < heights.length; b++) {
      const bh = opts.stage === 'listening' ? heights[b] : 18;
      fillRoundedRect(ctx, W - 148 + b * 14, H - 151 - bh / 2, 7.5, bh, 3.5, p.green);
    }
  }
}

export function paintHeroPlaque(
  canvas: HTMLCanvasElement,
  opts: { kind: HeroPlaqueKind; stage: HeroVoiceStage; isDark: boolean }
): void {
  const W = 768;
  const H = 310;
  const ctx = prepareHiDpiCanvas(canvas, W, H, 2);
  if (!ctx) return;

  const p = getPalette(opts.isDark);
  ctx.fillStyle = p.surface;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  const pad = 38;
  const innerW = W - pad * 2;

  if (opts.kind === 'payment') {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.subtle;
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('RECENT PAYMENT · 11:18 AM', pad, 56, innerW);

    fillRoundedRect(ctx, pad, 86, 92, 92, 24, p.greenBg);
    drawArrowDownLeftVector(ctx, pad + 46, 132, 42, p.green, 5);

    ctx.textAlign = 'left';
    ctx.fillStyle = p.ink;
    ctx.font = '700 38px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Priya Hardware', pad + 114, 126, 330);
    ctx.fillStyle = p.muted;
    ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('UPI settlement', pad + 114, 168, 330);

    ctx.textAlign = 'right';
    ctx.fillStyle = p.green;
    ctx.font = '700 46px "JetBrains Mono", monospace';
    ctx.fillText('+₹1,200', W - pad, 148, 225);

    ctx.textAlign = 'left';
    ctx.fillStyle = p.subtle;
    ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Remaining due: ₹850', pad, 254, innerW);
  } else if (opts.kind === 'balance') {
    const total = opts.stage === 'recorded' ? '₹25,350' : '₹24,850';
    ctx.fillStyle = p.darkCard;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = p.darkCardBorder;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('TOTAL RECEIVABLES', pad, 58, innerW);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 68px "JetBrains Mono", monospace';
    ctx.fillText(total, pad, 156, innerW);

    ctx.fillStyle = '#86EFAC';
    ctx.font = '700 29px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('18 khatas · +₹3,400 today', pad, 246, innerW);
  } else if (opts.kind === 'voice') {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.green;
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      opts.stage === 'recorded' ? 'VOICE ENTRY CONFIRMED' : 'VOICE PARSER ACTIVE',
      pad,
      56,
      innerW
    );

    ctx.fillStyle = p.ink;
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('“Ravi khata 500 udhaar”', pad, 120, innerW);

    fillRoundedRect(ctx, pad, 158, innerW, 96, 20, p.surfaceAlt, p.border, 2.5);
    ctx.fillStyle = p.amber;
    ctx.font = '700 31px "JetBrains Mono", monospace';
    ctx.fillText('Ravi Verma · +₹500 Udhaar', pad + 26, 218, innerW - 52);
  } else if (opts.kind === 'cloud') {
    ctx.textAlign = 'left';
    fillRoundedRect(ctx, pad, 46, 94, 94, 24, p.greenBg);
    drawCloudVector(ctx, pad + 47, 94, 1.5, p.green);

    ctx.textAlign = 'left';
    ctx.fillStyle = p.ink;
    ctx.font = '700 38px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Backed up locally', pad + 118, 88, innerW - 118);
    ctx.fillStyle = p.muted;
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Offline · Cloud synced', pad + 118, 132, innerW - 118);

    fillRoundedRect(ctx, pad, 178, innerW, 80, 18, p.surfaceAlt);
    drawCheckVector(ctx, pad + 36, 218, 22, p.green, 3.6);
    ctx.fillStyle = p.green;
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('42 khatas protected', pad + 64, 228, innerW - 80);
  } else {
    const raviBal = opts.stage === 'recorded' ? '₹1,750' : '₹1,250';
    ctx.textAlign = 'left';
    ctx.fillStyle = p.subtle;
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('CUSTOMER KHATA', pad, 56, innerW);

    ctx.fillStyle = p.ink;
    ctx.font = '700 40px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Ravi Verma', pad, 118, 360);
    ctx.fillStyle = p.muted;
    ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Verma Tea & Snacks', pad, 160, 360);

    ctx.textAlign = 'right';
    ctx.fillStyle = p.amber;
    ctx.font = '700 48px "JetBrains Mono", monospace';
    ctx.fillText(raviBal, W - pad, 132, 230);

    ctx.textAlign = 'left';
    ctx.fillStyle = p.border;
    ctx.fillRect(pad, 192, innerW, 2.5);
    ctx.fillStyle = p.muted;
    ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      opts.stage === 'recorded' ? 'Latest: +₹500 Voice entry' : 'Latest: -₹400 Cash paid',
      pad,
      248,
      innerW
    );
  }
}

export function paintHowItWorksPlaque(
  canvas: HTMLCanvasElement,
  opts: { stepIndex: number; side: 'left' | 'right'; isDark: boolean }
): void {
  const W = 768;
  const H = 310;
  const ctx = prepareHiDpiCanvas(canvas, W, H, 2);
  if (!ctx) return;

  const p = getPalette(opts.isDark);
  ctx.fillStyle = p.surface;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  const pad = 38;
  const innerW = W - pad * 2;
  const step = Math.max(0, Math.min(2, opts.stepIndex));

  if (opts.side === 'left') {
    if (step === 0) {
      fillRoundedRect(ctx, pad, 46, 92, 92, 24, p.greenBg);
      drawUserPlusVector(ctx, pad + 46, 92, 1.5, p.green);

      ctx.textAlign = 'left';
      ctx.fillStyle = p.subtle;
      ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('STEP 01 · PROFILE', pad + 114, 78, innerW - 114);
      ctx.fillStyle = p.ink;
      ctx.font = '700 40px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Meena Provisions', pad + 114, 128, innerW - 114);

      fillRoundedRect(ctx, pad, 174, innerW, 84, 18, p.surfaceAlt);
      ctx.fillStyle = p.muted;
      ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Main Bazaar · Opening ₹0', pad + 24, 226, innerW - 48);
    } else if (step === 1) {
      ctx.textAlign = 'left';
      ctx.fillStyle = p.green;
      ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('STEP 02 · NATURAL VOICE', pad, 56, innerW);

      ctx.fillStyle = p.ink;
      ctx.font = '700 35px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('“Meena khata 450 udhaar”', pad, 120, innerW);

      fillRoundedRect(ctx, pad, 160, innerW, 92, 20, p.surfaceAlt, p.border, 2.5);
      drawMicVector(ctx, pad + 40, 206, 1.0, p.green);
      ctx.fillStyle = p.amber;
      ctx.font = '700 29px "JetBrains Mono", monospace';
      ctx.fillText('Meena · +₹450 Udhaar', pad + 78, 216, innerW - 96);
    } else {
      ctx.textAlign = 'left';
      ctx.fillStyle = p.subtle;
      ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('STEP 03 · VERIFIED KHATA', pad, 56, innerW);

      ctx.fillStyle = p.ink;
      ctx.font = '700 38px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Meena Provisions', pad, 118, 380);
      ctx.fillStyle = p.muted;
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('4 verified entries', pad, 158, 380);

      ctx.textAlign = 'right';
      ctx.fillStyle = p.amber;
      ctx.font = '700 46px "JetBrains Mono", monospace';
      ctx.fillText('₹1,850', W - pad, 130, 210);

      ctx.textAlign = 'left';
      ctx.fillStyle = p.border;
      ctx.fillRect(pad, 190, innerW, 2.5);
      drawCheckVector(ctx, pad + 14, 236, 20, p.green, 3.5);
      ctx.fillStyle = p.green;
      ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Audit trail locked & synced', pad + 40, 245, innerW - 40);
    }
  } else {
    if (step === 0) {
      ctx.fillStyle = p.darkCard;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = p.darkCardBorder;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, W - 4, H - 4);

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('DIGITAL KHATA STATUS', pad, 58, innerW);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 48px "Bricolage Grotesque", sans-serif';
      ctx.fillText('Ready in 3 sec', pad, 140, innerW);

      ctx.fillStyle = '#86EFAC';
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Works offline · Auto-backup', pad, 234, innerW);
    } else if (step === 1) {
      ctx.textAlign = 'left';
      ctx.fillStyle = p.subtle;
      ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('ENTRY CONFIRMED · 10:42 AM', pad, 56, innerW);

      fillRoundedRect(ctx, pad, 88, 92, 92, 24, p.amberBg);
      ctx.fillStyle = p.amber;
      ctx.font = '700 38px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('+₹', pad + 46, 146);

      ctx.textAlign = 'left';
      ctx.fillStyle = p.ink;
      ctx.font = '700 36px "Bricolage Grotesque", sans-serif';
      ctx.fillText('Udhaar Saved', pad + 114, 128, 330);
      ctx.fillStyle = p.muted;
      ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Voice · Hinglish', pad + 114, 170, 330);

      ctx.textAlign = 'right';
      ctx.fillStyle = p.amber;
      ctx.font = '700 46px "JetBrains Mono", monospace';
      ctx.fillText('₹450', W - pad, 148, 190);

      ctx.textAlign = 'left';
      ctx.fillStyle = p.green;
      ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Saved to Meena Provisions', pad, 254, innerW);
    } else {
      ctx.fillStyle = p.darkCard;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = p.darkCardBorder;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, W - 4, H - 4);

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('TOTAL RECEIVABLES', pad, 58, innerW);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 66px "JetBrains Mono", monospace';
      ctx.fillText('₹25,300', pad, 154, innerW);

      ctx.fillStyle = '#86EFAC';
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('42 active khatas · Zero loss', pad, 242, innerW);
    }
  }
}

export interface ShowcaseTextureState {
  activeScreen: ShowcaseScreenId;
  customerFilter: 'All' | 'Due' | 'Settled';
  customerSearch: string;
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
  drawAndroidChrome(ctx, W, H, p, '12:05');

  if (state.activeScreen === 'dashboard') {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.subtle;
    ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Thursday · 5 Dec', 42, 136);
    ctx.fillStyle = p.ink;
    ctx.font = '700 42px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Lakshmi Store', 42, 188, 430);

    fillRoundedRect(ctx, W - 200, 136, 158, 54, 16, p.surface, p.border, 2.5);
    ctx.fillStyle = p.ink;
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Audit Log', W - 121, 171);

    fillRoundedRect(ctx, 42, 224, W - 84, 256, 28, p.darkCard, p.darkCardBorder, 2.5);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.74)';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Net Outstanding Receivables', 74, 274);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 62px "JetBrains Mono", monospace';
    ctx.fillText('₹24,850', 74, 348);

    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(74, 380, W - 148, 2);

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Today In', 74, 418);
    ctx.fillText('Today Udhaar', W / 2 + 20, 418);

    ctx.fillStyle = '#86EFAC';
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.fillText('+₹3,400', 74, 456);

    ctx.fillStyle = '#FCD34D';
    ctx.fillText('₹1,950', W / 2 + 20, 456);

    fillRoundedRect(ctx, 42, 510, (W - 104) / 2, 92, 22, state.isDark ? '#198754' : '#146C43');
    drawMicVector(ctx, 98, 556, 0.85, '#FFFFFF');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 29px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Voice Entry', 128, 566);

    fillRoundedRect(ctx, W / 2 + 10, 510, (W - 104) / 2, 92, 22, p.surface, p.border, 2.5);
    ctx.fillStyle = p.ink;
    ctx.textAlign = 'center';
    ctx.fillText('+ Manual Entry', W / 2 + 10 + (W - 104) / 4, 566);

    ctx.textAlign = 'left';
    ctx.fillStyle = p.ink;
    ctx.font = '700 31px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Due today', 42, 660);
    ctx.textAlign = 'right';
    ctx.fillStyle = p.green;
    ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('View all', W - 42, 660);

    fillRoundedRect(ctx, 42, 688, W - 84, 540, 26, p.surface, p.border, 2.5);
    const list = INITIAL_CUSTOMERS.slice(0, 3);
    list.forEach((c, i) => {
      const y = 740 + i * 172;
      ctx.textAlign = 'left';
      ctx.fillStyle = p.ink;
      ctx.font = '700 33px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(c.name, 74, y + 22);
      ctx.fillStyle = p.subtle;
      ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(c.shop, 74, y + 66);

      ctx.textAlign = 'right';
      ctx.fillStyle = p.amber;
      ctx.font = '700 34px "JetBrains Mono", monospace';
      ctx.fillText(`₹${c.balanceDue.toLocaleString('en-IN')}`, W - 74, y + 40);

      if (i < list.length - 1) {
        ctx.fillStyle = p.border;
        ctx.fillRect(74, y + 114, W - 148, 2);
      }
    });

    ctx.textAlign = 'left';
    ctx.fillStyle = p.subtle;
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('42 active khatas', 42, H - 94);
    ctx.textAlign = 'right';
    ctx.fillText('Synced locally & cloud', W - 42, H - 94);
  } else if (state.activeScreen === 'customers') {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.ink;
    ctx.font = '700 42px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Customers', 42, 156);

    fillRoundedRect(ctx, 42, 192, W - 84, 84, 20, p.surface, p.border, 2.5);
    ctx.fillStyle = state.customerSearch ? p.ink : p.subtle;
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(state.customerSearch || 'Search name or shop...', 72, 243);

    fillRoundedRect(ctx, 42, 300, W - 84, 78, 18, p.surfaceAlt);
    const tabs: Array<'All' | 'Due' | 'Settled'> = ['All', 'Due', 'Settled'];
    const tw = (W - 104) / 3;
    tabs.forEach((tab, idx) => {
      const tx = 52 + idx * tw;
      if (state.customerFilter === tab) {
        fillRoundedRect(ctx, tx, 308, tw, 62, 14, p.surface);
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = state.customerFilter === tab ? p.ink : p.muted;
      ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tab, tx + tw / 2, 349);
    });

    const filtered = INITIAL_CUSTOMERS.filter((c) => {
      const mStatus = state.customerFilter === 'All' || c.status === state.customerFilter;
      const q = state.customerSearch.trim().toLowerCase();
      const mSearch = !q || c.name.toLowerCase().includes(q) || c.shop.toLowerCase().includes(q);
      return mStatus && mSearch;
    });

    fillRoundedRect(ctx, 42, 408, W - 84, 980, 26, p.surface, p.border, 2.5);
    if (filtered.length === 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = p.subtle;
      ctx.font = '600 29px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('No matching customers found.', W / 2, 580);
    } else {
      filtered.forEach((c, i) => {
        const y = 462 + i * 182;
        ctx.textAlign = 'left';
        ctx.fillStyle = p.ink;
        ctx.font = '700 33px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(c.name, 74, y + 22);
        ctx.fillStyle = p.subtle;
        ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(`${c.shop} · ${c.lastActivity}`, 74, y + 66, 380);

        ctx.textAlign = 'right';
        ctx.fillStyle = c.status === 'Due' ? p.amber : p.green;
        ctx.font = '700 34px "JetBrains Mono", monospace';
        ctx.fillText(`₹${c.balanceDue.toLocaleString('en-IN')}`, W - 74, y + 24);

        ctx.fillStyle = p.subtle;
        ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(c.status, W - 74, y + 66);

        if (i < filtered.length - 1) {
          ctx.fillStyle = p.border;
          ctx.fillRect(74, y + 116, W - 148, 2);
        }
      });
    }
  } else if (state.activeScreen === 'khata') {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.subtle;
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Customer Khata', 42, 138);
    ctx.fillStyle = p.ink;
    ctx.font = '700 42px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Ravi Verma', 42, 190);
    ctx.fillStyle = p.subtle;
    ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Verma Tea & Snacks', 42, 232);

    ctx.fillStyle = p.border;
    ctx.fillRect(42, 260, W - 84, 2.5);

    fillRoundedRect(ctx, 42, 290, W - 84, 166, 24, p.amberBg);
    ctx.fillStyle = p.amber;
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Balance Due', 72, 338);
    ctx.font = '700 50px "JetBrains Mono", monospace';
    ctx.fillText('₹1,750', 72, 404);

    fillRoundedRect(ctx, W - 304, 332, 234, 74, 18, state.isDark ? '#F2F1EB' : '#181A17');
    ctx.fillStyle = state.isDark ? '#181A17' : '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Record Payment', W - 187, 378);

    const entries = [
      {
        title: 'Udhaar · Voice',
        amt: '+₹500',
        note: '“Ravi khata mein 500 udhaar”',
        time: 'Today, 11:24 AM · Bal: ₹1,750',
        color: p.amber,
      },
      {
        title: 'Payment · Manual',
        amt: '-₹400',
        note: 'Morning cash payment',
        time: 'Yesterday, 09:10 AM · Bal: ₹1,250',
        color: p.green,
      },
      {
        title: 'Udhaar · Manual',
        amt: '+₹1,650',
        note: 'Sugar 10kg & tea cartons',
        time: '2 Dec, 04:35 PM · Bal: ₹1,650',
        color: p.amber,
      },
    ];

    entries.forEach((e, idx) => {
      const y = 492 + idx * 256;
      fillRoundedRect(ctx, 42, y, W - 84, 226, 24, p.surface, p.border, 2.5);
      ctx.textAlign = 'left';
      ctx.fillStyle = e.color;
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(e.title, 72, y + 52);

      ctx.textAlign = 'right';
      ctx.font = '700 35px "JetBrains Mono", monospace';
      ctx.fillText(e.amt, W - 72, y + 52);

      ctx.textAlign = 'left';
      ctx.fillStyle = p.muted;
      ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(e.note, 72, y + 114, W - 144);

      ctx.fillStyle = p.subtle;
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(e.time, 72, y + 174, W - 144);
    });
  } else if (state.activeScreen === 'add-tx') {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.subtle;
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('New Entry · Anitha Rao', 42, 140);
    ctx.fillStyle = p.ink;
    ctx.font = '700 42px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Add Transaction', 42, 194);

    fillRoundedRect(ctx, 42, 236, W - 84, 92, 22, p.surfaceAlt);
    const halfW = (W - 108) / 2;
    if (state.txType === 'udhaar') {
      fillRoundedRect(ctx, 54, 246, halfW, 72, 16, p.surface);
    } else {
      fillRoundedRect(ctx, 54 + halfW, 246, halfW, 72, 16, p.surface);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = state.txType === 'udhaar' ? p.amber : p.muted;
    ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('↗ Udhaar Given', 54 + halfW / 2, 292);

    ctx.fillStyle = state.txType === 'payment' ? p.green : p.muted;
    ctx.fillText('↙ Payment In', 54 + halfW * 1.5, 292);

    fillRoundedRect(ctx, 42, 364, W - 84, 192, 26, p.surface, p.border, 2.5);
    ctx.textAlign = 'left';
    ctx.fillStyle = p.subtle;
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Amount (INR)', 74, 414);
    ctx.fillStyle = p.ink;
    ctx.font = '700 68px "JetBrains Mono", monospace';
    ctx.fillText(`₹ ${state.txAmount || '0'}`, 74, 502);

    const presets = ['+₹100', '+₹250', '+₹500', '+₹1000'];
    const pw = (W - 120) / 4;
    presets.forEach((label, idx) => {
      const px = 42 + idx * (pw + 12);
      fillRoundedRect(ctx, px, 588, pw, 76, 18, p.surface, p.border, 2.5);
      ctx.textAlign = 'center';
      ctx.fillStyle = p.muted;
      ctx.font = '700 26px "JetBrains Mono", monospace';
      ctx.fillText(label, px + pw / 2, 636);
    });

    fillRoundedRect(ctx, 42, 700, W - 84, 164, 26, p.surface, p.border, 2.5);
    ctx.textAlign = 'left';
    ctx.fillStyle = p.subtle;
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Item or note (optional)', 74, 750);
    ctx.fillStyle = p.ink;
    ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(state.txNote || 'Groceries', 74, 812);

    fillRoundedRect(ctx, 42, H - 216, W - 84, 108, 26, state.isDark ? '#198754' : '#146C43');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 31px "Plus Jakarta Sans", sans-serif';
    const saveText = state.txSaved
      ? `Saved ₹${state.txAmount || '0'} ${state.txType === 'udhaar' ? 'Udhaar' : 'Payment'}`
      : `Save ${state.txType === 'udhaar' ? 'Udhaar' : 'Payment'} Entry`;
    ctx.fillText(saveText, W / 2, H - 150);
  } else if (state.activeScreen === 'voice') {
    const samples = [
      {
        spoken: '“Ravi ki khata mein 500 udhaar”',
        parsed: 'Parsed: Ravi Verma · ₹500 Udhaar',
      },
      {
        spoken: '“Anitha paid 1,200 rupees today.”',
        parsed: 'Parsed: Anitha Rao · ₹1,200 Payment',
      },
      {
        spoken: '“రవి ఖాతాలో 500 ఉదార్ జమ”',
        parsed: 'Parsed: Ravi Verma · ₹500 Udhaar',
      },
    ];
    const ex = samples[state.voiceExampleIdx % samples.length];

    ctx.textAlign = 'left';
    ctx.fillStyle = p.green;
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Multilingual Voice Assistant', 42, 140);
    ctx.fillStyle = p.ink;
    ctx.font = '700 42px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Speak naturally', 42, 194);

    fillRoundedRect(ctx, 42, 246, W - 84, 536, 30, p.surface, p.border, 2.5);
    ctx.beginPath();
    ctx.arc(W / 2, 378, 78, 0, Math.PI * 2);
    ctx.fillStyle = state.isDark ? '#198754' : '#146C43';
    ctx.fill();
    drawMicVector(ctx, W / 2, 378, 1.95, '#FFFFFF');

    const bars = [22, 42, 60, 36, 68, 46, 56, 30, 48, 26];
    bars.forEach((h, i) => {
      const bh = state.voiceActive ? h : 20;
      fillRoundedRect(ctx, W / 2 - 110 + i * 22, 508 - bh / 2, 11, bh, 5.5, p.green);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = p.ink;
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(ex.spoken, W / 2, 610, W - 128);
    ctx.fillStyle = p.green;
    ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(ex.parsed, W / 2, 672, W - 128);

    const labels = ['Hindi / Hinglish sample', 'English sample', 'Telugu sample'];
    labels.forEach((lbl, idx) => {
      const y = 836 + idx * 128;
      const active = state.voiceExampleIdx === idx;
      fillRoundedRect(
        ctx,
        42,
        y,
        W - 84,
        102,
        24,
        active ? p.greenBg : p.surface,
        active ? p.green : p.border,
        2.8
      );
      ctx.textAlign = 'left';
      ctx.fillStyle = active ? p.green : p.ink;
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(lbl, 74, y + 61);

      ctx.textAlign = 'right';
      ctx.fillText('Test', W - 74, y + 61);
    });
  } else {
    ctx.textAlign = 'left';
    ctx.fillStyle = p.ink;
    ctx.font = '700 42px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Transaction History', 42, 156);
    ctx.textAlign = 'right';
    ctx.fillStyle = p.subtle;
    ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Audit active', W - 42, 156);

    INITIAL_TRANSACTIONS.slice(0, 3).forEach((tx, idx) => {
      const y = 216 + idx * 316;
      fillRoundedRect(ctx, 42, y, W - 84, 282, 26, p.surface, p.border, 2.5);
      ctx.textAlign = 'left';
      ctx.fillStyle = p.ink;
      ctx.font = '700 33px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tx.customerName, 74, y + 58);

      ctx.textAlign = 'right';
      ctx.fillStyle = tx.type === 'payment' ? p.green : p.amber;
      ctx.font = '700 35px "JetBrains Mono", monospace';
      ctx.fillText(
        `${tx.type === 'payment' ? '+' : '-'}₹${tx.amount.toLocaleString('en-IN')}`,
        W - 74,
        y + 58
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = p.muted;
      ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tx.note, 74, y + 116, W - 148);

      ctx.fillStyle = p.subtle;
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${tx.time} · ${tx.entryMethod}`, 74, y + 170);

      ctx.textAlign = 'right';
      ctx.fillText(tx.syncState, W - 74, y + 170);

      if (tx.correctedNote) {
        ctx.fillStyle = p.border;
        ctx.fillRect(74, y + 198, W - 148, 2);
        drawPencilVector(ctx, 88, y + 236, 20, p.green);
        ctx.textAlign = 'left';
        ctx.fillStyle = p.green;
        ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(tx.correctedNote, 114, y + 245, W - 188);
      }
    });
  }
}

export function paintHowItWorksScreen(
  canvas: HTMLCanvasElement,
  opts: { stepIndex: number; isDark: boolean }
): void {
  const W = 768;
  const H = 1580;
  const ctx = prepareHiDpiCanvas(canvas, W, H, 2);
  if (!ctx) return;

  const p = getPalette(opts.isDark);
  drawAndroidChrome(ctx, W, H, p, '10:42');

  const step = Math.max(0, Math.min(2, opts.stepIndex));

  ctx.textAlign = 'left';
  ctx.fillStyle = p.green;
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText(`STEP 0${step + 1}`, 44, 150);

  const titles = ['Add customers.', 'Record entries.', 'Stay in control.'];
  ctx.fillStyle = p.ink;
  ctx.font = '700 48px "Bricolage Grotesque", sans-serif';
  ctx.fillText(titles[step], 44, 212);

  if (step === 0) {
    fillRoundedRect(ctx, 42, 272, W - 84, 468, 28, p.surface, p.border, 2.5);
    ctx.fillStyle = p.subtle;
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('NEW CUSTOMER KHATA', 76, 330);

    ctx.fillStyle = p.ink;
    ctx.font = '700 44px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Meena Provisions', 76, 404);
    ctx.fillStyle = p.muted;
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Main Bazaar · +91 98491 44012', 76, 458, W - 152);

    fillRoundedRect(ctx, 76, 514, W - 152, 162, 22, p.greenBg);
    ctx.fillStyle = p.green;
    ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Opening Balance', 108, 568);
    ctx.font = '700 46px "JetBrains Mono", monospace';
    ctx.fillText('₹0 · Ready', 108, 634);
  } else if (step === 1) {
    fillRoundedRect(ctx, 42, 272, W - 84, 560, 28, p.surface, p.green, 3);
    ctx.beginPath();
    ctx.arc(W / 2, 412, 74, 0, Math.PI * 2);
    ctx.fillStyle = opts.isDark ? '#198754' : '#146C43';
    ctx.fill();
    drawMicVector(ctx, W / 2, 412, 1.85, '#FFFFFF');

    ctx.textAlign = 'center';
    ctx.fillStyle = p.ink;
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('“Meena khata 450 udhaar”', W / 2, 560, W - 130);

    fillRoundedRect(ctx, 76, 622, W - 152, 146, 22, p.amberBg);
    ctx.fillStyle = p.amber;
    ctx.font = '700 38px "JetBrains Mono", monospace';
    ctx.fillText('+₹450 Udhaar', W / 2, 708);
  } else {
    fillRoundedRect(ctx, 42, 272, W - 84, 266, 28, p.darkCard, p.darkCardBorder, 2.5);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.74)';
    ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Meena Provisions · Due', 76, 330);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 68px "JetBrains Mono", monospace';
    ctx.fillText('₹1,850', 76, 418);
    ctx.fillStyle = '#86EFAC';
    ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('4 verified entries · Audit active', 76, 482);

    fillRoundedRect(ctx, 42, 574, W - 84, 460, 28, p.surface, p.border, 2.5);
    const lines = [
      ['Today · 10:42 AM', '+₹450', p.amber],
      ['02 Dec · Cash', '-₹600', p.green],
      ['29 Nov · Stock', '+₹2,000', p.amber],
    ];
    lines.forEach(([label, val, col], idx) => {
      const y = 668 + idx * 130;
      ctx.textAlign = 'left';
      ctx.fillStyle = p.ink;
      ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(label, 76, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = col;
      ctx.font = '700 34px "JetBrains Mono", monospace';
      ctx.fillText(val, W - 76, y);
    });
  }
}

export function paintOfflineScreen(
  canvas: HTMLCanvasElement,
  opts: {
    isOffline: boolean;
    records: Array<{ customer: string; amount: string; type: string; status: string }>;
    isDark: boolean;
  }
): void {
  const W = 768;
  const H = 1580;
  const ctx = prepareHiDpiCanvas(canvas, W, H, 2);
  if (!ctx) return;

  const p = getPalette(opts.isDark);
  drawAndroidChrome(ctx, W, H, p, '11:28', opts.isOffline);

  fillRoundedRect(
    ctx,
    40,
    114,
    W - 80,
    190,
    26,
    opts.isOffline ? p.amberBg : p.greenBg,
    opts.isOffline ? p.amber : p.green,
    2.8
  );
  ctx.textAlign = 'left';
  ctx.fillStyle = opts.isOffline ? p.amber : p.green;
  ctx.font = '700 34px "Bricolage Grotesque", sans-serif';
  ctx.fillText(
    opts.isOffline ? 'Offline · Local Vault Active' : 'Online · Cloud Synced',
    72,
    182,
    W - 144
  );
  ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    opts.isOffline
      ? 'Stored safely on phone flash'
      : 'All queued entries encrypted',
    72,
    240,
    W - 144
  );

  // 3 Spacious High-Contrast Ledger Queue Cards
  const list = opts.records.slice(0, 3);
  list.forEach((rec, idx) => {
    const y = 344 + idx * 308;
    const pending = rec.status === 'Pending local save';
    fillRoundedRect(ctx, 40, y, W - 80, 274, 26, p.surface, p.border, 2.5);

    ctx.textAlign = 'left';
    ctx.fillStyle = p.ink;
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(rec.customer, 72, y + 66, 380);

    ctx.textAlign = 'right';
    ctx.fillStyle = p.ink;
    ctx.font = '700 38px "JetBrains Mono", monospace';
    ctx.fillText(rec.amount, W - 72, y + 66);

    ctx.textAlign = 'left';
    ctx.fillStyle = p.subtle;
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${rec.type} entry`, 72, y + 124);

    fillRoundedRect(
      ctx,
      72,
      y + 162,
      W - 144,
      72,
      16,
      pending ? p.amberBg : p.greenBg
    );
    if (pending) {
      drawClockVector(ctx, 108, y + 198, 13, p.amber);
    } else {
      drawCheckVector(ctx, 108, y + 198, 22, p.green, 3.4);
    }
    ctx.fillStyle = pending ? p.amber : p.green;
    ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      pending ? 'Saved locally · Queued' : 'Encrypted & synced',
      138,
      y + 207,
      W - 220
    );
  });
}

export function paintFinalScreen(
  canvas: HTMLCanvasElement,
  opts: { isDark: boolean }
): void {
  const W = 768;
  const H = 1580;
  const ctx = prepareHiDpiCanvas(canvas, W, H, 2);
  if (!ctx) return;

  const p = getPalette(opts.isDark);
  drawAndroidChrome(ctx, W, H, p, '08:15');

  ctx.textAlign = 'left';
  ctx.fillStyle = p.green;
  ctx.font = '700 27px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DAILY SUMMARY', 44, 148);

  ctx.fillStyle = p.ink;
  ctx.font = '700 46px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Evening Shop Close', 44, 210);

  fillRoundedRect(ctx, 40, 256, W - 80, 310, 28, p.darkCard, p.darkCardBorder, 2.5);
  ctx.fillStyle = 'rgba(255,255,255,0.74)';
  ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Collected Today', 74, 316);
  ctx.fillStyle = '#86EFAC';
  ctx.font = '700 68px "JetBrains Mono", monospace';
  ctx.fillText('+₹12,450', 74, 404);
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('14 khatas updated · Backed up', 74, 488, W - 148);

  fillRoundedRect(ctx, 40, 608, W - 80, 560, 28, p.surface, p.border, 2.5);
  const summaryRows = [
    ['Voice entries', '11 saved', p.green],
    ['Manual entries', '6 saved', p.ink],
    ['Settled today', '4 cleared', p.green],
    ['Cloud backup', 'Encrypted', p.green],
  ];
  summaryRows.forEach(([k, v, col], idx) => {
    const y = 710 + idx * 124;
    ctx.textAlign = 'left';
    ctx.fillStyle = p.muted;
    ctx.font = '600 29px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(k, 74, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = col;
    ctx.font = '700 30px "JetBrains Mono", monospace';
    ctx.fillText(v, W - 74, y);
  });
}
