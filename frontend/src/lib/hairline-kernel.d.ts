export interface HLPoint2D {
  [index: number]: number;
  0: number;
  1: number;
  length: 2;
}

export interface HLRingSample {
  u: number;
  v: number;
  nu: number;
  nv: number;
}

export interface HLSolid {
  g: SVGGElement;
  sil: SVGPathElement;
  cr: SVGPathElement;
}

export interface HLSpring {
  x: number;
  v: number;
  t: number;
}

export interface HLTween {
  v0: number;
  v1: number;
  dur: number;
  t0: number;
  delay: number;
}

export interface HLDisposer {
  add: (fn: () => void) => void;
  on: (target: EventTarget, event: string, fn: EventListenerOrEventListenerObject, opts?: AddEventListenerOptions) => void;
  dispose: () => void;
}

export interface HLCam {
  az: number;
  k: number;
  S: number;
  ox: number;
  oy: number;
}

export interface HairlineKernel {
  Cam: (azDeg: number, k: number, S: number) => HLCam;
  fit: (cam: HLCam, points: number[][], cx: number, cy: number) => void;
  proj: (cam: HLCam) => (x: number, y: number, z: number) => [number, number];
  unproj: (cam: HLCam, sx: number, sy: number, z: number) => [number, number];
  facing: (cam: HLCam) => (sample: HLRingSample) => boolean;
  rrect: (u0: number, v0: number, u1: number, v1: number, r: number, n?: number) => HLRingSample[];
  circ: (R: number, n?: number) => HLRingSample[];
  rings: (x0: number, y0: number, x1: number, y1: number, r: number, b: number) => [HLRingSample[], HLRingSample[]];
  prism: (P: (x: number, y: number, z: number) => [number, number], front: (s: HLRingSample) => boolean, ring: HLRingSample[], inner: HLRingSample[], z0: number, z1: number) => { sil: string; crease: string };
  ringAt: (P: (x: number, y: number, z: number) => [number, number], ring: HLRingSample[], z: number) => [number, number][];
  run: (ring: HLRingSample[], keep: (s: HLRingSample) => boolean) => HLRingSample[];
  hull: (points: [number, number][]) => [number, number][];
  extremes: (P: (x: number, y: number, z: number) => [number, number], ring: HLRingSample[]) => [number[], number[], number[]];
  fillet: (points: number[][], radii: number[], n?: number) => [number, number][];
  poly: (points: [number, number][]) => string;
  open: (points: [number, number][]) => string;
  seg: (a: [number, number], b: [number, number]) => string;
  clamp: (v: number, a: number, b: number) => number;
  lerp: (a: number, b: number, t: number) => number;
  rad: (deg: number) => number;
  r2: (n: number) => number;
  spring: (x: number, opts?: { k?: number; c?: number; m?: number; eps?: number }) => HLSpring;
  stepS: (sp: HLSpring, dt: number) => boolean;
  tween: (v: number, dur?: number) => HLTween;
  tset: (tw: HLTween, to: number, now: number, delay?: number) => void;
  tval: (tw: HLTween, now: number) => number;
  tdone: (tw: HLTween, now: number) => boolean;
  reducedMotion: () => boolean;
  mk: <T extends SVGElement = SVGElement>(tag: string, attrs: Record<string, string | number>, parent?: Element | null) => T;
  solid: (parent: Element) => HLSolid;
  put: (s: HLSolid, paths: { sil: string; crease: string }) => void;
  flatDot: (parent: Element, C: HLCam, r: number, cls: string) => SVGElement;
  place: (el: Element, point: [number, number]) => void;
  reflect: (svg: SVGSVGElement, parent: Element, P: (x: number, y: number, z: number) => [number, number], front: (s: HLRingSample) => boolean, ring: HLRingSample[], z0: number, depth: number) => void;
  register: (stage: Element, tick: (dt: number, now: number) => boolean) => { wake: () => void; unregister: () => void };
  pointer: (stage: Element, handlers: { move?: (pt: [number, number]) => void; down?: (pt: [number, number]) => void; leave?: () => void }) => () => void;
  disposer: () => HLDisposer;
  inject: (root: Document | ShadowRoot) => void;
  tour: (stage: Element, stops: ([number, number] | null)[], onStop?: (idx: number) => void) => { stop: () => void };
}

export const HL: HairlineKernel;
export default HL;
