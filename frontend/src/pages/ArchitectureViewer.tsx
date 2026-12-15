import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRight,
  Factory,
  Globe2,
  FileText,
  ShieldCheck,
  Leaf,
  Layers,
  Cpu,
  Workflow,
  Server,
  CheckCircle,
} from 'lucide-react';
import { HumanBadge, SourceDisclosure } from '../components/ui/SourceDisclosure';

interface ArchitectureLayer {
  id: number;
  number: string;
  nameBn: string;
  nameEn: string;
  tagBn: string;
  tagEn: string;
  stack: string;
  latency: string;
  descriptionBn: string;
  descriptionEn: string;
  responsibilitiesBn: string[];
  responsibilitiesEn: string[];
  specs: { labelBn: string; labelEn: string; value: string }[];
}

const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    id: 1,
    number: '01',
    nameBn: 'ব্যবহারকারী ইন্টারঅ্যাকশন স্তর',
    nameEn: 'User Interaction Layer',
    tagBn: 'ফ্রন্টএন্ড ক্লায়েন্ট',
    tagEn: 'Frontend Client',
    stack: 'React 19 SPA + Vite + Tailwind CSS + Lucide Icons',
    latency: 'Interactive page',
    descriptionBn: 'সরাসরি কারখানা মেঝে ও অফিসের যেকোনো স্ক্রিন রেজ্যুলিউশনে (৩২০ পিক্সেল থেকে ৪কে) সম্পূর্ণ রেসপনসিভ ও দ্বিভাষিক ইউজার ইন্টারফেস।',
    descriptionEn: 'Bangla and English interface for phones, factory floors, and desktop screens.',
    responsibilitiesBn: [
      'দ্বিভাষিক সমর্থন: শতভাগ খাঁটি ও সাবলীল বাংলা এবং আন্তর্জাতিক ইংরেজি ইন্টারফেস',
      'ফাস্ট / লাইট মোড: কম ব্যান্ডউইথ ও দুর্বল নেটওয়ার্কে ৩ডি ক্যানভাস বন্ধ করে তাৎক্ষণিক লোডিং',
      'এক্সেসিবিলিটি: ডব্লিউসিএজি ২.১ এএ স্ট্যান্ডার্ড এবং পূর্ণ কীবোর্ড ও স্ক্রিন রিডার সমর্থন',
      'সহজ ও পরিচ্ছন্ন ইন্টারফেস: জটিল কারিগরি কথা ছাড়াই কারখানার ব্যবহারের উপযোগী নকশা',
    ],
    responsibilitiesEn: [
      'Dual-locale support with native Bengali and international English interfaces',
      'Lite Mode toggle to bypass 3D WebGL canvases on low-bandwidth factory connections',
      'Keyboard focus, labels, and readable contrast in light and dark modes',
      'Clean, practical interface built for daily factory operations without clutter',
    ],
    specs: [
      { labelBn: 'ভিউস্প্যান সাপোর্ট', labelEn: 'Viewport Range', value: '320px to 4K' },
      { labelBn: 'ভাষা', labelEn: 'Languages', value: 'Bangla and English, with RTL support' },
      { labelBn: 'ব্যান্ডউইথ অপ্টিমাইজেশন', labelEn: 'Bandwidth Mode', value: 'Lite mode skips heavy 3D' },
    ],
  },
  {
    id: 2,
    number: '02',
    nameBn: 'অ্যাপ্লিকেশন ও সিকিউরিটি লজিক স্তর',
    nameEn: 'Application & Security Logic Layer',
    tagBn: 'এপিআই গেটওয়ে ও আরবিএসি',
    tagEn: 'API Gateway & RBAC',
    stack: 'FastAPI Python 3.12 ASGI + OAuth2 Bearer + HTTP-Only JWT Cookie',
    latency: 'API request',
    descriptionBn: 'সম্পূর্ণ ভূমিকা-ভিত্তিক অ্যাক্সেস কন্ট্রোল (RBAC), রেট লিমিটিং এবং কঠোর সেশন ভ্যালিডেশন সহ সুরক্ষিত অ্যাপ্লিকেশন এপিআই ব্যাকএন্ড।',
    descriptionEn: 'API layer with role-based access control, rate limiting, and session checks.',
    responsibilitiesBn: [
      'নিরাপদ প্রবেশাধিকার: উৎপাদক, নতুন রপ্তানিকারক, লাইসেন্সপ্রাপ্ত রপ্তানিকারক, কারখানার মালিক, ক্রেতা ও অডিটরের আলাদা সুবিধা, অ্যাডমিন এই ছয়টির গণনায় নেই',
      'নিরাপদ সেশন যাচাই: এইচটিটিপি-অনলি কুকি ও নিরাপদ টোকেন ব্যবস্থাপনা',
      'অবাঞ্ছিত প্রবেশ রোধ: অতিরিক্ত চেষ্টা হলে স্বয়ংক্রিয়ভাবে সাময়িক সীমাবদ্ধতা',
      'চুক্তির ধাপ নিয়ন্ত্রণ: এলসি পর্যালোচনা, প্রফরমা ইনভয়েস ও মাইলফলক অবস্থা সংরক্ষণ',
    ],
    responsibilitiesEn: [
      'Six user roles with separate access: producer, new exporter, licensed exporter, factory owner, verified buyer, and compliance auditor. Admin is not counted in the six user roles. Admin and auditor queues stay restricted to those roles.',
      'Dual-mode authentication with secure HTTP-only cookies and Bearer tokens',
      'Automated IP rate limiting and brute-force protection on authentication endpoints',
      'Deterministic trade deal state machine managing LC audits and proforma lifecycles',
    ],
    specs: [
      { labelBn: 'ভূমিকা ম্যাট্রিক্স', labelEn: 'Account Roles', value: '6 user roles, admin not counted' },
      { labelBn: 'টোকেন মেয়াদ', labelEn: 'Session Validity', value: '8 Hours (Sliding Expiry)' },
      { labelBn: 'এপিআই প্রোটোকল', labelEn: 'API Standard', value: 'RESTful + ASGI WebSocket' },
    ],
  },
  {
    id: 3,
    number: '03',
    nameBn: 'কৃত্রিম বুদ্ধিমত্তা ও বাংলা ভয়েস স্তর',
    nameEn: 'Voice Recognition & Trade Advisory Layer',
    tagBn: 'বাংলা কথ্য ভয়েস ও পরামর্শ',
    tagEn: 'Bangla Speech & Advisory',
    stack: 'Configured trade advice provider + Bangla speech to text where enabled',
    latency: 'Depends on provider',
    descriptionBn: 'রপ্তানির কাগজপত্র ব্যাখ্যা, কারখানার আঞ্চলিক কথ্য বাংলা ভয়েস বোঝা এবং বাণিজ্য পরামর্শ তৈরির মূল অংশ।',
    descriptionEn: 'Advisory layer combining Bangla speech input, where enabled, with structured trade guidance.',
    responsibilitiesBn: [
      'বাংলা কথ্য ভয়েস থেকে লেখা: কারখানার কর্মী ও মালিকের আঞ্চলিক বাংলা কথা সরাসরি স্পষ্ট লেখায় রূপান্তর',
      'বাণিজ্য শর্ত বিশ্লেষণ: দরকষাকষির ঝুঁকি ও ইনকোটার্মস শর্ত সহজ ভাষায় ব্যাখ্যা',
      'নির্ধারিত তথ্য ছক: অনুমানমূলক তথ্যের বদলে নির্ধারিত ঘর অনুযায়ী ফলাফল তৈরি',
      'একাধিক মডেল বিকল্প: প্রয়োজন অনুযায়ী অ্যাডমিন প্যানেল থেকে সহায়ক সেবা বদলানোর সুবিধা',
    ],
    responsibilitiesEn: [
      'Bangla speech to text for spoken factory and producer details, where the service is enabled',
      'Trade advice from the provider an admin has configured, with local rules as fallback',
      'Structured output checks. Draft fields still need human review before use.',
      'An admin can switch the configured advice provider. Personal details are screened first.'
    ],
    specs: [
      { labelBn: 'পরামর্শ সেবা', labelEn: 'Advice Provider', value: 'Configured by admin, local fallback' },
      { labelBn: 'বাংলা ভয়েস', labelEn: 'Bangla Voice', value: 'Speech to text where enabled' },
      { labelBn: 'আউটপুট যাচাই', labelEn: 'Output Check', value: 'Schema checked, human review required' },
    ],
  },
  {
    id: 4,
    number: '04',
    nameBn: 'তথ্য সংযোগ ও বাজার মানচিত্র স্তর',
    nameEn: 'Market Graph & Tariff Reference Layer',
    tagBn: 'বাজার ও শুল্ক মানচিত্র',
    tagEn: 'Trade Market Graph',
    stack: 'Directed Trade Graph + In-Memory Lookup + Local SQLite DB',
    latency: 'Catalog lookup',
    descriptionBn: '৮৬টি খাত ও নিশের ক্যাটালগ, তাজা সবজিসহ। উদাহরণ হিসেবে পাট ও আনারসের পাতার আঁশ আছে। শুল্ক ও বাজারের তথ্য নির্দেশক, চূড়ান্ত সিদ্ধান্তের আগে যাচাই করতে হয়।',
    descriptionEn: 'A catalog of 86 sectors and niches, including fresh vegetables, linked to HS codes, target markets, sample buyer profiles, and compliance notes. Examples include jute and pineapple leaf fiber. Tariff notes are indicative and need checking before a decision.',
    responsibilitiesBn: [
      '৮৬টি খাত ও নিশ: পোশাক, পাট, আনারসের পাতার আঁশ, তাজা সবজি ও অন্যান্য পণ্য একই ক্যাটালগে',
      'পোস্ট-এলডিসি ২০২৬ ট্যারিফ ইঞ্জিন: গ্র্যাজুয়েশন পরবর্তী ইউরোপীয় ইউনিয়ন, যুক্তরাজ্য, জাপান ও মার্কিন বাজারের শুল্ক পূর্বাভাস',
      'ইইউ সিবিএএম কার্বন ডাটাবেজ: স্কোপ-২ গ্রিড এমিশন ফ্যাক্টর এবং পণ্যের প্রতি টনে কার্বন ট্যাক্স দায় হিসাব',
      'বাংলাদেশ ব্যাংক ক্যাশ ইনসেনটিভ রুলস: সরকারি প্রজ্ঞাপন অনুসারে খাতের বৈধ ভর্তুকি ও ব্যাংকিং অডিট চেকলিস্ট',
    ],
    responsibilitiesEn: [
      'Directed trade graph lookup connecting goods, reference importers, and duty lines',
      'Post-LDC 2026 tariff reference checking preferential trade agreements across EU, UK, and Asia',
      'EU CBAM worksheet estimating Scope 2 grid carbon exposure under EU Regulation 2023/956',
      'Export cash incentive calculator referencing Bangladesh Bank FE circulars',
    ],
    specs: [
      { labelBn: 'ক্যাটালগ', labelEn: 'Catalog', value: '86 sectors and niches' },
      { labelBn: 'খাতের উদাহরণ', labelEn: 'Catalog Examples', value: 'Fresh vegetables, pineapple leaf fiber, jute, RMG' },
      { labelBn: 'ক্রেতা প্রোফাইল', labelEn: 'Buyer Profiles', value: 'Sample profiles, not verified contacts' },
    ],
  },
  {
    id: 5,
    number: '05',
    nameBn: '৫-ধাপ স্বয়ংক্রিয় রপ্তানি সহায়তা স্তর',
    nameEn: '5-Stage Guided Export Workflow Layer',
    tagBn: '৫-ধাপ কাজের প্রবাহ',
    tagEn: '5-Stage Export Workflow',
    stack: 'Modular Multi-Step Handoff + Validation Checks',
    latency: 'Step by step',
    descriptionBn: 'পণ্য শনাক্তকরণ থেকে প্রফর্মা ইনভয়েসের খসড়া তৈরি পর্যন্ত প্রতিটি ধাপ সাজিয়ে দেয় ৫টি বিশেষায়িত অংশ।',
    descriptionEn: 'Five coordinated steps working sequentially to classify products, estimate pricing, check carbon bills, match markets, and draft paperwork.',
    responsibilitiesBn: [
      'ধাপ ১ (এইচএস কোড যাচাই): পণ্যের উপাদান ও ছবি থেকে ৮-ডিজিট শুল্ক কোড প্রস্তাব',
      'ধাপ ২ (শুল্ক ও কার্বন হিসাব): বিদেশি বাজারের শুল্ক সুবিধা ও সম্ভাব্য কার্বন খরচ যাচাই',
      'ধাপ ৩ (নগদ সহায়তা হিসাব): বাংলাদেশ ব্যাংকের নীতিমালা অনুযায়ী নগদ সহায়তা ও মুনাফা তুলনা',
      'ধাপ ৪ (সম্ভাব্য বাজার ম্যাচিং): ক্রেতার চাহিদা ও শুল্ক সুবিধা মিলিয়ে বাজার বাছাই',
      'ধাপ ৫ (কাগজপত্রের খসড়া): ব্যাংকিং নিয়ম মেনে প্রফর্মা ইনভয়েস ও শর্তের খসড়া তৈরি',
    ],
    responsibilitiesEn: [
      'Step 1 (HS Code Helper): Maps product details to 8-digit NBR tariff codes',
      'Step 2 (Tariff & CBAM Check): Estimates preferential duty exposure and carbon footprint',
      'Step 3 (Cash Incentive Calculator): Computes reference subsidy rates and value addition',
      'Step 4 (Market Matcher): Ranks reference buyer demand and destination corridors',
      'Step 5 (Document Drafter): Assembles ICC UCP 600 reference proforma invoices and terms',
    ],
    specs: [
      { labelBn: 'সমন্বয় পদ্ধতি', labelEn: 'Coordination', value: 'Modular 5-Step Workflow' },
      { labelBn: 'কাজের ধরন', labelEn: 'Execution Model', value: 'Deterministic Sequential 5-Stage' },
      { labelBn: 'তথ্যের নিরাপত্তা', labelEn: 'Validation', value: 'Input and output checks' },
    ],
  },
  {
    id: 6,
    number: '06',
    nameBn: 'ডাটা অবকাঠামো ও অফলাইন পার্সার স্তর',
    nameEn: 'Data Infrastructure & Parser Layer',
    tagBn: 'ওপেন-সোর্স পার্সার ও ডাটাবেজ',
    tagEn: 'Open-Source Parsers & DB',
    stack: 'PyMuPDF (fitz) + pdfplumber + SQLite 3 WAL Mode + SQLAlchemy ORM',
    latency: 'Per document',
    descriptionBn: 'সম্পূর্ণ ওপেন-সোর্স এবং ক্লাউড-স্বাধীন ডকুমেন্ট পার্সিং ইঞ্জিন, যা তৃতীয় পক্ষের ক্লাউডে কোনো তথ্য না পাঠিয়ে স্থানীয় সার্ভারেই বিল ও লাইসেন্স রিড করে।',
    descriptionEn: 'Local CPU document processing running entirely on our own server without external OCR cloud dependencies.',
    responsibilitiesBn: [
      'পল্লী বিদ্যুৎ ও ডেসকো বিল বিশ্লেষণ: কারখানার মাসিক বিদ্যুৎ বিল থেকে ইউনিট ও ব্যবহারের তথ্য নেওয়া',
      'ট্রেড লাইসেন্স পঠন: সিটি কর্পোরেশন বা ইউনিয়ন লাইসেন্স থেকে মালিক ও প্রতিষ্ঠানের তথ্য নেওয়া',
      'বাইরের কোনো ওসিআর নির্ভরতা নেই: ছবি বা পিডিএফ তৃতীয় পক্ষের ওসিআর সেবায় না পাঠিয়ে নিজস্ব সার্ভারে প্রসেসিং',
      'নিরাপদ নিজস্ব তথ্যভাণ্ডার: সরাসরি সার্ভারের ভেতরেই দ্রুত ও সুরক্ষিতভাবে তথ্য সংরক্ষণ',
    ],
    responsibilitiesEn: [
      'Utility bill parsing extracting kWh consumption without third-party cloud OCR',
      'Municipal trade license parser checking factory name and basic details',
      'Complete local processing using PyMuPDF and pdfplumber on server CPUs',
      'Reliable relational storage powered by SQLite 3 WAL mode',
    ],
    specs: [
      { labelBn: 'ডকুমেন্ট রিডার', labelEn: 'PDF Readers', value: 'PyMuPDF (fitz) & pdfplumber' },
      { labelBn: 'তথ্য সংরক্ষণ', labelEn: 'Database Engine', value: 'SQLite 3 (WAL Mode) / PostgreSQL' },
      { labelBn: 'বাইরের ওসিআর নির্ভরতা', labelEn: 'External OCR', value: '0% (Processed locally)' },
    ],
  },
  {
    id: 7,
    number: '07',
    nameBn: 'অটোমেশন ও মাল্টিমোডাল ইন্টিগ্রেশন স্তর',
    nameEn: 'Automation & Multimodal Integration Layer',
    tagBn: 'রিয়েলটাইম স্ট্রিম ও ডকুমেন্ট',
    tagEn: 'Voice, Messages and Documents',
    stack: 'Voice input where enabled + message simulator + PDF drafts',
    latency: 'Interactive',
    descriptionBn: 'কণ্ঠ ইনপুট, বার্তার সিমুলেটর আর খসড়া পিডিএফ তৈরির অংশ। খসড়া পাঠানোর আগে মানুষকে যাচাই করতে হয়।',
    descriptionEn: 'Multimodal delivery layer handling continuous voice streaming, WhatsApp export alert simulators, and high-fidelity PDF exports.',
    responsibilitiesBn: [
      'কণ্ঠ ইনপুট: সেবা চালু থাকলে ব্রাউজার থেকে বাংলা কথা লেখায় বদলানো যায়',
      'হোয়াটসঅ্যাপ সিমুলেটর: মোবাইলে বাণিজ্য বার্তা কেমন দেখাবে তার নমুনা, আসল বার্তা পাঠানো হয় না',
      'রিপোর্টল্যাব ভেক্টর পিডিএফ জেনারেটর: প্রিন্ট-রেডি প্রাতিষ্ঠানিক প্রফর্মা ইনভয়েস ও এক্সপোর্ট চুক্তিপত্র তৈরি',
      'ক্রেতার চাহিদাপত্র: নমুনা চাহিদা বোর্ডে থাকে, নমুনা বলেই চিহ্নিত',
    ],
    responsibilitiesEn: [
      'Browser voice input where the speech service is enabled',
      'WhatsApp mobile simulator previewing practical trade notifications for factory owners',
      'ReportLab vector PDF engine rendering print-ready proforma invoices and trade contracts',
      'Buyer requests on the RFQ board for supply-side accounts to review. Sample requests are labelled.'
    ],
    specs: [
      { labelBn: 'পিডিএফ রেন্ডারার', labelEn: 'Document Generator', value: 'ReportLab 4.x Vector Engine' },
      { labelBn: 'ভয়েস ইনপুট', labelEn: 'Voice Input', value: 'Browser recording where enabled' },
      { labelBn: 'মোবাইল ডেলিভারি', labelEn: 'Mobile Interface', value: 'WhatsApp Webhook Simulator' },
    ],
  },
  {
    id: 8,
    number: '08',
    nameBn: 'ক্লাউড স্থাপনা ও ব্যক্তিগত তথ্য সুরক্ষা স্তর',
    nameEn: 'Cloud Hosting & Privacy Masking Layer',
    tagBn: 'তথ্য গোপনীয়তা ও ক্লাউড',
    tagEn: 'Privacy Shield & Cloud',
    stack: 'Hosted web service + masking before external calls',
    latency: 'Hosted service',
    descriptionBn: 'বাংলাদেশের কারখানার গোপনীয় তথ্য (জাতীয় পরিচয়পত্র, টিআইএন, ফোন নম্বর, ব্যাংক হিসাব) বাইরের এআই সেবায় যাওয়ার আগেই স্বয়ংক্রিয়ভাবে আড়াল করার ব্যবস্থা।',
    descriptionEn: 'Cloud deployment on Azure App Service paired with automatic masking of sensitive identity details before external AI calls.',
    responsibilitiesBn: [
      'স্বয়ংক্রিয় গোপনীয়তা আবরণ: বাংলা NID, কর নম্বর (e-TIN), মোবাইল ও ব্যাংক হিসাব নম্বর স্বয়ংক্রিয়ভাবে আড়াল রাখা',
      'কোনো কাঁচা ব্যক্তিগত তথ্য বাইরে যায় না: অপরিবর্তিত অবস্থায় কোনো সংবেদনশীল তথ্য পাবলিক এআই মডেলে পাঠানো হয় না',
      'অ্যাজিউর অ্যাপ সার্ভিস বি১ লিনাক্স: স্থিতিশীল পাইথন ৩.১২ ব্যাকএন্ড ও দ্রুত লোডিংয়ের ক্লাউড ব্যবস্থা',
      'পরীক্ষার ফলাফল অডিট পাতায় দেখা যায়। স্কোর কোনো সনদ নয়।'
    ],
    responsibilitiesEn: [
      'Masking of Bangla NID, TIN, phone, and bank numbers before external calls',
      'Screening step so raw sensitive details are not sent to external models',
      'Hosted deployment. Availability is reported by the service, not promised here.',
      'Diagnostic checks are shown on the audit page. A score is not a certification.'
    ],
    specs: [
      { labelBn: 'হোস্টিং', labelEn: 'Hosting', value: 'Hosted web service' },
      { labelBn: 'পিআইআই ফিল্টার রুলস', labelEn: 'Redaction Rules', value: 'Bangla NID, TIN, Phone, Address, Bank' },
      { labelBn: 'ব্যবসার মডেল', labelEn: 'Business Model', value: 'Proposed: 1,000 BDT/month plus 1% on a successful shipment' },
    ],
  },
];

