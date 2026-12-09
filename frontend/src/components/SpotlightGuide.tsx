import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { driver, type Driver, type DriveStep } from 'driver.js';
import '../styles/driver-theme.css';
import { useAuth } from '../context/AuthContext';
import { PAGE_GUIDES, resolveGuideKey, type GuidePageKey, type GuideStepSpec } from '../data/pageGuides';

interface WorkspaceCallbacks {
  onWorkspaceStepChange?: (step: 1 | 2 | 3 | 4 | 5) => void;
}

interface GuideContextValue {
  activePageKey: GuidePageKey | null;
  hasGuideOnPage: boolean;
  startGuide: (overrideKey?: GuidePageKey) => void;
  resetAllGuides: () => void;
  registerWorkspaceCallbacks: (cbs: WorkspaceCallbacks) => () => void;
}

const GuideContext = createContext<GuideContextValue>({
  activePageKey: null,
  hasGuideOnPage: false,
  startGuide: () => {},
  resetAllGuides: () => {},
  registerWorkspaceCallbacks: () => () => {},
});

export const useGuide = () => useContext(GuideContext);

const STORAGE_PREFIX = 'ep_spotlight_seen_v1_';

function hasSeen(key: GuidePageKey): boolean {
  try {
    return localStorage.getItem(`${STORAGE_PREFIX}${key}`) === '1';
  } catch {
    return true;
  }
}

function markSeen(key: GuidePageKey): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, '1');
  } catch {}
}

export const GuideProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, isLoading } = useAuth();
  const isBn = lang === 'bn';
  const location = useLocation();
  const activePageKey = resolveGuideKey(location.pathname);

  const driverRef = useRef<Driver | null>(null);
  const wsCallbacksRef = useRef<WorkspaceCallbacks>({});
  const autoLaunchedRef = useRef<Set<string>>(new Set());
  const [mountNonce, setMountNonce] = useState(0);

  const registerWorkspaceCallbacks = useCallback((cbs: WorkspaceCallbacks) => {
    wsCallbacksRef.current = cbs;
    setMountNonce((n) => n + 1);
    return () => {
      wsCallbacksRef.current = {};
    };
  }, []);

  const destroyCurrent = useCallback(() => {
    if (driverRef.current) {
      try {
        driverRef.current.destroy();
      } catch {}
      driverRef.current = null;
    }
  }, []);

  const buildDriverSteps = useCallback(
    (specs: GuideStepSpec[]): DriveStep[] => {
      const hasWsSwitcher = Boolean(wsCallbacksRef.current.onWorkspaceStepChange);
      const validSpecs = specs.filter((spec) => {
        if (!spec.selector) return true;
        if (spec.workspaceStep && hasWsSwitcher) return true;
        return Boolean(document.querySelector(spec.selector));
      });

      return validSpecs.map((spec) => {
        const step: DriveStep = {
          element: spec.selector,
          disableActiveInteraction: false,
          popover: {
            title: isBn ? spec.titleBn : spec.titleEn,
            description: isBn ? spec.descriptionBn : spec.descriptionEn,
            side: spec.side ?? 'bottom',
            align: 'center',
            nextBtnText: isBn ? 'পরবর্তী' : 'Next',
            prevBtnText: isBn ? 'আগের' : 'Back',
            doneBtnText: isBn ? 'বুঝেছি' : 'Done',
            closeBtnLabel: isBn ? 'বন্ধ করুন' : 'Close',
            onPopoverRender: (popover) => {
              const titleEl = popover.title;
              const parent = titleEl?.parentElement;
              if (parent && !parent.querySelector('.ep-guide-badge')) {
                const badge = document.createElement('span');
                badge.className = 'ep-guide-badge';
                badge.textContent = isBn ? spec.badgeBn : spec.badgeEn;
                parent.insertBefore(badge, titleEl);
              }
            },
          },
        };

        if (spec.workspaceStep && hasWsSwitcher) {
          const targetStep = spec.workspaceStep;
          step.onHighlightStarted = () => {
            wsCallbacksRef.current.onWorkspaceStepChange?.(targetStep);
            window.setTimeout(() => {
              driverRef.current?.refresh();
            }, 220);
          };
        }

        return step;
      });
    },
    [isBn],
  );

  const startGuide = useCallback(
    (overrideKey?: GuidePageKey) => {
      const key = overrideKey ?? activePageKey;
      if (!key) return;
      const specs = PAGE_GUIDES[key];
      if (!specs?.length) return;

      destroyCurrent();

      const steps = buildDriverSteps(specs);
      if (!steps.length) return;

      const d = driver({
        showProgress: true,
        allowClose: true,
        animate: true,
        smoothScroll: true,
        stagePadding: 10,
        stageRadius: 14,
        popoverClass: 'ep-driver-popover',
        progressText: isBn ? '{{current}} / {{total}}' : '{{current}} of {{total}}',
        nextBtnText: isBn ? 'পরবর্তী' : 'Next',
        prevBtnText: isBn ? 'আগের' : 'Back',
        doneBtnText: isBn ? 'শেষ করুন' : 'Done',
        onDestroyed: () => {
          markSeen(key);
          driverRef.current = null;
        },
        steps,
      });

      driverRef.current = d;
      d.drive(0);
    },
    [activePageKey, buildDriverSteps, destroyCurrent, isBn],
  );

  const resetAllGuides = useCallback(() => {
    (Object.keys(PAGE_GUIDES) as GuidePageKey[]).forEach((k) => {
      try {
        localStorage.removeItem(`${STORAGE_PREFIX}${k}`);
      } catch {}
    });
    autoLaunchedRef.current.clear();
  }, []);

  // Auto-launch clean first-visit spotlight walkthrough once per core route
  useEffect(() => {
    destroyCurrent();
    if (!activePageKey || isLoading) return;
    if (autoLaunchedRef.current.has(activePageKey) || hasSeen(activePageKey)) return;

    let attempts = 0;
    let timerId = 0;

    const tryLaunch = () => {
      attempts += 1;
      if (document.querySelector('[role="dialog"]')) return;
      const specs = PAGE_GUIDES[activePageKey];
      const targetSelectors = specs.map((s) => s.selector).filter(Boolean) as string[];
      const hasAnyTarget = targetSelectors.length === 0 || targetSelectors.some((sel) => Boolean(document.querySelector(sel)));
      if (!hasAnyTarget && attempts < 6) {
        timerId = window.setTimeout(tryLaunch, 300);
        return;
      }
      autoLaunchedRef.current.add(activePageKey);
      markSeen(activePageKey);
      startGuide(activePageKey);
    };

    timerId = window.setTimeout(tryLaunch, 750);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [activePageKey, isLoading, mountNonce, destroyCurrent, startGuide]);

  return (
    <GuideContext.Provider
      value={{
        activePageKey,
        hasGuideOnPage: Boolean(activePageKey),
        startGuide,
        resetAllGuides,
        registerWorkspaceCallbacks,
      }}
    >
      {children}
    </GuideContext.Provider>
  );
};
