import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Bell, Boxes, Calculator, Factory,
  FileCheck2, FolderLock, Globe, GraduationCap, Landmark, Leaf, Lock,
  Languages, MapPin, Mic, PackageCheck, Search, ShieldCheck, Ship, Users, Wallet,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { protectedLink } from '../lib/access';
import { RoleHairline } from '../components/RoleHairline';
import { GlassButton } from '@/components/liquid-glass';

/*
  ExportPilot AI landing page: the whole ecosystem on one page.
  Three main services first: the producer surface, export license consultancy and
  buyer connection. Then all 86 export sectors and niches, the
  6 user roles and how they connect, district discovery, the 128 labelled demo
  users, global buyers, the business model and the honest trust limits.
  Sector image paths mirror backend/ecosystem_images.py SECTOR_IMAGE.
  Self-contained: react, react-router-dom, lucide-react, useAuth and the
  RoleHairline figure only. Copy rule: hyphen-minus only, no em dash, no
  en dash, no claim the platform cannot back up.
*/

const GREEN = '#006A4E';
const RED = '#F42A41';

interface Sector {
  key: string; bn: string; en: string; hs: string;
  markets: string; fit: 'high' | 'medium' | 'low'; image: string;
}

const SECTORS: Sector[] = [
  { key: 'rmg', bn: 'তৈরি পোশাক', en: 'Ready-made garments', hs: '61, 62', markets: 'EU, USA, UK, Canada, Japan', fit: 'medium', image: '/images/polo-knit.jpg' },
  { key: 'jute', bn: 'পাট ও পাটের পণ্য', en: 'Jute and jute goods', hs: '53, 63', markets: 'India, Turkey, China, EU', fit: 'high', image: '/images/jute-tote.jpg' },
  { key: 'pineapple_fiber', bn: 'আনারসের পাতার আঁশ', en: 'Pineapple leaf fiber', hs: '53', markets: 'Japan, EU, China', fit: 'high', image: '/images/ecosystem/product-pineapple-fiber.svg' },
  { key: 'fresh_vegetables', bn: 'তাজা সবজি', en: 'Fresh vegetables', hs: '07', markets: 'Middle East, UK, Malaysia', fit: 'high', image: '/images/ecosystem/product-cabbage.svg' },
  { key: 'handicrafts', bn: 'বাঁশ, বেত ও হস্তশিল্প', en: 'Bamboo, cane and handicrafts', hs: '46, 94', markets: 'EU, USA, Japan, Australia', fit: 'high', image: '/images/bamboo-basket.jpg' },
  { key: 'leather', bn: 'চামড়া ও জুতা', en: 'Leather and footwear', hs: '41, 42, 64', markets: 'EU, Japan, USA, China', fit: 'medium', image: '/images/ecosystem/product-leather-wallet.svg' },
  { key: 'frozen_fish', bn: 'হিমায়িত মাছ ও চিংড়ি', en: 'Frozen fish and shrimp', hs: '03', markets: 'EU, UK, USA, Japan, China', fit: 'medium', image: '/images/frozen-shrimp.jpg' },
  { key: 'ceramics', bn: 'সিরামিক ও টেবিলের জিনিস', en: 'Ceramics and tableware', hs: '69', markets: 'USA, EU, Australia, Middle East', fit: 'medium', image: '/images/ceramic-set.jpg' },
  { key: 'agro', bn: 'কৃষিপণ্য', en: 'Agro products', hs: '07, 08, 09, 10, 12', markets: 'Middle East, UK, Malaysia, China, India', fit: 'high', image: '/images/turmeric.jpg' },
  { key: 'processed_food', bn: 'প্রক্রিয়াজাত খাবার', en: 'Processed food', hs: '19, 20, 21', markets: 'Middle East, UK, USA, Malaysia', fit: 'high', image: '/images/ecosystem/product-processed-food.svg' },
  { key: 'pharma', bn: 'ওষুধ', en: 'Pharmaceuticals', hs: '30', markets: 'Asia, Africa, Latin America', fit: 'low', image: '/images/ecosystem/product-pharma.svg' },
  { key: 'plastics', bn: 'প্লাস্টিক পণ্য', en: 'Plastic products', hs: '39', markets: 'India, EU, USA', fit: 'medium', image: '/images/ecosystem/product-plastics.svg' },
  { key: 'home_textiles', bn: 'হোম টেক্সটাইল', en: 'Home textiles', hs: '63', markets: 'EU, USA', fit: 'medium', image: '/images/home-textile.jpg' },
  { key: 'jute_charcoal', bn: 'পাটকাঠির চারকোল', en: 'Jute-stick charcoal', hs: '44', markets: 'China, Philippines, Cambodia', fit: 'high', image: '/images/ecosystem/product-jute-charcoal.svg' },
  { key: 'furniture', bn: 'আসবাব', en: 'Furniture', hs: '94', markets: 'Middle East, EU, USA', fit: 'medium', image: '/images/ecosystem/product-furniture.svg' },
  { key: 'bicycles', bn: 'সাইকেল ও হালকা যন্ত্র', en: 'Bicycles and light engineering', hs: '87, 84', markets: 'EU, UK, USA', fit: 'medium', image: '/images/ecosystem/product-bicycles.svg' },
];

const FIBER_STRIP = [
  ['flax-fiber','তিসির আঁশ','Flax fiber'],['kenaf-fiber','কেনাফ','Kenaf'],['mesta-fiber','মেস্তা','Mesta'],
  ['sunhemp-fiber','শন','Sunhemp'],['coir-fiber','নারকেলের ছোবড়া','Coir'],['kapok-fiber','শিমুল তুলা','Kapok'],
  ['cotton-fiber','তুলা','Cotton'],['bamboo-fiber','বাঁশের আঁশ','Bamboo fiber'],['water-hyacinth','কচুরিপানা','Water hyacinth'],
  ['hogla-fiber','হোগলা','Hogla'],['kashful-fiber','কাশফুল','Kashful'],['date-palm-leaf','খেজুর পাতা','Date palm leaf'],
  ['palm-fiber','তালের আঁশ','Palm fiber'],['dhaincha-fiber','ধৈঞ্চা','Dhaincha'],['corn-husk','ভুট্টার খোসা','Corn husk'],
  ['bagasse-fiber','আখের ছোবড়া','Bagasse'],['areca-leaf','সুপারি পাতার খোল','Areca leaf'],['rice-straw','ধানের খড়','Rice straw'],
  ['jute-tossa','তোষা পাট','Tossa jute'],['crab-eel','কাঁকড়া ও কুচে','Crab and eel'],['sesame','তিল','Sesame'],
  ['honey','মধু','Honey'],['tea','চা','Tea'],['melamine','মেলামাইন','Melamine'],
  ['pointed-gourd','পটল','Pointed gourd'],['bitter-gourd','করলা','Bitter gourd'],['brinjal','বেগুন','Brinjal'],['okra','ঢেঁড়স','Okra'],
  ['yardlong-bean','বরবটি','Yardlong bean'],['hyacinth-bean','শিম','Hyacinth bean'],['bottle-gourd','লাউ','Bottle gourd'],['green-chilli','কাঁচা মরিচ','Green chilli'],
  ['green-papaya','কাঁচা পেঁপে','Green papaya'],['drumstick','সজনে ডাঁটা','Drumstick'],['taro','কচু','Taro'],['sweet-potato','মিষ্টি আলু','Sweet potato'],['fresh-potato','তাজা আলু','Fresh potato'],['seed-potato','বীজ আলু','Seed potato'],['frozen-french-fries','ফ্রেঞ্চ ফ্রাই','French fries'],['potato-chips','আলুর চিপস','Potato chips'],
] as const;

interface Role {
  key: string; bn: string; en: string; Icon: LucideIcon;
  bodyBn: string; bodyEn: string;
  linkBn: string; linkEn: string;
  explore: string; exploreBn: string; exploreEn: string;
}

