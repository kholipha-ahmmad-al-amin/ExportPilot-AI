import React, { useEffect, useRef, useState } from 'react';
import { HL, HLTween } from '../../lib/hairline-kernel';

export interface CorridorCargoFigureProps {
  selectedIdx?: number | null;
  onSelectIdx?: (idx: number | null) => void;
  stationLabels: [string, string, string];
  restCaption: string;
  play?: boolean;
  theme?: 'auto' | 'light' | 'dark';
  className?: string;
}

const RAIL_X0 = 0;
const RAIL_X1 = 188;
const RAIL_Y0 = 14;
const RAIL_Y1 = 58;
const RAIL_H = 8;

const STATIONS = [
  { x0: 12, x1: 48, y0: 20, y1: 52, z0: 8, h: 24, r: 4, b: 1.4, dots: 3 },
  { x0: 74, x1: 112, y0: 18, y1: 54, z0: 8, h: 36, r: 4.5, b: 1.5, dots: 4 },
  { x0: 136, x1: 176, y0: 20, y1: 52, z0: 8, h: 28, r: 5, b: 1.5, dots: 3 },
];

export const CorridorCargoFigure: React.FC<CorridorCargoFigureProps> = ({
  selectedIdx = null,
  onSelectIdx,
  stationLabels,
  restCaption,
  play = true,
  theme = 'auto',
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [readout, setReadout] = useState<string>(restCaption);
  const onSelectRef = useRef(onSelectIdx);
  onSelectRef.current = onSelectIdx;
  const labelsRef = useRef(stationLabels);
  labelsRef.current = stationLabels;
  const restRef = useRef(restCaption);
  restRef.current = restCaption;
  const externalSetRef = useRef<((idx: number | null) => void) | null>(null);

  useEffect(() => {
    setReadout(selectedIdx !== null && selectedIdx !== undefined ? stationLabels[selectedIdx] : restCaption);
    externalSetRef.current?.(selectedIdx ?? null);
  }, [selectedIdx, stationLabels, restCaption]);

  useEffect(() => {
    const stage = hostRef.current;
    if (!stage) return;

    HL.inject(stage.ownerDocument);
    stage.innerHTML = '';

    const bag = HL.disposer();
    const svg = HL.mk<SVGSVGElement>('svg', { viewBox: '0 0 400 320', role: 'img', 'aria-label': restRef.current }, stage);
    const rootG = HL.mk('g', {}, svg);

    const C = HL.Cam(45, 0.5, 1.48);
    HL.fit(
      C,
      [
        [RAIL_X0, RAIL_Y0, 0],
        [RAIL_X1, RAIL_Y0, 0],
        [RAIL_X0, RAIL_Y1, 0],
        [RAIL_X1, RAIL_Y1, 0],
        [RAIL_X1, RAIL_Y0, RAIL_H + 54],
      ],
      200,
      174,
    );
    const P = HL.proj(C);
    const front = HL.facing(C);

    const [railOuter, railInner] = HL.rings(RAIL_X0, RAIL_Y0, RAIL_X1, RAIL_Y1, 7, 1.8);
    HL.reflect(svg, rootG, P, front, railOuter, 0, 12);

    const railSolid = HL.solid(rootG);
    HL.put(railSolid, HL.prism(P, front, railOuter, railInner, 0, RAIL_H));

    // Corridor dashed lane across top of rail painted before stations
    const midY = (RAIL_Y0 + RAIL_Y1) / 2;
    const trackPath = HL.mk('path', { class: 'nf dash lo', d: HL.seg(P(14, midY, RAIL_H), P(172, midY, RAIL_H)) }, rootG);
    const linkMarks = [
      HL.mk('path', { class: 'nf lo' }, rootG),
      HL.mk('path', { class: 'nf lo' }, rootG),
    ];

    interface StationNode {
      idx: number;
      outer: ReturnType<typeof HL.rrect>;
      inner: ReturnType<typeof HL.rrect>;
      sol: ReturnType<typeof HL.solid>;
      deck: SVGElement;
      detail: SVGElement;
      dots: SVGElement[];
      center: [number, number];
      lift: HLTween;
      lastLift: number;
    }

    const nodes: StationNode[] = STATIONS.map((st, idx) => {
      const [outer, inner] = HL.rings(st.x0, st.y0, st.x1, st.y1, st.r, st.b);
      const sol = HL.solid(rootG);
      const deck = HL.mk('path', { class: 'nf' }, sol.g);
      const detail = HL.mk('path', { class: 'nf lo' }, sol.g);
      const dots: SVGElement[] = [];
      for (let d = 0; d < st.dots; d++) {
        dots.push(HL.mk('circle', { r: '1.6', class: 'dot ' + (idx === 0 && d === 0 ? '' : 'm') }, sol.g));
      }
      const cx = (st.x0 + st.x1) / 2;
      const cy = (st.y0 + st.y1) / 2;
      return {
        idx,
        outer,
        inner,
        sol,
        deck,
        detail,
        dots,
        center: P(cx, cy, st.z0 + st.h * 0.7),
        lift: HL.tween(idx === (selectedIdx ?? 0) ? 10 : 0, 700),
        lastLift: -999,
      };
    });

    let activeHover: number | null = selectedIdx ?? 0;

    function drawStation(n: StationNode, liftVal: number, isActive: boolean) {
      const st = STATIONS[n.idx];
      const zBot = st.z0 + liftVal;
      const zTop = zBot + st.h;
      HL.put(n.sol, HL.prism(P, front, n.outer, n.inner, zBot, zTop));
      n.sol.sil.classList.toggle('hi', isActive);

      const cx = (st.x0 + st.x1) / 2;
      const cy = (st.y0 + st.y1) / 2;

      if (n.idx === 0) {
        // Factory cargo crate top band + weave ribs
        const rib1 = HL.seg(P(st.x0 + 6, cy - 5, zTop), P(st.x1 - 6, cy - 5, zTop));
        const rib2 = HL.seg(P(st.x0 + 6, cy + 5, zTop), P(st.x1 - 6, cy + 5, zTop));
        n.detail.setAttribute('d', rib1 + rib2);
        n.deck.setAttribute('d', '');
      } else if (n.idx === 1) {
        // Port clearance gantry portal bar across top
        const capA = P(st.x0 + 5, st.y0 + 5, zTop);
        const capB = P(st.x1 - 5, st.y0 + 5, zTop);
        const capC = P(st.x1 - 5, st.y1 - 5, zTop);
        const capD = P(st.x0 + 5, st.y1 - 5, zTop);
        n.deck.setAttribute('d', HL.poly([capA, capB, capC, capD]));
        n.deck.classList.toggle('hi', isActive);
        n.detail.setAttribute('d', HL.seg(P(cx, st.y0 + 4, zTop), P(cx, st.y1 - 4, zTop)));
      } else {
        // Buyer vessel deck hatch lines
        const boxOuter = HL.rrect(st.x0 + 7, st.y0 + 7, st.x1 - 12, st.y1 - 7, 2, 3);
        const topPts = HL.ringAt(P, boxOuter, zTop + 4);
        n.deck.setAttribute('d', HL.poly(topPts));
        n.deck.classList.toggle('hi', isActive);
        n.detail.setAttribute('d', HL.seg(P(st.x1 - 8, st.y0 + 8, zTop), P(st.x1 - 8, st.y1 - 8, zTop)));
      }

      n.dots.forEach((dot, dIdx) => {
        const count = st.dots;
        const cx = (st.x0 + st.x1) / 2;
        const py = st.y0 + (st.y1 - st.y0) * 0.32;
        const spread = Math.min(3.2, (st.x1 - st.x0) * 0.08);
        const px = cx + (dIdx - (count - 1) / 2) * spread;
        HL.place(dot, P(px, py, zTop + 1.2));
        dot.setAttribute('class', 'dot ' + (isActive ? '' : 'off'));
      });
    }

    function applyFocus(targetIdx: number | null, notifyParent: boolean) {
      activeHover = targetIdx;
      const now = performance.now();
      const highlightIdx = targetIdx === null ? 0 : targetIdx;
      nodes.forEach((n, idx) => {
        const dist = Math.abs(idx - highlightIdx);
        const targetLift = targetIdx === idx ? 12 : targetIdx === null ? (idx === 1 ? 4 : 0) : 2 - dist;
        HL.tset(n.lift, targetLift, now, dist * 45);
      });
      setReadout(targetIdx !== null ? labelsRef.current[targetIdx] : restRef.current);
      if (notifyParent && targetIdx !== null) {
        onSelectRef.current?.(targetIdx);
      }
      board.wake();
    }

    externalSetRef.current = (idx) => {
      applyFocus(idx, false);
    };

    const board = HL.register(stage, (_dt, now) => {
      let moving = false;
      const focusIdx = activeHover === null ? 0 : activeHover;
      for (const n of nodes) {
        const v = HL.tval(n.lift, now);
        if (!HL.tdone(n.lift, now)) moving = true;
        if (Math.abs(v - n.lastLift) > 0.02 || moving) {
          n.lastLift = v;
          drawStation(n, v, focusIdx === n.idx);
        }
      }
      // Update connecting guide arcs above rail
      const z0 = STATIONS[0].z0 + nodes[0].lastLift + STATIONS[0].h * 0.4;
      const z1 = STATIONS[1].z0 + nodes[1].lastLift + STATIONS[1].h * 0.4;
      const z2 = STATIONS[2].z0 + nodes[2].lastLift + STATIONS[2].h * 0.4;
      linkMarks[0].setAttribute('d', HL.seg(P(STATIONS[0].x1, midY, z0), P(STATIONS[1].x0, midY, z1)));
      linkMarks[1].setAttribute('d', HL.seg(P(STATIONS[1].x1, midY, z1), P(STATIONS[2].x0, midY, z2)));
      trackPath.setAttribute('class', activeHover !== null ? 'nf dash' : 'nf dash lo');
      return moving;
    });

    // Initial draw
    nodes.forEach((n) => drawStation(n, n.idx === 0 ? 10 : 0, n.idx === 0));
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
        if (hit !== activeHover) {
          applyFocus(hit, true);
        }
      },
      down: (pt) => {
        const hit = pickNearest(pt);
        if (hit !== null) {
          applyFocus(hit, true);
        }
      },
      leave: () => {
        applyFocus(null, false);
      },
    });
    bag.add(stopPtr);
    bag.add(board.unregister);

    if (play) {
      const stops: ([number, number] | null)[] = [
        nodes[0].center,
        nodes[1].center,
        nodes[2].center,
        null,
      ];
      const lap = HL.tour(stage, stops);
      bag.add(lap.stop);
    }

    return () => {
      bag.dispose();
    };
  }, [play]);

  const activeTheme = theme === 'auto' ? undefined : theme;

  return (
    <div className={`relative z-20 pointer-events-auto flex flex-col gap-2 ${className}`}>
      <div
        ref={hostRef}
        data-hairline=""
        data-hairline-theme={activeTheme}
        tabIndex={0}
        aria-label={restCaption}
        className="w-full cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex min-w-0 items-center gap-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-card)] px-3 py-2 text-xs font-medium text-[var(--color-ink)]">
          <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />
          <span className="min-w-0 whitespace-normal font-bangla">{readout}</span>
        </span>
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => onSelectRef.current?.(i)}
              aria-label={stationLabels[i]}
              className={`min-h-[44px] min-w-[44px] rounded-lg border px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                (selectedIdx ?? 0) === i
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                  : 'border-[var(--color-rule)] bg-[var(--color-paper-card)] text-[var(--color-neutral)] hover:bg-[var(--color-paper-2)]'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
