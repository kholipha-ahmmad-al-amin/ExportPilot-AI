import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, type Variants } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  FileCheck2,
  FileText,
  Globe2,
  Maximize2,
  Minimize2,
  PackageOpen,
  Search,
  ShieldCheck,
  UsersRound,
  X,
} from 'lucide-react';
import { BN } from '../data/bnStrings';
import { HL } from '../lib/hairline-kernel';
import './PitchDeck3D.css';

type Language = 'en' | 'bn';
type SlideId = 'origin' | 'friction' | 'workflow' | 'model' | 'pilot';
type Copy = (english: string, key: string) => string;

type Slide = {
  id: SlideId;
  kicker: string;
  kickerKey: string;
  title: string;
  titleKey: string;
  subtitle: string;
  subtitleKey: string;
};

const SLIDES: Slide[] = [
  {
    id: 'origin',
    kicker: 'Bangladesh export intelligence',
    kickerKey: 'deck5_origin_kicker_bn',
    title: 'Bangladeshi factories, closer to the buyer.',
    titleKey: 'deck5_origin_title_bn',
    subtitle: 'ExportPilot helps smaller factories research markets, prepare export work and respond to buyer requests with human-reviewed drafts.',
    subtitleKey: 'deck5_origin_subtitle_bn',
  },
  {
    id: 'friction',
    kicker: 'The gap',
    kickerKey: 'deck5_problem_kicker_bn',
    title: 'Export work starts across too many disconnected decisions.',
    titleKey: 'deck5_problem_title_bn',
    subtitle: 'Market access, commercial checks and export paperwork often sit in separate tools and conversations.',
    subtitleKey: 'deck5_problem_subtitle_bn',
  },
  {
    id: 'workflow',
    kicker: 'The product',
    kickerKey: 'deck5_workflow_kicker_bn',
    title: 'From a product profile to work a person can verify.',
    titleKey: 'deck5_workflow_title_bn',
    subtitle: 'One Bangla and English workflow connects research, indicative analysis, document drafts and a human-reviewed buyer response.',
    subtitleKey: 'deck5_workflow_subtitle_bn',
  },
  {
    id: 'model',
    kicker: 'Commercial model',
    kickerKey: 'deck5_model_kicker_bn',
    title: 'A path to revenue with assumptions in the open.',
    titleKey: 'deck5_model_title_bn',
    subtitle: 'Pricing and market scope are hypotheses to validate with factories.',
    subtitleKey: 'deck5_model_subtitle_bn',
  },
  {
    id: 'pilot',
    kicker: 'Next proof',
    kickerKey: 'deck5_pilot_kicker_bn',
    title: 'Measure the work. Let factories decide the value.',
    titleKey: 'deck5_pilot_title_bn',
    subtitle: 'A focused pilot can replace modeled assumptions with observed results.',
    subtitleKey: 'deck5_pilot_subtitle_bn',
  },
];

