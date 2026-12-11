export interface CustomerRecord {
  id: string;
  name: string;
  shop: string;
  phone: string;
  balanceDue: number;
  lastActivity: string;
  status: 'Due' | 'Settled';
}

export interface LedgerEntry {
  id: string;
  customerName: string;
  type: 'udhaar' | 'payment';
  amount: number;
  note: string;
  time: string;
  entryMethod: 'Voice' | 'Manual';
  syncState: 'Sample preview' | 'Saved in preview';
  correctedNote?: string;
}

export interface LanguageSample {
  id: 'en' | 'te' | 'hi';
  label: string;
  nativeName: string;
  regionHint: string;
  userPrompt: string;
  simpbookReply: string;
  parsedCustomer: string;
  parsedAmount: number;
  parsedType: 'Udhaar Given' | 'Payment Received';
  parsedBalanceAfter: number;
  parsedNote: string;
  paymentPrompt: string;
  paymentReply: string;
  paymentCustomer: string;
  paymentAmount: number;
  paymentBalanceAfter: number;
}

export interface WeeklyInsightBar {
  day: string;
  collected: number;
  udhaar: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const GENERATED_IMAGES = {
  merchantCounter: '/src/assets/images/simpbook_merchant_counter_1796515227957.jpg',
  ledgerStillLife: '/src/assets/images/simpbook_ledger_still_life_1796515228113.jpg',
  marketShop: '/src/assets/images/simpbook_market_shop_1796515229081.jpg',
};

export const INITIAL_CUSTOMERS: CustomerRecord[] = [
  {
    id: 'ravi',
    name: 'Ravi Verma',
    shop: 'Verma Tea & Snacks',
    phone: '+91 90000 00001',
    balanceDue: 1250,
    lastActivity: 'Today, 10:15 AM',
    status: 'Due',
  },
  {
    id: 'anitha',
    name: 'Anitha Rao',
    shop: 'Sri Sai Provisions',
    phone: '+91 90000 00002',
    balanceDue: 4200,
    lastActivity: 'Today, 09:40 AM',
    status: 'Due',
  },
  {
    id: 'priya',
    name: 'Priya Hardware',
    shop: 'Balaji Nagar',
    phone: '+91 90000 00003',
    balanceDue: 850,
    lastActivity: 'Today, 11:18 AM',
    status: 'Due',
  },
  {
    id: 'suresh',
    name: 'Suresh Textiles',
    shop: 'Main Market Road',
    phone: '+91 90000 00004',
    balanceDue: 0,
    lastActivity: '2 days ago',
    status: 'Settled',
  },
  {
    id: 'kiran',
    name: 'Kiran Dairy',
    shop: 'Station Colony',
    phone: '+91 90000 00005',
    balanceDue: 2150,
    lastActivity: 'Yesterday',
    status: 'Due',
  },
];

export const INITIAL_TRANSACTIONS: LedgerEntry[] = [
  {
    id: 'tx-101',
    customerName: 'Priya Hardware',
    type: 'payment',
    amount: 1200,
    note: 'UPI settlement',
    time: '11:18 AM',
    entryMethod: 'Manual',
    syncState: 'Sample preview',
  },
  {
    id: 'tx-102',
    customerName: 'Anitha Rao',
    type: 'udhaar',
    amount: 1450,
    note: 'Rice 25kg bag',
    time: '09:40 AM',
    entryMethod: 'Voice',
    syncState: 'Sample preview',
  },
  {
    id: 'tx-103',
    customerName: 'Ravi Verma',
    type: 'payment',
    amount: 400,
    note: 'Morning cash payment',
    time: 'Yesterday',
    entryMethod: 'Voice',
    syncState: 'Sample preview',
    correctedNote: 'Updated from ₹350 to ₹400 on verification',
  },
  {
    id: 'tx-104',
    customerName: 'Kiran Dairy',
    type: 'udhaar',
    amount: 650,
    note: 'Milk crates credit',
    time: 'Yesterday',
    entryMethod: 'Manual',
    syncState: 'Sample preview',
  },
  {
    id: 'tx-105',
    customerName: 'Suresh Textiles',
    type: 'payment',
    amount: 1800,
    note: 'Final balance settled in cash',
    time: '2 days ago',
    entryMethod: 'Manual',
    syncState: 'Sample preview',
  },
  {
    id: 'tx-106',
    customerName: 'Ravi Verma',
    type: 'udhaar',
    amount: 1650,
    note: 'Sugar 10kg & tea cartons',
    time: '2 Dec',
    entryMethod: 'Manual',
    syncState: 'Sample preview',
  },
  {
    id: 'tx-107',
    customerName: 'Anitha Rao',
    type: 'payment',
    amount: 1000,
    note: 'UPI payment received',
    time: '2 Dec',
    entryMethod: 'Manual',
    syncState: 'Sample preview',
  },
  {
    id: 'tx-108',
    customerName: 'Priya Hardware',
    type: 'udhaar',
    amount: 2050,
    note: 'Hardware fasteners & paint',
    time: '1 Dec',
    entryMethod: 'Manual',
    syncState: 'Sample preview',
  },
  {
    id: 'tx-109',
    customerName: 'Kiran Dairy',
    type: 'udhaar',
    amount: 1500,
    note: 'Curd & butter stock',
    time: '30 Nov',
    entryMethod: 'Manual',
    syncState: 'Sample preview',
  },
  {
    id: 'tx-110',
    customerName: 'Anitha Rao',
    type: 'udhaar',
    amount: 3750,
    note: 'Cooking oil 15L tin',
    time: '29 Nov',
    entryMethod: 'Voice',
    syncState: 'Sample preview',
  },
  {
    id: 'tx-111',
    customerName: 'Suresh Textiles',
    type: 'udhaar',
    amount: 1800,
    note: 'Cotton fabric bundles',
    time: '28 Nov',
    entryMethod: 'Manual',
    syncState: 'Sample preview',
  },
];

// All three languages demonstrate the exact same transaction for direct side-by-side comparison.
export const LANGUAGE_SAMPLES: LanguageSample[] = [
  {
    id: 'en',
    label: 'English',
    nativeName: 'English',
    regionHint: 'Clear everyday speech & Indian accents',
    userPrompt: 'Add 500 rupees udhaar to Ravi Verma’s account.',
    simpbookReply: 'Added ₹500 udhaar to Ravi Verma’s khata. Updated balance is ₹1,750.',
    parsedCustomer: 'Ravi Verma',
    parsedAmount: 500,
    parsedType: 'Udhaar Given',
    parsedBalanceAfter: 1750,
    parsedNote: 'English voice entry',
    paymentPrompt: 'Received 1,200 rupees payment from Anitha Rao.',
    paymentReply: 'Recorded ₹1,200 payment from Anitha Rao. Remaining due is ₹3,000.',
    paymentCustomer: 'Anitha Rao',
    paymentAmount: 1200,
    paymentBalanceAfter: 3000,
  },
  {
    id: 'te',
    label: 'Telugu',
    nativeName: 'తెలుగు',
    regionHint: 'Natural spoken Telugu & mixed Tenglish',
    userPrompt: 'రవి ఖాతాలో 500 రూపాయలు బాకీ రాయండి.',
    simpbookReply: 'రవి ఖాతాలో ₹500 బాకీ నమోదు చేయబడింది. మొత్తం బాకీ ₹1,750.',
    parsedCustomer: 'Ravi Verma',
    parsedAmount: 500,
    parsedType: 'Udhaar Given',
    parsedBalanceAfter: 1750,
    parsedNote: 'తెలుగు వాయిస్ ఎంట్రీ',
    paymentPrompt: 'అనిత రావు ఖాతాలో 1,200 రూపాయలు చెల్లింపు వచ్చింది.',
    paymentReply: 'అనిత రావు నుండి ₹1,200 చెల్లింపు నమోదు చేయబడింది. మిగిలిన బాకీ ₹3,000.',
    paymentCustomer: 'Anitha Rao',
    paymentAmount: 1200,
    paymentBalanceAfter: 3000,
  },
  {
    id: 'hi',
    label: 'Hindi',
    nativeName: 'हिन्दी',
    regionHint: 'Spoken Hindi & conversational Hinglish',
    userPrompt: 'रवि के खाते में 500 रुपये उधार जोड़ दो।',
    simpbookReply: '₹500 उधार रवि के खाते में जोड़ दिया गया है। नया बकाया ₹1,750।',
    parsedCustomer: 'Ravi Verma',
    parsedAmount: 500,
    parsedType: 'Udhaar Given',
    parsedBalanceAfter: 1750,
    parsedNote: 'हिन्दी वॉइस एंट्री',
    paymentPrompt: 'अनीता राव से 1,200 रुपये पेमेंट मिल गया।',
    paymentReply: 'अनीता राव का ₹1,200 पेमेंट दर्ज हो गया है। शेष बकाया ₹3,000।',
    paymentCustomer: 'Anitha Rao',
    paymentAmount: 1200,
    paymentBalanceAfter: 3000,
  },
];

export const WEEKLY_INSIGHTS_DATA: WeeklyInsightBar[] = [
  { day: 'Mon', collected: 2800, udhaar: 1900 },
  { day: 'Tue', collected: 3250, udhaar: 2100 },
  { day: 'Wed', collected: 2600, udhaar: 2450 },
  { day: 'Thu', collected: 4100, udhaar: 1750 },
  { day: 'Fri', collected: 3850, udhaar: 2300 },
  { day: 'Sat', collected: 4650, udhaar: 2650 },
  { day: 'Today', collected: 3400, udhaar: 1950 },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does Simpbook understand mixed languages like Hinglish or Tenglish?',
    answer:
      'Yes. Local merchants rarely speak textbook sentences during a busy rush. Simpbook is designed for natural counter speech such as "Ravi ke khate mein 500 rupaye udhaar add karo" or "Anitha account lo 300 payment vachindi".',
  },
  {
    question: 'Can I use Simpbook when my shop has weak or no mobile data?',
    answer:
      'Simpbook is being built around an offline-first workflow so merchants can record customer khatas and manual entries on their Android phone during weak connectivity, and sync pending updates once internet access returns.',
  },
  {
    question: 'What happens if I enter a wrong amount by mistake?',
    answer:
      'You can edit or correct any transaction directly from the customer khata. Simpbook updates the customer balance immediately while keeping a clear correction log so your books remain transparent.',
  },
  {
    question: 'Is Simpbook currently available on Google Play Store?',
    answer:
      'Not yet. Simpbook for Android is currently being prepared for its direct Version 1 launch. You can explore the interactive sample-data preview on this website while we finalize the release.',
  },
  {
    question: 'Can I still type transactions manually if the shop is noisy?',
    answer:
      'Yes. Voice and manual entry work side by side. You can switch between speaking and tapping a clean numeric keypad at any moment without losing context.',
  },
];
