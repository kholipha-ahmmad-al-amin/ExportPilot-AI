
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, type Variants } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Camera,
  FileText,
  Maximize2,
  Minimize2,
  ShieldCheck,
  UsersRound,
  X,
} from 'lucide-react';
import { BN } from '../data/bnStrings';
import { HL } from '../lib/hairline-kernel';
import './PitchDeck3D.css';

/*
  ExportPilot AI pitch deck, ecosystem state.
  Copy rule: hyphen-minus only, no em dash, no en dash.
  Bangla: BN keys are used when present. New copy passes inline Bangla
  text as the second argument and copyFor falls back to that text, so
  the deck never depends on a missing bnStrings key.
  Honesty rule: estimates are labelled estimate, demo records are
  labelled demo, buyers are not a verified phonebook, and the deck
  never claims booking, money holding, a payment gateway, or live
  courier service.
*/

type Language = 'en' | 'bn';
type SlideId = 'origin' | 'product' | 'roles' | 'model' | 'team';
type ArtScene = 'origin' | 'friction' | 'workflow' | 'model' | 'pilot';
type Copy = (english: string, banglaOrKey: string) => string;

type Slide = {
  id: SlideId;
  weight: string;
  clock: string;
  criterion: string;
  criterionKey: string;
  kicker: string;
  kickerKey: string;
  title: string;
  titleKey: string;
  subtitle: string;
  subtitleKey: string;
};

const SLIDES: Slide[] = [
  {
    id: 'origin', weight: '01', clock: '0:00',
    criterion: 'Problem', criterionKey: 'সমস্যা',
    kicker: '01 | Problem', kickerKey: '০১ | সমস্যা',
    title: 'From Local Production to Global Markets',
    titleKey: 'স্থানীয় উৎপাদন থেকে বিশ্ববাজারে',
    subtitle: 'A producer with 1 ton cannot fill a 10 ton export order alone, the license paper is hard to read, and the foreign buyer is far away. ExportPilot AI answers with three main services.',
    subtitleKey: '১ টন পণ্য নিয়ে একজন উৎপাদক একা ১০ টনের রপ্তানি অর্ডার পূরণ করতে পারেন না, লাইসেন্সের কাগজ বোঝা কঠিন, আর বিদেশি ক্রেতা অনেক দূরে। এক্সপোর্টপাইলট এআই এর উত্তর তিনটি মূল সেবা।',
  },
  {
    id: 'product', weight: '02', clock: '0:40',
    criterion: 'Three main services', criterionKey: 'তিনটি মূল সেবা',
    kicker: '02 | Three main services', kickerKey: '০২ | তিনটি মূল সেবা',
    title: 'Three services, each with its own surface',
    titleKey: 'তিনটি সেবা, প্রতিটির নিজের জায়গা',
    subtitle: 'Producer surface, export license consultancy, and buyer connection, equally prominent from the first screen. Group shipment is one function inside the producer service.',
    subtitleKey: 'উৎপাদকদের জায়গা, রপ্তানি লাইসেন্স পরামর্শ, আর ক্রেতার সঙ্গে সংযোগ, প্রথম পর্দা থেকেই সমান গুরুত্বে। গ্রুপ শিপমেন্ট উৎপাদক সেবার একটি কাজ।',
  },
  {
    id: 'roles', weight: '03', clock: '1:20',
    criterion: 'Ecosystem proof', criterionKey: 'ইকোসিস্টেমের প্রমাণ',
    kicker: '03 | 6 user roles, 86 sectors, 128 demo users', kickerKey: '০৩ | ৬টি ব্যবহারকারী ভূমিকা, ৮৬টি খাত, ১২৮ জন ডেমো ব্যবহারকারী',
    title: 'Six user roles, connected to each other',
    titleKey: 'ছয়টি ব্যবহারকারী ভূমিকা, একে অপরের সঙ্গে যুক্ত',
    subtitle: 'Producer, new exporter, licensed exporter, factory owner, verified buyer and compliance auditor. Admin is a platform account, not counted as a user role. Catalog 86 sectors and niches, 128 demo users labelled demo.',
    subtitleKey: 'উৎপাদক, নতুন রপ্তানিকারক, লাইসেন্সপ্রাপ্ত রপ্তানিকারক, কারখানার মালিক, যাচাইকৃত ক্রেতা ও কমপ্লায়েন্স অডিটর। অ্যাডমিন প্ল্যাটফর্মের অ্যাকাউন্ট, ব্যবহারকারীর ভূমিকা হিসেবে গোনা হয় না। ক্যাটালগে ৮৬টি খাত ও নিশ, ১২৮ জন ডেমো ব্যবহারকারী ডেমো লেবেলসহ।',
  },
  {
    id: 'model', weight: '04', clock: '2:00',
    criterion: 'Business model', criterionKey: 'ব্যবসায়িক মডেল',
    kicker: '04 | Business model', kickerKey: '০৪ | ব্যবসায়িক মডেল',
    title: '1,000 BDT a month, plus 1% on a successful shipment.',
    titleKey: 'মাসে ১,০০০ টাকা, আর সফল চালানে ১ শতাংশ।',
    subtitle: 'Proposed pricing, labelled as a proposal until final pricing is confirmed. No paying customers are claimed today. Jute bag example, HS 4202.92.10, FOB $3.38, plus $3,050 per shipment in the product example, carbon 0.551 against 1.45, all labelled.',
    subtitleKey: 'প্রস্তাবিত মূল্য, চূড়ান্ত মূল্য নিশ্চিত না হওয়া পর্যন্ত প্রস্তাব হিসেবেই চিহ্নিত। আজ কোনো অর্থপ্রদানকারী গ্রাহকের দাবি করা হয় না। পাটের ব্যাগের উদাহরণ, এইচএস 4202.92.10, এফওবি ৩.৩৮ ডলার, পণ্যের উদাহরণে চালানপ্রতি অতিরিক্ত ৩,০৫০ ডলার, কার্বন 0.551 বনাম 1.45, সব লেবেলসহ।',
  },
  {
    id: 'team', weight: '05', clock: '2:40',
    criterion: 'Team and ask', criterionKey: 'দল ও আহ্বান',
    kicker: '05 | Team EquiSaaS and the ask', kickerKey: '০৫ | টিম ইকুইস্যাস ও আহ্বান',
    title: 'Team EquiSaaS, six people, one pilot',
    titleKey: 'টিম ইকুইস্যাস, ছয়জন, একটি পাইলট',
    subtitle: 'Five agents over FastMCP, Deepgram Nova-3 speech, Azure OpenAI with RAG, identifiers masked before any external model call, and a human decides. Start with producers and factories, then expand district by district.',
    subtitleKey: 'ফাস্টএমসিপিতে পাঁচটি এজেন্ট, ডিপগ্রাম নোভা-৩ বক্তৃতা, র‍্যাগসহ অ্যাজুর ওপেনএআই, বাইরের মডেল ডাকার আগে পরিচয় মাস্ক করা, আর সিদ্ধান্ত মানুষের। উৎপাদক ও কারখানা দিয়ে শুরু, তারপর জেলা ধরে বিস্তার।',
  },
];