const PRESENTER_SCRIPTS = [
  {
    en: 'Good morning. ExportPilot is for Bangladeshi factories preparing to reach buyers directly. Before a shipment leaves, a team needs to understand buyer requirements, estimate the route and costs, and prepare the right working documents. We bring that preparation into one place, while keeping a person in control of the final review.',
    bn: 'সুপ্রভাত। বাংলাদেশের কারখানাগুলোকে সরাসরি বিদেশি ক্রেতার কাছে পৌঁছানোর প্রস্তুতিতে সহায়তা করতেই ExportPilot। চালান পাঠানোর আগে ক্রেতার চাহিদা বোঝা, পরিবহন পথ ও খরচের হিসাব করা এবং প্রয়োজনীয় নথি গুছিয়ে নেওয়া দরকার। আমরা এই প্রস্তুতির কাজগুলো এক জায়গায় আনি, তবে চূড়ান্ত যাচাইয়ের দায়িত্ব মানুষের কাছেই থাকে।',
  },
  {
    en: 'Today, a buyer question can start several disconnected tasks. One person searches for a market, another estimates freight, and someone else prepares export documents. The information often stays in separate tools and conversations. That means repeated work, slower replies and decisions made without the full picture. The gap is practical coordination for the factory team.',
    bn: 'আজ ক্রেতার একটি প্রশ্ন থেকেই কয়েকটি আলাদা কাজ শুরু হতে পারে। কেউ বাজারের তথ্য খোঁজেন, কেউ পরিবহন খরচ হিসাব করেন, আর কেউ রপ্তানির নথি তৈরি করেন। তথ্যগুলো আলাদা জায়গায় থাকায় একই কাজ বারবার করতে হয়, জবাব দিতে দেরি হয় এবং পুরো চিত্র না জেনেই সিদ্ধান্ত নিতে হয়। কারখানার জন্য এই কাজগুলো গুছিয়ে নেওয়ার ব্যবস্থাটিই অনুপস্থিত।',
  },
  {
    en: 'The workflow begins with a product and shipment profile. ExportPilot brings together trade signals, indicative route and HS classification options, then prepares working drafts for a quotation or export document. A team member reviews and edits each draft before it goes to a buyer. Some sources can be cached or reference data, and some examples are modelled, so their limits remain visible.',
    bn: 'কাজ শুরু হয় পণ্য ও চালানের তথ্য দিয়ে। ExportPilot বাণিজ্যসংক্রান্ত তথ্য, সম্ভাব্য পরিবহন পথ ও HS শ্রেণিবিন্যাসের বিকল্প একসঙ্গে দেখায়। এরপর দরপ্রস্তাব বা রপ্তানির নথির খসড়া তৈরি করে। ক্রেতাকে পাঠানোর আগে দলের একজন সদস্য খসড়াটি যাচাই ও সংশোধন করেন। কিছু তথ্য ক্যাশে রাখা বা রেফারেন্সভিত্তিক হতে পারে, আর কিছু উদাহরণ মডেল দিয়ে তৈরি, তাই সেগুলোর সীমাও স্পষ্ট রাখা হয়।',
  },
  {
    en: 'Our proposed Pro plan is 49 dollars a month. The 23.52 million dollar Bangladesh market figure is a planning model: 40,000 assumed exporter prospects multiplied by the proposed monthly price and twelve months. It is not measured demand. If fifty target factories chose this plan, the model would show 29,400 dollars in annual revenue. We have no paying customers today, and we have not sized a global market without reliable evidence.',
    bn: 'প্রস্তাবিত Pro প্যাকেজের মূল্য মাসে ৪৯ ডলার। বাংলাদেশের ২৩.৫২ মিলিয়ন ডলারের বাজারের হিসাবটি পরিকল্পনার জন্য করা একটি মডেল: ৪০ হাজার সম্ভাব্য রপ্তানিকারক ধরে, মাসিক প্রস্তাবিত মূল্যকে ১২ মাস দিয়ে গুণ করা হয়েছে। এটি যাচাই করা চাহিদা নয়। লক্ষ্য ৫০টি কারখানা এই প্যাকেজ নিলে মডেল অনুযায়ী বছরে ২৯ হাজার ৪০০ ডলার আয় হতে পারে। এখনো কোনো অর্থপ্রদানকারী গ্রাহক নেই, আর নির্ভরযোগ্য তথ্য ছাড়া বৈশ্বিক বাজারের আকারও দাবি করছি না।',
  },
  {
    en: 'Our next step is a focused pilot with up to fifty factories. We will measure the time needed to prepare a buyer file, how teams review quotation margins, and how many clarification rounds happen before a response. We are looking for participating factories, buyer introductions and connections to trade bodies or finance partners. We will report the method and its limits with the results.',
    bn: 'আমাদের পরের ধাপ হলো সর্বোচ্চ ৫০টি কারখানা নিয়ে একটি নির্দিষ্ট পরিসরের পাইলট। ক্রেতার জন্য নথি তৈরি করতে কত সময় লাগে, দরপ্রস্তাবে লাভের হিসাব কীভাবে যাচাই হয় এবং জবাবের আগে কত দফা তথ্য পরিষ্কার করতে হয়, তা আমরা মাপব। অংশ নিতে আগ্রহী কারখানা, ক্রেতার সঙ্গে পরিচয় এবং বাণিজ্য সংস্থা বা অর্থায়ন সহযোগীদের সংযোগ চাই। ফলের সঙ্গে পদ্ধতি ও সীমাবদ্ধতাও জানাব।',
  },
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
  return (english, key) => language === 'bn' ? BN[key] || english : english;
}

