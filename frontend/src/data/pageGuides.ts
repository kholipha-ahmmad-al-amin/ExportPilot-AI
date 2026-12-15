export type GuidePageKey =
  | 'landing'
  | 'workspace'
  | 'buyers'
  | 'nexus'
  | 'intelligence'
  | 'pitchdeck'
  | 'audit'
  | 'data'
  | 'security'
  | 'ecosystem'
  | 'profile'
  | 'docs';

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
  if (pathname === '/data') return 'data';
  if (pathname === '/security') return 'security';
  if (pathname === '/ecosystem') return 'ecosystem';
  if (pathname === '/profile') return 'profile';
  if (pathname === '/docs' || pathname === '/docs/guide') return 'docs';
  return null;
}

export const PAGE_GUIDES: Record<GuidePageKey, GuideStepSpec[]> = {
  landing: [
    {
      badgeBn: 'স্বাগতম',
      badgeEn: 'Welcome',
      titleBn: 'এক্সপোর্টপাইলটে স্বাগতম',
      titleEn: 'Welcome to ExportPilot',
      descriptionBn: '৮৬টি খাত ও নিশ, যার মধ্যে তাজা সবজি ও আলুর পণ্য, এবং ১২৮ জন চিহ্নিত ডেমো ব্যবহারকারী দেখুন। পণ্যের তথ্য, আনুমানিক হিসাব ও কাগজপত্রের খসড়া একসাথে গুছিয়ে নিন।',
      descriptionEn: 'Explore 86 sectors and niches, including fresh vegetables and potato products, plus 128 labelled demo users. Organize product details, estimates, and draft export papers in one place.',
    },
    {
      selector: '#services',
      badgeBn: 'পণ্যের উদাহরণ',
      badgeEn: 'Sample view',
      titleBn: 'বিভিন্ন পণ্যের নমুনা দর দেখুন',
      titleEn: 'Compare sample product prices',
      descriptionBn: 'নিচের বাটনগুলোতে ক্লিক করে পাটের ব্যাগ, ডেনিম জ্যাকেট, জুতা বা সিরামিকের আনুমানিক রপ্তানি দর দেখে নিজের পণ্যের সঙ্গে মেলান।',
      descriptionEn: 'Switch between jute bags, denim jackets, leather boots, and ceramics to compare example FOB prices before starting.',
      side: 'left',
    },
    {
      selector: '#roles',
      badgeBn: 'কাজের ধাপ',
      badgeEn: 'How it works',
      titleBn: 'কারখানা থেকে বিদেশি ক্রেতা পর্যন্ত পথ',
      titleEn: 'From factory floor to overseas buyer',
      descriptionBn: 'ডানের ছবিতে থাকা ১, ২ বা ৩ নম্বর ধাপে কার্সর নিলে বা চাপ দিলে দেখতে পাবেন কীভাবে ধাপে ধাপে পণ্যের হিসাব ও কাগজপত্র তৈরি হয়।',
      descriptionEn: 'Hover or tap stations 1 to 3 in the interactive corridor diagram to inspect how product info, pricing, and paperwork connect.',
      side: 'top',
    },
    {
      selector: '#business-model',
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
      titleBn: 'কারখানার তথ্য',
      titleEn: 'Your factory details',
      descriptionBn: 'প্রথমে কারখানা ও পণ্যের তথ্য দিন। নমুনা পণ্য দিয়ে হিসাব এর নিচে।',
      descriptionEn: 'Enter factory and product details first. Sample-product calculations sit below.',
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
      descriptionBn: 'পণ্যের নমুনা বাছুন বা নিজের ছবি আপলোড করুন। প্রস্তাবিত HS কোড ও আনুমানিক খরচ দেখুন। উদাহরণ হিসেবে পাট, আনারসের পাতার আঁশ, তাজা সবজি ও আলুর পণ্য আছে।',
      descriptionEn: 'Pick a preset or upload your own product photo to preview a suggested HS code and estimated cost breakdown. Examples include jute, pineapple leaf fiber, fresh vegetables and potato products.',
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
      descriptionBn: 'ডেমো হিসেবে চিহ্নিত চাহিদা ও শুল্ক-রেফারেন্স দেখুন। কোটেশন তৈরির আগে বায়ার ও শর্ত নিজে যাচাই করুন।',
      descriptionEn: 'Review labelled demo demand and tariff references. Verify any buyer and terms independently before preparing a quotation.',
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
      titleEn: 'Catalog and labelled demo requests',
      descriptionBn: '৮৬টি খাত ও নিশের ক্যাটালগ দেখুন। ১২৮ জন ডেমো ব্যবহারকারী ডেমো হিসেবে চিহ্নিত, তাই তাদের চাহিদা উদাহরণ, বাস্তব অর্ডার নয়।',
      descriptionEn: 'Browse the 86-sector and niche catalog. The 128 demo users are labelled demo, so their requests are examples, not real orders.',
    },
    {
      selector: '[data-tour="buyer-tabs"]',
      badgeBn: 'চাহিদাপত্র ও কোটেশন',
      badgeEn: 'Requests & quotes',
      titleBn: 'ক্রেতার চাহিদাপত্র ও চুক্তির অবস্থা',
      titleEn: 'Buyer requests, quotes, and agreements',
      descriptionBn: 'ডেমো হিসেবে চিহ্নিত চাহিদা ও কোটেশনের খসড়া শর্ত দেখুন। দর পাঠানোর আগে বাস্তব বায়ার নিজে যাচাই করুন।',
      descriptionEn: 'Inspect labelled demo requests and draft quotation terms. Verify a real buyer independently before sharing a quote.',
      side: 'top',
    },
    {
      selector: '[data-tour="buyer-content"]',
      badgeBn: 'বাজার খুঁজুন',
      badgeEn: 'Market filter',
      titleBn: 'দেশ ও শর্ত দিয়ে সম্ভাব্য বাজার বাছুন',
      titleEn: 'Filter sample importer profiles',
      descriptionBn: 'গন্তব্য দেশ, সনদ ও ন্যূনতম অর্ডার দিয়ে নমুনা আমদানিকারকদের তালিকা ফিল্টার করে আপনার পণ্যের বাজার যাচাই করুন।',
      descriptionEn: 'Filter labelled demo profiles by destination country, certificates, minimum order, and payment terms. Empty results mean no demo profile matches those filters.',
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
      descriptionBn: '"তথ্যের উৎস" বাটনে উৎস ও তারিখ দেখুন। নিশ্চিত না হওয়া পর্যন্ত পূর্বাভাস ও রুটের সংখ্যা আনুমানিক হিসাব হিসেবে ধরুন।',
      descriptionEn: 'Click "Data sources" to see the source and date. Treat forecasts and route figures as estimates until confirmed.',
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
      descriptionBn: 'তাজা সবজি, আলু, পাট বা আনারসের পাতার আঁশসহ খাত বাছলে নমুনা তথ্য বসবে, তারপর বদলাতে পারবেন।',
      descriptionEn: 'Select a sector preset, including fresh vegetables, potato, jute or pineapple leaf fiber, to populate example values you can edit.',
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
      descriptionBn: 'মূল সমস্যা, ৮৬টি খাত ও নিশ, ১২৮ জন চিহ্নিত ডেমো ব্যবহারকারী, মাসে ১,০০০ টাকা ও প্রতি চালানে ১% মডেল এবং ৩ মিনিটের বক্তব্য দেখুন। বাজারের সংখ্যা আনুমানিক।',
      descriptionEn: 'Explore the problem, 86 sectors and niches, 128 labelled demo users, the 1,000 BDT per month plus 1% per shipment model, and the timed 3-minute script. Market figures are estimates.',
    },
    {
      selector: '[data-tour="deck-tabs"]',
      badgeBn: 'ভিউ বদলান',
      badgeEn: 'Three views',
      titleBn: 'স্লাইড, মূল্যায়ন মানদণ্ড ও ৩ মিনিটের বক্তব্য',
      titleEn: 'Slides, judging rubric, and 3-minute script',
      descriptionBn: 'উপস্থাপনার পাতা, বিচারকদের মানদণ্ড ও ৩ মিনিটের বক্তব্য পড়ে অনুশীলন করুন।',
      descriptionEn: 'Switch between the narrative cards, judging criteria links, and the 180-second spoken pitch script.',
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
      descriptionEn: 'Inspect readiness estimates, carbon checks, and privacy masking results. A score is not a certificate.',
    },
  ],
  data: [
    {
      badgeBn: 'বাজার ও তথ্য',
      badgeEn: 'Data & Charts',
      titleBn: 'নথি ও বাজারের তুলনামূলক তথ্য',
      titleEn: 'Interactive market and trade tables',
      descriptionBn: 'বিভিন্ন খাতের নমুনা বাজার তথ্য, খরচ তুলনা এবং রপ্তানি নথির সারণী এখান থেকে ফিল্টার ও ডাউনলোড করুন।',
      descriptionEn: 'Filter sector comparisons, tariff references, and labelled demo profiles across 86 sectors and niches. Empty results mean no row matches the filters.',
    },
  ],
  security: [
    {
      badgeBn: 'নিরাপত্তা',
      badgeEn: 'Privacy Shield',
      titleBn: 'আপনার ব্যক্তিগত তথ্য কীভাবে সুরক্ষিত থাকে',
      titleEn: 'How sensitive details stay private',
      descriptionBn: 'চ্যাট বা বিশ্লেষণের আগে জাতীয় পরিচয়পত্র (NID), কর নম্বর (e-TIN) ও ফোন নম্বর কীভাবে স্বয়ংক্রিয়ভাবে আড়াল করা হয় তা এখানে পরীক্ষা করুন।',
      descriptionEn: 'Test how recognized NID, tax ID, and phone number formats are masked. Automatic masking can miss details, so review text before sending.',
    },
  ],
  ecosystem: [
    {
      badgeBn: 'ইকোসিস্টেম',
      badgeEn: 'Ecosystem',
      titleBn: 'খাত, নিশ ও ডেমো ব্যবহারকারী',
      titleEn: 'Sectors, niches, and demo users',
      descriptionBn: 'ক্যাটালগে ৮৬টি খাত ও নিশ আছে, যার মধ্যে তাজা সবজি ও আলুর পণ্য। ১২৮ জন ডেমো ব্যবহারকারী ডেমো হিসেবে চিহ্নিত। ফলাফল খালি হলে ফিল্টার বদলে আবার দেখুন।',
      descriptionEn: 'The catalog has 86 sectors and niches, including fresh vegetables and potato products. The 128 demo users are labelled demo. If results are empty, change the filters and try again.',
    },
    {
      badgeBn: 'ভূমিকা',
      badgeEn: 'Roles',
      titleBn: 'ছয়টি ব্যবহারকারী ভূমিকা, অ্যাডমিন গণনায় নেই',
      titleEn: 'Six user roles, admin not counted',
      descriptionBn: 'উৎপাদক, নতুন রপ্তানিকারক, লাইসেন্সপ্রাপ্ত রপ্তানিকারক, কারখানার মালিক, যাচাইকৃত ক্রেতা ও কমপ্লায়েন্স অডিটর। অ্যাডমিন এই গণনায় নেই এবং ভূমিকাটি নিজে বেছে নেওয়া যায় না।',
      descriptionEn: 'Producer, new exporter, licensed exporter, factory owner, verified buyer, and compliance auditor. Admin is not counted in the six and cannot be self-selected.',
    },
  ],
  profile: [
    {
      badgeBn: 'প্রোফাইল',
      badgeEn: 'Profile',
      titleBn: 'আপনার প্রোফাইল',
      titleEn: 'Your profile',
      descriptionBn: 'ভূমিকা, ছবি ও ভাষার পছন্দ দেখুন। ছবি না থাকলে খালি জায়গা দেখাবে, পরে ছবি যোগ করা যাবে।',
      descriptionEn: 'Review your role, photo, and language preference. If no photo is set, the empty state lets you add one later.',
    },
  ],
  docs: [
    {
      badgeBn: 'নির্দেশিকা',
      badgeEn: 'Docs',
      titleBn: 'ব্যবহার নির্দেশিকা',
      titleEn: 'User guide',
      descriptionBn: 'খাত, ভূমিকা, ডেমো ব্যবহারকারী, ব্যবসায়িক মডেল ও নথির খসড়া সম্পর্কে পড়ুন। অনুসন্ধানে কিছু না পেলে শব্দ বদলান।',
      descriptionEn: 'Read about sectors, roles, demo users, the business model, and document drafts. If search finds nothing, try another word.',
    },
  ],
};