const ROLES: Role[] = [
  {
    key: 'producer', bn: 'উৎপাদক', en: 'Producer', Icon: Leaf,
    bodyBn: 'আপনার উৎপাদন একা ছোট হলেও দল বেঁধে রপ্তানির পরিমাণে পৌঁছানো যায়। কাছের উৎপাদকদের সঙ্গে গ্রুপ শিপমেন্টে যোগ দিন, লাইসেন্সপ্রাপ্ত রপ্তানিকারক খুঁজুন।',
    bodyEn: 'Your production may be small on its own, but together it can reach export volume. Join a group shipment with nearby producers and find a licensed exporter.',
    linkBn: 'উৎপাদক গ্রুপ শিপমেন্ট হয়ে লাইসেন্সপ্রাপ্ত রপ্তানিকারকের মাধ্যমে ক্রেতার কাছে পৌঁছান। নতুন রপ্তানিকারক ও কারখানার সঙ্গেও যুক্ত হন।',
    linkEn: 'Producer reaches the buyer through a group shipment and a licensed exporter, and also connects with new exporters and factories.',
    explore: '/services/producers', exploreBn: 'উৎপাদক সেবা দেখুন', exploreEn: 'See the producer service',
  },
  {
    key: 'new_exporter', bn: 'নতুন রপ্তানিকারক', en: 'New exporter', Icon: GraduationCap,
    bodyBn: 'লাইসেন্সের ধাপগুলো একে একে শেষ করুন। কোন কাগজ কোথা থেকে পাবেন, কোনটি জমা হয়েছে আর পরের কাজ কী, সব এক জায়গায় দেখুন।',
    bodyEn: 'Work through the license steps one by one. See where each document comes from, what is submitted, and what your next single action is.',
    linkBn: 'নতুন রপ্তানিকারক উৎপাদক, লাইসেন্সপ্রাপ্ত রপ্তানিকারক ও অডিটরের সঙ্গে যুক্ত হন।',
    linkEn: 'New exporter connects with producers, licensed exporters and the auditor who reviews documents.',
    explore: '/services/license', exploreBn: 'লাইসেন্স সেবা দেখুন', exploreEn: 'See the license service',
  },
  {
    key: 'licensed_exporter', bn: 'লাইসেন্সপ্রাপ্ত রপ্তানিকারক', en: 'Licensed exporter', Icon: Ship,
    bodyBn: 'প্রস্তুত গ্রুপ শিপমেন্ট নিজের লাইসেন্সে গ্রহণ করুন, স্বচ্ছ ফি শতাংশ ঠিক করুন, আর উৎপাদক ও কারখানা খুঁজে নিন।',
    bodyEn: 'Accept ready group shipments under your license, set a transparent fee percent, and discover producers and factories.',
    linkBn: 'লাইসেন্সপ্রাপ্ত রপ্তানিকারক গ্রুপ শিপমেন্ট, ক্রেতা ও কারখানার সঙ্গে যুক্ত হন।',
    linkEn: 'Licensed exporter connects the group shipment to the buyer, and also works with factories.',
    explore: '/ecosystem#eco-groups', exploreBn: 'প্রস্তুত গ্রুপ দেখুন', exploreEn: 'Review group shipments',
  },
  {
    key: 'factory_owner', bn: 'কারখানার মালিক', en: 'Factory owner', Icon: Factory,
    bodyBn: 'কারখানার সক্ষমতার পাশাপাশি উৎপাদক, গ্রুপ শিপমেন্ট আর ক্রেতার চাহিদা এক জায়গায় দেখুন। মূল ওয়ার্কস্পেসে পণ্য, খরচ আর কাগজের খসড়া থাকে।',
    bodyEn: 'See producers, group shipment capacity and buyer demand alongside your factory workspace, where product, cost and draft documents live.',
    linkBn: 'কারখানার মালিক উৎপাদক, লাইসেন্সপ্রাপ্ত রপ্তানিকারক, ক্রেতা ও অডিটরের সঙ্গে যুক্ত হন।',
    linkEn: 'Factory owner connects with producers, licensed exporters, buyers and the compliance auditor.',
    explore: '/app', exploreBn: 'মূল ওয়ার্কস্পেস খুলুন', exploreEn: 'Open the main workspace',
  },
  {
    key: 'verified_buyer', bn: 'যাচাইকৃত ক্রেতা', en: 'Verified buyer', Icon: Globe,
    bodyBn: 'কারখানা, প্রস্তুত গ্রুপ শিপমেন্ট আর পণ্যের খাত দেখুন। যোগাযোগের তথ্য দুই পক্ষের সম্মতির পরেই দেখানো হয়, আগে নয়।',
    bodyEn: 'Browse factories, ready group shipments and product sectors. Contact details are shown only after both sides agree, never before.',
    linkBn: 'ক্রেতা লাইসেন্সপ্রাপ্ত রপ্তানিকারক ও কারখানার সঙ্গে যুক্ত হন।',
    linkEn: 'Buyer connects with licensed exporters and factory owners.',
    explore: '/services/buyers', exploreBn: 'ক্রেতা সেবা দেখুন', exploreEn: 'See the buyer service',
  },
  {
    key: 'compliance_auditor', bn: 'কমপ্লায়েন্স অডিটর', en: 'Compliance auditor', Icon: ShieldCheck,
    bodyBn: 'কাগজের মেয়াদ, লাইসেন্সের অবস্থা আর মান যাচাইয়ের রেকর্ড এক নজরে দেখুন। কোন প্রমাণ যাচাই করা, কোনটি নিজের দেওয়া হিসাব, তা আলাদা করে লেখা থাকে।',
    bodyEn: 'Review document expiry, license status and quality records at a glance. Auditor checked evidence and self reported estimates stay clearly apart.',
    linkBn: 'অডিটর নতুন রপ্তানিকারক ও কারখানার সঙ্গে যুক্ত হন।',
    linkEn: 'Auditor connects with new exporters and factories.',
    explore: '/ecosystem', exploreBn: 'যাচাইয়ের কাজ দেখুন', exploreEn: 'See the review work',
  },
];

const BUYERS = [
  { name: 'Marcus Weber', company: 'NordicEco Retail GmbH, Hamburg', portrait: 1 },
  { name: 'Kenji Tanaka', company: 'Tokyo Midori Trading, Tokyo', portrait: 2 },
  { name: 'Li Wei', company: 'Guangzhou Green Fiber Co, Guangzhou', portrait: 3 },
  { name: 'Sarah Mitchell', company: 'London Eco Goods, London', portrait: 4 },
  { name: 'Ahmed Al Rashid', company: 'Dubai Trade House, Dubai', portrait: 5 },
  { name: 'Emma Johansson', company: 'Stockholm Home Living, Stockholm', portrait: 6 },
  { name: 'Park Jiwoo', company: 'Seoul Craft Import, Seoul', portrait: 7 },
  { name: 'Lucas Silva', company: 'Sao Paulo Natural Goods, Sao Paulo', portrait: 8 },
];

const DISTRICTS: { bn: string; en: string }[] = [
  { bn: 'কুমিল্লা', en: 'Cumilla' }, { bn: 'বগুড়া', en: 'Bogura' },
  { bn: 'ফরিদপুর', en: 'Faridpur' }, { bn: 'টাঙ্গাইল', en: 'Tangail' },
  { bn: 'কুষ্টিয়া', en: 'Kushtia' }, { bn: 'যশোর', en: 'Jashore' },
  { bn: 'সাভার', en: 'Savar' }, { bn: 'গাজীপুর', en: 'Gazipur' },
  { bn: 'নারায়ণগঞ্জ', en: 'Narayanganj' }, { bn: 'চট্টগ্রাম', en: 'Chattogram' },
  { bn: 'খুলনা', en: 'Khulna' }, { bn: 'রাজশাহী', en: 'Rajshahi' },
  { bn: 'সিলেট', en: 'Sylhet' }, { bn: 'বরিশাল', en: 'Barishal' },
  { bn: 'রংপুর', en: 'Rangpur' }, { bn: 'ময়মনসিংহ', en: 'Mymensingh' },
];

const DEMO_BREAKDOWN: { bn: string; en: string; count: string }[] = [
  { bn: 'উৎপাদক', en: 'Producers', count: '54' },
  { bn: 'নতুন রপ্তানিকারক', en: 'New exporters', count: '8' },
  { bn: 'লাইসেন্সপ্রাপ্ত রপ্তানিকারক', en: 'Licensed exporters', count: '44' },
  { bn: 'কারখানার মালিক', en: 'Factory owners', count: '10' },
  { bn: 'বিশ্ব ক্রেতা', en: 'Global buyers', count: '8' },
  { bn: 'কমপ্লায়েন্স অডিটর', en: 'Compliance auditors', count: '4' },
];

const ROLE_HOME: Record<string, string> = {
  admin: '/admin',
  verified_buyer: '/buyers',
  compliance_auditor: '/audit',
  factory_owner: '/app',
  producer: '/ecosystem',
  new_exporter: '/ecosystem',
  licensed_exporter: '/ecosystem',
};

const cardClass =
  'rounded-3xl border border-[#006A4E]/15 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:p-6';
