declare module 'flubber' {
  type Forme = string | [number, number][];
  type Opts = { maxSegmentLength?: number; string?: boolean; single?: boolean };
  export function interpolate(a: Forme, b: Forme, o?: Opts): (t: number) => string;
  export function combine(a: Forme[], b: Forme, o?: Opts & { single: true }): (t: number) => string;
  export function separate(a: Forme, b: Forme[], o?: Opts & { single: true }): (t: number) => string;
}
