// Plain checks for ux.ts, same pattern as hardening.checks.ts.
import {
  ariaSort, breadcrumbs, chatCharState, chatSuggestions, confidenceLabel,
  dashboardWidgetOrder, detectChatIntent, emptyStateCopy, flagUngroundedClaims,
  groupNotices, maskPii, microcopy, motionDuration, nextSort, nextVoiceRate,
  plainSpeechText, trapTabIndex, unreadCount,
} from './ux';

export type UxCheck = { name: string; passed: boolean; detail: string };

export function runUxChecks(): UxCheck[] {
  const checks: UxCheck[] = [];
  const check = (name: string, passed: boolean, detail = '') => checks.push({ name, passed, detail });

  const masked = maskPii('Call 01712345678 or mail a@b.com, NID 1234567890');
  check('pii masked', masked.count >= 3 && !masked.text.includes('01712345678'), masked.text);
  check('ungrounded flagged', flagUngroundedClaims('Guaranteed profit').length > 0);
  check('grounded clean', flagUngroundedClaims('Estimate, check source').length === 0);
  check('intent license', detectChatIntent('export licence papers') === 'license');
  check('intent password bn', detectChatIntent('পাসওয়ার্ড ভুলে গেছি') === 'password');
  check('suggestions role page', chatSuggestions('producer', '/services/producers').length === 4);
  check('suggestions guest', chatSuggestions(null, '/').length >= 3);
  check('suggestions admin', chatSuggestions('admin', '/admin')[0].en.includes('Reset queue'));
  check('chat char over', chatCharState('x'.repeat(1001)).over);
  check('speech plain', !plainSpeechText('**Hello** [x](/docs)').includes('*'));
  check('microcopy bn', microcopy('retry', 'bn').length > 0);
  check('confidence', confidenceLabel('en', 'low') === 'Low confidence');
  check('sort cycle', nextSort(nextSort(null, 'name'), 'name')?.direction === 'desc');
  check('aria sort', ariaSort({ key: 'name', direction: 'asc' }, 'name') === 'ascending');
  check('breadcrumbs', breadcrumbs('/services/license', 'en').length === 3);
  check('widget order producer', dashboardWidgetOrder('producer')[0] === 'next-step');
  const notices = [
    { id: '1', title: 'A', createdAt: new Date().toISOString() },
    { id: '2', title: 'B', read: true, createdAt: new Date().toISOString() },
  ];
  check('unread', unreadCount(notices) === 1 && groupNotices(notices).read.length === 1);
  check('empty copy', emptyStateCopy('groups', 'en').title.includes('group'));
  check('motion reduced', motionDuration(true) === 0 && motionDuration(false) > 0);
  check('trap tab', trapTabIndex(3, 2, false) === 0 && trapTabIndex(3, 0, true) === 2);
  check('voice rate cycle', nextVoiceRate(1) === 1.15 && nextVoiceRate(1.15) === 0.85);
  return checks;
}