const EXPORT_STAGES = [
  {
    titleBn: 'পণ্যের তথ্য ও এইচএস কোড',
    titleEn: 'Product Details & HS Code',
    descriptionBn: 'পণ্যের ছবি, কাঁচামাল উপাদান, উৎপাদন খরচ এবং মাসিক সক্ষমতা বিশ্লেষণ করে এনবিআর ৮-ডিজিট এইচএস কোড নির্ধারণ করা হয়।',
    descriptionEn: 'Add product photos, raw materials, production cost, and capacity to determine the correct 8-digit tariff heading.',
    icon: Factory,
    pointsBn: ['পণ্যের বিবরণ ও কাঁচামাল অনুপাত', 'এনবিআর ৮-ডিজিট এইচএস কোড শনাক্তকরণ', 'আনুমানিক উৎপাদন খরচ ও এফওবি ব্রেকডাউন'],
    pointsEn: ['Product description and material ratio', '8-digit NBR HS code classification', 'Production cost and FOB price breakdown'],
  },
  {
    titleBn: 'কারখানার বিবরণ ও ভয়েস ইনপুট',
    titleEn: 'Factory Brief & Voice Input',
    descriptionBn: 'কারখানা পরিচালক আঞ্চলিক কথ্য বাংলায় উৎপাদন সক্ষমতা, বন্দর এবং শর্ত বলুন। সেবা চালু থাকলে তা লেখায় বদলানো যাবে।',
    descriptionEn: 'Speak in colloquial Bangla about monthly capacity, port preferences, and buyer terms. Transcription depends on the enabled speech service.',
    icon: ShieldCheck,
    pointsBn: ['কথ্য বাংলায় সরাসরি ভয়েস কমান্ড', 'স্বয়ংক্রিয় তথ্য সাজানো', 'গোপনীয়তা ফিল্টার দিয়ে সংবেদনশীল তথ্য আড়াল'],
    pointsEn: ['Colloquial Bangla voice dictation', 'Automated structured information extraction', 'Automatic masking for sensitive details'],
  },
  {
    titleBn: 'কার্বন তথ্য ও সিবিএএম অডিট',
    titleEn: 'Carbon Data & CBAM Audit',
    descriptionBn: 'পল্লী বিদ্যুৎ বা ডেসকো বিল থেকে প্রতি ইউনিটের আনুমানিক বিদ্যুৎ নির্গমন এবং ইউরোপীয় ইউনিয়নের সিবিএএম দায় হিসাব করুন।',
    descriptionEn: 'Calculate unit electricity emissions from monthly utility bills and estimate EU CBAM tax liabilities under Regulation 2023/956.',
    icon: Leaf,
    pointsBn: ['স্থানীয় বিদ্যুৎ বিলের অফলাইন পার্সিং', 'স্কোপ-২ গ্রিড এমিশন ফ্যাক্টর বিশ্লেষণ', 'ইউরোপীয় ইউনিয়নে কার্বন কর সাশ্রয় কৌশল'],
    pointsEn: ['Offline utility bill parsing with PyMuPDF', 'Scope 2 electricity grid factor analysis', 'EU CBAM tax mitigation roadmap'],
  },
  {
    titleBn: 'বায়ার ও বাজার ম্যাচিং',
    titleEn: 'Buyers & Market Matching',
    descriptionBn: 'সম্ভাব্য গন্তব্য বাজার, নমুনা ক্রেতা প্রোফাইল এবং পেমেন্ট শর্ত পর্যালোচনা করুন। ৮৬টি খাত ও নিশের মধ্যে তাজা সবজিও আছে।',
    descriptionEn: 'Review reference destination markets, sample importers, and payment terms in one place.',
    icon: Globe2,
    pointsBn: ['নমুনা ক্রেতা প্রোফাইল, যাচাইকৃত যোগাযোগ নয়', 'শুল্ক সুবিধার নির্দেশক তথ্য (ইবিএ, ডিসিটিএস, ডিএফকিউএফ), যাচাই করে নিন', 'ইনকোটার্মস ও পেমেন্ট ঝুঁকি বিশ্লেষণ'],
    pointsEn: ['Sample buyer profiles, not verified contacts', 'Indicative preference schemes (EBA, DCTS, DFQF). Check the current tariff.', 'Incoterms and payment risk evaluation'],
  },
  {
    titleBn: 'দর ও প্রফর্মা ইনভয়েস তৈরি',
    titleEn: 'Pricing & Proforma Invoice Assembly',
    descriptionBn: 'এফওবি দর, বাংলাদেশ ব্যাংকের নগদ সহায়তা এবং চালানের শর্ত সমন্বয় করে আইনত সুরক্ষিত আন্তর্জাতিক প্রফর্মা ইনভয়েস প্রস্তুত করুন।',
    descriptionEn: 'Finalize FOB pricing, calculate Bangladesh Bank statutory cash subsidies, and assemble an ICC UCP 600 compliant proforma invoice.',
    icon: FileText,
    pointsBn: ['বাংলাদেশ ব্যাংক অনুমোদিত নগদ সহায়তা', 'আইসিসি ইউসিপি ৬০০ স্ট্যান্ডার্ড ইনভয়েস ড্রাফট', 'ভেক্টর পিডিএফ সরাসরি ডাউনলোড ও শেয়ার'],
    pointsEn: ['Bangladesh Bank statutory cash incentives', 'ICC UCP 600 compliant proforma draft', 'Direct vector PDF generation and export'],
  },
];

