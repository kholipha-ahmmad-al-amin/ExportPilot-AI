export interface RelayHandle {
  set: (value: number) => void;
  destroy: () => void;
}

export interface RelayHost {
  stage: HTMLElement;
  svg: SVGSVGElement;
  read: { textContent: string };
}

export type RelayMount = (host: RelayHost, value: number) => RelayHandle;

export declare function createRelayMount(HL: unknown): RelayMount;
export declare const mount: RelayMount | null;