function PitchArtwork({ scene }: { scene: SlideId }) {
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

function OriginStory({ slide, copy }: { slide: Slide; copy: Copy }) {
  return (
    <div className="pitch-origin">
      <motion.div className="pitch-brand" variants={itemVariants}>
        <img src="/brand/master-mark.svg" alt="" />
        <span>ExportPilot AI</span>
      </motion.div>
      <motion.p className="pitch-track" variants={itemVariants}>{copy('AIBC 2026 / IndustrySphere AI', 'deck5_track_bn')}</motion.p>
      <motion.p className="pitch-slide__kicker" variants={itemVariants}>{copy('Bangladesh export intelligence', 'deck5_origin_kicker_bn')}</motion.p>
      <motion.h1 className="pitch-slide__title" variants={itemVariants}>{copy(slide.title, slide.titleKey)}</motion.h1>
      <motion.p className="pitch-slide__subtitle" variants={itemVariants}>{copy(slide.subtitle, slide.subtitleKey)}</motion.p>
      <motion.div className="pitch-origin-route" variants={contentVariants} initial="enter" animate="center">
        {[
          ['Factory profile', 'deck5_origin_stage_1_bn'],
          ['Trade preparation', 'deck5_origin_stage_2_bn'],
          ['Buyer conversation', 'deck5_origin_stage_3_bn'],
        ].map(([label, key], index) => (
          <React.Fragment key={key}>
            <motion.div className="pitch-origin-route__stop" variants={itemVariants}>
              <span className="pitch-origin-route__mark" />
              <span>{copy(label, key)}</span>
            </motion.div>
            {index < 2 && <span className="pitch-origin-route__connector" aria-hidden="true" />}
          </React.Fragment>
        ))}
      </motion.div>
      <motion.p className="pitch-origin-note" variants={itemVariants}>{copy('A working product for the decisions that happen before shipment.', 'deck5_origin_note_bn')}</motion.p>
    </div>
  );
}

function FrictionStory({ copy }: { copy: Copy }) {
  const items = [
    {
      title: 'Find a market',
      titleKey: 'deck5_problem_market_bn',
      body: 'Compare buyer needs, destination requirements and changing trade signals.',
      bodyKey: 'deck5_problem_market_desc_bn',
      Icon: Search,
    },
    {
      title: 'Understand the numbers',
      titleKey: 'deck5_problem_cost_bn',
      body: 'Bring route, freight and indicative cost assumptions into one review.',
      bodyKey: 'deck5_problem_cost_desc_bn',
      Icon: Calculator,
    },
    {
      title: 'Prepare the paperwork',
      titleKey: 'deck5_problem_docs_bn',
      body: 'Check likely classifications, payment terms and document drafts with a person.',
      bodyKey: 'deck5_problem_docs_desc_bn',
      Icon: FileCheck2,
    },
  ];

  return (
    <div className="pitch-friction">
      <div className="pitch-friction__grid">
        {items.map(({ title, titleKey, body, bodyKey, Icon }) => (
          <motion.article className="pitch-friction__item" key={titleKey} variants={itemVariants}>
            <div className="pitch-friction__icon"><Icon aria-hidden="true" /></div>
            <h2>{copy(title, titleKey)}</h2>
            <p>{copy(body, bodyKey)}</p>
          </motion.article>
        ))}
      </div>
      <motion.p className="pitch-friction__conclusion" variants={itemVariants}>
        {copy('The product connects these preparation steps and keeps uncertainty visible.', 'deck5_problem_conclusion_bn')}
      </motion.p>
    </div>
  );
}

function WorkflowStory({ copy }: { copy: Copy }) {
  const steps = [
    {
      title: 'Add product context',
      key: 'deck5_workflow_step_1_bn',
      body: 'Enter specifications and shipment details. Attach an image when useful.',
      bodyKey: 'deck5_workflow_step_1_desc_bn',
      Icon: PackageOpen,
    },
    {
      title: 'Review trade signals',
      key: 'deck5_workflow_step_2_bn',
      body: 'Compare likely HS categories, route scenarios and available market data.',
      bodyKey: 'deck5_workflow_step_2_desc_bn',
      Icon: Globe2,
    },
    {
      title: 'Prepare working drafts',
      key: 'deck5_workflow_step_3_bn',
      body: 'Create quotations and export documents for a person to review.',
      bodyKey: 'deck5_workflow_step_3_desc_bn',
      Icon: FileText,
    },
    {
      title: 'Respond to a buyer',
      key: 'deck5_workflow_step_4_bn',
      body: 'Edit the draft and submit an RFQ response through the buyer workflow.',
      bodyKey: 'deck5_workflow_step_4_desc_bn',
      Icon: ShieldCheck,
    },
  ];

  return (
    <div className="pitch-workflow">
      <div className="pitch-workflow__steps">
        {steps.map(({ title, key, body, bodyKey, Icon }, index) => (
          <motion.article className="pitch-workflow__step" key={key} variants={itemVariants}>
            <div className="pitch-workflow__step-head">
              <span className="pitch-workflow__index">{String(index + 1).padStart(2, '0')}</span>
              <span className="pitch-workflow__icon"><Icon aria-hidden="true" /></span>
            </div>
            <h2>{copy(title, key)}</h2>
            <p>{copy(body, bodyKey)}</p>
          </motion.article>
        ))}
      </div>
      <motion.div className="pitch-workflow__boundary" variants={itemVariants}>
        <h2>{copy('What a recommendation means', 'deck5_workflow_boundary_title_bn')}</h2>
        <p>{copy('GDELT, World Bank and OpenStreetMap feeds may be cached or fall back to reference data. Port dwell and supplier examples can be modelled or seeded. Image checks are basic statistics, not an inspection. Drafts are not customs decisions, contracts or completed shipments.', 'deck5_workflow_boundary_desc_bn')}</p>
      </motion.div>
    </div>
  );
}

function CommercialStory({ copy }: { copy: Copy }) {
  const plans = [
    ['Free entry', 'deck5_plan_free_bn', 'Product discovery and core workspace', 'deck5_plan_free_desc_bn'],
    ['Pro plan', 'deck5_plan_pro_bn', '$49 per month, proposed', 'deck5_plan_pro_desc_bn'],
    ['Organization', 'deck5_plan_org_bn', 'Custom scope and implementation', 'deck5_plan_org_desc_bn'],
  ];

  return (
    <div className="pitch-commercial">
      <section className="pitch-commercial__plans" aria-label={copy('Proposed revenue model', 'deck5_revenue_model_bn')}>
        <p className="pitch-section-label">{copy('Proposed revenue model', 'deck5_revenue_model_bn')}</p>
        {plans.map(([name, nameKey, description, descriptionKey]) => (
          <motion.div className="pitch-plan" key={nameKey} variants={itemVariants}>
            <h2>{copy(name, nameKey)}</h2>
            <p>{copy(description, descriptionKey)}</p>
          </motion.div>
        ))}
        <p className="pitch-commercial__traction">{copy('No paying customers today. Ownership and three-year forecasts are not finalized.', 'deck5_traction_bn')}</p>
      </section>
      <section className="pitch-commercial__market" aria-label={copy('Illustrative market model', 'deck5_market_model_bn')}>
        <div className="pitch-market-head">
          <p className="pitch-section-label">{copy('Illustrative Bangladesh serviceable market', 'deck5_sam_label_bn')}</p>
          <span className="pitch-model-badge">{copy('Planning assumption', 'deck5_assumption_bn')}</span>
        </div>
        <p className="pitch-market-value">$23.52M <span>/ year</span></p>
        <p className="pitch-market-equation">{copy('40,000 assumed exporter prospects × proposed $49 monthly plan × 12', 'deck5_sam_formula_bn')}</p>
        <div className="pitch-market-lower">
          <div>
            <p className="pitch-section-label">{copy('Pilot scenario', 'deck5_som_label_bn')}</p>
            <p className="pitch-market-secondary">$29,400 <span>/ year</span></p>
            <p className="pitch-market-footnote">{copy('If all 50 target factories paid the proposed price. Illustrative only, not committed revenue.', 'deck5_som_note_bn')}</p>
          </div>
          <div className="pitch-market-tam">
            <p className="pitch-section-label">{copy('Global TAM', 'deck5_tam_label_bn')}</p>
            <p>{copy('Not sized. Project sources do not establish a reliable global exporter count.', 'deck5_tam_note_bn')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function PilotStory({ copy }: { copy: Copy }) {
  const measures = [
    ['Buyer file preparation time', 'deck5_measure_1_bn'],
    ['Quote margin review', 'deck5_measure_2_bn'],
    ['Clarification cycles before response', 'deck5_measure_3_bn'],
  ];

  return (
    <div className="pitch-pilot">
      <section className="pitch-pilot__measures">
        <div className="pitch-pilot__heading">
          <Calculator aria-hidden="true" />
          <h2>{copy('Measure, do not presume', 'deck5_measure_heading_bn')}</h2>
        </div>
        <ul>
          {measures.map(([label, key]) => <motion.li key={key} variants={itemVariants}>{copy(label, key)}</motion.li>)}
        </ul>
        <p className="pitch-pilot__method">{copy('Publish the method, the sample and the limits alongside any result.', 'deck5_measure_method_bn')}</p>
      </section>
      <section className="pitch-pilot__ask">
        <div className="pitch-pilot__heading">
          <UsersRound aria-hidden="true" />
          <h2>{copy('What we need next', 'deck5_ask_heading_bn')}</h2>
        </div>
        <p className="pitch-pilot__target">{copy('Proposed target: up to 50 factories.', 'deck5_pilot_target_bn')}</p>
        <p>{copy('Pilot participants, buyer introductions and connections to trade bodies or finance partners.', 'deck5_ask_desc_bn')}</p>
        <div className="pitch-pilot__team">
          <span>{copy('Team', 'deck5_team_label_bn')}</span>
          <p>Kholipha Ahmmad Al-Amin, Kazi Sabbir, Md Mushfiqur Rahman</p>
        </div>
      </section>
      <motion.p className="pitch-pilot__privacy" variants={itemVariants}>
        <ShieldCheck aria-hidden="true" />
        <span>{copy('Recognized ID, taxpayer ID and phone patterns are masked before external AI calls. Human review remains essential.', 'deck5_privacy_bn')}</span>
      </motion.p>
    </div>
  );
}

function SlideContent({ slide, copy }: { slide: Slide; copy: Copy }) {
  if (slide.id === 'origin') return <OriginStory slide={slide} copy={copy} />;
  if (slide.id === 'friction') return <FrictionStory copy={copy} />;
  if (slide.id === 'workflow') return <WorkflowStory copy={copy} />;
  if (slide.id === 'model') return <CommercialStory copy={copy} />;
  return <PilotStory copy={copy} />;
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

      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        go(slideIndex + 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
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
              <PitchArtwork scene={slide.id} />
              <div className="pitch-scene__veil" />
            </motion.div>
          </AnimatePresence>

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
                      <p className="pitch-slide__kicker">{copy(slide.kicker, slide.kickerKey)}</p>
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
                    <p>{isBn ? 'উপস্থাপকের জন্য' : 'FOR THE PRESENTER'}</p>
                    <h2>{copy(slide.title, slide.titleKey)}</h2>
                  </div>
                  <button type="button" onClick={() => setScriptOpen(false)} aria-label={scriptLabel}>
                    <X aria-hidden="true" />
                  </button>
                </div>
                <p className="pitch-script__body">
                  {isBn ? PRESENTER_SCRIPTS[slideIndex].bn : PRESENTER_SCRIPTS[slideIndex].en}
                </p>
              </motion.aside>
            )}
          </AnimatePresence>
          <div className="pitch-deck__announce" aria-live="polite" aria-atomic="true">
            {copy(slide.title, slide.titleKey)}
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}

export default PitchDeck3D;
