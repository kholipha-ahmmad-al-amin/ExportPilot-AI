import React, { useState } from 'react';
import {useAuth} from '../context/AuthContext';
import {ChevronDown, ChevronUp, UserCheck, ArrowRight} from 'lucide-react';
import {Link} from 'react-router-dom';

export interface PersonaInfo {
  roleId: string;
  badgeBn: string;
  badgeEn: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  keyWorkflowsBn: string[];
  keyWorkflowsEn: string[];
  primaryLink: string;
  primaryLinkTextBn: string;
  primaryLinkTextEn: string;
}

export const USER_PERSONAS: PersonaInfo[] = [
  {
    roleId: 'exporter',
    badgeBn: 'রপ্তানিকারক',
    badgeEn: 'Exporter',
    titleBn: 'এসএমই কারখানা মালিক ও রপ্তানিকারক',
    titleEn: 'SME Factory Owner & Exporter',
    subtitleBn: 'তৈরি পোশাক, পাট, চামড়া, সিরামিক ও কৃষি প্রক্রিয়াকরণ কারখানা',
    subtitleEn: 'RMG, Jute, Leather, Ceramics & Agro-processing SME Mills',
    descriptionBn: 'পণ্যের তথ্য গুছিয়ে সম্ভাব্য বাজার দেখুন, কার্বন হিসাব পর্যালোচনা করুন এবং রপ্তানি নথির খসড়া তৈরি করুন।',
    descriptionEn: 'Organize product details, review potential markets and carbon estimates, and prepare export document drafts.',
    keyWorkflowsBn: [
      'পণ্যের তথ্য ও প্রাথমিক HS কোডের পরামর্শ পর্যালোচনা',
      'বিদ্যুৎ বিল বা নমুনা তথ্য থেকে Scope 2 কার্বন হিসাব দেখা',
      'নমুনা বাজার প্রোফাইল দেখে বার্তা ও বাণিজ্যিক শর্তের খসড়া সংরক্ষণ'
    ],
    keyWorkflowsEn: [
      'Review product details and suggested HS codes',
      'Review Scope 2 estimates from a bill or sample inputs',
      'Review illustrative market profiles and save message or term-sheet drafts'
    ],
    primaryLink: '/app',
    primaryLinkTextBn: 'ডিল রুমে লগইন করুন',
    primaryLinkTextEn: 'Enter Deal Room'
  },
  {
    roleId: 'buyer',
    badgeBn: 'আন্তর্জাতিক ক্রেতা',
    badgeEn: 'Verified Buyer',
    titleBn: 'আন্তর্জাতিক আমদানিকারক ও ক্রেতা',
    titleEn: 'Verified International Buyer & Importer',
    subtitleBn: 'অ্যাডমিন যাচাইয়ের পর সরাসরি চাহিদাপত্র (RFQ) ও কোটেশন ব্যবস্থাপনা চালু হয়',
    subtitleEn: 'Account verified by an administrator to post RFQs and manage factory quotations',
    descriptionBn: 'সরাসরি চাহিদাপত্র (RFQ) প্রকাশ করুন, কারখানাগুলোর পাঠানো কোটেশন ও ভেরিফিকেশন অবস্থা তুলনা করুন, আলাপ করুন এবং সম্মত শর্ত, UCP 600 এলসি পরীক্ষা ও খসড়া নথি পরিচালনা করুন।',
    descriptionEn: 'Post stored Requests for Quotation (RFQs), inspect factory quotations and verification readiness, negotiate in private in-app conversations, and track draft agreement milestones and PDFs.',
    keyWorkflowsBn: [
      'নিবন্ধন অনুরোধ ও অ্যাডমিন যাচাইয়ের পর ক্রেতা বোর্ডে চাহিদাপত্র (RFQ) প্রকাশ',
      'কারখানার কোটেশন তুলনা, ব্যক্তিগত আলাপ এবং উপযুক্ত প্রস্তাব নির্বাচন',
      'সম্মত শর্ত সম্পাদনা, UCP 600 এলসি স্ক্রিনিং ও প্রফর্মা/ইনভয়েস/প্যাকিং খসড়া ডাউনলোড'
    ],
    keyWorkflowsEn: [
      'Submit access verification and publish stored RFQs after administrator approval',
      'Review factory quotations, verification status, and discuss terms in private threads',
      'Select a proposal, refine draft agreement terms, run UCP 600 screening, and download draft PDFs'
    ],
    primaryLink: '/buyers',
    primaryLinkTextBn: 'ক্রেতা ও চাহিদা বোর্ডে যান',
    primaryLinkTextEn: 'Open Buyer & RFQ Board'
  },
  {
    roleId: 'auditor',
    badgeBn: 'অডিটর ও কনসালটেন্ট',
    badgeEn: 'Auditor & Advisor',
    titleBn: 'কমপ্লায়েন্স অডিটর ও ট্রেড পলিসি পরামর্শক',
    titleEn: 'Compliance Auditor & Trade Advisor',
    subtitleBn: 'সার্টিফিকেশন বডি, কারখানার যাচাই ও কার্বন নিরীক্ষা',
    subtitleEn: 'Factory profile verification, Scope 2 carbon review & privacy oversight',
    descriptionBn: 'নিবন্ধিত কারখানা প্রোফাইল যাচাই করুন, স্কোপ ২ কার্বন ও CBAM অডিট রেকর্ড পর্যালোচনা করুন, বিদ্যুৎ বিল আপলোড করে পার্সিং যাচাই করুন এবং নিরাপত্তা লগ দেখুন।',
    descriptionEn: 'Verify or flag factory profiles, review Scope 2 CBAM audit records with compliance notes, parse utility bills and trade licenses, and inspect privacy audit trails.',
    keyWorkflowsBn: [
      'কারখানা প্রোফাইল পর্যালোচনা করে যাচাইকৃত বা সংশোধন প্রয়োজন অবস্থা নির্ধারণ',
      'CBAM স্কোপ ২ অডিট রেকর্ড, নথির মেট্রিক্স এবং চুক্তির UCP 600 প্রস্তুতি যাচাই',
      'সিস্টেম নিরাপত্তা ইভেন্ট এবং PII আড়াল করার নিয়ম পর্যবেক্ষণ'
    ],
    keyWorkflowsEn: [
      'Review factory profiles and update verification status (verified or needs update)',
      'Audit Scope 2 CBAM records, parsed utility bills, and agreement LC compliance states',
      'Inspect recorded privacy and security screening events'
    ],
    primaryLink: '/audit',
    primaryLinkTextBn: 'অডিট ও যাচাই কেন্দ্রে যান',
    primaryLinkTextEn: 'Open Audit Center'
  },
  {
    roleId: 'admin',
    badgeBn: 'সুপারইউজার',
    badgeEn: 'Superuser',
    titleBn: 'প্ল্যাটফর্ম অ্যাডমিন ও পলিসি অ্যানালিস্ট',
    titleEn: 'Platform Superuser & System Admin',
    subtitleBn: 'জাতীয় রপ্তানি তদারকি ও নিরাপদ তথ্য ব্যবস্থাপনা',
    subtitleEn: 'National Export Monitoring & Privacy Infrastructure Operations',
    descriptionBn: 'ব্যবহারকারীর অ্যাকাউন্ট, তথ্যের গোপনীয়তা এবং বাণিজ্য কার্যক্রমের অবস্থা দেখুন।',
    descriptionEn: 'Review user accounts, information privacy, and trade activity.',
    keyWorkflowsBn: [
      'ব্যবহারকারীর অ্যাকাউন্ট ও প্রবেশাধিকার পরিচালনা',
      'তথ্য সুরক্ষা ও নিরীক্ষার রেকর্ড পর্যালোচনা',
      'বাণিজ্য কার্যক্রমের সার্বিক অবস্থা দেখা'
    ],
    keyWorkflowsEn: [
      'Manage user accounts and workspace access',
      'Review privacy controls and audit records',
      'Monitor overall trade activity'
    ],
    primaryLink: '/admin',
    primaryLinkTextBn: 'অ্যাডমিন প্যানেলে যান',
    primaryLinkTextEn: 'Open Admin Panel'
  }
];

