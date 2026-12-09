export type GuidePageKey =
  | 'landing'
  | 'workspace'
  | 'buyers'
  | 'nexus'
  | 'intelligence'
  | 'pitchdeck'
  | 'audit'
  | 'docs'
  | 'data'
  | 'security';

export interface GuideStepSpec {
  selector?: string;
  workspaceStep?: 1 | 2 | 3 | 4 | 5;
  badgeBn: string;
  badgeEn: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  side?: 'top' | 'bottom' | 'left' | 'right';
}

export function resolveGuideKey(pathname: string): GuidePageKey | null {
  if (pathname === '/') return 'landing';
  if (pathname === '/app' || pathname === '/dealroom') return 'workspace';
  if (pathname === '/buyers' || pathname === '/catalog') return 'buyers';
  if (pathname === '/nexus') return 'nexus';
  if (pathname === '/intelligence') return 'intelligence';
  if (pathname === '/pitch-deck' || pathname === '/pitchdeck') return 'pitchdeck';
  if (pathname === '/audit') return 'audit';
  if (pathname === '/docs' || pathname === '/docs/guide') return 'docs';
  if (pathname === '/data') return 'data';
  if (pathname === '/security') return 'security';
  return null;
}

export const PAGE_GUIDES: Record<GuidePageKey, GuideStepSpec[]> = {
  landing: [
    {
      badgeBn: 'স্বাগতম',
      badgeEn: 'Welcome',
      titleBn: 'এক্সপোর্টপাইলটে স্বাগতম',
      titleEn: 'Welcome to ExportPilot',
      descriptionBn: 'কারখানার পণ্য, আনুমানিক দর, সম্ভাব্য বিদেশি বাজার এবং রপ্তানির কাগজপত্রের খসড়া একসাথে গুছিয়ে নিতে পারবেন এখান থেকে। চলুন ১ মিনিটে মূল অংশগুলো দেখে নিই।',
      descriptionEn: 'Organize product details, indicative pricing, sample buyer markets, and draft export papers in one place. Take a quick tour of the main sections.',
    },
    {
      selector: '[data-tour="landing-preview"]',
      badgeBn: 'পণ্যের উদাহরণ',
      badgeEn: 'Sample view',
      titleBn: 'বিভিন্ন পণ্যের নমুনা দর দেখুন',
      titleEn: 'Compare sample product prices',
      descriptionBn: 'নিচের বাটনগুলোতে ক্লিক করে পাটের ব্যাগ, ডেনিম জ্যাকেট, জুতা বা সিরামিকের আনুমানিক রপ্তানি দর দেখে নিজের পণ্যের সঙ্গে মেলান।',
      descriptionEn: 'Switch between jute bags, denim jackets, leather boots, and ceramics to compare example FOB prices before starting.',
      side: 'left',
    },
    {
      selector: '#how-it-works',
      badgeBn: 'কাজের ধাপ',
      badgeEn: 'How it works',
      titleBn: 'কারখানা থেকে বিদেশি ক্রেতা পর্যন্ত পথ',
      titleEn: 'From factory floor to overseas buyer',
      descriptionBn: 'ডানের ছবিতে থাকা ১, ২ বা ৩ নম্বর ধাপে কার্সর নিলে বা চাপ দিলে দেখতে পাবেন কীভাবে ধাপে ধাপে পণ্যের হিসাব ও কাগজপত্র তৈরি হয়।',
      descriptionEn: 'Hover or tap stations 1 to 3 in the interactive corridor diagram to inspect how product info, pricing, and paperwork connect.',
      side: 'top',
    },
    {
      selector: '#calculator',
      badgeBn: 'খরচের হিসাব',
      badgeEn: 'Estimator',
      titleBn: 'নিজের চালানের সম্ভাব্য আয় হিসাব করুন',
      titleEn: 'Estimate shipment difference',
      descriptionBn: 'স্লাইডারে পণ্যের সংখ্যা ও তৈরির খরচ বসিয়ে আনুমানিক পার্থক্য দেখে নিন, তারপর সরাসরি সেই সংখ্যা নিয়ে ভেতরে কাজ শুরু করুন।',
      descriptionEn: 'Adjust units and unit cost to see an indicative margin scenario, then carry those figures straight into your workspace.',
      side: 'top',
    },
    {
      selector: '[data-tour="navbar-guide"]',
      badgeBn: 'সাহায্য ও ভাষা',
      badgeEn: 'Guide & language',
      titleBn: 'যেকোনো সময় সাহায্য বা ভাষা বদলান',
      titleEn: 'Replay guides or switch language anytime',
      descriptionBn: 'হেডারের এই বাটনে ক্লিক করে যেকোনো পাতার নির্দেশনা আবার দেখতে পারবেন, আর পাশের বাটন থেকে বাংলা বা ইংরেজি বেছে নিতে পারবেন।',
      descriptionEn: 'Click this button whenever you want to replay this walkthrough, and use the language button next to it to switch between Bangla and English.',
      side: 'bottom',
    },
  ],
  workspace: [
    {
      badgeBn: 'শুরু',
      badgeEn: 'Workspace tour',
      titleBn: 'আপনার রপ্তানি ওয়ার্কস্পেস',
      titleEn: 'Your export workspace',
      descriptionBn: 'এখানে পণ্যের তথ্য, বাংলায় বলে বিবরণ দেওয়া, কার্বন হিসাব, সম্ভাব্য ক্রেতা ও ইনভয়েস খসড়া তৈরি করা যায় ধাপে ধাপে।',
      descriptionEn: 'Prepare product details, record a Bangla voice brief, estimate electricity carbon intensity, browse buyer examples, and generate document drafts.',
    },
    {
      selector: '[data-tour="workspace-header"]',
      workspaceStep: 1,
      badgeBn: 'অ্যাকাউন্ট',
      badgeEn: 'Account bar',
      titleBn: 'কারখানার পরিচয় ও দ্রুত বাটন',
      titleEn: 'Factory identity and quick actions',
      descriptionBn: 'এখানে আপনার লগইন করা অ্যাকাউন্টের তথ্য দেখা যায়। উপরে থাকা "গাইড" বাটন থেকে যেকোনো সময় এই নির্দেশিকা চালু করতে পারবেন।',
      descriptionEn: 'See your signed-in factory account here and restart this interactive guide anytime.',
      side: 'bottom',
    },
    {
      selector: '[data-tour="stepper-bar"]',
      workspaceStep: 1,
      badgeBn: 'কাজের ধাপ',
      badgeEn: '5 steps',
      titleBn: '৫টি সহজ ধাপে রপ্তানির প্রস্তুতি',
      titleEn: 'Five simple preparation steps',
      descriptionBn: '১ থেকে ৫ নম্বর ধাপের যেকোনোটিতে ক্লিক করে সরাসরি যেতে পারেন। প্রতিটি ধাপের কাজ আগের ধাপের তথ্যের ওপর ভিত্তি করে সাজানো থাকে।',
      descriptionEn: 'Jump directly between steps 1 to 5. Each step carries forward your selected product and cost context.',
      side: 'bottom',
    },
    {
      selector: '[data-tour="product-canvas"]',
      workspaceStep: 1,
      badgeBn: 'ধাপ ১',
      badgeEn: 'Step 1',
      titleBn: 'পণ্যের ছবি, খরচ ও HS কোড',
      titleEn: 'Product photo, cost, and HS code',
      descriptionBn: 'এখানে পণ্যের নমুনা বাছুন বা নিজের ছবি আপলোড করুন। সিস্টেম পণ্যের ধরন অনুযায়ী প্রস্তাবিত HS কোড ও খরচের হিসাব দেখাবে।',
      descriptionEn: 'Pick a preset or upload your own product photo to preview a suggested HS code and cost breakdown.',
      side: 'top',
    },
    {
      selector: '[data-tour="voice-brief"]',
      workspaceStep: 2,
      badgeBn: 'ধাপ ২',
      badgeEn: 'Step 2',
      titleBn: 'বাংলায় মুখে বলে তথ্য দিন',
      titleEn: 'Speak your brief in Bangla',
      descriptionBn: 'টাইপ করতে না চাইলে সম্মতি দিয়ে বাংলায় ভয়েস রেকর্ড করুন। ফোন নম্বর বা NID-এর মতো ব্যক্তিগত নম্বর স্বয়ংক্রিয়ভাবে গোপন রাখা হয়।',
      descriptionEn: 'With your permission, speak in Bangla instead of typing. Recognized phone numbers and ID patterns are masked automatically.',
      side: 'top',
    },
    {
      selector: '[data-tour="direct-buyers"]',
      workspaceStep: 4,
      badgeBn: 'ধাপ ৪',
      badgeEn: 'Step 4',
      titleBn: 'সম্ভাব্য বাজার ও দর তুলনা',
      titleEn: 'Compare sample markets',
      descriptionBn: 'বিভিন্ন দেশের নমুনা চাহিদা ও শুল্ক সুবিধা দেখে নিন। বায়ারের অনুরোধে উত্তর দিতে চাইলে "ক্রেতা ও চাহিদা" পাতায় যেতে পারবেন।',
      descriptionEn: 'Review reference buyer demand and tariff advantages, then head to the buyer board to prepare a real quotation.',
      side: 'top',
    },
    {
      selector: '[data-tour="sovereign-advisor"]',
      workspaceStep: 5,
      badgeBn: 'ধাপ ৫',
      badgeEn: 'Step 5',
      titleBn: 'দর পরামর্শ ও কাগজপত্রের খসড়া',
      titleEn: 'Pricing advice and draft papers',
      descriptionBn: 'এখান থেকে প্রফরমা ইনভয়েস ও টার্ম শিটের খসড়া PDF ডাউনলোড করতে পারবেন। বায়ারের কাছে পাঠানোর আগে সব তথ্য মিলিয়ে নেবেন।',
      descriptionEn: 'Review commercial suggestions and download draft proforma invoices or packing summaries. Always verify before final use.',
      side: 'top',
    },
  ],
  buyers: [
    {
      badgeBn: 'ক্রেতা পোর্টাল',
      badgeEn: 'Buyer Portal',
      titleBn: 'পণ্য তালিকা ও ক্রেতার চাহিদা',
      titleEn: 'Product catalog and buyer requests',
      descriptionBn: 'এখানে নিবন্ধিত ফ্যাক্টরির পণ্য দেখতে পারবেন, আর ক্রেতাদের পাঠানো খোলা চাহিদাপত্রে (RFQ) কোটেশন ও চুক্তির শর্ত নিয়ে কথা বলা যাবে।',
      descriptionEn: 'Browse factory listings, inspect open Requests for Quotation, compare offers, and manage draft deal terms.',
    },
    {
      selector: '[data-tour="buyer-tabs"]',
      badgeBn: 'চাহিদাপত্র ও কোটেশন',
      badgeEn: 'Requests & quotes',
      titleBn: 'ক্রেতার চাহিদাপত্র ও চুক্তির অবস্থা',
      titleEn: 'Buyer requests, quotes, and agreements',
      descriptionBn: 'এখানে বিদেশি বায়ারের পাঠানো খোলা চাহিদাপত্র দেখতে পাবেন। কারখানা হিসেবে কোটেশন জমা দিন এবং চলমান চুক্তির অগ্রগতি দেখুন।',
      descriptionEn: 'Inspect open buyer requests, submit factory quotations, converse, and track agreed deal milestones.',
      side: 'top',
    },
    {
      selector: '[data-tour="buyer-content"]',
      badgeBn: 'বাজার খুঁজুন',
      badgeEn: 'Market filter',
      titleBn: 'দেশ ও শর্ত দিয়ে সম্ভাব্য বাজার বাছুন',
      titleEn: 'Filter sample importer profiles',
      descriptionBn: 'গন্তব্য দেশ, সনদ ও ন্যূনতম অর্ডার দিয়ে নমুনা আমদানিকারকদের তালিকা ফিল্টার করে আপনার পণ্যের বাজার যাচাই করুন।',
      descriptionEn: 'Filter sample buyer profiles by destination country, compliance certificates, minimum order, and payment terms.',
      side: 'top',
    },
  ],
  nexus: [
    {
      badgeBn: 'বন্দর ও সরবরাহ',
      badgeEn: 'Port & Supply',
      titleBn: 'বন্দর ও সরবরাহ ব্যবস্থা বুঝে নিন',
      titleEn: 'Port, supply chain, and route planner',
      descriptionBn: 'জাহাজ দেরিতে ছাড়বে কিনা, কোন সরবরাহকারীর ওপর বেশি নির্ভরতা আছে, বা কোন রুট সাশ্রয়ী, তার সহজ পূর্বাভাস পাবেন এখানে।',
      descriptionEn: 'Check port congestion forecasts, supplier dependency bottlenecks, buffer stock recommendations, and shipping route comparisons.',
    },
    {
      selector: '[data-tour="nexus-tabs"]',
      badgeBn: 'টুল নির্বাচন',
      badgeEn: 'Tools',
      titleBn: '৬টি সহজ ট্যাব বেছে নিন',
      titleEn: 'Pick the check you need',
      descriptionBn: 'সারসংক্ষেপ, বন্দর জট, ঝুঁকি তালিকা, সংবাদ অনুযায়ী মজুদ, রুট তুলনা এবং পণ্যের মান পরীক্ষা, যেটি দরকার ক্লিক করুন।',
      descriptionEn: 'Switch across summary, port dwell forecast, supplier risk, news buffer, route trade-offs, and defect checks.',
      side: 'bottom',
    },
    {
      selector: '[data-tour="nexus-inputs"]',
      badgeBn: 'ইনপুট',
      badgeEn: 'Inputs',
      titleBn: 'আপনার বন্দর বা খাত বাছাই করুন',
      titleEn: 'Choose port, vessel, or sector',
      descriptionBn: 'সহজ ড্রপডাউন থেকে নিজের বন্দর ও পণ্যের ধরন বেছে হিসাব চালান। বুঝতে কোনো জটিল কোড মনে রাখতে হবে না।',
      descriptionEn: 'Select plain port, vessel, or sector names to recalculate estimates.',
      side: 'top',
    },
    {
      selector: '[data-tour="nexus-source"]',
      badgeBn: 'স্বচ্ছতা',
      badgeEn: 'Source check',
      titleBn: 'তথ্যের উৎস যাচাই করুন',
      titleEn: 'Verify data sources anytime',
      descriptionBn: 'যে কোনো ফলাফলের পাশে থাকা "তথ্যের উৎস" বাটনে ক্লিক করলে দেখতে পাবেন তথ্যটি বাস্তব ডেটা না আনুমানিক হিসাব।',
      descriptionEn: 'Click "Data sources" anytime to inspect whether figures come from live cached feeds or reference models.',
      side: 'bottom',
    },
  ],
  intelligence: [
    {
      badgeBn: 'রপ্তানি সহায়তা',
      badgeEn: 'Trade Tools',
      titleBn: 'দৈনন্দিন কাজের ৪টি সহায়ক টুল',
      titleEn: 'Four daily export preparation tools',
      descriptionBn: 'পণ্যের ছবি ও HS কোড দেখা, বন্দর ও নগদ সহায়তা হিসাব, LC শর্ত যাচাই এবং বায়ারের ভাষায় চিঠি লেখা, সব এখানেই আছে।',
      descriptionEn: 'Inspect product photos and HS codes, check port times and cash incentives, review LC risks, and draft multilingual replies.',
    },
    {
      selector: '[data-tour="hub-sectors"]',
      badgeBn: 'দ্রুত শুরু',
      badgeEn: 'Quick presets',
      titleBn: 'এক ক্লিকে খাত অনুযায়ী তথ্য ভরুন',
      titleEn: 'Load a sector preset in one click',
      descriptionBn: 'পাট, পোশাক, চামড়া, সিরামিক বা কৃষিপণ্য বাছলেই ফর্মের ঘরে বাস্তবসম্মত নমুনা তথ্য বসে যাবে, তারপর ইচ্ছামতো বদলাতে পারবেন।',
      descriptionEn: 'Select garments, jute, leather, ceramics, or agro-processing to populate example values you can edit freely.',
      side: 'bottom',
    },
    {
      selector: '[data-tour="hub-tabs"]',
      badgeBn: 'মূল টুলস',
      badgeEn: 'Workspace tabs',
      titleBn: 'প্রয়োজন অনুযায়ী অংশ বদলান',
      titleEn: 'Switch between daily checks',
      descriptionBn: 'পণ্যের ছবি, বন্দর ও নগদ সহায়তা, LC কাগজ পরীক্ষা এবং ক্রেতা যোগাযোগ, কাজের ধরন অনুযায়ী যেকোনো ট্যাব বেছে নিন।',
      descriptionEn: 'Switch cleanly between Product & HS, Port & Cash Incentives, LC Review, and Buyer Messages.',
      side: 'bottom',
    },
  ],
  pitchdeck: [
    {
      badgeBn: 'উপস্থাপনা',
      badgeEn: 'Project Brief',
      titleBn: 'বিনিয়োগ ও হ্যাকাথন উপস্থাপনা',
      titleEn: 'Investor & judging presentation',
      descriptionBn: 'এখানে এক্সপোর্টপাইলটের মূল সমস্যা, বাজারের আকার, আয়-ব্যয়ের হিসাব, লাইভ পরিসংখ্যান এবং ৩ মিনিটের বক্তব্য বাংলা ও ইংরেজিতে দেখা যাবে।',
      descriptionEn: 'Explore the problem, market sizing, unit economics, live database counts, and timed 3-minute script.',
    },
    {
      selector: '[data-tour="deck-tabs"]',
      badgeBn: 'ভিউ বদলান',
      badgeEn: 'Three views',
      titleBn: 'স্লাইড, মূল্যায়ন মানদণ্ড ও ৩ মিনিটের বক্তব্য',
      titleEn: 'Slides, judging rubric, and 3-minute script',
      descriptionBn: 'উপস্থাপনার পাতাগুলো দেখার পাশাপাশি বিচারকদের ৬টি মানদণ্ড ও ৩ মিনিটের সময়ের বক্তব্য সরাসরি পড়ে ও অনুশীলন করে দেখতে পারেন।',
      descriptionEn: 'Switch between the 14 narrative cards, the 6 judging criteria links, and the 180-second spoken pitch script.',
      side: 'bottom',
    },
    {
      selector: '[data-tour="deck-nav"]',
      badgeBn: 'দ্রুত যাওয়া',
      badgeEn: 'Navigator',
      titleBn: 'যেকোনো বিষয়ে এক ক্লিকে যান',
      titleEn: 'Jump directly to any topic',
      descriptionBn: 'বাম পাশের তালিকা বা কীবোর্ডের বাম ও ডান অ্যারো বোতাম ব্যবহার করে সহজে পাতা উল্টে দেখুন।',
      descriptionEn: 'Pick any topic in the rail or press Left and Right arrow keys to step through the presentation.',
      side: 'right',
    },
    {
      selector: '[data-tour="deck-controls"]',
      badgeBn: 'ভাষা ও PDF',
      badgeEn: 'Language & export',
      titleBn: 'ভাষা বদল ও প্রতিবেদন ডাউনলোড',
      titleEn: 'Language toggle and PDF summary',
      descriptionBn: 'এখান থেকে বাংলা-ইংরেজি বদলে নিন কিংবা নমুনার সংক্ষিপ্ত PDF প্রতিবেদন নামিয়ে দেখুন।',
      descriptionEn: 'Switch presentation language cleanly or download the draft summary PDF.',
      side: 'bottom',
    },
  ],
  audit: [
    {
      badgeBn: 'মান ও প্রস্তুতি',
      badgeEn: 'Readiness',
      titleBn: 'রপ্তানি প্রস্তুতি ও নিরাপত্তা যাচাই',
      titleEn: 'Export readiness and privacy report',
      descriptionBn: 'এখান থেকে পণ্যের পরিবেশগত হিসাব, কাগজপত্রের অবস্থান এবং তথ্যের নিরাপত্তার সারসংক্ষেপ সহজে দেখে নেওয়া যায়।',
      descriptionEn: 'Inspect readiness scores, carbon checks, and privacy audit coverage in one readable report.',
    },
  ],
  docs: [
    {
      badgeBn: 'নির্দেশিকা',
      badgeEn: 'Help & Guide',
      titleBn: 'সহজ ব্যবহার নির্দেশিকা ও ডকুমেন্টেশন',
      titleEn: 'Clear guide and platform details',
      descriptionBn: 'কোন পাতায় কী কাজ হয়, পরীক্ষার অ্যাকাউন্ট তথ্য এবং সিস্টেমের লাইভ পরিসংখ্যান এখান থেকে সহজে জেনে নিন।',
      descriptionEn: 'Find step-by-step usage notes, judge demo accounts, and live platform overview metrics here.',
    },
  ],
  data: [
    {
      badgeBn: 'বাজার ও তথ্য',
      badgeEn: 'Data & Charts',
      titleBn: 'নথি ও বাজারের তুলনামূলক তথ্য',
      titleEn: 'Interactive market and trade tables',
      descriptionBn: 'বিভিন্ন খাতের নমুনা বাজার তথ্য, খরচ তুলনা এবং রপ্তানি নথির সারণী এখান থেকে ফিল্টার ও ডাউনলোড করুন।',
      descriptionEn: 'Filter and export sector comparisons, tariff references, and sample product profiles.',
    },
  ],
  security: [
    {
      badgeBn: 'নিরাপত্তা',
      badgeEn: 'Privacy Shield',
      titleBn: 'আপনার ব্যক্তিগত তথ্য কীভাবে সুরক্ষিত থাকে',
      titleEn: 'How sensitive details stay private',
      descriptionBn: 'চ্যাট বা বিশ্লেষণের আগে জাতীয় পরিচয়পত্র (NID), কর নম্বর (e-TIN) ও ফোন নম্বর কীভাবে স্বয়ংক্রিয়ভাবে আড়াল করা হয় তা এখানে পরীক্ষা করুন।',
      descriptionEn: 'Test how NID, tax IDs, and phone numbers are masked automatically before any external AI processing.',
    },
  ],
};