const PRESENTER_SCRIPTS = [
  { key: 'সমস্যাটা সহজ। একজন উৎপাদকের কাছে ১ টন আনারসের পাতার আঁশ আছে, ক্রেতা চান ১০ টন। লাইসেন্সের কাগজও কঠিন, ক্রেতাও দূরে। এক্সপোর্টপাইলট এআই এর উত্তর তিনটি মূল সেবা।', en: 'The problem is simple. One producer has 1 ton of pineapple leaf fiber, a buyer wants 10 tons, the license paper is hard, and the buyer is far. ExportPilot AI answers with three main services.' },
  { key: 'এক, উৎপাদকদের জায়গা, যেখানে ছোট ছোট উৎপাদক মিলে এক লটে রপ্তানি করেন, গ্রুপ শিপমেন্ট এর একটি কাজ। দুই, লাইসেন্স পরামর্শ, কাগজ আর ধাপ কণ্ঠে ও লিখিত। তিন, ক্রেতা সংযোগ, ক্রেতার দেশের ভাষায় পিচ আর কাগজপত্র।', en: 'One, the producer surface, where small producers combine into one export lot, group shipment is one function inside it. Two, license consultancy, papers and steps by voice and in writing. Three, buyer connection, pitch and documentation in the buyer country language.' },
  { key: 'ছয়টি ব্যবহারকারী ভূমিকা, অ্যাডমিন প্ল্যাটফর্মের অ্যাকাউন্ট, গোনা হয় না। ক্যাটালগে ৮৬টি খাত ও নিশ, ১২৮ জন ডেমো ব্যবহারকারী ডেমো লেবেলসহ। ক্রেতারা যাচাই করা ফোনবই নন, যোগাযোগ দুই পক্ষের সম্মতিতে।', en: 'Six user roles, admin is a platform account and is not counted. Catalog 86 sectors and niches, 128 demo users labelled demo. Buyers are not a verified phonebook, contact opens only after mutual consent.' },
  { key: 'মডেলটি প্রস্তাবিত। মাসে ১,০০০ টাকা, সফল চালানে ১ শতাংশ। ১ লাখ কারখানায় বছরে ১২০ কোটি টাকা, এটি আনুমানিক হিসাব, আজকের আয় নয়।', en: 'The model is a proposal. 1,000 BDT per month plus 1 percent on a successful shipment. At 1 lakh factories that is 120 crore BDT per year, an estimate only, not revenue today.' },
  { key: 'আমরা টিম ইকুইস্যাস, ছয়জন, নেতৃত্বে খাদিজা তুল খুশবু। পাঁচটি এজেন্ট, পরিচয় মাস্ক করে, সিদ্ধান্ত মানুষের। আমাদের আহ্বান একটি পাইলট। বুকিং, টাকা ধরে রাখা, পেমেন্ট গেটওয়ে বা লাইভ কুরিয়ারের দাবি আমরা করি না।', en: 'We are Team EquiSaaS, six people, led by Khadija Tull Khushbu. Five agents, identifiers masked, a human decides. Our ask is one pilot. We do not claim booking, money holding, a payment gateway, or live courier service.' },
];

const enterVariants: Variants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * 112,
    rotateY: direction * -5,
    scale: 0.965,
    filter: 'blur(12px)',
  }),
  center: {
    opacity: 1,
    x: 0,
    rotateY: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.88, ease: [0.22, 0.68, 0, 1], staggerChildren: 0.13, delayChildren: 0.12 },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -84,
    rotateY: direction * 4,
    scale: 0.975,
    filter: 'blur(8px)',
    transition: { duration: 0.52, ease: [0.65, 0, 0.35, 1] },
  }),
};

const contentVariants: Variants = {
  enter: { opacity: 0, y: 14 },
  center: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.62, ease: 'easeOut', staggerChildren: 0.1, delayChildren: 0.08 },
  },
  exit: { opacity: 0, y: -4, transition: { duration: 0.22, ease: 'easeInOut' } },
};

const itemVariants: Variants = {
  enter: { opacity: 0, y: 16 },
  center: { opacity: 1, y: 0, transition: { duration: 0.52, ease: 'easeOut' } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.2, ease: 'easeInOut' } },
};

function copyFor(language: Language): Copy {
  return (english, banglaOrKey) =>
    language === 'bn' ? BN[banglaOrKey] || banglaOrKey : english;
}