const ROLE_PERSONA_ALIAS: Record<string, string> = {
  factory_owner: 'exporter',
  exporter: 'exporter',
  verified_buyer: 'buyer',
  buyer: 'buyer',
  importer: 'buyer',
  compliance_auditor: 'auditor',
  auditor: 'auditor',
  nrb_advisor: 'auditor',
  admin: 'admin',
};

export const UserPersonaGuide: React.FC = () => {
  const { t, user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const currentPersonaId = user?.role ? (ROLE_PERSONA_ALIAS[user.role.toLowerCase()] || 'exporter') : 'exporter';
  const [activeTab, setActiveTab] = useState<string>(currentPersonaId);

  const selectedPersona = USER_PERSONAS.find(p => p.roleId === activeTab) || USER_PERSONAS[0];

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95 shadow-md dark:shadow-xl overflow-hidden transition-colors">
      {/* Header Bar */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-950/80 border border-emerald-700/60 flex items-center justify-center text-emerald-400 shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-bangla">
                {t('প্ল্যাটফর্মের ৪ ধরনের ব্যবহারকারী ও ব্যবহারের সুনির্দিষ্ট গাইড', 'Platform 4 User Personas & Operational Guide')}
              </h2>
              <span className="badge badge-em text-[10px] font-mono">
                {t('৪টি সুনির্দিষ্ট রোল', '4 Defined Personas')}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-bangla mt-0.5">
              {t(
                'রপ্তানিকারক, আন্তর্জাতিক বায়ার, অডিটর ও অ্যাডমিন কার ড্যাশবোর্ড থেকে কী সুবিধা পাবেন তা জানুন।',
                'Understand specific features, permissions, and daily operations for each user type.'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 font-medium transition-colors flex items-center gap-1.5 self-end sm:self-auto font-bangla"
        >
          <span>{isExpanded ? t('সংক্ষেপ করুন', 'Collapse') : t('বিস্তারিত গাইড দেখুন', 'Explore Roles')}</span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expandable Body */}
      {isExpanded && (
        <div className="p-4 sm:p-6 space-y-6">
          {/* Persona Selection Tabs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {USER_PERSONAS.map((persona) => {
              const isSelected = activeTab === persona.roleId;
              const isUserCurrentRole = Boolean(user?.role) && currentPersonaId === persona.roleId;

              return (
                <button
                  key={persona.roleId}
                  type="button"
                  onClick={() => setActiveTab(persona.roleId)}
                  className={`p-3 rounded-xl border text-left transition-colors relative ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-500/80 dark:bg-emerald-950/60 dark:border-emerald-500/80 shadow-sm'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 dark:bg-slate-950/60 dark:border-slate-800/80 dark:hover:bg-slate-800/60 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className={`text-[10px] font-mono font-bold ${
                      isSelected ? 'text-emerald-400' : 'text-slate-500'
                    }`}>
                      {t(persona.badgeBn, persona.badgeEn)}
                    </span>
                    {isUserCurrentRole && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 motion-safe:animate-pulse" title="Your Role" />
                    )}
                  </div>
                  <div className={`text-xs font-bold font-bangla truncate ${
                    isSelected ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'
                  }`}>
                    {t(persona.titleBn, persona.titleEn)}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detailed Persona Card */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <span className="badge badge-em font-mono text-[10px] mb-1 inline-block">
                  {t(selectedPersona.badgeBn, selectedPersona.badgeEn)}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-bangla">
                  {t(selectedPersona.titleBn, selectedPersona.titleEn)}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-bangla mt-0.5">
                  {t(selectedPersona.subtitleBn, selectedPersona.subtitleEn)}
                </p>
              </div>

              <Link
                to={selectedPersona.primaryLink}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 self-start sm:self-auto font-bangla shadow-md shadow-emerald-500/20 shrink-0"
              >
                <span>{t(selectedPersona.primaryLinkTextBn, selectedPersona.primaryLinkTextEn)}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-bangla">
              {t(selectedPersona.descriptionBn, selectedPersona.descriptionEn)}
            </p>

            {/* Key Workflows */}
            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 font-mono">
                {t('প্রধান কাজের ক্ষেত্রসমূহ:', 'Primary Operational Workflows:')}
              </span>
              <ul className="space-y-2">
                {selectedPersona.keyWorkflowsBn.map((itemBn, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 font-bangla">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                    <span>{t(itemBn, selectedPersona.keyWorkflowsEn[idx])}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
