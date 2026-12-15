import React, { useEffect, useRef, useState } from 'react';
import { HL, HLTween } from '../../lib/hairline-kernel';

export interface DirectCorridorFigureProps {
  selectedPillar?: number;
  onSelectPillar?: (idx: number) => void;
  pillarLabels: [string, string, string];
  restCaption: string;
  play?: boolean;
  className?: string;
}

const DECK_X0 = 0;
const DECK_X1 = 152;
const DECK_Y0 = 0;
const DECK_Y1 = 92;

const PIERS = [
  { x0: 12, x1: 52, y0: 14, y1: 78, z0: 6, h: 20, r: 4, b: 1.4, bars: 2 },
  { x0: 62, x1: 104, y0: 10, y1: 82, z0: 6, h: 32, r: 4.5, b: 1.5, bars: 5 },
  { x0: 114, x1: 142, y0: 16, y1: 76, z0: 6, h: 26, r: 4, b: 1.4, bars: 2 },
];

export const DirectCorridorFigure: React.FC<DirectCorridorFigureProps> = ({
  selectedPillar = 0,
  onSelectPillar,
  pillarLabels,
  restCaption,
  play = true,
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [readout, setReadout] = useState<string>(pillarLabels[selectedPillar] || restCaption);
  const onSelectRef = useRef(onSelectPillar);
  onSelectRef.current = onSelectPillar;
  const labelsRef = useRef(pillarLabels);
  labelsRef.current = pillarLabels;
  const restRef = useRef(restCaption);
  restRef.current = restCaption;
  const externalSetRef = useRef<((idx: number | null) => void) | null>(null);

  useEffect(() => {
    setReadout(labelsRef.current[selectedPillar] || restRef.current);
    externalSetRef.current?.(selectedPillar);
  }, [selectedPillar, pillarLabels, restCaption]);

  useEffect(() => {
    const stage = hostRef.current;
    if (!stage) return;

    HL.inject(stage.ownerDocument);
    stage.innerHTML = '';

    const bag = HL.disposer();
    const svg = HL.mk<SVGSVGElement>('svg', { viewBox: '0 0 400 320', role: 'img', 'aria-label': restRef.current }, stage);
    const rootG = HL.mk('g', {}, svg);

    const C = HL.Cam(45, 0.5, 1.52);
    HL.fit(
      C,
      [
        [DECK_X0, DECK_Y0, 0],
        [DECK_X1, DECK_Y0, 0],
        [DECK_X0, DECK_Y1, 0],
        [DECK_X1, DECK_Y1, 0],
        [DECK_X1, DECK_Y0, 56],
      ],
      200,
      172,
    );
    const P = HL.proj(C);
    const front = HL.facing(C);

    const [baseOuter, baseInner] = HL.rings(DECK_X0, DECK_Y0, DECK_X1, DECK_Y1, 7, 1.8);
    HL.reflect(svg, rootG, P, front, baseOuter, 0, 14);
    HL.put(HL.solid(rootG), HL.prism(P, front, baseOuter, baseInner, 0, 6));

    // Span track underneath raised bridge decks
    const spanGuide = HL.mk('path', {
      class: 'nf dash lo',
      d: HL.seg(P(16, 46, 6), P(136, 46, 6)),
    }, rootG);

    const bridgeSpan = HL.mk('path', { class: 'nf lo' }, rootG);

    interface PierNode {
      idx: number;
      outer: ReturnType<typeof HL.rrect>;
      inner: ReturnType<typeof HL.rrect>;
      sol: ReturnType<typeof HL.solid>;
      slots: SVGElement;
      dot: SVGElement;
      center: [number, number];
      lift: HLTween;
      lastLift: number;
    }

    const nodes: PierNode[] = PIERS.map((p, idx) => {
      const [outer, inner] = HL.rings(p.x0, p.y0, p.x1, p.y1, p.r, p.b);
      const sol = HL.solid(rootG);
      const slots = HL.mk('path', { class: 'nf lo' }, sol.g);
      const dot = HL.mk('circle', { r: '1.8', class: 'dot ' + (idx === selectedPillar ? '' : 'off') }, sol.g);
      return {
        idx,
        outer,
        inner,
        sol,
        slots,
        dot,
        center: P((p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, p.z0 + p.h * 0.7),
        lift: HL.tween(idx === selectedPillar ? 10 : 0, 700),
        lastLift: -999,
      };
    });

    let currentIdx = selectedPillar;

    function drawPier(n: PierNode, liftVal: number, isActive: boolean) {
      const pr = PIERS[n.idx];
      const zBot = pr.z0 + liftVal;
      const zTop = zBot + pr.h;
      HL.put(n.sol, HL.prism(P, front, n.outer, n.inner, zBot, zTop));
      n.sol.sil.classList.toggle('hi', isActive);

      const segs: string[] = [];
      const padX = 6;
      const spanY = pr.y1 - pr.y0 - 16;
      for (let b = 0; b < pr.bars; b++) {
        const yPos = pr.y0 + 8 + ((b + 0.5) / pr.bars) * spanY;
        segs.push(HL.seg(P(pr.x0 + padX, yPos, zTop), P(pr.x1 - padX, yPos, zTop)));
      }
      n.slots.setAttribute('d', segs.join(''));
      n.slots.classList.toggle('hi', isActive);

      HL.place(n.dot, P(
        pr.x0 + (pr.x1 - pr.x0) * 0.5,
        pr.y0 + (pr.y1 - pr.y0) * 0.42,
        zTop + 0.8,
      ));
      n.dot.setAttribute('class', 'dot ' + (isActive ? '' : 'off'));
    }

    function selectPier(idx: number | null, notifyParent: boolean) {
      const resolved = idx === null ? currentIdx : idx;
      currentIdx = resolved;
      const now = performance.now();
      nodes.forEach((n, i) => {
        const dist = Math.abs(i - resolved);
        HL.tset(n.lift, i === resolved ? 12 : 2 - dist, now, dist * 45);
      });
      setReadout(idx === null ? restRef.current : (labelsRef.current[resolved] || restRef.current));
      if (notifyParent && idx !== null) {
        onSelectRef.current?.(idx);
      }
      board.wake();
    }

    externalSetRef.current = (idx) => {
      if (idx !== null) selectPier(idx, false);
    };

    const board = HL.register(stage, (_dt, now) => {
      let moving = false;
      for (const n of nodes) {
        const v = HL.tval(n.lift, now);
        if (!HL.tdone(n.lift, now)) moving = true;
        if (Math.abs(v - n.lastLift) > 0.02 || moving) {
          n.lastLift = v;
          drawPier(n, v, currentIdx === n.idx);
        }
      }
      const p0 = P(PIERS[0].x1, 46, PIERS[0].z0 + nodes[0].lastLift + PIERS[0].h);
      const p1 = P((PIERS[1].x0 + PIERS[1].x1) / 2, 46, PIERS[1].z0 + nodes[1].lastLift + PIERS[1].h);
      const p2 = P(PIERS[2].x0, 46, PIERS[2].z0 + nodes[2].lastLift + PIERS[2].h);
      bridgeSpan.setAttribute('d', HL.open([p0, p1, p2]));
      bridgeSpan.classList.toggle('hi', true);
      spanGuide.setAttribute('class', 'nf dash');
      return moving;
    });

    nodes.forEach((n) => drawPier(n, n.idx === selectedPillar ? 10 : 0, n.idx === selectedPillar));
    board.wake();

    function pickNearest([sx, sy]: [number, number]): number | null {
      let best = -1;
      let bestDist = 48;
      for (const n of nodes) {
        const dist = Math.hypot(sx - n.center[0], sy - n.center[1]);
        if (dist < bestDist) {
          bestDist = dist;
          best = n.idx;
        }
      }
      return best >= 0 ? best : null;
    }

    const stopPtr = HL.pointer(stage, {
      move: (pt) => {
        const hit = pickNearest(pt);
        if (hit !== null && hit !== currentIdx) {
          selectPier(hit, true);
        }
      },
      down: (pt) => {
        const hit = pickNearest(pt);
        if (hit !== null) selectPier(hit, true);
      },
      leave: () => {
        setReadout(labelsRef.current[currentIdx] || restRef.current);
      },
    });
    bag.add(stopPtr);
    bag.add(board.unregister);

    if (play) {
      const lap = HL.tour(stage, [nodes[0].center, nodes[1].center, nodes[2].center, null]);
      bag.add(lap.stop);
    }

    return () => {
      bag.dispose();
    };
  }, [play]);

  return (
    <div className={`relative z-20 pointer-events-auto flex flex-col gap-2 ${className}`}>
      <div
        ref={hostRef}
        data-hairline=""
        tabIndex={0}
        aria-label={restCaption}
        className="w-full cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-card)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink)]">
          <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />
          <span className="font-bangla">{readout}</span>
        </span>
      </div>
    </div>
  );
};
