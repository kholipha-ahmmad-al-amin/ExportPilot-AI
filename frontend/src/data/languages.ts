// Single source of truth for ExportPilot AI's 22 supported world languages.
// Voice guides play Bengali audio for 'bn' and English audio for 'en' and all
// other locales; written UI and server neural TTS cover all 22 languages.

export type SupportedLanguageCode =
  | 'bn' | 'en' | 'zh' | 'hi' | 'es' | 'fr' | 'ar' | 'pt' | 'ru' | 'ur'
  | 'id' | 'de' | 'ja' | 'ko' | 'tr' | 'vi' | 'th' | 'it' | 'nl' | 'ms'
  | 'pl' | 'fa';

export interface LanguageOption {
  code: SupportedLanguageCode;
  name: string;
  nativeName: string;
  locale: string;
  rtl: boolean;
  voiceGuideLang: 'bn' | 'en';
}

export const SUPPORTED_LANGUAGES_LIST: LanguageOption[] = [
  { code: 'bn', name: 'Bangla', nativeName: '\u09ac\u09be\u0982\u09b2\u09be', locale: 'bn-BD', rtl: false, voiceGuideLang: 'bn' },
  { code: 'en', name: 'English', nativeName: 'English', locale: 'en-US', rtl: false, voiceGuideLang: 'en' },
  { code: 'zh', name: 'Chinese', nativeName: '\u4e2d\u6587', locale: 'zh-CN', rtl: false, voiceGuideLang: 'en' },
  { code: 'hi', name: 'Hindi', nativeName: '\u0939\u093f\u0928\u094d\u0926\u0940', locale: 'hi-IN', rtl: false, voiceGuideLang: 'en' },
  { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', locale: 'es-ES', rtl: false, voiceGuideLang: 'en' },
  { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', locale: 'fr-FR', rtl: false, voiceGuideLang: 'en' },
  { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', locale: 'ar-SA', rtl: true, voiceGuideLang: 'en' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', locale: 'pt-BR', rtl: false, voiceGuideLang: 'en' },
  { code: 'ru', name: 'Russian', nativeName: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439', locale: 'ru-RU', rtl: false, voiceGuideLang: 'en' },
  { code: 'ur', name: 'Urdu', nativeName: '\u0627\u0631\u062f\u0648', locale: 'ur-PK', rtl: true, voiceGuideLang: 'en' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', locale: 'id-ID', rtl: false, voiceGuideLang: 'en' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', locale: 'de-DE', rtl: false, voiceGuideLang: 'en' },
  { code: 'ja', name: 'Japanese', nativeName: '\u65e5\u672c\u8a9e', locale: 'ja-JP', rtl: false, voiceGuideLang: 'en' },
  { code: 'ko', name: 'Korean', nativeName: '\ud55c\uad6d\uc5b4', locale: 'ko-KR', rtl: false, voiceGuideLang: 'en' },
  { code: 'tr', name: 'Turkish', nativeName: 'T\u00fcrk\u00e7e', locale: 'tr-TR', rtl: false, voiceGuideLang: 'en' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', locale: 'vi-VN', rtl: false, voiceGuideLang: 'en' },
  { code: 'th', name: 'Thai', nativeName: '\u0e44\u0e17\u0e22', locale: 'th-TH', rtl: false, voiceGuideLang: 'en' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', locale: 'it-IT', rtl: false, voiceGuideLang: 'en' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', locale: 'nl-NL', rtl: false, voiceGuideLang: 'en' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', locale: 'ms-MY', rtl: false, voiceGuideLang: 'en' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', locale: 'pl-PL', rtl: false, voiceGuideLang: 'en' },
  { code: 'fa', name: 'Persian', nativeName: '\u0641\u0627\u0631\u0633\u06cc', locale: 'fa-IR', rtl: true, voiceGuideLang: 'en' },
];

const LANG_BY_CODE: Record<string, LanguageOption> = Object.fromEntries(
  SUPPORTED_LANGUAGES_LIST.map((item) => [item.code, item])
);

export function isSupportedLanguage(code: string | null | undefined): code is SupportedLanguageCode {
  return Boolean(code && LANG_BY_CODE[code.trim().toLowerCase().slice(0, 2)]);
}

export function normalizeUiLang(code: string | null | undefined, fallback: SupportedLanguageCode = 'en'): SupportedLanguageCode {
  if (!code) return fallback;
  const short = code.trim().toLowerCase().slice(0, 2);
  return (LANG_BY_CODE[short]?.code as SupportedLanguageCode) || fallback;
}

export function getLanguageMeta(code: SupportedLanguageCode): LanguageOption {
  return LANG_BY_CODE[code] || SUPPORTED_LANGUAGES_LIST[0];
}
