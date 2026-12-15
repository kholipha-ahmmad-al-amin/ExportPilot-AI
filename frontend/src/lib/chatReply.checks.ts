// Plain checks for chatReply.ts, same pattern as ux.checks.ts.
import { cleanChatReply, detectReplyLanguage, hasChatTable, safeChatHref } from './chatReply';

export type ChatReplyCheck = { name: string; passed: boolean; detail: string };

export function runChatReplyChecks(): ChatReplyCheck[] {
  const checks: ChatReplyCheck[] = [];
  const check = (name: string, passed: boolean, detail = '') => checks.push({ name, passed, detail });

  const dashed = cleanChatReply('Price \u2014 1,000 BDT \u2013 monthly');
  check('em en dash stripped', !dashed.includes('\u2014') && !dashed.includes('\u2013'), dashed);

  const table = cleanChatReply(
    '\u2728 Great question!\n### দাম\n| বিষয় | বিস্তারিত |\n| --- | --- |\n| মাসিক | 1,000 BDT |\n- [ ] ট্রেড লাইসেন্স',
  );
  check('emoji slop stripped', !table.includes('\u2728') && !table.includes('Great question'), table);
  check('bangla table kept', hasChatTable(table) && table.includes('| মাসিক | 1,000 BDT |'), table);
  check('checklist kept', table.includes('- [ ] ট্রেড লাইসেন্স'), table);

  const slop = cleanChatReply('Certainly! We leverage a seamless flow. <b>Bold</b> [x](javascript:alert(1))');
  check('slop html unsafe link stripped', !slop.includes('Certainly') && !slop.includes('<b>') && !slop.includes('javascript:'), slop);

  check('safe internal href', safeChatHref('/dealroom') === '/dealroom');
  check('safe https href', safeChatHref('https://example.com') === 'https://example.com');
  check('unsafe href rejected', safeChatHref('javascript:alert(1)') === null && safeChatHref('//evil.example') === null);

  check('bangla detected', detectReplyLanguage('রপ্তানি লাইসেন্সের কাগজ কী কী লাগবে?', 'en') === 'bn');
  check('english detected', detectReplyLanguage('What is the export price and how does payment work?', 'bn') === 'en');
  check('spanish detected', detectReplyLanguage('cuanto es el precio para exportar con una carta', 'bn') === 'es');
  check('arabic script fallback', detectReplyLanguage('ما هي المستندات المطلوبة للتصدير؟', 'fa') === 'fa');

  return checks;
}
