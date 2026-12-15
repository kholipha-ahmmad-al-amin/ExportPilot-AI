import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  SupportedLanguageCode,
  getLanguageMeta,
  normalizeUiLang,
} from '../data/languages';
import { STATIC_UI_TRANSLATIONS } from '../data/uiStaticTranslations';

export interface User {
  id: string;
  email: string;
  full_name_bn: string;
  role: string;
  factory_name: string;
  preferred_language?: string;
  phone?: string | null;
  district?: string | null;
  must_change_password?: boolean;
}

interface AuthContextType {
  user: User | null;
  lang: 'bn' | 'en';
  uiLang: SupportedLanguageCode;
  isRtl: boolean;
  isTranslatingUi: boolean;
  setLang: (l: 'bn' | 'en') => void;
  setUiLang: (l: SupportedLanguageCode) => void;
  theme: 'light' | 'dark';
  setTheme: (th: 'light' | 'dark') => void;
  toggleTheme: () => void;
  liteMode: boolean;
  toggleLiteMode: () => void;
  t: (bn: string, en: string) => string;
  login: (email: string, pass: string) => Promise<{ user: User | null; networkError: boolean; status?: number }>;
  logout: () => Promise<boolean>;
  setPreferredLanguage: (lang: string) => Promise<boolean>;
  sessionNotice: 'unavailable' | 'expired' | 'logout_failed' | null;
  refreshSession: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const UI_CACHE_PREFIX = 'exportpilot_i18n_v1_';
const MAX_CACHED_KEYS_PER_LANG = 1200;

function readCachedLangDict(code: SupportedLanguageCode): Record<string, string> {
  try {
    const raw = localStorage.getItem(`${UI_CACHE_PREFIX}${code}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeCachedLangDict(code: SupportedLanguageCode, dict: Record<string, string>): void {
  try {
    const entries = Object.entries(dict);
    const trimmed = entries.length > MAX_CACHED_KEYS_PER_LANG
      ? Object.fromEntries(entries.slice(-MAX_CACHED_KEYS_PER_LANG))
      : dict;
    localStorage.setItem(`${UI_CACHE_PREFIX}${code}`, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const userRef = useRef<User | null>(null);
  const sessionRevision = useRef(0);
  const checkRevision = useRef(0);
  const [sessionNotice, setSessionNotice] = useState<AuthContextType['sessionNotice']>(null);

  const [uiLang, setUiLangState] = useState<SupportedLanguageCode>(() => {
    try {
      const savedUi = localStorage.getItem('exportpilot_ui_lang');
      if (savedUi) return normalizeUiLang(savedUi, 'en');
      const savedLegacy = localStorage.getItem('exportpilot_lang');
      return savedLegacy === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  // Derived bn/en flag keeps all audio guides (bn audio for Bangla, en audio for
  // English and all other world languages) and legacy checks 100% consistent.
  const lang: 'bn' | 'en' = uiLang === 'bn' ? 'bn' : 'en';
  const langMeta = getLanguageMeta(uiLang);
  const isRtl = langMeta.rtl;

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isTranslatingUi, setIsTranslatingUi] = useState<boolean>(false);
  const [i18nRev, setI18nRev] = useState<number>(0);

  // Per-language runtime translation cache + pending micro-batcher refs
  const dictCacheRef = useRef<Record<string, Record<string, string>>>({});
  const pendingRef = useRef<Record<string, Set<string>>>({});
  const inFlightRef = useRef<Record<string, Set<string>>>({});
  const failedRef = useRef<Record<string, Set<string>>>({});
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeBatchesRef = useRef<number>(0);

  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('exportpilot_theme');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [liteMode, setLiteModeState] = useState<boolean>(() => {
    try {
      return localStorage.getItem('exportpilot_lite_mode') === 'true';
    } catch {
      return false;
    }
  });

  const toggleLiteMode = () => {
    setLiteModeState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('exportpilot_lite_mode', String(next));
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('exportpilot_theme', theme);
    } catch {}
  }, [theme]);

  const setTheme = (th: 'light' | 'dark') => {
    setThemeState(th);
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setPreferredLanguage = useCallback(async (language: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/v1/auth/me/language', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      userRef.current = data;
      setUser(data);
      return true;
    } catch {
      return false;
    }
  }, []);

  const setUiLang = useCallback((nextRaw: SupportedLanguageCode) => {
    const next = normalizeUiLang(nextRaw, 'en');
    setUiLangState(next);
    try {
      localStorage.setItem('exportpilot_ui_lang', next);
      localStorage.setItem('exportpilot_lang', next === 'bn' ? 'bn' : 'en');
    } catch {}
    const meta = getLanguageMeta(next);
    document.documentElement.lang = meta.locale;
    document.documentElement.dir = meta.rtl ? 'rtl' : 'ltr';
    if (userRef.current && userRef.current.preferred_language !== next) {
      void setPreferredLanguage(next);
    }
  }, [setPreferredLanguage]);

  const setLang = useCallback((l: 'bn' | 'en') => {
    setUiLang(l);
  }, [setUiLang]);

  // Keep document lang & dir synchronized from first paint
  useEffect(() => {
    document.documentElement.lang = langMeta.locale;
    document.documentElement.dir = langMeta.rtl ? 'rtl' : 'ltr';
  }, [langMeta.locale, langMeta.rtl]);

  // Hydrate localStorage dictionary immediately when uiLang changes
  useEffect(() => {
    if (uiLang === 'bn' || uiLang === 'en') return;
    if (!dictCacheRef.current[uiLang]) {
      dictCacheRef.current[uiLang] = readCachedLangDict(uiLang);
      setI18nRev((r) => r + 1);
    }
  }, [uiLang]);

  const flushTranslationQueue = useCallback((target: SupportedLanguageCode) => {
    const pendingSet = pendingRef.current[target];
    if (!pendingSet || pendingSet.size === 0) return;

    const allPending = Array.from(pendingSet);
    pendingSet.clear();

    const inFlight = (inFlightRef.current[target] ||= new Set());
    const failed = (failedRef.current[target] ||= new Set());

    // Split into chunks of 50 strings (backend accepts up to 60 per call)
    for (let i = 0; i < allPending.length; i += 50) {
      const chunk = allPending.slice(i, i + 50);
      chunk.forEach((s) => inFlight.add(s));
      activeBatchesRef.current += 1;
      setIsTranslatingUi(true);

      fetch('/api/v1/translate/ui-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target_language: target, texts: chunk }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.translations && typeof data.translations === 'object') {
            const bucket = (dictCacheRef.current[target] ||= readCachedLangDict(target));
            let changed = false;
            for (const [src, translated] of Object.entries(data.translations)) {
              if (typeof translated === 'string' && translated.trim()) {
                if (bucket[src] !== translated) {
                  bucket[src] = translated;
                  changed = true;
                }
              }
            }
            if (changed) {
              writeCachedLangDict(target, bucket);
              setI18nRev((r) => r + 1);
            }
          } else {
            chunk.forEach((s) => failed.add(s));
          }
        })
        .catch(() => {
          chunk.forEach((s) => failed.add(s));
        })
        .finally(() => {
          chunk.forEach((s) => inFlight.delete(s));
          activeBatchesRef.current = Math.max(0, activeBatchesRef.current - 1);
          if (activeBatchesRef.current === 0) {
            setIsTranslatingUi(false);
          }
        });
    }
  }, []);

  const scheduleTranslation = useCallback((target: SupportedLanguageCode, sourceEn: string) => {
    const trimmed = sourceEn.trim();
    if (!trimmed || trimmed.length > 600) return;
    // Skip strings that have no alphabetic characters (pure numbers, symbols, codes)
    if (!/[A-Za-z]/.test(trimmed)) return;

    const inFlight = inFlightRef.current[target];
    const failed = failedRef.current[target];
    if (inFlight?.has(trimmed) || failed?.has(trimmed)) return;

    const pending = (pendingRef.current[target] ||= new Set());
    if (pending.has(trimmed)) return;
    pending.add(trimmed);

    if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
    flushTimerRef.current = setTimeout(() => {
      flushTimerRef.current = null;
      flushTranslationQueue(target);
    }, 45);
  }, [flushTranslationQueue]);

  useEffect(() => {
    return () => {
      if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
    };
  }, []);

  // Universal translator:
  // - 'bn' -> native Bangla string
  // - 'en' -> native English string
  // - Any other world language -> instant static dict -> cached dict -> on-demand Azure Translator batch
  const t = useCallback((bn: string, en: string) => {
    void i18nRev;
    if (uiLang === 'bn') return bn;
    if (uiLang === 'en') return en;
    const trimmed = (en || '').trim();
    if (!trimmed) return en;

    const staticHit = STATIC_UI_TRANSLATIONS[uiLang]?.[trimmed];
    if (staticHit) return staticHit;

    let runtimeBucket = dictCacheRef.current[uiLang];
    if (!runtimeBucket) {
      runtimeBucket = readCachedLangDict(uiLang);
      dictCacheRef.current[uiLang] = runtimeBucket;
    }
    const cachedHit = runtimeBucket[trimmed];
    if (cachedHit) return cachedHit;

    scheduleTranslation(uiLang, trimmed);
    return en;
  }, [uiLang, i18nRev, scheduleTranslation]);

  const refreshSession = useCallback(async () => {
    const revision = sessionRevision.current;
    const check = ++checkRevision.current;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch('/api/v1/auth/me', { cache: 'no-store', signal: controller.signal });
      if (revision !== sessionRevision.current || check !== checkRevision.current) return;
      if (res.ok) {
        const data = await res.json();
        if (revision !== sessionRevision.current || check !== checkRevision.current) return;
        userRef.current = data;
        setUser(data);
        setSessionNotice(null);
        const pref = normalizeUiLang(data.preferred_language, 'en');
        let savedUi: string | null = null;
        try {
          savedUi = localStorage.getItem('exportpilot_ui_lang') || localStorage.getItem('exportpilot_lang');
        } catch {}
        if (!savedUi) {
          setUiLangState(pref);
        }
      } else if (res.status === 401 || res.status === 403) {
        if (userRef.current) setSessionNotice('expired');
        userRef.current = null;
        setUser(null);
      } else {
        setSessionNotice('unavailable');
      }
    } catch {
      if (revision === sessionRevision.current && check === checkRevision.current) setSessionNotice('unavailable');
    } finally {
      clearTimeout(timer);
      if (revision === sessionRevision.current && check === checkRevision.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
    const onVisible = () => { if (document.visibilityState === 'visible') void refreshSession(); };
    const onStorage = (event: StorageEvent) => { if (event.key === 'exportpilot_session_changed') void refreshSession(); };
    window.addEventListener('online', refreshSession);
    window.addEventListener('focus', onVisible);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisible);
    const timer = setInterval(() => { if (userRef.current && document.visibilityState === 'visible') void refreshSession(); }, 60000);
    return () => {
      ++checkRevision.current;
      clearInterval(timer);
      window.removeEventListener('online', refreshSession);
      window.removeEventListener('focus', onVisible);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refreshSession]);

  const notifyOtherTabs = () => {
    try { localStorage.setItem('exportpilot_session_changed', `${Date.now()}-${Math.random()}`); } catch {}
  };

  const login: AuthContextType['login'] = async (email, pass) => {
    ++sessionRevision.current;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
        signal: controller.signal,
      });
      if (res.ok) {
        const data = await res.json();
        userRef.current = data.user;
        setUser(data.user);
        setSessionNotice(null);
        notifyOtherTabs();
        return { user: data.user as User, networkError: false };
      }
      return { user: null, networkError: false, status: res.status };
    } catch {
      return { user: null, networkError: true };
    } finally {
      clearTimeout(timer);
      setIsLoading(false);
    }
  };

  const logout = async () => {
    ++sessionRevision.current;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch('/api/v1/auth/logout', { method: 'POST', signal: controller.signal });
      if (!res.ok) throw new Error('Logout failed');
      userRef.current = null;
      setUser(null);
      setSessionNotice(null);
      notifyOtherTabs();
      return true;
    } catch {
      setSessionNotice('logout_failed');
      return false;
    } finally {
      clearTimeout(timer);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        lang,
        uiLang,
        isRtl,
        isTranslatingUi,
        setLang,
        setUiLang,
        theme,
        setTheme,
        toggleTheme,
        liteMode,
        toggleLiteMode,
        t,
        login,
        logout,
        setPreferredLanguage,
        isLoading,
        sessionNotice,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
