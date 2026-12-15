import React, { useEffect, useRef, useState } from 'react';

/*
  RoleHairline: React host for the Hairline relay yard figure.
  The kernel (hairline/kernel.js, copied unchanged from the Hairline skill)
  defines the global HL, so it is loaded lazily as a classic script through
  its Vite asset URL. The figure itself (hairline/relay.js) is a dynamic
  import and exports createRelayMount(HL), so nothing Hairline sized sits in
  the first bundle. This component provides the stage, the svg and the
  read-out element, then calls mount directly, the same host shape the
  Hairline bench provides. At rest the figure is a finished composition, so
  mobile and no-pointer readers still get the full picture; the pointer only
  lifts stations. If loading fails, the accessible role list beside this
  figure in Landing carries the same information.
  Copy rule for this file: hyphen-minus only, no em dash, no en dash.
*/

interface HairlineKernel {
  inject: (root: Document) => void;
  mk: (tag: string, attrs: Record<string, string>, parent: Element) => Element;
}

interface RoleHairlineProps {
  ariaLabel: string;
  restLabel: string;
  fallbackLabel: string;
  className?: string;
}

function kernelGlobal(): HairlineKernel | undefined {
  return (window as unknown as { HL?: HairlineKernel }).HL;
}

function loadKernel(url: string): Promise<HairlineKernel> {
  const existing = kernelGlobal();
  if (existing) return Promise.resolve(existing);
  return new Promise((resolve, reject) => {
    const prior = document.querySelector<HTMLScriptElement>('script[data-hairline-kernel]');
    const script = prior ?? document.createElement('script');
    const done = () => {
      const hl = kernelGlobal();
      if (hl) resolve(hl);
      else reject(new Error('Hairline kernel loaded without defining HL'));
    };
    script.addEventListener('load', done, { once: true });
    script.addEventListener('error', () => reject(new Error('Hairline kernel failed to load')), { once: true });
    if (!prior) {
      script.src = url;
      script.async = true;
      script.dataset.hairlineKernel = 'relay';
      document.head.appendChild(script);
    } else if (kernelGlobal()) {
      done();
    }
  });
}

export const RoleHairline: React.FC<RoleHairlineProps> = ({
  ariaLabel,
  restLabel,
  fallbackLabel,
  className,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const readRef = useRef<HTMLParagraphElement | null>(null);
  const restLabelRef = useRef(restLabel);
  const [failed, setFailed] = useState(false);
  restLabelRef.current = restLabel;

  // Keep the resting read-out in the reader language when it changes.
  useEffect(() => {
    const el = readRef.current;
    if (el && el.dataset.state === 'rest') el.textContent = restLabel;
  }, [restLabel]);

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | undefined;

    const start = async () => {
      const stage = stageRef.current;
      if (!stage) return;
      try {
        const [relay, kernelAsset] = await Promise.all([
          import('./hairline/relay.js'),
          // @ts-ignore: Vite resolves the ?url asset suffix at build time.
          import('./hairline/kernel.js?url') as Promise<{ default: string }>,
        ]);
        const HL = await loadKernel(kernelAsset.default);
        if (cancelled || !stageRef.current) return;
        HL.inject(document);
        stage.setAttribute('data-hairline', 'relay');
        const svg = HL.mk('svg', {
          viewBox: '0 0 400 320',
          'aria-hidden': 'true',
          class: 'block h-auto w-full',
        }, stage) as unknown as SVGSVGElement;
        let text = '';
        const read = {
          get textContent() {
            return text;
          },
          set textContent(value: string) {
            text = value == null ? '' : String(value);
            const el = readRef.current;
            if (el) {
              el.dataset.state = text === 'rest' ? 'rest' : 'active';
              el.textContent = text === 'rest' ? restLabelRef.current : text;
            }
          },
        };
        const handle = relay.createRelayMount(HL)({ stage, svg, read }, 9);
        destroy = () => handle.destroy();
        if (cancelled) destroy();
      } catch {
        if (!cancelled) setFailed(true);
      }
    };

    void start();
    return () => {
      cancelled = true;
      destroy?.();
      stageRef.current?.replaceChildren();
    };
  }, []);

  // The figure sits on a paper plate in both themes, so the kernel ground
  // and ink variables stay light and the plates never vanish into the card.
  const plateVars = {
    '--ground': '#F4F0E6',
    '--ink': '#1C2B24',
    '--muted': '#5B6B62',
    '--line': '#D8D2C2',
  } as React.CSSProperties;

  return (
    <figure className={`flex h-full flex-col justify-center ${className ?? ''}`} style={plateVars}>
      <div
        ref={stageRef}
        role="img"
        aria-label={ariaLabel}
        className="min-h-48 w-full touch-pan-y sm:min-h-64"
      />
      <figcaption className="mt-2 flex min-h-6 items-center justify-end gap-3 text-sm">
        <p
          ref={readRef}
          data-state="rest"
          aria-live="polite"
          className="text-end font-medium text-slate-700"
        >
          {failed ? fallbackLabel : restLabel}
        </p>
      </figcaption>
    </figure>
  );
};
