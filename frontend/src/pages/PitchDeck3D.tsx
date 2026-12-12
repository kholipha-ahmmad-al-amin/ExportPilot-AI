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
    id: 'origin',
    weight: '20%',
    clock: '0:00',
    criterion: 'Innovation',
    criterionKey: 'deck6_inno_name_bn',
    kicker: '0:00   Innovation   20%',
    kickerKey: 'deck6_inno_kicker_bn',
    title: 'The factory speaks Bangla. The buyer reads their own language.',
    titleKey: 'deck6_inno_title_bn',
    subtitle: 'One desk prices the style, drafts the papers, and marks every number live, cached, or modelled.',
    subtitleKey: 'deck6_inno_sub_bn',
  },
  {
    id: 'workflow',
    weight: '20%',
    clock: '0:36',
    criterion: 'Technical execution',
    criterionKey: 'deck6_tech_name_bn',
    kicker: '0:36   Technical execution   20%',
    kickerKey: 'deck6_tech_kicker_bn',
    title: 'Five agents. One gateway. A label on every figure.',
    titleKey: 'deck6_tech_title_bn',
    subtitle: 'This stack is already running on the live Azure host.',
    subtitleKey: 'deck6_tech_sub_bn',
  },
  {
    id: 'model',
    weight: '20%',
    clock: '1:12',
    criterion: 'Business and global readiness',
    criterionKey: 'deck6_biz_name_bn',
    kicker: '1:12   Business and global readiness   20%',
    kickerKey: 'deck6_biz_kicker_bn',
    title: 'Forty-nine dollars a month. Twenty-two languages on one thread.',
    titleKey: 'deck6_biz_title_bn',
    subtitle: 'A merchandiser in Gazipur and a buyer in Tokyo share the same deal room.',
    subtitleKey: 'deck6_biz_sub_bn',
  },
  {
    id: 'friction',
    weight: '20%',
    clock: '1:48',
    criterion: 'Impact and ethical AI',
    criterionKey: 'deck6_impact_name_bn',
    kicker: '1:48   Impact and ethical AI   20%',
    kickerKey: 'deck6_impact_kicker_bn',
    title: 'Monday is a costing sheet, a late step, and a missing paper.',
    titleKey: 'deck6_impact_title_bn',
    subtitle: 'The cash-assistance rate comes from Bangladesh Bank circular 17/2026, and the screen still says an external audit is required.',
    subtitleKey: 'deck6_impact_sub_bn',
  },
  {
    id: 'pilot',
    weight: '10%',
    clock: '2:24',
    criterion: 'Scalability',
    criterionKey: 'deck6_scale_name_bn',
    kicker: '2:24   Scalability   10%',
    kickerKey: 'deck6_scale_kicker_bn',
    title: 'Already on Azure. The next factory does not need a new stack.',
    titleKey: 'deck6_scale_title_bn',
    subtitle: 'Garments, jute, leather, and ceramics share one desk. Twenty-two languages are live.',
    subtitleKey: 'deck6_scale_sub_bn',
  },
];

