/**
 * ExportPilot AI voice guide scripts.
 * Text is Bangla and English. Audio files must be regenerated from this text before playback is relied on.
 */

export interface VoiceGuideTrack {
  id: string;
  key: string;
  routeTrigger: string;
  category: 'onboarding' | 'overview' | 'logistics' | 'finance' | 'negotiation' | 'execution' | 'market' | 'compliance' | 'privacy';
  titleBn: string;
  titleEn: string;
  textBn: string;
  textEn: string;
  audioUrlBn: string;
  audioUrlEn: string;
}

export const VOICE_GUIDE_TRACKS: Record<string, VoiceGuideTrack> = {
  "login": {
    id: "guide_login",
    key: "login",
    routeTrigger: "/login",
    category: "onboarding",
    titleBn: "লগইন নির্দেশিকা",
    titleEn: "Sign In Guide",
    textBn: "এক্সপোর্টপাইলট অ্যাকাউন্টে সাইন ইন করতে আপনার নিবন্ধিত ইমেইল ঠিকানা এবং পাসওয়ার্ড লিখুন। এরপর সাইন ইন বাটনে চাপ দিন। আপনার যদি এখনো কোনো অ্যাকাউন্ট না থাকে, তবে নিচের লিংকে ক্লিক করে নতুন অ্যাকাউন্ট তৈরি করতে পারেন।",
    textEn: "To sign in to your ExportPilot account, enter your registered email address and password, then click Sign In. If you do not have an account yet, click the link below to create one.",
    audioUrlBn: "/audio/voice-guide/login_bn.mp3",
    audioUrlEn: "/audio/voice-guide/login_en.mp3",
  },
  "register": {
    id: "guide_register",
    key: "register",
    routeTrigger: "/register",
    category: "onboarding",
    titleBn: "অ্যাকাউন্ট নিবন্ধন",
    titleEn: "Account Registration",
    textBn: "অ্যাকাউন্ট তৈরি করতে আপনার ভূমিকা বাছুন: উৎপাদক, নতুন রপ্তানিকারক, লাইসেন্সপ্রাপ্ত রপ্তানিকারক, কারখানার মালিক, যাচাইকৃত ক্রেতা বা কমপ্লায়েন্স অডিটর। ব্যবহারকারী ভূমিকা ছয়টি। অ্যাডমিন এই গণনায় নেই, এটি ভেতর থেকে দেওয়া হয়। ব্যবসায়িক মডেল মাসে এক হাজার টাকা ও প্রতি চালানে এক শতাংশ। কোনো চার্জের আগে শর্ত লিখিতভাবে নিশ্চিত করা হবে।",
    textEn: "Choose your role: producer, new exporter, licensed exporter, factory owner, verified buyer, or compliance auditor. There are six user roles. Admin is not counted in the six and is assigned internally. The business model is one thousand BDT per month plus one percent per shipment, with terms confirmed in writing before any charge.",
    audioUrlBn: "/audio/voice-guide/register_bn.mp3",
    audioUrlEn: "/audio/voice-guide/register_en.mp3",
  },
  "landing_hero": {
    id: "guide_landing_hero",
    key: "landing_hero",
    routeTrigger: "/",
    category: "overview",
    titleBn: "স্থানীয় উৎপাদন থেকে বিশ্ববাজারে",
    titleEn: "From Local Production to Global Markets",
    textBn: "স্থানীয় উৎপাদন থেকে বিশ্ববাজারে। এক্সপোর্টপাইলট এআইতে ৮৬টি খাত ও নিশ আছে, যার মধ্যে তাজা সবজি ও আলুর পণ্য। ১২৮ জন ডেমো ব্যবহারকারী ডেমো হিসেবে চিহ্নিত, এগুলো বাস্তব ক্রেতা বা অর্ডার নয়। পণ্যের তথ্য, প্রস্তাবিত এইচএস কোড, আনুমানিক হিসাব ও নথির খসড়া এক জায়গায় গুছিয়ে নিন। চূড়ান্ত কোড, শুল্ক ও বায়ারের শর্ত নিজে যাচাই করুন।",
    textEn: "From Local Production to Global Markets. ExportPilot AI covers eighty-six sectors and niches, including fresh vegetables and potato products. The one hundred twenty-eight demo users are labelled demo and are not real buyers or orders. Organize product details, suggested HS codes, estimates, and document drafts in one place. Confirm the final code, tariff, and buyer terms independently.",
    audioUrlBn: "/audio/voice-guide/landing_hero_bn.mp3",
    audioUrlEn: "/audio/voice-guide/landing_hero_en.mp3",
  },
  "corridors": {
    id: "guide_corridors",
    key: "corridors",
    routeTrigger: "/#services",
    category: "logistics",
    titleBn: "মেরিটাইম শিপিং করিডোর গাইড",
    titleEn: "Maritime Shipping Corridors Guide",
    textBn: "এই মানচিত্রে চট্টগ্রাম থেকে সম্ভাব্য সমুদ্রপথ দেখানো হয়েছে। যাত্রার সময় ও শুল্কের সংখ্যা আনুমানিক হিসাব। পণ্য, গন্তব্য, উৎপত্তির নিয়ম ও চলতি চুক্তি অনুযায়ী শুল্ক বদলায়। বুকিংয়ের আগে পরিবহন সংস্থা ও কাস্টমস সূত্রে সময় ও শুল্ক যাচাই করুন।",
    textEn: "This map shows possible sea routes from Chattogram. Transit times and tariff figures are estimates. Tariffs vary by product, destination, origin rules, and the current agreement. Confirm timing and duties with the carrier and customs sources before booking.",
    audioUrlBn: "/audio/voice-guide/corridors_bn.mp3",
    audioUrlEn: "/audio/voice-guide/corridors_en.mp3",
  },
  "calculator": {
    id: "guide_calculator",
    key: "calculator",
    routeTrigger: "/#business-model",
    category: "finance",
    titleBn: "মার্জিন রিকভারি ক্যালকুলেটর",
    titleEn: "Direct Export Margin Calculator",
    textBn: "এই ক্যালকুলেটরে পণ্যের পরিমাণ ও প্রতি ইউনিটের খরচ বসিয়ে আনুমানিক মার্জিনের একটি চিত্র দেখুন। এটি নিশ্চিত মুনাফা নয়। প্রকৃত ফল দর, খরচ, চালান ও চুক্তির শর্তের ওপর নির্ভর করে।",
    textEn: "Enter quantity and unit cost to see an estimated margin scenario. This is not guaranteed profit. Actual results depend on price, costs, shipment details, and contract terms.",
    audioUrlBn: "/audio/voice-guide/calculator_bn.mp3",
    audioUrlEn: "/audio/voice-guide/calculator_en.mp3",
  },
  "dealroom": {
    id: "guide_dealroom",
    key: "dealroom",
    routeTrigger: "/dealroom",
    category: "negotiation",
    titleBn: "ডিল রুম নির্দেশিকা",
    titleEn: "Deal Room Guide",
    textBn: "এখানে পণ্যের তথ্য, দর ও শর্তের খসড়া গুছিয়ে নিন। ডেমো অনুরোধ বাস্তব বায়ার অর্ডার নয়। দর পাঠানোর আগে বায়ারের পরিচয়, পেমেন্টের নিরাপত্তা ও চুক্তির শর্ত নিজে যাচাই করুন।",
    textEn: "Organize product details, prices, and draft terms here. Demo requests are not real buyer orders. Before sending a quote, verify the buyer, payment security, and contract terms independently.",
    audioUrlBn: "/audio/voice-guide/dealroom_bn.mp3",
    audioUrlEn: "/audio/voice-guide/dealroom_en.mp3",
  },
  "workspace": {
    id: "guide_workspace",
    key: "workspace",
    routeTrigger: "/app",
    category: "execution",
    titleBn: "রপ্তানি কর্মক্ষেত্র নির্দেশিকা",
    titleEn: "Export Workspace Guide",
    textBn: "এই কর্মক্ষেত্রে পণ্য যোগ করুন, প্রস্তাবিত এইচএস কোড দেখুন, বিদ্যুৎ বিল থেকে আনুমানিক কার্বন হিসাব করুন এবং নথির খসড়া তৈরি করুন। উদাহরণ হিসেবে পাট, আনারসের পাতার আঁশ, তাজা সবজি ও আলুর পণ্য আছে।",
    textEn: "Add products, review suggested HS codes, estimate carbon from utility data, and prepare document drafts. Examples include jute, pineapple leaf fiber, fresh vegetables and potato products.",
    audioUrlBn: "/audio/voice-guide/workspace_bn.mp3",
    audioUrlEn: "/audio/voice-guide/workspace_en.mp3",
  },
  "buyers": {
    id: "guide_buyers",
    key: "buyers",
    routeTrigger: "/buyers",
    category: "market",
    titleBn: "ডেমো প্রোফাইল নির্দেশিকা",
    titleEn: "Demo Profiles Guide",
    textBn: "এখানে ১২৮ জন ডেমো ব্যবহারকারী ডেমো হিসেবে চিহ্নিত। এগুলো যাচাইকৃত আমদানিকারক, বাস্তব যোগাযোগ বা অর্ডার নয়। ফিল্টারে কিছু না মিললে ফিল্টার বদলে আবার দেখুন।",
    textEn: "The one hundred twenty-eight demo users here are labelled demo. They are not verified importers, real contacts, or orders. If no profile matches, change the filters and try again.",
    audioUrlBn: "/audio/voice-guide/buyers_bn.mp3",
    audioUrlEn: "/audio/voice-guide/buyers_en.mp3",
  },
  "audit": {
    id: "guide_audit",
    key: "audit",
    routeTrigger: "/audit",
    category: "compliance",
    titleBn: "প্রস্তুতি স্কোরকার্ড নির্দেশিকা",
    titleEn: "Readiness Scorecard Guide",
    textBn: "এই স্কোরকার্ড প্রস্তুতির আনুমানিক চিত্র দেয়। এটি সনদ, নিরীক্ষা প্রতিবেদন বা বায়ারের অনুমোদন নয়। প্রয়োজনীয় মান ও নথি আমদানিকারক বা যোগ্য নিরীক্ষকের সঙ্গে যাচাই করুন।",
    textEn: "This scorecard gives an estimated readiness picture. It is not a certificate, audit report, or buyer approval. Confirm required standards and documents with the importer or a qualified auditor.",
    audioUrlBn: "/audio/voice-guide/audit_bn.mp3",
    audioUrlEn: "/audio/voice-guide/audit_en.mp3",
  },
  "security": {
    id: "guide_security",
    key: "security",
    routeTrigger: "/security",
    category: "privacy",
    titleBn: "তথ্য গোপনীয়তা নির্দেশিকা",
    titleEn: "Privacy Guide",
    textBn: "বাণিজ্য পরামর্শে পাঠানোর আগে পরিচিত ধরনের পরিচয় ও কর নম্বর আড়াল করা হয়। স্বয়ংক্রিয় আড়াল সব তথ্য ধরতে নাও পারে, তাই পাঠানোর আগে লেখা দেখে নিন। ভয়েস রেকর্ডিংয়ে সম্মতি দিলে তা বহিরাগত সেবায় কথায় রূপান্তরের জন্য যায়।",
    textEn: "Recognized identity and tax number formats are masked before trade advice is requested. Automatic masking can miss details, so review text before sending. With consent, voice recordings go to an external service for transcription.",
    audioUrlBn: "/audio/voice-guide/security_bn.mp3",
    audioUrlEn: "/audio/voice-guide/security_en.mp3",
  },
  "ecosystem": {
    id: "guide_ecosystem",
    key: "ecosystem",
    routeTrigger: "/ecosystem",
    category: "market",
    titleBn: "ইকোসিস্টেম নির্দেশিকা",
    titleEn: "Ecosystem Guide",
    textBn: "ইকোসিস্টেমে ৮৬টি খাত ও নিশ দেখুন, যার মধ্যে তাজা সবজি ও আলুর পণ্য। ১২৮ জন ডেমো ব্যবহারকারী ডেমো হিসেবে চিহ্নিত। কোনো ফলাফল না পেলে ফিল্টার বদলে আবার দেখুন।",
    textEn: "Explore eighty-six sectors and niches, including fresh vegetables and potato products. The one hundred twenty-eight demo users are labelled demo. If no result matches, change the filters and try again.",
    audioUrlBn: "/audio/voice-guide/ecosystem_bn.mp3",
    audioUrlEn: "/audio/voice-guide/ecosystem_en.mp3",
  },
  "profile": {
    id: "guide_profile",
    key: "profile",
    routeTrigger: "/profile",
    category: "onboarding",
    titleBn: "প্রোফাইল নির্দেশিকা",
    titleEn: "Profile Guide",
    textBn: "প্রোফাইলে আপনার ভূমিকা, ছবি ও ভাষার পছন্দ দেখুন। ছবি না থাকলে পরে যোগ করা যাবে।",
    textEn: "Review your role, photo, and language preference on your profile. If no photo is set, you can add one later.",
    audioUrlBn: "/audio/voice-guide/profile_bn.mp3",
    audioUrlEn: "/audio/voice-guide/profile_en.mp3",
  },
  "docs": {
    id: "guide_docs",
    key: "docs",
    routeTrigger: "/docs",
    category: "overview",
    titleBn: "নির্দেশিকা",
    titleEn: "Docs Guide",
    textBn: "নির্দেশিকায় খাত, ভূমিকা, ডেমো ব্যবহারকারী, ব্যবসায়িক মডেল ও নথির খসড়া সম্পর্কে পড়ুন। অনুসন্ধানে কিছু না পেলে অন্য শব্দ লিখুন।",
    textEn: "Read about sectors, roles, demo users, the business model, and document drafts. If search finds nothing, try another word.",
    audioUrlBn: "/audio/voice-guide/docs_bn.mp3",
    audioUrlEn: "/audio/voice-guide/docs_en.mp3",
  },
  "pitchdeck": {
    id: "guide_pitchdeck",
    key: "pitchdeck",
    routeTrigger: "/pitch-deck",
    category: "overview",
    titleBn: "পিচ ডেক নির্দেশিকা",
    titleEn: "Pitch Deck Guide",
    textBn: "পিচ ডেকে ব্যবসায়িক মডেল দেখুন: মাসে এক হাজার টাকা ও প্রতি চালানে এক শতাংশ। বাজার ও মার্জিনের সংখ্যা আনুমানিক হিসাব।",
    textEn: "Review the business model in the pitch deck: one thousand BDT per month plus one percent per shipment. Market and margin figures are estimates.",
    audioUrlBn: "/audio/voice-guide/pitchdeck_bn.mp3",
    audioUrlEn: "/audio/voice-guide/pitchdeck_en.mp3",
  },
};

export const ALL_VOICE_TRACKS: VoiceGuideTrack[] = Object.values(VOICE_GUIDE_TRACKS);

/**
 * Finds the most relevant voice guide track for a given route.
 */
export function getTrackForRoute(pathname: string, hash: string = ''): VoiceGuideTrack | null {
  // 1. Check exact hash triggers if present (e.g. /#services)
  if (hash) {
    const fullAnchor = `${pathname}${hash}`;
    const hashMatch = ALL_VOICE_TRACKS.find(t => t.routeTrigger === fullAnchor || t.routeTrigger === hash);
    if (hashMatch) return hashMatch;
  }
  // 2. Check exact route match
  const exact = ALL_VOICE_TRACKS.find(t => t.routeTrigger === pathname);
  if (exact) return exact;
  // 3. Fallback to landing hero on root
  if (pathname === '/intelligence') return VOICE_GUIDE_TRACKS['workspace'] || null;
  if (pathname === '/docs/guide') return VOICE_GUIDE_TRACKS['docs'] || null;
  if (pathname === '/') return VOICE_GUIDE_TRACKS['landing_hero'] || null;
  return null;
}
