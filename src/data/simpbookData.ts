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
  syncState: 'Synced' | 'Saved locally';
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
  parsedNote: string;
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
    phone: '+91 98490 21408',
    balanceDue: 1250,
    lastActivity: 'Today, 10:15 AM',
    status: 'Due',
  },
  {
    id: 'anitha',
    name: 'Anitha Rao',
    shop: 'Sri Sai Provisions',
    phone: '+91 98482 77130',
    balanceDue: 4200,
    lastActivity: 'Today, 09:40 AM',
    status: 'Due',
  },
  {
    id: 'priya',
    name: 'Priya Hardware',
    shop: 'Balaji Nagar',
    phone: '+91 99124 55019',
    balanceDue: 850,
    lastActivity: 'Yesterday',
    status: 'Due',
  },
  {
    id: 'suresh',
    name: 'Suresh Textiles',
    shop: 'Main Market Road',
    phone: '+91 97011 88402',
    balanceDue: 0,
    lastActivity: '2 days ago',
    status: 'Settled',
  },
  {
    id: 'kiran',
    name: 'Kiran Dairy',
    shop: 'Station Colony',
    phone: '+91 94401 32910',
    balanceDue: 2150,
    lastActivity: '3 days ago',
    status: 'Due',
  },
];

export const INITIAL_TRANSACTIONS: LedgerEntry[] = [
  {
    id: 'tx-101',
    customerName: 'Priya Hardware',
    type: 'payment',
    amount: 1200,
    note: 'UPI cash settlement',
    time: '11:18 AM',
    entryMethod: 'Manual',
    syncState: 'Synced',
  },
  {
    id: 'tx-102',
    customerName: 'Anitha Rao',
    type: 'udhaar',
    amount: 1450,
    note: '25kg rice bag & oil',
    time: '09:40 AM',
    entryMethod: 'Voice',
    syncState: 'Synced',
  },
  {
    id: 'tx-103',
    customerName: 'Ravi Verma',
    type: 'payment',
    amount: 400,
    note: 'Morning cash payment',
    time: 'Yesterday',
    entryMethod: 'Voice',
    syncState: 'Synced',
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
    syncState: 'Synced',
  },
];

export const LANGUAGE_SAMPLES: LanguageSample[] = [
  {
    id: 'en',
    label: 'English',
    nativeName: 'English',
    regionHint: 'Clear everyday speech & Indian accents',
    userPrompt: 'Add 650 rupees credit to Anitha Rao for groceries.',
    simpbookReply: 'Added ₹650 udhaar to Anitha Rao’s khata. Updated balance is ₹4,850.',
    parsedCustomer: 'Anitha Rao',
    parsedAmount: 650,
    parsedType: 'Udhaar Given',
    parsedNote: 'Groceries · Voice entry',
  },
  {
    id: 'te',
    label: 'Telugu',
    nativeName: 'తెలుగు',
    regionHint: 'Natural spoken Telugu & mixed Tenglish',
    userPrompt: 'రవి ఖాతాలో 500 రూపాయలు ఉదార్ జమ చేయండి.',
    simpbookReply: 'రవి ఖాతాలో ₹500 ఉదార్ నమోదు చేయబడింది. మొత్తం బాకీ ₹1,750.',
    parsedCustomer: 'Ravi Verma',
    parsedAmount: 500,
    parsedType: 'Udhaar Given',
    parsedNote: 'తెలుగు వాయిస్ ఎంట్రీ',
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
    parsedNote: 'हिन्दी वॉइस एंट्री',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does Simpbook understand mixed languages like Hinglish or Tenglish?',
    answer:
      'Yes. Local merchants rarely speak textbook sentences during a busy rush. Simpbook is designed for natural counter speech such as "Ravi ki khata mein 500 rupaye udhaar add karo" or "Anitha account lo 300 payment vachindi".',
  },
  {
    question: 'Can I use Simpbook when my shop has weak or no mobile data?',
    answer:
      'Yes. Every customer khata and new manual transaction is stored locally on your Android phone first. When internet connectivity returns, pending updates sync automatically to your encrypted cloud backup.',
  },
  {
    question: 'What happens if I enter a wrong amount by mistake?',
    answer:
      'You can edit or correct any transaction directly from the customer khata. Simpbook updates the customer balance immediately while keeping a clear correction log so your books remain transparent.',
  },
  {
    question: 'Is Simpbook currently available on Google Play Store?',
    answer:
      'Simpbook for Android is currently in Early Access testing with local shopkeepers. You can explore the interactive web preview right here on this page and join the Early Access list to receive your beta invite.',
  },
  {
    question: 'Can I still type transactions manually if the shop is noisy?',
    answer:
      'Yes. Voice and manual entry work side by side. You can switch between speaking and tapping a clean numeric keypad at any moment without losing context.',
  },
];