const chipClass =
  'inline-flex items-center gap-1.5 rounded-full border border-[#006A4E]/25 bg-[#006A4E]/5 px-3 py-1 text-xs font-semibold text-[#006A4E] dark:border-emerald-300/30 dark:bg-emerald-300/10 dark:text-emerald-200';
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-2xl bg-[#006A4E] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#00563F] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/50 active:translate-y-px';
const ghostBtn =
  'inline-flex items-center justify-center gap-2 rounded-2xl border border-[#006A4E]/30 bg-white/70 px-5 py-3 text-sm font-bold text-[#006A4E] transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#006A4E]/40 active:translate-y-px dark:bg-slate-900 dark:text-emerald-200';

export const Landing: React.FC = () => {
  const { user, t, isRtl } = useAuth();

  const destination = user ? ROLE_HOME[user.role] ?? '/ecosystem' : '/register';
  const arrowClass = isRtl ? 'h-4 w-4 rotate-180' : 'h-4 w-4';

  const fitLabel = (fit: Sector['fit']) =>
    fit === 'high'
      ? t('দল বেঁধে পাঠানো সহজ', 'Group shipment fits well')
      : fit === 'medium'
        ? t('দল বেঁধে পাঠানো যায়', 'Group shipment possible')
        : t('আলাদা প্রস্তুতি লাগে', 'Needs separate preparation');

  const heading = (bn: string, en: string, subBn: string, subEn: string) => (
    <div className="max-w-3xl space-y-2">
      <h2 className="text-2xl font-extrabold leading-tight text-slate-900 dark:text-white sm:text-3xl">
        {t(bn, en)}
      </h2>
      <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">{t(subBn, subEn)}</p>
    </div>
  );

  const licenseSteps = [
    {
      bn: 'হালনাগাদ ট্রেড লাইসেন্স', en: 'Updated trade licence',
      whereBn: 'সিটি করপোরেশন, পৌরসভা বা ইউনিয়ন পরিষদ',
      whereEn: 'City corporation, municipality or union parishad',
    },
    {
      bn: 'ই-টিন সনদ', en: 'e-TIN certificate',
      whereBn: 'জাতীয় রাজস্ব বোর্ডের ই-টিন',
      whereEn: 'National Board of Revenue e-TIN',
    },
    {
      bn: 'ব্যবসার ব্যাংক অ্যাকাউন্ট', en: 'Business bank account',
      whereBn: 'যেকোনো তফসিলি ব্যাংক',
      whereEn: 'Any scheduled bank',
    },
    {
      bn: 'চেম্বার বা বাণিজ্য সমিতির সদস্যপদ', en: 'Chamber or trade association membership',
      whereBn: 'জেলা চেম্বার বা আপনার খাতের বাণিজ্য সমিতি',
      whereEn: 'District chamber or the trade association for your sector',
    },
    {
      bn: 'রপ্তানিকারক নিবন্ধন সনদ, ইআরসি', en: 'Exporter Registration Certificate, ERC',
      whereBn: 'সিসিআইঅ্যান্ডই অনলাইন পোর্টাল, olm.ccie.gov.bd',
      whereEn: 'CCI&E online licensing portal, olm.ccie.gov.bd',
    },
    {
      bn: 'বিআইএন', en: 'BIN',
      whereBn: 'জাতীয় রাজস্ব বোর্ড',
      whereEn: 'National Board of Revenue',
    },
  ];

  const trustItems = [
    {
      Icon: Lock,
      bn: 'যোগাযোগের তথ্য দুই পক্ষের সম্মতির পরেই',
      en: 'Contact details only after mutual consent',
      bodyBn: 'দুই পক্ষ রাজি না হলে ফোন বা ইমেইল দেখানো হয় না। সম্মতি না দেওয়া পর্যন্ত যোগাযোগের তথ্য বন্ধ থাকে।',
      bodyEn: 'No phone or email is shown until both sides agree. Until then contact details stay hidden.',
    },
    {
      Icon: Wallet,
      bn: 'এখানে টাকা রাখা হয় না, পেমেন্ট গেটওয়েও নেই',
      en: 'No money held here, and no payment gateway',
      bodyBn: 'প্ল্যাটফর্ম চালানের টাকা ধরে রাখে না, বুকিংও করে না। টাকার লেনদেন দুই পক্ষ নিজেদের ব্যাংক পথে করেন।',
      bodyEn: 'The platform does not hold shipment money and makes no booking. Payment stays between the two sides through their own bank route.',
    },
    {
      Icon: Calculator,
      bn: 'আনুমানিক হিসাব আনুমানিক বলেই লেখা',
      en: 'Estimates are labelled as estimates',
      bodyBn: 'দর, ফি, সময় আর আয়ের হিসাব যেখানে আনুমানিক, সেখানে পরিষ্কার করে লেখা থাকে। চূড়ান্ত কোড, শুল্ক ও শর্ত অফিসিয়াল জায়গায় মিলিয়ে নিতে হয়।',
      bodyEn: 'Where a price, fee, timeline or earnings figure is an estimate, it says so plainly. Final codes, tariffs and terms still need an official check.',
    },
    {
      Icon: Globe,
      bn: 'ক্রেতারা যাচাই করা ফোনবুক নন',
      en: 'Buyers are not a verified phonebook',
      bodyBn: 'ক্রেতা প্রোফাইল দেখে চাহিদা বোঝা যায়, কিন্তু এটি ডাকলেই পাওয়া যাবে এমন যাচাই করা তালিকা নয়। ডেমো প্রোফাইল ডেমো বলেই চিহ্নিত।',
      bodyEn: 'Buyer profiles show demand, but this is not a verified list you can simply call. Demo profiles are labelled demo.',
    },
    {
      Icon: FileCheck2,
      bn: 'কাগজপত্র খসড়া, সিদ্ধান্ত আপনার',
      en: 'Documents are drafts, the decision is yours',
      bodyBn: 'কোটেশন ও প্রফরমা ইনভয়েসের খসড়া তৈরি হয় এখানে। পাঠানোর আগে তথ্য ও শর্ত নিজে মিলিয়ে নিন।',
      bodyEn: 'Quotations and proforma invoices are prepared here as drafts. Check the details and terms yourself before sending.',
    },
    {
      Icon: ShieldCheck,
      bn: 'লাইসেন্সের তথ্য সাধারণ তথ্য, আইনি পরামর্শ নয়',
      en: 'License guidance is general information, not legal advice',
      bodyBn: 'নিয়ম, ফি ও সময় বদলাতে পারে। আবেদন বা টাকা দেওয়ার আগে সিসিআইঅ্যান্ডই ও সংশ্লিষ্ট খাতের কর্তৃপক্ষের কাছে বর্তমান নিয়ম যাচাই করুন।',
      bodyEn: 'Rules, fees and timelines change. Verify the current requirement with CCI&E and your sector body before you apply or pay.',
    },
  ];

  const faqs = [
    {
      qBn: 'পাট, আনারসের আঁশ বা তাজা সবজি ছোট পরিমাণে থাকলে কী হবে?',
      qEn: 'What if I only have a small lot of jute, pineapple fiber or fresh vegetables?',
      aBn: 'একই পণ্যের কাছের উৎপাদকদের সঙ্গে এক লটে যোগ দিন। ছোট ছোট পরিমাণ মিলে রপ্তানির পরিমাণ হলে লাইসেন্সপ্রাপ্ত রপ্তানিকারক চালানটি গ্রহণ করতে পারেন।',
      aEn: 'Join one lot with nearby producers of the same product. When small lots add up to export volume, a licensed exporter can accept the shipment.',
    },
    {
      qBn: 'আমার উৎপাদন ছোট হলে রপ্তানি হবে কীভাবে?',
      qEn: 'My production is small. How can it ever export?',
      aBn: 'দশজন উৎপাদক এক টন করে দিলে দশ টন হয়। গ্রুপ শিপমেন্টে ছোট ছোট পরিমাণ এক হয়, তারপর লাইসেন্সপ্রাপ্ত রপ্তানিকারক সেই চালান গ্রহণ করেন।',
      aEn: 'Ten producers with one ton each make ten tons. A group shipment combines small lots, then a licensed exporter accepts that shipment.',
    },
    {
      qBn: 'লাইসেন্স না থাকলে কি শুরু করা যাবে?',
      qEn: 'Can I start without a license?',
      aBn: 'হ্যাঁ। নতুন রপ্তানিকারক হিসেবে ধাপে ধাপে চেকলিস্ট শেষ করুন, আর এর মধ্যে গ্রুপ শিপমেন্টের মাধ্যমে লাইসেন্সপ্রাপ্ত রপ্তানিকারকের সঙ্গে কাজ করুন।',
      aEn: 'Yes. Work through the checklist as a new exporter, and meanwhile ship through a licensed exporter in a group shipment.',
    },
    {
      qBn: 'টাকা কি প্ল্যাটফর্মের মাধ্যমে যাবে?',
      qEn: 'Does money move through the platform?',
      aBn: 'না। এখানে টাকা রাখা হয় না, পেমেন্ট গেটওয়েও নেই। যোগাযোগের তথ্যও দুই পক্ষের সম্মতির পরেই দেখানো হয়।',
      aEn: 'No. No money is held here and there is no payment gateway. Contact details also appear only after mutual consent.',
    },
  ];

  const services = [
    {
      anchor: 'service-producers', Icon: Users, number: '01',
      bn: 'উৎপাদকদের নিজেদের জায়গা', en: 'The producer surface',
      bodyBn: 'উৎপাদকরা একে অপরকে খুঁজে পান। একা পরিমাণ ছোট হলে কয়েকজন মিলে এক লট বানিয়ে রপ্তানির পরিমাণে পৌঁছান।',
      bodyEn: 'Producers find each other here. When one lot is too small alone, several producers combine into one export lot.',
      points: [
        ['জেলা, খাত আর পরিমাণ দিয়ে কাছের উৎপাদক খুঁজুন', 'Find nearby producers by district, sector and quantity'],
        ['ছোট ছোট পরিমাণ মিলে একটি রপ্তানি লট', 'Small lots together make one export lot'],
        ['গ্রুপ শিপমেন্ট এই সেবার একটি কাজ', 'Group shipment is one function inside this service'],
      ],
      ctaTo: '/services/producers', ctaBn: 'উৎপাদক সেবায় যাই', ctaEn: 'Open the producer service',
    },
    {
      anchor: 'service-license', Icon: FileCheck2, number: '02',
      bn: 'রপ্তানি লাইসেন্স পরামর্শ', en: 'Export license consultancy',
      bodyBn: 'কোন কাগজ লাগবে, কোথা থেকে পাবেন, এখন কী করতে হবে, ধাপে ধাপে বলা আছে। কণ্ঠেও জিজ্ঞাসা করা যায়, উত্তর লিখিতও পাওয়া যায়।',
      bodyEn: 'Which papers you need, where each one comes from, and what to do next, step by step. Ask by voice, and keep the answer in writing too.',
      points: [
        ['ব্যবসার ধরন ও খাত অনুযায়ী কাগজের তালিকা', 'Paper list by business type and sector'],
        ['প্রতিটি ধাপে পরের একটিমাত্র কাজ', 'One clear next action at every step'],
        ['কণ্ঠে প্রশ্ন, লিখিত চেকলিস্টে উত্তর', 'Voice questions, answers in a written checklist'],
      ],
      ctaTo: '/services/license', ctaBn: 'লাইসেন্স সেবায় যাই', ctaEn: 'Open the license service',
    },
    {
      anchor: 'service-buyers', Icon: Globe, number: '03',
      bn: 'ক্রেতার সঙ্গে সংযোগ', en: 'Buyer connection',
      bodyBn: 'রপ্তানিকারক ও কারখানা ক্রেতার চাহিদার সঙ্গে যুক্ত হন। ক্রেতা যেমন চান, সেই অনুযায়ী কাগজপত্র তার দেশের ভাষায় খসড়া করা যায়।',
      bodyEn: 'Exporters and factories connect with buyer demand. Documents are drafted to the buyer expectation, in the language of the buyer country.',
      points: [
        ['ক্রেতার চাহিদা ও ক্যাটালগ এক জায়গায়', 'Buyer demand and catalog in one place'],
        ['যোগাযোগ দুই পক্ষের সম্মতির পরেই', 'Contact only after both sides agree'],
        ['কাগজপত্র ক্রেতার দেশের ভাষায় খসড়া', 'Documents drafted in the buyer country language'],
      ],
      ctaTo: '/services/buyers', ctaBn: 'ক্রেতা সেবায় যাই', ctaEn: 'Open the buyer service',
    },
  ];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#F4F0E6] text-slate-900 dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="mx-auto w-full max-w-7xl space-y-16 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Hero: headline, one sentence, one primary action. The relay
            figure is the one bright element, chrome stays quiet. */}
        <header className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10 desktop:gap-16">
          <div className="space-y-6 lg:col-span-6 desktop:col-span-5">
            <div className="space-y-4">
              <h1 className="max-w-[16ch] text-4xl font-extrabold leading-tight text-balance text-slate-900 dark:text-white sm:text-5xl desktop:text-6xl">
                {t('স্থানীয় উৎপাদন থেকে বিশ্ববাজারে', 'From Local Production to Global Markets')}
              </h1>
              <p className="max-w-[62ch] text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                {t(
                  'উৎপাদকরা একে অপরকে খুঁজে পান, নতুন রপ্তানিকারক সহজ ভাষায় লাইসেন্সের ধাপ পান, আর রপ্তানিকারক ক্রেতার চাহিদা ও তার দেশের ভাষায় কাগজের খসড়া পান।',
                  'Producers find each other, new exporters get the license steps in plain language, and exporters meet buyer demand with documents drafted for the buyer country.',
                )}
              </p>
            </div>
            <GlassButton
              asChild
              material="tinted"
              size="lg"
              pull={false}
              icon={<ArrowRight className={arrowClass} aria-hidden="true" />}
              className="bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
            >
              <Link to={destination}>
                {user
                  ? t('আমার কাজে ফিরি', 'Return to my workspace')
                  : t('নিজের ভূমিকা নিয়ে শুরু করি', 'Start in my role')}
              </Link>
            </GlassButton>
          </div>

          <div className="lg:col-span-6 desktop:col-span-7">
            <RoleHairline
              ariaLabel={t(
                'রিলে ইয়ার্ড: ছয়টি ব্যবহারকারীর স্টেশন, উৎপাদকের বেলের স্তূপ থেকে অডিটরের আতসকাচ পর্যন্ত',
                'Relay yard: six user-role stations, from the producer bale stack to the auditor lens',
              )}
              restLabel={t('স্থির অবস্থা: উৎপাদক থেকে শুরু করুন', 'At rest: start at the producer')}
              fallbackLabel={t('ছবি লোড হয়নি, নিচের তালিকায় সব সংযোগ আছে', 'Figure did not load; every connection is in the list below')}
            />
          </div>
        </header>

        {/* Three main services, equally prominent, first after the hero */}
        <section id="services" aria-labelledby="services-heading" className="space-y-6">
          {heading(
            'তিনটি মূল সেবা',
            'Three main services',
            'যেখান থেকে শুরু করুন না কেন, প্রতিটি সেবার নিজের জায়গা, নিজের ধাপ আর নিজের শুরু করার বোতাম আছে।',
            'Wherever you start, each service has its own surface, its own steps and its own way in.',
          )}
          <h3 id="services-heading" className="sr-only">{t('মূল সেবাসমূহ', 'Main services')}</h3>
          <div className="grid gap-4 md:grid-cols-3">
            {services.map((service) => (
              <article key={service.anchor} className={`${cardClass} flex h-full flex-col`}>
                <p className="flex items-center justify-between gap-3">
                  <span className="rounded-2xl bg-[#006A4E]/10 p-3 text-[#006A4E] dark:text-emerald-200">
                    <service.Icon className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-extrabold tabular-nums text-slate-400">{service.number}</span>
                </p>
                <h3 className="mt-4 text-xl font-extrabold leading-snug text-slate-900 dark:text-white">
                  {t(service.bn, service.en)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {t(service.bodyBn, service.bodyEn)}
                </p>
                <ul className="mt-4 flex-1 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {service.points.map(([pointBn, pointEn]) => (
                    <li key={pointEn} className="flex gap-2">
                      <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E] dark:text-emerald-200" aria-hidden="true" />
                      {t(pointBn, pointEn)}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 space-y-2">
                  <Link to={service.ctaTo} className={`${primaryBtn} min-h-11 w-full`}>
                    {t(service.ctaBn, service.ctaEn)}
                    <ArrowRight className={arrowClass} aria-hidden="true" />
                  </Link>
                  <a href={`#${service.anchor}`} className="flex min-h-11 items-center justify-center text-sm font-bold text-[#006A4E] underline-offset-4 hover:underline focus:outline-none focus:ring-2 focus:ring-[#006A4E]/40 dark:text-emerald-200">
                    {t('বিস্তারিত ধাপ দেখুন', 'See the detailed steps')}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Relay figure and accessible role connections */}
        <section id="ecosystem" aria-labelledby="relay-heading" className="space-y-6">
          {heading(
            'ছয়টি ব্যবহারকারীর ভূমিকা, একে অপরের সঙ্গে যুক্ত',
            'Six user roles, connected to each other',
            'ওপরের ছবিতে হাত বা কার্সর নিলে সেই ভূমিকা ওঠে, তার সঙ্গে যুক্ত ভূমিকাগুলো ধাপে ধাপে ওঠে। মোবাইলে স্থির ছবিটাই পুরো গল্প বলে। নিচের তালিকায় সব সংযোগ লেখা আছে।',
            'Move a hand or cursor over the figure above and that station lifts, with linked roles rising in turn. On mobile the resting figure still tells the story. The list below names every connection.',
          )}
          <h3 id="relay-heading" className="sr-only">
            {t('ভূমিকার সংযোগ', 'Role connections')}
          </h3>
          <div>
            <ul className="grid gap-3 md:grid-cols-2">
              {ROLES.map((role) => (
                <li key={role.key} className="flex gap-3 rounded-2xl border border-[#006A4E]/15 bg-white p-4 dark:border-white/10 dark:bg-slate-900">
                  <span className="mt-0.5 shrink-0 rounded-xl bg-[#006A4E]/10 p-2 text-[#006A4E] dark:text-emerald-200">
                    <role.Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">{t(role.bn, role.en)}.</strong>{' '}
                    {t(role.linkBn, role.linkEn)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Service 1: producer surface. Group shipment is one function inside it. */}
        <section id="service-producers" className="scroll-mt-24 space-y-6">
          {heading(
            'সেবা ১: উৎপাদকদের নিজেদের জায়গা',
            'Service 1: The producer surface',
            'উৎপাদকরা এখানে একে অপরকে খুঁজে পান। একা পরিমাণ ছোট হলে কয়েকজন মিলে এক লট বানান, তারপর সেই লট রপ্তানির দিকে যায়। গ্রুপ শিপমেন্ট এই সেবার একটি কাজ, পুরো সেবা নয়।',
            'Producers find each other here. When one quantity is too small alone, several producers build one lot together and that lot moves toward export. Group shipment is one function inside this service, not the whole service.',
          )}
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                Icon: Search,
                bn: 'একে অপরকে খুঁজুন', en: 'Find each other',
                bodyBn: 'জেলা, খাত, পণ্য আর পরিমাণ দিয়ে কাছের উৎপাদক খুঁজুন। পাট, আনারসের আঁশ, তাজা সবজি, যার যেটা আছে।',
                bodyEn: 'Search nearby producers by district, sector, product and quantity: jute, pineapple fiber, fresh vegetables, whatever each one grows or makes.',
              },
              {
                Icon: Users,
                bn: 'এক লটে যোগ দিন', en: 'Join one lot',
                bodyBn: 'একই পণ্যের ছোট ছোট পরিমাণ এক লটে আসে। কার অংশ কত, মান যাচাইয়ের অবস্থা কী, আলাদা করে দেখা যায়।',
                bodyEn: 'Small quantities of the same product come into one lot. Each share and quality status stays visible separately.',
              },
              {
                Icon: PackageCheck,
                bn: 'রপ্তানির পরিমাণে পৌঁছান', en: 'Reach export volume',
                bodyBn: 'লট পূর্ণ হলে তা প্রস্তুত চালান হয়। তাজা সবজির মতো পণ্যে সময় আর ঠান্ডা রাখার শর্তও আগে থেকে লেখা থাকে।',
                bodyEn: 'When the lot fills, it becomes a ready shipment. For fresh vegetables, timing and cold handling needs are stated up front.',
              },
              {
                Icon: Ship,
                bn: 'লাইসেন্সপ্রাপ্ত রপ্তানিকারক নেন', en: 'A licensed exporter takes it',
                bodyBn: 'প্রস্তুত লট রপ্তানিকারক নিজের লাইসেন্সে গ্রহণ করেন, ফি শতাংশ আগে থেকেই স্বচ্ছভাবে লেখা থাকে।',
                bodyEn: 'The exporter accepts the ready lot under their license, with the fee percent stated transparently up front.',
              },
            ].map((step, index) => (
              <li key={step.en} className={cardClass}>
                <p className="mb-3 flex items-center gap-2">
                  <span className="rounded-xl bg-[#006A4E]/10 p-2 text-[#006A4E] dark:text-emerald-200">
                    <step.Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{t(`ধাপ ${index + 1}`, `Step ${index + 1}`)}</span>
                </p>
                <h3 className="font-bold text-slate-900 dark:text-white">{t(step.bn, step.en)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(step.bodyBn, step.bodyEn)}</p>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-3">
            <Link to={protectedLink(user, '/ecosystem#eco-discovery')} className={`${primaryBtn} min-h-11`}>
              {t('উৎপাদক খুঁজতে যাই', 'Find producers')}
              <ArrowRight className={arrowClass} aria-hidden="true" />
            </Link>
            <Link to={protectedLink(user, '/ecosystem#eco-groups')} className={`${ghostBtn} min-h-11`}>
              {t('গ্রুপ ও লট দেখুন', 'See groups and lots')}
            </Link>
          </div>
          <div id="group-shipment" className="scroll-mt-24 space-y-2 pt-2">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {t('এর একটি কাজ: গ্রুপ শিপমেন্ট', 'One function inside it: group shipment')}
            </h3>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t(
                'একজন উৎপাদকের এক টন পাট একা পাঠানো যায় না বললেই চলে। দশজন মিললে দশ টন হয়, তখন লাইসেন্সপ্রাপ্ত রপ্তানিকারক সেই চালান গ্রহণ করে ক্রেতার দিকে এগিয়ে দেন।',
                'One producer with one ton of jute can hardly ship alone. Ten producers make ten tons, and a licensed exporter can then accept the shipment and move it toward the buyer.',
              )}
            </p>
          </div>
          <figure className="grid overflow-hidden rounded-3xl border border-[var(--color-accent)]/15 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900 md:grid-cols-2">
            <img
              src="/images/ecosystem/product-jute-tossa.svg"
              alt={t('রপ্তানির জন্য প্রস্তুত তোষা পাটের বেল', 'Bales of tossa jute ready for export')}
              width="960"
              height="720"
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] h-full w-full object-cover md:aspect-auto"
            />
            <figcaption className="flex flex-col justify-center gap-3 p-5 sm:p-6">
              <p className="text-xs font-semibold text-[var(--color-rose)]">
                {t('ডেমো গ্রুপ চালান', 'Demo group shipment')}
              </p>
              <p className="text-lg font-bold leading-snug text-slate-900 dark:text-white">
                {t('১০ জন উৎপাদক, প্রত্যেকে ১ টন, মোট ১০ টন পাট, গন্তব্য তুরস্ক', '10 producers, 1 ton each, 10 tons of jute, bound for Turkey')}
              </p>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t(
                  'একা এক টন পাট পাঠানো কঠিন, দশজনে মিলে দশ টন হলে চালানটা সত্যি হয়। আনারসের আঁশ আর তাজা সবজিতেও একইভাবে ছোট পরিমাণ এক লটে আসে।',
                  'One ton of jute alone is hard to ship. Ten producers together make a real shipment. Pineapple fiber and fresh vegetables join one lot the same way.',
                )}
              </p>
            </figcaption>
          </figure>
          <div className="grid gap-6 lg:grid-cols-5">
            <ol className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
              {[
                {
                  Icon: Leaf,
                  bn: 'উৎপাদক পরিমাণ জানান', en: 'Producers list their quantity',
                  bodyBn: 'কী তৈরি করেন, কত টন দিতে পারবেন, কোন জেলায় আছেন, লিখে জানান।',
                  bodyEn: 'Say what you make, how many tons you can supply, and which district you are in.',
                },
                {
                  Icon: Users,
                  bn: 'দল গঠন হয়', en: 'The group forms',
                  bodyBn: 'একই পণ্যের কাছের উৎপাদকরা এক গ্রুপে যোগ দেন। প্রত্যেকের অংশ আর মান যাচাইয়ের অবস্থা আলাদা করে দেখা যায়।',
                  bodyEn: 'Nearby producers of the same product join one group. Each share and quality status stays visible separately.',
                },
                {
                  Icon: Ship,
                  bn: 'লাইসেন্সপ্রাপ্ত রপ্তানিকারক গ্রহণ করেন', en: 'A licensed exporter accepts',
                  bodyBn: 'প্রস্তুত চালান রপ্তানিকারক নিজের লাইসেন্সে গ্রহণ করেন। তার ফি শতাংশ আগে থেকেই স্বচ্ছভাবে লেখা থাকে।',
                  bodyEn: 'The exporter accepts the ready shipment under their license, with their fee percent stated transparently up front.',
                },
                {
                  Icon: Globe,
                  bn: 'ক্রেতার কাছে পৌঁছায়', en: 'It reaches the buyer',
                  bodyBn: 'কাগজপত্র আর শর্ত মিলিয়ে চালান ক্রেতার দিকে যায়। টাকা প্ল্যাটফর্মে থাকে না, লেনদেন দুই পক্ষের নিজেদের পথে হয়।',
                  bodyEn: 'With documents and terms checked, the shipment moves to the buyer. Money never sits on the platform; payment stays between the two sides.',
                },
              ].map((step, index) => (
                <li key={step.en} className={cardClass}>
                  <p className="mb-3 flex items-center gap-2">
                    <span className="rounded-xl bg-[#006A4E]/10 p-2 text-[#006A4E] dark:text-emerald-200">
                      <step.Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {t(`ধাপ ${index + 1}`, `Step ${index + 1}`)}
                    </span>
                  </p>
                  <h3 className="font-bold text-slate-900 dark:text-white">{t(step.bn, step.en)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(step.bodyBn, step.bodyEn)}</p>
                </li>
              ))}
            </ol>
            <aside className="overflow-hidden rounded-3xl text-white shadow-sm lg:col-span-2" style={{ backgroundColor: GREEN }}>
              <div className="h-1.5" style={{ backgroundColor: RED }} aria-hidden="true" />
              <div className="space-y-4 p-6">
                <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                  {t('ডেমো উদাহরণ', 'Demo example')}
                </p>
                <h3 className="text-xl font-extrabold">
                  {t('পাটের গ্রুপ, তুরস্কের দিকে', 'Jute group, bound for Turkey')}
                </h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-3 border-b border-white/15 pb-2">
                    <dt className="text-white/75">{t('উৎপাদক', 'Producers')}</dt>
                    <dd className="font-bold">{t('১০ জন', '10 people')}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-white/15 pb-2">
                    <dt className="text-white/75">{t('প্রত্যেকের অংশ', 'Each share')}</dt>
                    <dd className="font-bold">{t('১ টন', '1 ton')}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-white/15 pb-2">
                    <dt className="text-white/75">{t('মোট চালান', 'Total shipment')}</dt>
                    <dd className="font-bold">{t('১০ টন', '10 tons')}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/75">{t('পণ্য', 'Product')}</dt>
                    <dd className="text-end font-bold">
                      {t('তোষা পাট', 'Tossa jute')}
                    </dd>
                  </div>
                </dl>
                <p className="text-sm leading-relaxed text-white/85">
                  {t(
                    'আরও ডেমো গ্রুপ আছে: আনারসের আঁশ জাপানে, তাজা সবজি সংযুক্ত আরব আমিরাতে, বাঁশের হস্তশিল্প জাপানে, সিরামিক যুক্তরাষ্ট্রে, পাটকাঠির চারকোল চীনে। সবই ডেমো বলে চিহ্নিত।',
                    'More demo groups exist: pineapple fiber to Japan, fresh vegetables to the UAE, bamboo handicrafts to Japan, ceramics to the USA, jute-stick charcoal to China. All labelled demo.',
                  )}
                </p>
                <Link to={protectedLink(user, '/ecosystem#eco-groups')} className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-[#006A4E] transition hover:bg-[#F4F0E6] focus:outline-none focus:ring-2 focus:ring-white/60 active:translate-y-px">
                  {t('গ্রুপে যোগ দিতে শুরু করি', 'Start to join a group')}
                  <ArrowRight className={arrowClass} aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </section>

        {/* Roles */}
        <section id="roles" className="space-y-6">
          {heading(
            'আপনার ভূমিকা বেছে নিন',
            'Choose your role',
            'প্রতিটি ভূমিকার কাজ, সংযোগ আর পরের ধাপ আলাদা। যেখানেই থাকুন, সেখান থেকেই শুরু করা যায়।',
            'Each role has its own work, connections and next step. Start from wherever you already are.',
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ROLES.map((role) => (
              <article key={role.key} className={`${cardClass} flex flex-col`}>
                <p className="mb-3 flex items-center gap-3">
                  <span className="rounded-2xl bg-[#006A4E]/10 p-2.5 text-[#006A4E] dark:text-emerald-200">
                    <role.Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="text-lg font-extrabold text-slate-900 dark:text-white">{t(role.bn, role.en)}</span>
                </p>
                <p className="flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {t(role.bodyBn, role.bodyEn)}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link to={user ? ROLE_HOME[user.role] ?? '/ecosystem' : `/register?role=${role.key}`} className={primaryBtn}>
                    {user
                      ? t('আমার জায়গায় যাই', 'Go to my place')
                      : t('এই ভূমিকায় শুরু করি', 'Start in this role')}
                    <ArrowRight className={arrowClass} aria-hidden="true" />
                  </Link>
                  <Link to={role.explore.startsWith('/services/') ? role.explore : protectedLink(user, role.explore)} className={ghostBtn}>
                    {t(role.exploreBn, role.exploreEn)}
                  </Link>
                </div>
              </article>
            ))}
            <article className="flex flex-col justify-center rounded-3xl border border-dashed border-[#006A4E]/40 bg-[#006A4E]/5 p-6 dark:border-emerald-300/40">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {t('কোন ভূমিকা আপনার, ঠিক বুঝতে পারছেন না?', 'Not sure which role is yours?')}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t(
                  'ইকোসিস্টেম ঘুরে দেখুন। উৎপাদক থেকে ক্রেতা পর্যন্ত পুরো পথটা দেখলে নিজের জায়গাটা পরিষ্কার হয়ে যাবে।',
                  'Look around the ecosystem first. Seeing the whole path from producer to buyer makes your own place clear.',
                )}
              </p>
              <Link to={protectedLink(user, '/ecosystem')} className={`${ghostBtn} mt-5 self-start`}>
                {t('ইকোসিস্টেম দেখুন', 'Explore the ecosystem')}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          </div>
        </section>

        {/* Sectors */}
        <section id="sectors" className="space-y-6">
          {heading(
            'ক্যাটালগে ৮৬টি রপ্তানি খাত ও নিশ, নিচে উদাহরণ',
            '86 export sectors and niches in the catalog, examples below',
            'তৈরি পোশাক থেকে সাইকেল পর্যন্ত। প্রতিটি খাতে সম্ভাব্য বাজার, HS কোডের ধারণা আর দল বেঁধে পাঠানো কতটা সহজ, তা দেওয়া আছে। শুল্কের হিসাব আনুমানিক, চালানের আগে বর্তমান হার মিলিয়ে নিন।',
            'From ready-made garments to bicycles. Each sector shows likely markets, an HS code guide and how well group shipment fits. Duty notes are indicative; check the current tariff before shipment.',
          )}
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            {SECTORS.map((sector) => (
              <li key={sector.key} className="overflow-hidden rounded-3xl border border-[#006A4E]/15 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
                <img
                  src={sector.image}
                  alt={t(sector.bn, sector.en)}
                  width="480"
                  height="360"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="space-y-1.5 p-4">
                  <h3 className="font-bold leading-snug text-slate-900 dark:text-white">{t(sector.bn, sector.en)}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    HS {sector.hs} | {sector.markets}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E] dark:text-emerald-200">
                    <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {fitLabel(sector.fit)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <ul className="grid grid-cols-3 gap-3 md:grid-cols-6 xl:grid-cols-8" aria-label={t('প্রাকৃতিক আঁশ ও নিশ পণ্য', 'Natural fibers and niche products')}>
            {FIBER_STRIP.map(([key, bn, en]) => (
              <li key={key} className="overflow-hidden rounded-2xl border border-[#006A4E]/15 bg-white dark:border-white/10 dark:bg-slate-900">
                <img src={`/images/ecosystem/product-${key}.svg`} alt={t(bn, en)} width="320" height="320" loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
                <p className="p-2 text-xs font-semibold leading-snug">{t(bn, en)}</p>
              </li>
            ))}
          </ul>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t(
              'খাত অনুযায়ী লাগা কাগজের তালিকা লাইসেন্স পরামর্শে আছে, যেমন তাজা সবজিতে ফাইটোস্যানিটারি সনদ ও উৎস সনদ, পাটে উৎস সনদ।',
              'Sector document lists live in the license consultancy, for example phytosanitary and certificate of origin for fresh vegetables, and certificate of origin for jute.',
            )}
          </p>
        </section>

        {/* Discovery */}
        <section id="discovery" className="space-y-6">
          {heading(
            'জেলা ধরে মানুষ খুঁজুন, মানচিত্রে দেখুন',
            'Find people by district, see them on the map',
            'খাত, জেলা, ভূমিকা, লাইসেন্সের অবস্থা আর পরিমাণ দিয়ে খুঁজুন। জেলার মানচিত্রে দেখা যায় কোথায় উৎপাদক আর রপ্তানিকারক আছেন, জেলা বাছলে তালিকা সেই অনুযায়ী ছোট হয়ে আসে।',
            'Search by sector, district, role, license status and quantity. The district map shows where producers and exporters are, and picking a district narrows the list below it.',
          )}
          <div className="grid gap-6 lg:grid-cols-2">
            <figure className="overflow-hidden rounded-3xl border border-[#006A4E]/15 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
              <img
                src="/images/export-cartons.jpg"
                alt={t('রপ্তানির জন্য প্রস্তুত কার্টন', 'Cartons ready for export')}
                width="960"
                height="640"
                loading="lazy"
                decoding="async"
                className="aspect-[3/2] w-full object-cover"
              />
              <figcaption className="flex flex-wrap gap-2 p-5">
                {DISTRICTS.map((district) => (
                  <span key={district.en} className={chipClass}>
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {t(district.bn, district.en)}
                  </span>
                ))}
              </figcaption>
            </figure>
            <div className="space-y-4">
              {[
                {
                  Icon: Search,
                  bn: 'নিজের জেলার কাছের মানুষ আগে',
                  en: 'People near your district first',
                  bodyBn: 'কাছের উৎপাদকদের সঙ্গে দল গড়া সহজ, পণ্য এক জায়গায় আনতেও খরচ কম। তাই খোঁজ শুরু হয় জেলা দিয়ে।',
                  bodyEn: 'Grouping with nearby producers is easier and gathering goods costs less, so discovery starts with district.',
                },
                {
                  Icon: Lock,
                  bn: 'খোঁজা যায়, কিন্তু যোগাযোগ সম্মতিতে',
                  en: 'Discoverable, but contact by consent',
                  bodyBn: 'প্রোফাইল, খাত, জেলা আর পরিমাণ দেখা যায়। ফোন বা ইমেইল দেখা যায় শুধু দুই পক্ষ রাজি হলে, তার আগে যোগাযোগের তথ্য বন্ধ থাকে।',
                  bodyEn: 'Profile, sector, district and quantity are visible. Phone and email appear only when both sides agree; until then contact details stay hidden.',
                },
                {
                  Icon: Users,
                  bn: 'কমিউনিটি গ্রুপও আছে',
                  en: 'Community groups too',
                  bodyBn: 'কুমিল্লার তাজা সবজি চাষি, ফরিদপুরের পাট শিল্পী, ঢাকার নতুন রপ্তানিকারক, এমন গ্রুপে নিজের খাতের মানুষের সঙ্গে থাকা যায়।',
                  bodyEn: 'Groups such as Cumilla fresh vegetable growers, Faridpur jute makers and Dhaka new exporters keep you with people in your sector.',
                },
              ].map((item) => (
                <article key={item.en} className={`${cardClass} flex gap-4`}>
                  <span className="h-fit shrink-0 rounded-2xl bg-[#006A4E]/10 p-2.5 text-[#006A4E] dark:text-emerald-200">
                    <item.Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{t(item.bn, item.en)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(item.bodyBn, item.bodyEn)}</p>
                  </div>
                </article>
              ))}
              <Link to={protectedLink(user, '/ecosystem#eco-discovery')} className={primaryBtn}>
                {t('মানুষ খুঁজতে যাই', 'Go to discovery')}
                <ArrowRight className={arrowClass} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Service 2: export license consultancy */}
        <section id="service-license" className="scroll-mt-24 space-y-6">
          <span id="license" className="block scroll-mt-24" aria-hidden="true" />
          {heading(
            'সেবা ২: রপ্তানি লাইসেন্স পরামর্শ, কোন কাগজ, কোথা থেকে, এরপর কী',
            'Service 2: Export license consultancy, which paper, from where, what next',
            'ট্রেড লাইসেন্স থেকে ইআরসি পর্যন্ত ধাপগুলো সাজানো আছে ব্যবসার ধরন আর খাত অনুযায়ী। প্রতিটি ধাপে লেখা আছে কাগজটা কোথা থেকে পাবেন, জমা হয়েছে কিনা, আর আপনার পরের একটিমাত্র কাজ কী।',
            'Steps from trade licence to ERC are arranged by business type and sector. Each step says where the document comes from, whether it is submitted, and what your single next action is.',
          )}
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                Icon: Mic,
                bn: 'কণ্ঠে বা লিখে বলুন', en: 'Say it by voice or in writing',
                bodyBn: 'আপনার ব্যবসার ধরন, পণ্য আর কোথায় আটকে আছেন, কণ্ঠে বলুন বা লিখে জানান। লিখতে অসুবিধা হলে কণ্ঠেই শুরু করা যায়।',
                bodyEn: 'Tell us your business type, product and where you are stuck, by voice or in writing. If writing is hard, start by voice.',
              },
              {
                Icon: FileCheck2,
                bn: 'কাগজের তালিকা পান', en: 'Get your paper list',
                bodyBn: 'কোন কাগজ লাগবে, কোনটি কোথা থেকে পাবেন, কোনটি ইতিমধ্যে আছে, সব লিখিত চেকলিস্টে সাজানো থাকে।',
                bodyEn: 'Which papers you need, where each one comes from, and which you already have, all arranged in a written checklist.',
              },
              {
                Icon: ArrowRight,
                bn: 'পরের একটি কাজ করুন', en: 'Do the one next action',
                bodyBn: 'একবারে সব নয়। এখনকার একটিমাত্র কাজ শেষ করুন, কাগজ জমা দিন বা ভল্টে তুলুন, তারপর পরের ধাপ খুলে যায়।',
                bodyEn: 'Not everything at once. Finish the single action in front of you, submit or vault the paper, and the next step opens.',
              },
              {
                Icon: BadgeCheck,
                bn: 'উত্তর লিখিতও থাকে', en: 'The answer stays in writing',
                bodyBn: 'কণ্ঠে শোনা পরামর্শের সারাংশ লিখিতও পাওয়া যায়, যাতে পরে মিলিয়ে দেখা যায় কোন কাগজে কী করতে হবে।',
                bodyEn: 'Advice heard by voice also comes as a written summary, so you can check later what each paper needs.',
              },
            ].map((step, index) => (
              <li key={step.en} className={cardClass}>
                <p className="mb-3 flex items-center gap-2">
                  <span className="rounded-xl bg-[#006A4E]/10 p-2 text-[#006A4E] dark:text-emerald-200">
                    <step.Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{t(`ধাপ ${index + 1}`, `Step ${index + 1}`)}</span>
                </p>
                <h3 className="font-bold text-slate-900 dark:text-white">{t(step.bn, step.en)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(step.bodyBn, step.bodyEn)}</p>
              </li>
            ))}
          </ol>
          <div className="grid gap-6 lg:grid-cols-5">
            <ol className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
              {licenseSteps.map((step, index) => (
                <li key={step.en} className={cardClass}>
                  <p className="text-xs font-semibold text-slate-500">
                    {t(`ধাপ ${index + 1}`, `Step ${index + 1}`)}
                  </p>
                  <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{t(step.bn, step.en)}</h3>
                  <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                    <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E] dark:text-emerald-200" aria-hidden="true" />
                    {t(step.whereBn, step.whereEn)}
                  </p>
                </li>
              ))}
            </ol>
            <aside className={`${cardClass} space-y-4 lg:col-span-2`}>
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                <FileCheck2 className="h-6 w-6 text-[#006A4E] dark:text-emerald-200" aria-hidden="true" />
                {t('যা যা পাবেন', 'What you get')}
              </h3>
              <ul className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                <li className="flex gap-2">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E] dark:text-emerald-200" aria-hidden="true" />
                  {t(
                    'একক মালিকানা, অংশীদারি, লিমিটেড কোম্পানি ও কারখানা, চার ধরনের ব্যবসার আলাদা চেকলিস্ট, ৮৬টি খাতের কাগজসহ।',
                    'Separate checklists for proprietorship, partnership, limited company and manufacturer, with documents for all 86 sectors.',
                  )}
                </li>
                <li className="flex gap-2">
                  <FolderLock className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E] dark:text-emerald-200" aria-hidden="true" />
                  {t(
                    'কাগজের ভল্টে মেয়াদ শেষের তারিখ থাকে, যাতে নবায়নের সময় পার হয়ে না যায়।',
                    'A document vault tracks expiry dates, so a renewal never slips past unnoticed.',
                  )}
                </li>
                <li className="flex gap-2">
                  <Calculator className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E] dark:text-emerald-200" aria-hidden="true" />
                  {t(
                    'ফি ও সময়ের হিসাব আনুমানিক বলে লেখা থাকে। যেমন ইআরসি ফি আনুমানিক ১০,০০০ টাকা ও ভ্যাটসহ ১১,৫০০ টাকা, সিসিআইঅ্যান্ডইতে যাচাই করে নিন।',
                    'Fees and timelines are labelled estimates. For example the ERC fee is an estimated 10,000 BDT, 11,500 BDT with VAT; confirm with CCI&E.',
                  )}
                </li>
                <li className="flex gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E] dark:text-emerald-200" aria-hidden="true" />
                  {t(
                    'এটি সাধারণ তথ্য, আইনি পরামর্শ নয়। সূত্র হিসেবে সিসিআইঅ্যান্ডই, রপ্তানি উন্নয়ন ব্যুরো ও খাতের কর্তৃপক্ষের নাম দেওয়া থাকে।',
                    'General information only, not legal advice. Sources named include CCI&E, the Export Promotion Bureau and sector bodies.',
                  )}
                </li>
              </ul>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link to={protectedLink(user, '/ecosystem#eco-license')} className={primaryBtn}>
                  {t('আমার চেকলিস্ট শুরু করি', 'Start my checklist')}
                  <ArrowRight className={arrowClass} aria-hidden="true" />
                </Link>
                <Link to={protectedLink(user, '/ecosystem#eco-license')} className={ghostBtn}>
                  {t('লাইসেন্স অংশে যাই', 'Go to the license section')}
                </Link>
              </div>
            </aside>
          </div>
        </section>

        {/* Service 3: buyer connection */}
        <section id="service-buyers" className="scroll-mt-24 space-y-6">
          {heading(
            'সেবা ৩: ক্রেতার সঙ্গে সংযোগ',
            'Service 3: Buyer connection',
            'রপ্তানিকারক ও কারখানা এখানে ক্রেতার চাহিদার সঙ্গে যুক্ত হন। ক্রেতা কোন দেশের, কী পরিমাণ চান, কোন কাগজ কীভাবে চান, সেই অনুযায়ী কাগজপত্র তার দেশের ভাষায় খসড়া করা যায়।',
            'Exporters and factories connect with buyer demand here. Papers are drafted around what the buyer expects, in the language of the buyer country.',
          )}
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                Icon: Search,
                bn: 'ক্রেতার চাহিদা দেখুন', en: 'See buyer demand',
                bodyBn: 'ক্যাটালগে ক্রেতার দেশ, পণ্যের খাত আর চাহিদার ধরন দেখুন। পাট, আনারসের আঁশ, তাজা সবজি থেকে তৈরি পোশাক পর্যন্ত।',
                bodyEn: 'Browse buyer country, product sector and demand type in the catalog, from jute, pineapple fiber and fresh vegetables to garments.',
              },
              {
                Icon: Users,
                bn: 'সঠিক বিক্রেতার সঙ্গে মিল', en: 'Match the right seller',
                bodyBn: 'প্রস্তুত লট, কারখানার সক্ষমতা আর লাইসেন্সের অবস্থা দেখে মিল ঠিক হয়। যোগাযোগের তথ্য দুই পক্ষের সম্মতির পরেই খোলে।',
                bodyEn: 'Ready lots, factory capacity and license status guide the match. Contact details open only after both sides agree.',
              },
              {
                Icon: Languages,
                bn: 'ক্রেতার ভাষায় কাগজ', en: 'Papers in the buyer language',
                bodyBn: 'কোটেশন, প্রফরমা ইনভয়েস, প্যাকিং তালিকা আর সনদের খসড়া ক্রেতার দেশের ভাষায় সাজানো যায়, যাতে ক্রেতা নিজের ভাষায় শর্ত পড়তে পারেন।',
                bodyEn: 'Quotations, proforma invoices, packing lists and certificate drafts can be prepared in the buyer country language, so the buyer reads terms in their own language.',
              },
              {
                Icon: FileCheck2,
                bn: 'যাচাই করে পাঠান', en: 'Check, then send',
                bodyBn: 'খসড়া পাঠানোর আগে দর, পরিমাণ, শর্ত আর ভাষা নিজে মিলিয়ে নিন। টাকা প্ল্যাটফর্মে থাকে না, লেনদেন দুই পক্ষের নিজেদের ব্যাংক পথে হয়।',
                bodyEn: 'Check price, quantity, terms and language yourself before sending any draft. Money never sits on the platform; payment stays on the bank route of the two sides.',
              },
            ].map((step, index) => (
              <li key={step.en} className={cardClass}>
                <p className="mb-3 flex items-center gap-2">
                  <span className="rounded-xl bg-[#006A4E]/10 p-2 text-[#006A4E] dark:text-emerald-200">
                    <step.Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{t(`ধাপ ${index + 1}`, `Step ${index + 1}`)}</span>
                </p>
                <h3 className="font-bold text-slate-900 dark:text-white">{t(step.bn, step.en)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(step.bodyBn, step.bodyEn)}</p>
              </li>
            ))}
          </ol>
          <div className={`${cardClass} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
            <div className="space-y-2">
              <h3 className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white">
                <Languages className="h-5 w-5 text-[#006A4E] dark:text-emerald-200" aria-hidden="true" />
                {t('কাগজের ভাষা ক্রেতার দেশ অনুযায়ী', 'Document language follows the buyer country')}
              </h3>
              <ul className="flex flex-wrap gap-2" aria-label={t('কাগজের ভাষার উদাহরণ', 'Example document languages')}>
                {['English', 'العربية', '日本語', '中文', 'Deutsch', 'Français'].map((language) => (
                  <li key={language} className={chipClass}>{language}</li>
                ))}
              </ul>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t(
                  'ভাষা বদলালেও সংখ্যা, HS কোড আর শর্ত একই থাকে। খসড়া চূড়ান্ত নয়, পাঠানোর আগে মিলিয়ে নিতে হয়।',
                  'Numbers, HS codes and terms stay the same when the language changes. Drafts are not final; check them before sending.',
                )}
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <Link to={protectedLink(user, '/buyers')} className={`${primaryBtn} min-h-11`}>
                {t('ক্রেতা ক্যাটালগ দেখুন', 'Open the buyer catalog')}
                <ArrowRight className={arrowClass} aria-hidden="true" />
              </Link>
              <Link to={protectedLink(user, '/dealroom')} className={`${ghostBtn} min-h-11`}>
                {t('ডিলের জায়গায় যাই', 'Go to the deal room')}
              </Link>
            </div>
          </div>
        </section>

        {/* Demo platform and global buyers */}
        <section id="buyers" className="space-y-6">
          {heading(
            'পুরো প্ল্যাটফর্মটা ডেমো দিয়ে সাজানো, যাতে কাজটা দেখা যায়',
            'The full platform, filled with labelled demo data so the work is visible',
            '১২৮ জন ডেমো ব্যবহারকারী দিয়ে উৎপাদনের তালিকা, গ্রুপ শিপমেন্ট, প্রশিক্ষণ, কমিউনিটি, কাগজের ভল্ট আর নোটিফিকেশন, সবই চালু অবস্থায় দেখা যায়। প্রতিটি ডেমো প্রোফাইল ডেমো বলেই চিহ্নিত, এগুলো প্রকৃত ক্রেতা বা সম্পন্ন রপ্তানি নয়।',
            'With 128 demo users, production listings, group shipments, training, community, the document vault and notifications all appear working. Every demo profile is labelled demo; these are not actual buyers or completed exports.',
          )}
          <ul className="flex flex-wrap gap-2" aria-label={t('ডেমো ব্যবহারকারীর ভাগ', 'Demo user breakdown')}>
            {DEMO_BREAKDOWN.map((item) => (
              <li key={item.en} className={chipClass}>
                {t(item.bn, item.en)}: {item.count}
              </li>
            ))}
            <li className={chipClass}>{t('মোট ১২৮ জন, সবাই ডেমো', '128 in total, all demo')}</li>
          </ul>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { Icon: Boxes, bn: 'উৎপাদনের তালিকা', en: 'Production listings', bodyBn: 'কে কী তৈরি করেন, কতটা দিতে পারবেন, কোন জেলায়।', bodyEn: 'Who makes what, how much they can supply, and in which district.' },
              { Icon: GraduationCap, bn: 'বাংলায় প্রশিক্ষণ', en: 'Training in Bangla', bodyBn: 'রপ্তানির শুরু, গ্রুপ শিপমেন্ট, লাইসেন্সের ধাপ, ক্রেতার আস্থা, এমন ছোট ছোট পাঠ। শেষ করলে স্বীকৃতি প্ল্যাটফর্মের ভেতরেই, এটি সরকারি সনদ নয়।', bodyEn: 'Short lessons on export basics, group shipment, license steps and buyer trust. Completion is recognised inside the platform only, not a government certificate.' },
              { Icon: FolderLock, bn: 'কাগজের ভল্ট', en: 'Document vault', bodyBn: 'লাইসেন্সের কাগজ আর মেয়াদের তারিখ এক জায়গায়।', bodyEn: 'License documents and expiry dates in one place.' },
              { Icon: Bell, bn: 'নোটিফিকেশন', en: 'Notifications', bodyBn: 'গ্রুপে যোগ, কাগজের অবস্থা বদল, এমন খবর সময়মতো পৌঁছায়।', bodyEn: 'Group joins and document status changes arrive in time.' },
            ].map((item) => (
              <article key={item.en} className={cardClass}>
                <span className="mb-3 inline-block rounded-2xl bg-[#006A4E]/10 p-2.5 text-[#006A4E] dark:text-emerald-200">
                  <item.Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-bold text-slate-900 dark:text-white">{t(item.bn, item.en)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(item.bodyBn, item.bodyEn)}</p>
              </article>
            ))}
          </div>

          <div className="space-y-4 pt-2">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {t('বিশ্বের নানা শহরের ক্রেতা, ডেমো প্রোফাইলে', 'Buyers from cities around the world, as demo profiles')}
            </h3>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t(
                'হামবুর্গ থেকে টোকিও, গুয়াংজু থেকে লন্ডন, ক্রেতার দিকটা কেমন দেখায় তা এই আটটি ডেমো প্রোফাইলে বোঝা যায়। ছবিগুলো উদাহরণমূলক ডেমো ছবি। এরা যাচাই করা ফোনবুক নন, যোগাযোগের তথ্য দুই পক্ষের সম্মতি ছাড়া দেখানো হয় না।',
                'From Hamburg to Tokyo and Guangzhou to London, these eight demo profiles show how the buyer side looks. Portraits are illustrative demo portraits. They are not a verified phonebook, and contact details never appear without mutual consent.',
              )}
            </p>
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {BUYERS.map((buyer) => (
                <li key={buyer.name} className="overflow-hidden rounded-3xl border border-[#006A4E]/15 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
                  <img
                    src={`/images/ecosystem/portrait-global-${buyer.portrait}.svg`}
                    alt={t(`ডেমো ক্রেতা ${buyer.name}`, `Demo buyer ${buyer.name}`)}
                    width="480"
                    height="360"
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="space-y-1 p-4">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{buyer.name}</span>
                      <span className="rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ backgroundColor: RED }}>
                        {t('ডেমো', 'Demo')}
                      </span>
                    </p>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{buyer.company}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <Link to={protectedLink(user, '/buyers')} className={primaryBtn}>
                {t('ক্রেতা ক্যাটালগ দেখুন', 'Open the buyer catalog')}
                <ArrowRight className={arrowClass} aria-hidden="true" />
              </Link>
              <Link to={protectedLink(user, '/ecosystem')} className={ghostBtn}>
                {t('বিক্রেতা হিসেবে যোগ দিন', 'Join as a seller')}
              </Link>
            </div>
          </div>
        </section>

        {/* Business model */}
        <section id="business-model" className="space-y-6">
          {heading(
            'ব্যবসার মডেল, পরিষ্কার হিসাব',
            'The business model, with the maths shown',
            'মাসে ১,০০০ টাকা সাবস্ক্রিপশন, আর সফল চালানে ১ শতাংশ। নিচের বড় অঙ্কটা আনুমানিক হিসাব, আজকের আয় নয়।',
            'A subscription of 1,000 BDT per month, plus 1 percent on a successful shipment. The large figure below is an estimate, not revenue today.',
          )}
          <div className="grid gap-4 md:grid-cols-3">
            <article className={cardClass}>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{t('সাবস্ক্রিপশন', 'Subscription')}</p>
              <p className="mt-2 text-4xl font-extrabold" style={{ color: GREEN }}>
                {t('১,০০০ টাকা', '1,000 BDT')}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {t('প্রতি মাসে, প্রতি কারখানা বা ব্যবসা', 'Per month, per factory or business')}
              </p>
            </article>
            <article className={cardClass}>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{t('সফল চালানে', 'On a successful shipment')}</p>
              <p className="mt-2 text-4xl font-extrabold" style={{ color: GREEN }}>1%</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {t(
                  'শুধু চালান সফল হলেই। চালান না হলে এই ফি নেই, আর টাকা প্ল্যাটফর্মে রাখা হয় না।',
                  'Only when a shipment succeeds. No shipment, no such fee, and money is never held on the platform.',
                )}
              </p>
            </article>
            <article className="rounded-3xl p-6 text-white shadow-sm" style={{ backgroundColor: GREEN }}>
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white/80">
                {t('বছরে সম্ভাব্য সাবস্ক্রিপশন আয়', 'Possible yearly subscription revenue')}
                <span className="rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ backgroundColor: RED }}>
                  {t('আনুমানিক হিসাব', 'Estimate')}
                </span>
              </p>
              <p className="mt-2 text-4xl font-extrabold">
                {t('১২০ কোটি টাকা', '120 crore BDT')}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/85">
                {t(
                  'হিসাবটা এমন: ১ লাখ কারখানা, মাসে ১,০০০ টাকা করে, ১২ মাস। এটি আনুমানিক হিসাব, ১ শতাংশ চালান ফি এতে ধরা হয়নি, আর এটি আজকের আয় নয়।',
                  'The maths: 1 lakh factories at 1,000 BDT a month for 12 months. This is an estimate, the 1 percent shipment fee is not counted in it, and it is not revenue today.',
                )}
              </p>
            </article>
          </div>
        </section>

        {/* Trust */}
        <section id="trust" className="space-y-6">
          {heading(
            'আস্থার শর্ত, লুকানো কিছু নেই',
            'Trust conditions, with nothing hidden',
            'যা করা হয় না, তাও পরিষ্কার করে বলা আছে। সম্মতি ছাড়া যোগাযোগের তথ্য নয়, টাকা রাখা হয় না, আনুমানিক হিসাব আনুমানিক বলেই লেখা।',
            'What the platform does not do is stated just as clearly. No contact details without consent, no money held, and estimates labelled as estimates.',
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trustItems.map((item) => (
              <article key={item.en} className={cardClass}>
                <span className="mb-3 inline-block rounded-2xl bg-[#006A4E]/10 p-2.5 text-[#006A4E] dark:text-emerald-200">
                  <item.Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-bold leading-snug text-slate-900 dark:text-white">{t(item.bn, item.en)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(item.bodyBn, item.bodyEn)}</p>
              </article>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="space-y-6">
          {heading(
            'শুরু করার আগে সাধারণ প্রশ্ন',
            'Common questions before starting',
            'পাট, আনারসের আঁশ, তাজা সবজি, ছোট উৎপাদন, লাইসেন্স আর টাকা নিয়ে সবচেয়ে বেশি জিজ্ঞাসা করা প্রশ্নগুলো।',
            'The questions asked most about jute, pineapple fiber, fresh vegetables, small production, licenses and money.',
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {faqs.map((faq) => (
              <details key={faq.qEn} className={`${cardClass} group`}>
                <summary className="cursor-pointer font-bold text-slate-900 marker:text-[#006A4E] dark:text-white">
                  {t(faq.qBn, faq.qEn)}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(faq.aBn, faq.aEn)}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing */}
        <section className="overflow-hidden rounded-3xl text-white shadow-sm" style={{ backgroundColor: GREEN }}>
          <div className="h-1.5" style={{ backgroundColor: RED }} aria-hidden="true" />
          <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-3">
            <div className="space-y-3 lg:col-span-2">
              <h2 className="text-3xl font-extrabold leading-tight">
                {t('শুরু হোক আপনার একটি পণ্য দিয়ে।', 'Start with one product.')}
              </h2>
              <p className="max-w-2xl leading-relaxed text-white/85">
                {t(
                  'সব তথ্য একবারে দিতে হবে না। যা জানা আছে, তা দিয়েই শুরু করুন। উৎপাদক হলে গ্রুপে যোগ দিন, নতুন হলে লাইসেন্সের প্রথম ধাপটা শেষ করুন, ক্রেতা হলে ক্যাটালগ দেখুন।',
                  'Bring what you know and build the rest as you go. Producers join a group, new exporters finish the first license step, buyers open the catalog.',
                )}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link to={destination} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-[#006A4E] transition hover:bg-[#F4F0E6] focus:outline-none focus:ring-2 focus:ring-white/60 active:translate-y-px">
                {user ? t('আমার কাজে ফিরি', 'Return to my workspace') : t('অ্যাকাউন্ট খুলি', 'Create my account')}
                <ArrowRight className={arrowClass} aria-hidden="true" />
              </Link>
              <Link to={protectedLink(user, '/ecosystem')} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/40 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/60 active:translate-y-px">
                {t('ইকোসিস্টেম ঘুরে দেখি', 'Explore the ecosystem')}
              </Link>
              <Link to={protectedLink(user, '/buyers')} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/40 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/60 active:translate-y-px">
                {t('ক্রেতা ক্যাটালগ দেখি', 'Open the buyer catalog')}
              </Link>
            </div>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 pb-4 text-sm text-slate-500 dark:text-slate-400">
          <p>
            ExportPilot AI |{' '}
            {t(
              'বাংলাদেশের উৎপাদক থেকে বিশ্ব ক্রেতা পর্যন্ত, সম্মতি আর স্বচ্ছ হিসাবের ভিত্তিতে।',
              'From Bangladeshi producers to global buyers, built on consent and transparent figures.',
            )}
          </p>
          <p className="flex gap-4">
            <Link to={protectedLink(user, '/ecosystem')} className="font-semibold text-[#006A4E] hover:underline dark:text-emerald-200">
              {t('ইকোসিস্টেম', 'Ecosystem')}
            </Link>
            <Link to={protectedLink(user, '/buyers')} className="font-semibold text-[#006A4E] hover:underline dark:text-emerald-200">
              {t('ক্রেতা', 'Buyers')}
            </Link>
            <Link to="/pitch-deck" className="font-semibold text-[#006A4E] hover:underline dark:text-emerald-200">
              {t('পিচ ডেক, ৫ স্লাইড', 'Pitch deck, 5 slides')}
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
};
