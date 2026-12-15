// Single source for public counts and claims. Update here only.
// Catalog 86 sectors and niches, 128 demo users labelled demo,
// 16 group shipments, six user roles, pitch deck five slides.
export const CATALOG_COUNT = 86;
export const DEMO_USER_COUNT = 128;
export const GROUP_SHIPMENT_COUNT = 16;
export const USER_ROLE_COUNT = 6;
export const PITCH_SLIDE_COUNT = 5;
export const FIBER_TYPE_COUNT = 23;
export const PRICE_BDT_MONTH = 1000;
export const SUCCESS_FEE_PERCENT = 1;
export const HERO_TITLE_EN = 'From Local Production to Global Markets';
export const HERO_TITLE_BN = 'স্থানীয় উৎপাদন থেকে বিশ্ববাজারে';
export const USER_ROLES = [
  'producer',
  'new_exporter',
  'licensed_exporter',
  'factory_owner',
  'verified_buyer',
  'compliance_auditor',
] as const;
export const SERVICES = [
  { key: 'producers', path: '/services/producers', en: 'Producer surface', bn: 'উৎপাদক সেবা' },
  { key: 'license', path: '/services/license', en: 'Export license consultancy', bn: 'রপ্তানি লাইসেন্স পরামর্শ' },
  { key: 'buyers', path: '/services/buyers', en: 'Buyer connection', bn: 'ক্রেতা সংযোগ' },
] as const;