const PRESENTER_SCRIPTS = [
  {
    key: 'deck6_script_1_bn',
    en: 'This is a three-minute pitch against the five marks. Innovation first. Factories give up about 18 to 25 percent of FOB to buying houses, because English, costing, and paperwork sit outside the factory. ExportPilot puts that Monday on one desk. The owner speaks Bangla. The buyer reads Japanese, Arabic, or English. Every number says whether it is live, cached, or only a model. That label is the product.',
  },
  {
    key: 'deck6_script_2_bn',
    en: 'Technical execution. Five agents sit behind one gateway. They classify the HS code, match duty treatment, read an electricity bill into a Scope 2 figure, compare FOB with the buying-house line, and draft a PDF a person can edit. Translation is Azure Translator. Speech, including Bangla, is Azure neural voice. Both are on the live site, in 22 languages. Offer choice uses Thompson sampling. National ID, tax ID, and phone patterns are masked before any of those calls.',
  },
  {
    key: 'deck6_script_3_bn',
    en: 'Business model and global readiness. Entry is free. Pro is 49 dollars a month, proposed, not collected. If 50 factories paid, the model shows 29,400 dollars a year. The larger Bangladesh figure, 23.52 million, is that same price times an assumed 40,000 prospects. It is a planning model, not measured demand. We have no paying customers yet. What is already global is the thread: 22 languages, one deal room.',
  },
  {
    key: 'deck6_script_4_bn',
    en: 'Real-world impact and ethical AI. The desk is a style costing, the step that is late, the paper that is missing, and the cash-assistance rate from Bangladesh Bank circular 17 of 2026. The result says an external audit is still required. Illustrative buyers are never called verified. The growth desk does not scrape LinkedIn and does not send the email. A person does. Modelled campaign maths stay labelled.',
  },
  {
    key: 'deck6_script_5_bn',
    en: 'Scalability, and the ask. The live host is Azure App Service. Twenty-two languages and neural voice are deployed. Garments, jute, leather, and ceramics use one architecture, so the next sector is configuration, not a rewrite. The merchandising desk and the growth policy are in this build and go out on the next deploy. We ask for a pilot of up to 50 factories, buyer introductions, and a trade body or a bank desk. We will publish the method beside the result.',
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

const PLATES: Record<SlideId, string> = {
  origin: '/assets/media/pitch-origin.jpg',
  friction: '/assets/media/pitch-friction.jpg',
  workflow: '/assets/media/pitch-workflow.jpg',
  model: '/assets/media/pitch-model.jpg',
  pilot: '/assets/media/pitch-pilot.jpg',
};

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
        <img src="/brand/logo.svg" alt="" />
        <span>ExportPilot AI</span>
      </motion.div>
      <motion.p className="pitch-track" variants={itemVariants}>{copy('AIBC 2026  /  3-minute final  /  five marks', 'deck6_track_bn')}</motion.p>
      <motion.p className="pitch-slide__kicker" variants={itemVariants}>{copy(slide.kicker, slide.kickerKey)}</motion.p>
      <motion.h1 className="pitch-slide__title" variants={itemVariants}>{copy(slide.title, slide.titleKey)}</motion.h1>
      <motion.p className="pitch-slide__subtitle" variants={itemVariants}>{copy(slide.subtitle, slide.subtitleKey)}</motion.p>
      <motion.div className="pitch-origin-route" variants={contentVariants} initial="enter" animate="center">
        {[
          ['Bangla on the floor', 'deck6_inno_s1_bn'],
          ['22 languages for the buyer', 'deck6_inno_s2_bn'],
          ['A label on the number', 'deck6_inno_s3_bn'],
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
      <motion.p className="pitch-origin-note" variants={itemVariants}>{copy('Buying houses keep about 18 to 25 percent of FOB for English and paperwork. This desk puts that work back in the factory.', 'deck6_inno_note_bn')}</motion.p>
    </div>
  );
}

function FrictionStory({ copy }: { copy: Copy }) {
  const items = [
    {
      title: 'Cost the style',
      titleKey: 'deck6_impact_1_bn',
      body: 'Consumption, wastage, CM, trim, print, wash, and test. The FOB is a sheet, not a slogan.',
      bodyKey: 'deck6_impact_1d_bn',
      Icon: Calculator,
    },
    {
      title: 'See what is late',
      titleKey: 'deck6_impact_2_bn',
      body: 'The TNA shows the late step. The morning note lists it. It is not sent to WhatsApp by itself.',
      bodyKey: 'deck6_impact_2d_bn',
      Icon: Search,
    },
    {
      title: 'Screen the letter',
      titleKey: 'deck6_impact_3_bn',
      body: 'Red-flag phrases are marked. The screen does not promise the company is real.',
      bodyKey: 'deck6_impact_3d_bn',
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
        {copy('National ID, tax ID, and phone patterns are masked before any external model. Illustrative buyers stay labelled. Letters are not sent by themselves. LinkedIn is not scraped. A person reviews the draft.', 'deck6_impact_close_bn')}
      </motion.p>
    </div>
  );
}

function WorkflowStory({ copy }: { copy: Copy }) {
  const steps = [
    {
      title: 'Classify and match',
      key: 'deck6_tech_1_bn',
      body: 'HS code, duty graph, and buyer profiles that stay marked illustrative.',
      bodyKey: 'deck6_tech_1d_bn',
      Icon: PackageOpen,
    },
    {
      title: 'Read the bill',
      key: 'deck6_tech_2_bn',
      body: 'An electricity PDF becomes a Scope 2 figure. The grid factor is 0.6375 kg CO2e per kWh, labelled.',
      bodyKey: 'deck6_tech_2d_bn',
      Icon: Globe2,
    },
    {
      title: 'Price and draft',
      key: 'deck6_tech_3_bn',
      body: 'FOB against the buying-house line, then a PDF a person can edit.',
      bodyKey: 'deck6_tech_3d_bn',
      Icon: FileText,
    },
    {
      title: 'Speak and learn',
      key: 'deck6_tech_4_bn',
      body: 'Deepgram in. Azure neural voice out, including Bangla. Thompson sampling picks the next offer.',
      bodyKey: 'deck6_tech_4d_bn',
      Icon: ShieldCheck,
    },
  ];

  return (
    <div className="pitch-workflow">
      <div className="pitch-workflow__steps">
        {steps.map(({ title, key, body, bodyKey, Icon }) => (
          <motion.article className="pitch-workflow__step" key={key} variants={itemVariants}>
            <div className="pitch-workflow__step-head">
              <span className="pitch-workflow__icon"><Icon aria-hidden="true" /></span>
            </div>
            <h2>{copy(title, key)}</h2>
            <p>{copy(body, bodyKey)}</p>
          </motion.article>
        ))}
      </div>
      <motion.div className="pitch-workflow__boundary" variants={itemVariants}>
        <h2>{copy('What the system will not pretend', 'deck6_tech_bound_title_bn')}</h2>
        <p>{copy('Port dwell, the supplier graph, and campaign maths can be modelled or seeded. Image checks are statistics, not an inspection. Drafts are not customs decisions, contracts, or completed shipments.', 'deck6_tech_bound_bn')}</p>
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
        <p className="pitch-commercial__traction">{copy('No paying customers yet. The price is a proposal. The 22 languages are already live.', 'deck6_biz_traction_bn')}</p>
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
    ['Time to prepare one buyer file', 'deck6_scale_1_bn'],
    ['Whether the margin review changes the quote', 'deck6_scale_2_bn'],
    ['Clarification rounds before a human sends', 'deck6_scale_3_bn'],
  ];

  return (
    <div className="pitch-pilot">
      <section className="pitch-pilot__measures">
        <div className="pitch-pilot__heading">
          <Calculator aria-hidden="true" />
          <h2>{copy('What the pilot will count', 'deck6_scale_count_bn')}</h2>
        </div>
        <ul>
          {measures.map(([label, key]) => <motion.li key={key} variants={itemVariants}>{copy(label, key)}</motion.li>)}
        </ul>
        <p className="pitch-pilot__method">{copy('Publish the method, the sample and the limits alongside any result.', 'deck5_measure_method_bn')}</p>
      </section>
      <section className="pitch-pilot__ask">
        <div className="pitch-pilot__heading">
          <UsersRound aria-hidden="true" />
          <h2>{copy('The ask', 'deck6_scale_ask_bn')}</h2>
        </div>
        <p className="pitch-pilot__target">{copy('Up to 50 factories this quarter.', 'deck6_scale_target_bn')}</p>
        <p>{copy('Buyer introductions, and one trade body or one bank desk. The method is published beside the result.', 'deck6_scale_need_bn')}</p>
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
              <PitchArtwork scene={slide.id} />
              <div className="pitch-scene__veil" />
            </motion.div>
          </AnimatePresence>

          <nav className="pitch-rail" aria-label={copy('Judging marks', 'deck6_rail_bn')}>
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
          <div className="pitch-deck__announce" aria-live="polite" aria-atomic="true">
            {copy(slide.title, slide.titleKey)}
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}

export default PitchDeck3D;