const PLATES: Record<SlideId, string> = {
  origin: '/assets/media/pitch-origin.jpg',
  product: '/assets/media/pitch-workflow.jpg',
  roles: '/assets/media/pitch-origin.jpg',
  model: '/assets/media/pitch-model.jpg',
  team: '/assets/media/pitch-pilot.jpg',
};

const ART_SCENE: Record<SlideId, ArtScene> = {
  origin: 'origin',
  product: 'workflow',
  roles: 'origin',
  model: 'model',
  team: 'pilot',
};

function PitchArtwork({ scene }: { scene: ArtScene }) {
  const drawPath = {
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 0.72 },
    transition: { duration: 1.45, ease: 'easeOut', delay: 0.12 },
  };

  return (
    <div className={'pitch-art pitch-art--' + scene} data-hairline="" data-hairline-theme="light" aria-hidden="true">
      <svg viewBox="0 0 1500 950" preserveAspectRatio="xMidYMid slice">
        {scene === 'origin' && (
          <g>
            <g className="nf lo pitch-art__weave">
              {Array.from({ length: 16 }, (_, index) => (
                <path key={'warp-' + index} d={'M' + (825 + index * 30) + ' 80 V860'} />
              ))}
              {Array.from({ length: 18 }, (_, index) => (
                <path key={'weft-' + index} d={'M760 ' + (170 + index * 34) + ' H1410'} />
              ))}
            </g>
            <motion.path className="nf hi pitch-art__route" d="M-40 655 C165 655 202 430 390 430 S632 690 786 548 S1032 300 1250 335 S1438 426 1538 360" {...drawPath} />
            <motion.circle className="pitch-art__node" cx="396" cy="430" r="10" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.78, duration: 0.48 }} />
            <motion.circle className="pitch-art__node" cx="786" cy="548" r="10" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1, duration: 0.48 }} />
            <motion.circle className="pitch-art__node" cx="1250" cy="335" r="10" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.18, duration: 0.48 }} />
          </g>
        )}
        {scene === 'friction' && (
          <g>
            <g className="nf lo pitch-art__fragments">
              <path d="M830 175 H1110 V390 H830 Z" />
              <path d="M1180 175 H1450 V390 H1180 Z" />
              <path d="M830 470 H1030 V710 H830 Z" />
              <path d="M1100 470 H1450 V710 H1100 Z" />
              <path d="M810 780 H1425" />
            </g>
            <motion.path className="nf hi pitch-art__route" d="M-35 310 C205 310 250 565 410 565 S605 310 785 310" {...drawPath} />
            <motion.path className="nf hi pitch-art__route" d="M785 310 C896 310 901 520 1005 520" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 0.42, opacity: 0.62 }} transition={{ duration: 0.72, delay: 0.72, ease: 'easeOut' }} />
            <motion.path className="nf hi pitch-art__route" d="M1095 520 C1215 520 1260 660 1538 660" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 0.35, opacity: 0.62 }} transition={{ duration: 0.72, delay: 0.92, ease: 'easeOut' }} />
            <motion.circle className="pitch-art__node pitch-art__node--quiet" cx="785" cy="310" r="13" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7, duration: 0.4 }} />
            <motion.circle className="pitch-art__node pitch-art__node--quiet" cx="1050" cy="520" r="13" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.92, duration: 0.4 }} />
          </g>
        )}
        {scene === 'workflow' && (
          <g>
            <g className="nf lo pitch-art__document">
              <path d="M1000 120 H1272 L1390 238 V620 H1000 Z" />
              <path d="M1272 120 V238 H1390" />
              <path d="M1050 310 H1335 M1050 365 H1320 M1050 420 H1295 M1050 475 H1335" />
              <path d="M1180 680 H1390 V855 H1180 Z" />
              <path d="M1224 725 H1348 M1224 771 H1348 M1224 817 H1320" />
            </g>
            <motion.path className="nf hi pitch-art__route" d="M-40 735 C170 735 235 470 405 470 S620 670 790 510 S920 360 1080 360" {...drawPath} />
            {[405, 790, 1080].map((x, index) => (
              <motion.circle key={x} className="pitch-art__node" cx={x} cy={[470, 510, 360][index]} r="11" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.48 + index * 0.2, duration: 0.46 }} />
            ))}
            <motion.path className="nf lo pitch-art__route-secondary" d="M810 550 C954 708 1036 760 1190 760" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.44 }} transition={{ duration: 1.1, delay: 0.56, ease: 'easeOut' }} />
          </g>
        )}
        {scene === 'model' && (
          <g>
            <g className="nf lo pitch-art__market">
              <path d="M900 790 H1440 M960 700 V790 M1080 600 V790 M1200 490 V790 M1320 350 V790" />
              <path d="M870 820 H1460 V860 H870 Z" />
              <path d="M1115 160 C1190 95 1275 102 1346 154 S1460 215 1510 162" />
              <circle cx="1190" cy="190" r="164" />
              <circle cx="1190" cy="190" r="112" />
              <circle cx="1190" cy="190" r="58" />
            </g>
            <motion.path className="nf hi pitch-art__route" d="M-40 660 C170 660 230 505 408 505 S634 680 785 540 S942 435 1080 400 S1290 320 1515 325" {...drawPath} />
            <motion.circle className="pitch-art__node" cx="408" cy="505" r="11" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.58, duration: 0.42 }} />
            <motion.circle className="pitch-art__node" cx="785" cy="540" r="11" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.82, duration: 0.42 }} />
            <motion.circle className="pitch-art__node" cx="1080" cy="400" r="11" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.08, duration: 0.42 }} />
          </g>
        )}
        {scene === 'pilot' && (
          <g>
            <g className="nf lo pitch-art__globe">
              <circle cx="1228" cy="480" r="260" />
              <ellipse cx="1228" cy="480" rx="126" ry="260" />
              <ellipse cx="1228" cy="480" rx="260" ry="108" />
              <path d="M978 390 C1125 455 1330 455 1478 390 M978 570 C1125 505 1330 505 1478 570" />
            </g>
            <g className="nf lo pitch-art__network">
              <path d="M780 230 L980 390 L1112 214 L1228 220 L1372 275 L1478 390" />
              <path d="M780 740 L982 570 L1112 742 L1228 740 L1370 680 L1478 570" />
              <path d="M1112 214 L1112 742 M1372 275 L1370 680" />
            </g>
            <motion.path className="nf hi pitch-art__route" d="M-40 660 C160 660 230 470 410 470 S626 690 795 548 S983 445 1145 450 S1380 515 1538 365" {...drawPath} />
            {[410, 795, 1145].map((x, index) => (
              <motion.circle key={x} className="pitch-art__node" cx={x} cy={[470, 548, 450][index]} r="11" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 + index * 0.23, duration: 0.45 }} />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}

function Cards({ items, copy }: { items: [string, string, string, string][]; copy: Copy }) {
  return (
    <div className="pitch-eco-grid">
      {items.map(([title, titleBn, body, bodyBn]) => (
        <motion.article className="pitch-eco-card" key={title} variants={itemVariants}>
          <h2>{copy(title, titleBn)}</h2>
          <p>{copy(body, bodyBn)}</p>
        </motion.article>
      ))}
    </div>
  );
}

function Note({ en, bn, copy }: { en: string; bn: string; copy: Copy }) {
  return (
    <motion.p className="pitch-eco-note" variants={itemVariants}>
      <ShieldCheck aria-hidden="true" />
      <span>{copy(en, bn)}</span>
    </motion.p>
  );
}

function OriginStory({ slide, copy }: { slide: Slide; copy: Copy }) {
  return (
    <div className="pitch-origin">
      <motion.div className="pitch-brand" variants={itemVariants}>
        <object data="/brand/logo-launch.svg" type="image/svg+xml" aria-hidden="true" className="pitch-brand__logo">
          <img src="/brand/logo.svg" alt="" width="128" height="128" loading="lazy" decoding="async" />
        </object>
        <span>ExportPilot AI</span>
      </motion.div>
      <motion.p className="pitch-track" variants={itemVariants}>{copy('Team EquiSaaS | Bangladesh export ecosystem', 'টিম ইকুইস্যাস | বাংলাদেশের রপ্তানি ইকোসিস্টেম')}</motion.p>
      <motion.h1 className="pitch-slide__title" variants={itemVariants}>{copy(slide.title, slide.titleKey)}</motion.h1>
      <motion.p className="pitch-slide__subtitle" variants={itemVariants}>{copy(slide.subtitle, slide.subtitleKey)}</motion.p>
      <motion.div className="pitch-origin-route" variants={contentVariants} initial="enter" animate="center">
        {[
          ['Producer lists 1 ton', 'উৎপাদক ১ টন তালিকাভুক্ত করেন'],
          ['Group reaches 10 tons', 'দল ১০ টনে পৌঁছায়'],
          ['Licensed exporter carries it', 'লাইসেন্সপ্রাপ্ত রপ্তানিকারক চালান নেন'],
        ].map(([label, bn], index) => (
          <React.Fragment key={label}>
            <motion.div className="pitch-origin-route__stop" variants={itemVariants}>
              <span className="pitch-origin-route__mark" />
              <span>{copy(label, bn)}</span>
            </motion.div>
            {index < 2 && <span className="pitch-origin-route__connector" aria-hidden="true" />}
          </React.Fragment>
        ))}
      </motion.div>
      <motion.p className="pitch-origin-note" variants={itemVariants}>{copy('Estimates are labelled estimate. Demo records are labelled demo. Contact opens only after both sides agree.', 'আনুমানিক হিসাব আনুমানিক লেবেলসহ থাকে। ডেমো তথ্য ডেমো লেবেলসহ থাকে। যোগাযোগ শুধু দুই পক্ষের সম্মতিতে খোলে।')}</motion.p>
    </div>
  );
}

function RolesStory({ copy }: { copy: Copy }) {
  const roles: [string, string, string, string][] = [
    ['Producer', 'উৎপাদক', 'Lists production, joins a group shipment.', 'উৎপাদন তালিকাভুক্ত করেন, দলগত চালানে যোগ দেন।'],
    ['New exporter', 'নতুন রপ্তানিকারক', 'License consultancy, document vault, training.', 'লাইসেন্স পরামর্শ, কাগজের ভল্ট, প্রশিক্ষণ।'],
    ['Licensed exporter', 'লাইসেন্সপ্রাপ্ত রপ্তানিকারক', 'Accepts groups under their licence.', 'নিজের লাইসেন্সে দল গ্রহণ করেন।'],
    ['Factory owner', 'কারখানা মালিক', 'Costing, compliance, buyer thread.', 'খরচের হিসাব, মান মেনে চলা, ক্রেতার সঙ্গে যোগাযোগ।'],
    ['Verified buyer', 'যাচাইকৃত ক্রেতা ভূমিকা', 'Discovery with country and city. Not a verified phonebook.', 'দেশ ও শহরসহ খোঁজ। যাচাই করা ফোনবই নয়।'],
    ['Compliance auditor', 'মান নিরীক্ষক', 'Quality checks and evidence labels.', 'মান যাচাই ও প্রমাণের লেবেল।'],
  ];
  return (
    <div className="pitch-eco">
      <div className="pitch-eco-roles" data-hairline="" data-hairline-theme="light">
        {roles.map(([en, bn, body, bodyBn], index) => (
          <React.Fragment key={en}>
            <motion.article className="pitch-eco-role" variants={itemVariants}>
              <span className="pitch-eco-role__mark" aria-hidden="true" />
              <h2>{copy(en, bn)}</h2>
              <p>{copy(body, bodyBn)}</p>
            </motion.article>
            {index < roles.length - 1 && <span className="pitch-eco-role__link" aria-hidden="true" />}
          </React.Fragment>
        ))}
      </div>
      <div className="pitch-eco-two">
        <motion.article className="pitch-eco-card" variants={itemVariants}>
          <h2>{copy('128 demo users, labelled demo', '১২৮ জন ডেমো ব্যবহারকারী, ডেমো লেবেলসহ')}</h2>
          <p>{copy('Demo producers, exporters, factories, buyers and auditors show the full journey. Admin is a platform account, not a user role. Demo portraits are illustrative and labelled demo in the UI.', 'ডেমো উৎপাদক, রপ্তানিকারক, কারখানা, ক্রেতা ও নিরীক্ষক পুরো যাত্রাটা দেখায়। অ্যাডমিন প্ল্যাটফর্মের অ্যাকাউন্ট, ব্যবহারকারীর ভূমিকা নয়। ডেমো ছবি ধারণামূলক এবং ইন্টারফেসে ডেমো লেবেলসহ থাকে।')}</p>
        </motion.article>
        <motion.article className="pitch-eco-card" variants={itemVariants}>
          <h2><Camera aria-hidden="true" /> {copy('Profile photo 1:1 crop and optimize', 'প্রোফাইল ছবি ১:১ ক্রপ ও অপ্টিমাইজ')}</h2>
          <p>{copy('Every role can upload, drag, zoom and preview a square 1:1 crop. The system optimizes to 512 and 128 WebP, replacing deletes the old photo, and phone numbers stay masked in discovery.', 'প্রতিটি ভূমিকা বর্গাকার ১:১ ক্রপে ছবি তুলতে, টানতে, বড় করতে ও দেখতে পারেন। সিস্টেম ৫১২ ও ১২৮ ওয়েবপিতে অপ্টিমাইজ করে, বদলালে পুরনো ছবি মুছে যায়, আর খোঁজে ফোন নম্বর মাস্ক করা থাকে।')}</p>
        </motion.article>
      </div>
    </div>
  );
}

function ProductStory({ copy }: { copy: Copy }) {
  return (
    <div className="pitch-eco">
      <Cards copy={copy} items={[
        ['01 | Producer surface', '০১ | উৎপাদকদের জায়গা', 'Producers and would-be exporters find each other at /services/producers and combine small lots into one export lot. Ten producers with 1 ton of pineapple leaf fiber each make one 10 ton shipment. Group shipment is one function inside this service.', 'উৎপাদক আর রপ্তানিতে আগ্রহীরা /services/producers এ একে অপরকে খুঁজে ছোট লট মিলে এক রপ্তানি লট বানান। দশজন উৎপাদকের প্রত্যেকে ১ টন আনারসের পাতার আঁশ দিলে একটাই ১০ টনের চালান হয়। গ্রুপ শিপমেন্ট এই সেবার একটি কাজ।'],
        ['02 | License consultancy', '০২ | লাইসেন্স পরামর্শ', 'At /services/license, the ERC papers and steps in the right order, by voice and in a written checklist. Trade licence, e-TIN, tax return proof, bank solvency, chamber membership, NID, 11,500 BDT challan estimate to confirm with CCI&E, BIN and sector documents. Guidance, not legal advice.', '/services/license এ ইআরসির কাগজ আর ধাপ সঠিক ক্রমে, কণ্ঠে ও লিখিত চেকলিস্টে। ট্রেড লাইসেন্স, ই-টিন, কর রিটার্নের প্রমাণ, ব্যাংক সচ্ছলতা, চেম্বার সদস্যপদ, জাতীয় পরিচয়পত্র, সিসিআইঅ্যান্ডইতে যাচাইযোগ্য আনুমানিক ১১,৫০০ টাকার চালান, বিআইএন ও খাতের কাগজ। নির্দেশনা, আইনি পরামর্শ নয়।'],
        ['03 | Buyer connection', '০৩ | ক্রেতা সংযোগ', 'At /services/buyers, exporters connect with buyer demand and prepare the pitch and documentation to each buyer expectation, in the buyer country language. Contact only after mutual consent, buyers are not a verified phonebook.', '/services/buyers এ রপ্তানিকারক ক্রেতার চাহিদার সঙ্গে যুক্ত হন, আর প্রতিটি ক্রেতার প্রত্যাশা অনুযায়ী তার দেশের ভাষায় পিচ আর কাগজপত্র তৈরি করেন। যোগাযোগ দুই পক্ষের সম্মতির পরেই, ক্রেতারা যাচাই করা ফোনবই নন।'],
      ]} />
      <Note copy={copy} en="No money moves in the platform. No booking, payment gateway or live courier service is claimed." bn="প্ল্যাটফর্মে কোনো টাকা নড়ে না। বুকিং, পেমেন্ট গেটওয়ে বা লাইভ কুরিয়ার সেবার দাবি করা হয় না।" />
    </div>
  );
}

function ModelStory({ copy }: { copy: Copy }) {
  return (
    <div className="pitch-commercial">
      <section className="pitch-commercial__plans" aria-label={copy('Proposed revenue model', 'প্রস্তাবিত আয়ের মডেল')}>
        <p className="pitch-section-label">{copy('Proposed revenue model', 'প্রস্তাবিত আয়ের মডেল')}</p>
        {[
          ['Subscription', 'সাবস্ক্রিপশন', '1,000 BDT/month per factory or exporter account, proposal', 'কারখানা বা রপ্তানিকারক অ্যাকাউন্টপ্রতি মাসে ১,০০০ টাকা, প্রস্তাব'],
          ['Success fee', 'সফলতার ফি', '1% on a successful shipment completed through the platform, proposal', 'প্ল্যাটফর্মের মাধ্যমে সফল চালানে ১ শতাংশ, প্রস্তাব'],
          ['Consultancy', 'পরামর্শ', 'License consultancy one-time fee, proposal', 'লাইসেন্স পরামর্শ এককালীন ফি, প্রস্তাব'],
        ].map(([name, nameBn, desc, descBn]) => (
          <motion.div className="pitch-plan" key={name} variants={itemVariants}>
            <h2>{copy(name, nameBn)}</h2>
            <p>{copy(desc, descBn)}</p>
          </motion.div>
        ))}
        <p className="pitch-commercial__traction">{copy('Proposal until final pricing is confirmed. No paying customers are claimed today, and no payment gateway is claimed.', 'চূড়ান্ত মূল্য নিশ্চিত না হওয়া পর্যন্ত প্রস্তাব। আজ কোনো অর্থপ্রদানকারী গ্রাহকের দাবি নেই, পেমেন্ট গেটওয়ের দাবিও নেই।')}</p>
      </section>
      <section className="pitch-commercial__market" aria-label={copy('Estimate at scale', 'বড় পরিসরে আনুমানিক হিসাব')}>
        <div className="pitch-market-head">
          <p className="pitch-section-label">{copy('Subscription estimate at 1 lakh factories', '১ লাখ কারখানায় সাবস্ক্রিপশনের আনুমানিক হিসাব')}</p>
          <span className="pitch-model-badge">{copy('Estimate', 'আনুমানিক')}</span>
        </div>
        <p className="pitch-market-value">120 crore BDT <span>/ year</span></p>
        <p className="pitch-market-equation">{copy('1,000 BDT x 1 lakh factories x 12 months = 120 crore BDT/year, estimate', '১,০০০ টাকা গুণ ১ লাখ কারখানা গুণ ১২ মাস সমান বছরে ১২০ কোটি টাকা, আনুমানিক')}</p>
        <div className="pitch-market-lower">
          <div>
            <p className="pitch-section-label">{copy('Not counted here', 'এখানে ধরা হয়নি')}</p>
            <p className="pitch-market-secondary">1% <span>{copy('shipment fee', 'চালানের ফি')}</span></p>
            <p className="pitch-market-footnote">{copy('The 1% successful shipment fee and consultancy fees would add on top. This is an estimate, not revenue today.', '১ শতাংশ সফল চালানের ফি ও পরামর্শ ফি এর ওপরে যোগ হবে। এটি আনুমানিক হিসাব, আজকের আয় নয়।')}</p>
          </div>
          <div className="pitch-market-tam">
            <p className="pitch-section-label">{copy('Start small', 'ছোট থেকে শুরু')}</p>
            <p>{copy('Pilot first, measure, then expand district by district.', 'আগে পাইলট, মাপজোক, তারপর জেলা ধরে বিস্তার।')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

const TEAM: [string, string][] = [
  ['Khadija Tull Khushbu', 'Leader'],
  ['Md Rifat Khan', 'Team member'],
  ['MD Badsha Miah', 'Team member'],
  ['Md Sharif Foysal Shoron', 'Team member'],
  ['Md Ahthasham Rasul Alif', 'Team member'],
  ['Abu Hurayra', 'Team member'],
];

function TeamStory({ copy }: { copy: Copy }) {
  return (
    <div className="pitch-eco">
      <div className="pitch-eco-team">
        {TEAM.map(([name, role]) => (
          <motion.article className="pitch-eco-member" key={name} variants={itemVariants}>
            <span className="pitch-eco-member__initials" aria-hidden="true">{name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
            <h2>{name}</h2>
            <p>{role === 'Leader' ? copy('Leader, Team EquiSaaS', 'নেতা, টিম ইকুইস্যাস') : copy('Team EquiSaaS', 'টিম ইকুইস্যাস')}</p>
          </motion.article>
        ))}
      </div>
      <div className="pitch-pilot">
        <section className="pitch-pilot__measures">
          <div className="pitch-pilot__heading">
            <Calculator aria-hidden="true" />
            <h2>{copy('What the pilot will count', 'পাইলট যা গুনবে')}</h2>
          </div>
          <ul>
            {[
              ['Time to buyer and group fill rate', 'ক্রেতা পেতে সময় ও দল পূরণের হার'],
              ['License completion through the checklist', 'চেকলিস্ট দিয়ে লাইসেন্স সম্পন্ন'],
              ['Clarification rounds before a human sends', 'মানুষ পাঠানোর আগে স্পষ্টীকরণের ধাপ'],
            ].map(([en, bn]) => <motion.li key={en} variants={itemVariants}>{copy(en, bn)}</motion.li>)}
          </ul>
          <p className="pitch-pilot__method">{copy('Publish the method, the sample and the limits alongside any result.', 'যেকোনো ফলাফলের পাশে পদ্ধতি, নমুনা ও সীমা প্রকাশ করুন।')}</p>
        </section>
        <section className="pitch-pilot__ask">
          <div className="pitch-pilot__heading">
            <UsersRound aria-hidden="true" />
            <h2>{copy('The ask', 'আহ্বান')}</h2>
          </div>
          <p className="pitch-pilot__target">{copy('One pilot with producers and factories.', 'উৎপাদক ও কারখানা নিয়ে একটি পাইলট।')}</p>
          <p>{copy('Buyer introductions, and one trade body or one bank desk. Then district by district, sector by sector.', 'ক্রেতার সঙ্গে পরিচয়, আর একটি বাণিজ্য সংগঠন বা একটি ব্যাংক ডেস্ক। তারপর জেলা ধরে, খাত ধরে।')}</p>
          <div className="pitch-pilot__team">
            <span>{copy('Team', 'দল')}</span>
            <p>{TEAM.map(([name]) => name).join(', ')}</p>
          </div>
        </section>
        <Note copy={copy} en="Recognized NID, tax ID and phone patterns are masked before external AI calls. Human review remains essential." bn="চেনা জাতীয় পরিচয়পত্র, কর নম্বর ও ফোনের ধরন বাইরের এআই ডাকার আগে মাস্ক করা হয়। মানুষের যাচাই অপরিহার্য থাকে।" />
      </div>
    </div>
  );
}

function SlideContent({ slide, copy }: { slide: Slide; copy: Copy }) {
  if (slide.id === 'origin') return <OriginStory slide={slide} copy={copy} />;
  if (slide.id === 'product') return <ProductStory copy={copy} />;
  if (slide.id === 'roles') return <RolesStory copy={copy} />;
  if (slide.id === 'model') return <ModelStory copy={copy} />;
  return <TeamStory copy={copy} />;
}

export function PitchDeck3D() {
  const [language, setLanguage] = useState<Language>('en');
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [scriptOpen, setScriptOpen] = useState(false);
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [fallbackFullscreen, setFallbackFullscreen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number | null>(null);
  const touchX = useRef<number | null>(null);
  const suppressClick = useRef(false);

  const slide = SLIDES[slideIndex];
  const isBn = language === 'bn';
  const isFullscreen = nativeFullscreen || fallbackFullscreen;
  const copy = copyFor(language);
  const slideNumber = slideIndex + 1;

  const go = useCallback((index: number) => {
    const next = Math.max(0, Math.min(SLIDES.length - 1, index));
    if (next === slideIndex) return;
    setDirection(next > slideIndex ? 1 : -1);
    setSlideIndex(next);
  }, [slideIndex]);

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setControlsVisible(false), 2600);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (fallbackFullscreen) {
      setScriptOpen(false);
      setFallbackFullscreen(false);
      revealControls();
      return;
    }
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        setNativeFullscreen(false);
      }
      return;
    }
    try {
      if (!rootRef.current?.requestFullscreen) throw new Error('Fullscreen is unavailable');
      setScriptOpen(false);
      await rootRef.current.requestFullscreen();
    } catch {
      setScriptOpen(false);
      setFallbackFullscreen(true);
      setControlsVisible(false);
    }
  }, [fallbackFullscreen, revealControls]);

  useEffect(() => {
    HL.inject(document);
    const syncFullscreen = () => {
      const active = document.fullscreenElement === rootRef.current;
      setNativeFullscreen(active);
      if (active) {
        setControlsVisible(false);
        if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
      } else revealControls();
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    revealControls();
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    };
  }, [revealControls]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') {
        event.preventDefault();
        go(slideIndex + 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp' || event.key === 'PageUp') {
        event.preventDefault();
        go(slideIndex - 1);
      } else if (event.key === 'Home') {
        go(0);
      } else if (event.key === 'End') {
        go(SLIDES.length - 1);
      } else if (event.key.toLowerCase() === 'f') {
        void toggleFullscreen();
      } else if (event.key.toLowerCase() === 'l') {
        setLanguage((current) => current === 'en' ? 'bn' : 'en');
      } else if (event.key.toLowerCase() === 's') {
        event.preventDefault();
        setScriptOpen((current) => !current);
      } else if (event.key === 'Escape' && scriptOpen) {
        setScriptOpen(false);
      } else if (event.key === 'Escape' && fallbackFullscreen) {
        setFallbackFullscreen(false);
        setControlsVisible(true);
      }
      revealControls();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fallbackFullscreen, go, revealControls, scriptOpen, slideIndex, toggleFullscreen]);

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchX.current;
    const delta = endX - touchX.current;
    suppressClick.current = Math.abs(delta) > 54;
    if (suppressClick.current) {
      go(slideIndex + (delta < 0 ? 1 : -1));
      window.setTimeout(() => { suppressClick.current = false; }, 500);
    }
    touchX.current = null;
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLElement>) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    const target = event.target as HTMLElement;
    if (target.closest('.pitch-controls, .pitch-script, button, a, input, select, textarea')) return;
    if (event.detail === 0) return;
    const bounds = rootRef.current?.getBoundingClientRect();
    const clickOnPreviousZone = bounds ? event.clientX < bounds.left + bounds.width * 0.22 : false;
    go(slideIndex + (event.shiftKey || clickOnPreviousZone ? -1 : 1));
  };

  const slideLabel = isBn ? BN['deck5_slide_label_bn'] || 'Slide' : 'Slide';
  const previousLabel = copy('Previous slide', 'deck5_previous_bn');
  const nextLabel = copy('Next slide', 'deck5_next_bn');
  const fullscreenLabel = isFullscreen
    ? copy('Exit full screen', 'deck5_exit_fullscreen_bn')
    : copy('Enter full screen', 'deck5_enter_fullscreen_bn');
  const scriptLabel = isBn
    ? BN[scriptOpen ? 'deck5_script_close_bn' : 'deck5_script_button_bn'] || (scriptOpen ? 'বক্তব্য বন্ধ করুন' : 'বক্তব্যের খসড়া')
    : scriptOpen ? 'Hide script' : 'Presenter script';
  const scriptHeading = isBn ? BN['deck5_script_heading_bn'] || 'উপস্থাপকের বক্তব্য' : 'Presenter script';

  return (
    <MotionConfig reducedMotion="user">
      <main
        ref={rootRef}
        className="pitch-deck"
        data-theme="light"
        data-slide={slide.id}
        data-fullscreen={isFullscreen}
        data-controls-visible={controlsVisible}
        lang={language}
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse') revealControls();
        }}
        onPointerDown={(event) => {
          if (event.pointerType === 'mouse') revealControls();
        }}
        onClick={handleCanvasClick}
        onFocusCapture={revealControls}
        onTouchStart={(event) => {
          suppressClick.current = false;
          touchX.current = event.touches[0]?.clientX ?? null;
          revealControls();
        }}
        onTouchEnd={handleTouchEnd}
      >
        <div className="pitch-deck__viewport">
          <AnimatePresence mode="sync" initial={false} custom={direction}>
            <motion.div
              key={slide.id}
              className={'pitch-scene pitch-scene--' + slide.id}
              custom={direction}
              variants={enterVariants}
              initial="enter"
              animate="center"
              exit="exit"
              aria-hidden="true"
            >
              <img className="pitch-scene__plate" src={PLATES[slide.id]} alt="" width="1600" height="900" />
              <PitchArtwork scene={ART_SCENE[slide.id]} />
              <div className="pitch-scene__veil" />
            </motion.div>
          </AnimatePresence>

          <nav className="pitch-rail" aria-label={copy('Pitch sections', 'পিচের অংশ')}>
            {SLIDES.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={index === slideIndex ? 'is-active' : ''}
                onClick={() => go(index)}
                aria-current={index === slideIndex ? 'step' : undefined}
              >
                <span className="pitch-rail__weight">{item.weight}</span>
                <span className="pitch-rail__clock">{item.clock}</span>
                <span className="pitch-rail__name">{copy(item.criterion, item.criterionKey)}</span>
              </button>
            ))}
          </nav>
          <div className="pitch-deck__content">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.section
                key={slide.id}
                className={'pitch-slide pitch-slide--' + slide.id}
                custom={direction}
                variants={enterVariants}
                initial="enter"
                animate="center"
                exit="exit"
                aria-label={slideLabel + ' ' + slideNumber}
                aria-roledescription={copy('slide', 'deck5_slide_word_bn')}
              >
                {slide.id === 'origin' ? (
                  <OriginStory slide={slide} copy={copy} />
                ) : (
                  <>
                    <div className="pitch-slide__heading">
                      <motion.h1 className="pitch-slide__title" variants={itemVariants}>
                        {copy(slide.title, slide.titleKey)}
                      </motion.h1>
                      <motion.p className="pitch-slide__subtitle" variants={itemVariants}>
                        {copy(slide.subtitle, slide.subtitleKey)}
                      </motion.p>
                    </div>
                    <SlideContent slide={slide} copy={copy} />
                  </>
                )}
              </motion.section>
            </AnimatePresence>
          </div>

          <div className={'pitch-controls' + (controlsVisible ? ' pitch-controls--visible' : '')} aria-hidden={!controlsVisible}>
            <div className="pitch-controls__nav">
              <button type="button" onClick={() => go(slideIndex - 1)} disabled={slideIndex === 0} aria-label={previousLabel}>
                <ArrowLeft aria-hidden="true" />
              </button>
              <div className="pitch-controls__dots" role="group" aria-label={copy('Slide navigation', 'deck5_navigation_bn')}>
                {SLIDES.map((item, index) => (
                  <button
                    type="button"
                    key={item.id}
                    className={index === slideIndex ? 'is-active' : ''}
                    onClick={() => go(index)}
                    aria-label={copy('Go to slide', 'deck5_go_to_bn') + ' ' + (index + 1)}
                    aria-current={index === slideIndex ? 'step' : undefined}
                  />
                ))}
              </div>
              <button type="button" onClick={() => go(slideIndex + 1)} disabled={slideIndex === SLIDES.length - 1} aria-label={nextLabel}>
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
            <div className="pitch-controls__tools">
              <button
                type="button"
                className="pitch-controls__script"
                onClick={() => setScriptOpen((current) => !current)}
                aria-label={scriptHeading}
                aria-expanded={scriptOpen}
                aria-controls="pitch-presenter-script"
              >
                <FileText aria-hidden="true" />
                <span>{scriptLabel}</span>
              </button>
              <button type="button" className="pitch-controls__language" onClick={() => setLanguage(isBn ? 'en' : 'bn')} aria-label={isBn ? BN['deck5_switch_to_english_bn'] : BN['deck5_switch_to_bangla_bn']}>
                {isBn ? 'EN' : BN['deck5_language_name_bn'] || 'BN'}
              </button>
              <button type="button" onClick={() => void toggleFullscreen()} aria-label={fullscreenLabel}>
                {isFullscreen ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
              </button>
            </div>
          </div>
          <AnimatePresence initial={false}>
            {scriptOpen && (
              <motion.aside
                key={slide.id}
                id="pitch-presenter-script"
                className="pitch-script"
                role="region"
                aria-label={scriptHeading}
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.985 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
              >
                <div className="pitch-script__head">
                  <div>
                    <p>{copy('For the presenter', 'deck6_for_presenter_bn')}</p>
                    <h2>{copy(slide.title, slide.titleKey)}</h2>
                  </div>
                  <button type="button" onClick={() => setScriptOpen(false)} aria-label={scriptLabel}>
                    <X aria-hidden="true" />
                  </button>
                </div>
                <p className="pitch-script__body">
                  {copy(PRESENTER_SCRIPTS[slideIndex].en, PRESENTER_SCRIPTS[slideIndex].key)}
                </p>
              </motion.aside>
            )}
          </AnimatePresence>
          <section className="pitch-print" aria-hidden="true">
            {SLIDES.map((item) => (
              <article className="pitch-print__slide" key={'print-' + item.id}>
                {item.id !== 'origin' && (
                  <>
                    <h1 className="pitch-slide__title">{copy(item.title, item.titleKey)}</h1>
                    <p className="pitch-slide__subtitle">{copy(item.subtitle, item.subtitleKey)}</p>
                  </>
                )}
                <SlideContent slide={item} copy={copy} />
              </article>
            ))}
          </section>
          <div className="pitch-deck__announce" aria-live="polite" aria-atomic="true">
            {copy(slide.title, slide.titleKey)}
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}

export default PitchDeck3D;