export const ArchitectureViewer: React.FC = () => {
  const { t, lang } = useAuth();
  const [activeTab, setActiveTab] = useState<'layers' | 'pipeline'>('layers');
  const [selectedLayerId, setSelectedLayerId] = useState<number>(1);
  const [activeStage, setActiveStage] = useState<number>(0);

  const selectedLayer = ARCHITECTURE_LAYERS.find((l) => l.id === selectedLayerId) || ARCHITECTURE_LAYERS[0];
  const stage = EXPORT_STAGES[activeStage];
  const StageIcon = stage.icon;
  const stagePoints = lang === 'bn' ? stage.pointsBn : stage.pointsEn;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10 animate-fade-in">
      {/* Header with Title and Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800 text-xs font-semibold">
              <Layers className="w-3.5 h-3.5 me-1 text-emerald-600 dark:text-emerald-400" />
              {t('সিস্টেমের গঠন ও কাজের ধাপ', 'System Structure & Workflow')}
            </span>
            <HumanBadge evidenceCode="docs_context" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('এক্সপোর্টপাইলট কীভাবে কাজ করে', 'How ExportPilot Is Built')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl font-bangla leading-relaxed">
            {t(
              'সহজ ভাষায় দেখুন আমাদের সিস্টেমের ৮টি স্তর এবং ৫টি ধাপে কারখানার রপ্তানি প্রস্তুতি কীভাবে সম্পন্ন হয়।',
              'See how our 8 system layers and 5 export workflow stages turn factory inputs into structured buyer documents.'
            )}
          </p>
        </div>

        {/* View Toggle Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            aria-pressed={activeTab === 'layers'}
            onClick={() => setActiveTab('layers')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'layers'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>{t('৮টি মূল স্তর', '8 System Layers')}</span>
          </button>
          <button
            type="button"
            aria-pressed={activeTab === 'pipeline'}
            onClick={() => setActiveTab('pipeline')}
            className={`flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'pipeline'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Workflow className="w-4 h-4" />
            <span>{t('৫-ধাপের কাজের প্রবাহ', '5-Stage Export Workflow')}</span>
          </button>
        </div>
      </div>

      {/* VIEW A: 8-Layer AI-Native Reference Architecture */}
      {activeTab === 'layers' && (
        <div className="space-y-8">
          {/* Top Architecture Topology Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ARCHITECTURE_LAYERS.map((layer) => {
              const isSelected = layer.id === selectedLayerId;
              return (
                <button
                  key={layer.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedLayerId(layer.id)}
                  style={{ whiteSpace: 'normal' }}
                  className={`min-h-[44px] p-4 rounded-xl border text-start transition-colors relative overflow-hidden flex flex-col justify-between ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/50 dark:border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100/60 dark:bg-emerald-900/60 px-2 py-0.5 rounded">
                        Layer {layer.id}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {layer.latency}
                      </span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-1 font-bangla">
                      {lang === 'bn' ? layer.nameBn : layer.nameEn}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono line-clamp-1">
                      {layer.stack.split('+')[0].trim()}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    <span>{lang === 'bn' ? layer.tagBn : layer.tagEn}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                      {isSelected ? t('নির্বাচিত', 'Active') : t('দেখুন', 'Inspect')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Layer Deep Dive Panel */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                    Layer {selectedLayer.id}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedLayer.latency}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-bangla">
                  {lang === 'bn' ? selectedLayer.nameBn : selectedLayer.nameEn}
                </h2>
                <p className="text-xs sm:text-sm font-mono text-emerald-700 dark:text-emerald-300">
                  {selectedLayer.stack}
                </p>
              </div>

              {/* Quick Jump Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={selectedLayerId === 1}
                  onClick={() => setSelectedLayerId((prev) => Math.max(1, prev - 1))}
                  className="min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  {t('পূর্ববর্তী স্তর', 'Prev Layer')}
                </button>
                <button
                  type="button"
                  disabled={selectedLayerId === ARCHITECTURE_LAYERS.length}
                  onClick={() => setSelectedLayerId((prev) => Math.min(ARCHITECTURE_LAYERS.length, prev + 1))}
                  className="min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  {t('পরবর্তী স্তর', 'Next Layer')}
                </button>
              </div>
            </div>

            {/* Description & Technical Responsibilities */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6">
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 font-bangla">
                  {lang === 'bn' ? selectedLayer.descriptionBn : selectedLayer.descriptionEn}
                </p>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {t('মূল প্রযুক্তিগত দায়িত্ব ও কার্যাবলি', 'Core Technical Responsibilities')}
                  </h4>
                  <ul className="space-y-2.5">
                    {(lang === 'bn' ? selectedLayer.responsibilitiesBn : selectedLayer.responsibilitiesEn).map(
                      (item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                          <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span className="leading-relaxed font-bangla">{item}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              </div>

              {/* Technical Specifications Card */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                  <Server className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {t('প্রযুক্তিগত বিবরণ', 'Technical details')}
                  </h4>
                </div>
                <SourceDisclosure
                  evidenceCode="docs_context"
                  summaryBn="ব্যবহৃত প্রোগ্রামিং ও সার্ভার কাঠামোর বিস্তারিত দেখতে খুলুন।"
                  summaryEn="Open to inspect technical stack and system parameters."
                  details={selectedLayer.specs.map((spec) => ({
                    label: lang === 'bn' ? spec.labelBn : spec.labelEn,
                    value: spec.value,
                  }))}
                />

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {t('ব্যক্তিগত তথ্য আড়াল করার ব্যবস্থা আছে', 'Sensitive details are masked before external calls')}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Catalog, model, and next steps */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-6 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span className="text-xs font-bold text-slate-900 dark:text-white font-bangla">
                {t('ক্যাটালগ ও প্রস্তাবিত মডেল', 'Catalog and proposed model')}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-3xl font-bangla leading-relaxed">
              {t(
                'ক্যাটালগে ৮৬টি খাত ও নিশ আছে, তাজা সবজিসহ। উদাহরণ হিসেবে পাট ও আনারসের পাতার আঁশ আছে। ডেমো অ্যাকাউন্ট ও নমুনা প্রোফাইলে লেবেল থাকে, এগুলো যাচাইকৃত ক্রেতা নয়। প্রস্তাবিত মডেল মাসে ১,০০০ টাকা, সফল চালানে ১ শতাংশ।',
                'The catalog covers 86 sectors and niches, including fresh vegetables. Examples include jute and pineapple leaf fiber. Demo accounts and sample profiles are labelled and are not verified buyers. Proposed model: 1,000 BDT per month plus 1 percent on a successful shipment.'
              )}
            </p>
            <nav aria-label={t('সংশ্লিষ্ট পাতা', 'Related pages')} className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
              <Link to="/ecosystem" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('ইকোসিস্টেম', 'Ecosystem')}</Link>
              <Link to="/profile" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('প্রোফাইল', 'Profile')}</Link>
              <Link to="/docs" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('গাইড', 'Docs')}</Link>
              <Link to="/pitch-deck" className="text-emerald-700 dark:text-emerald-400 hover:underline font-bangla">{t('পিচ ডেক', 'Pitch deck')}</Link>
            </nav>
          </div>
        </div>
      )}

      {/* VIEW B: 5-Stage Autonomous Export Pipeline */}
      {activeTab === 'pipeline' && (
        <div className="space-y-8">
          <nav
            aria-label={t('রপ্তানি প্রস্তুতির ধাপ', 'Export preparation stages')}
            className="grid grid-cols-2 lg:grid-cols-5 gap-3"
          >
            {EXPORT_STAGES.map((item, index) => {
              const Icon = item.icon;
              const active = index === activeStage;
              return (
                <button
                  key={item.titleEn}
                  type="button"
                  onClick={() => setActiveStage(index)}
                  aria-current={active ? 'step' : undefined}
                  style={{ whiteSpace: 'normal' }}
                  className={`flex items-center gap-3 min-h-[44px] rounded-xl border p-4 text-start transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold font-bangla">{t(item.titleBn, item.titleEn)}</span>
                </button>
              );
            })}
          </nav>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  <StageIcon className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white font-bangla">{t(stage.titleBn, stage.titleEn)}</h2>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 font-bangla">
                  {t(stage.descriptionBn, stage.descriptionEn)}
                </p>
              </div>
              <ul className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                {stagePoints.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-bangla">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveStage((activeStage + 1) % EXPORT_STAGES.length)}
                className="btn-primary gap-2 text-xs"
              >
                <span className="font-bangla">{t('পরের ধাপ', 'Next step')}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
