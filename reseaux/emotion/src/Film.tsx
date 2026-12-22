import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender, Easing, random} from 'remotion';
export type Plan = {i: number; de: number; a: number; z?: [number, number]; ox?: number; oy?: number; s?: number; coup?: number};
export type Mot = {t: number; m: string};
export type Bloc = {de: number; a: number; lignes: {mots: Mot[]; c?: number}[]; taille: number; y?: number; points?: number};
// Le montage d'un reel « émotion » : vraies images étalonnées, accroche nerveuse, écrans noirs, pellicule.
// Tout ce qui s'y pose (plans, textes, instants) vient de reels/<id>.json, compilé par outils/monter.mjs.
export type Montage = {nom: string; plans: Plan[]; accroches: Bloc[]; noirs: Bloc[]; textes: {t: [number, number]; l: string[]; c?: number; y?: number}[]; fuites: number[]; fin: number; duree: number; police: 'serif' | 'tiktok'; taille: number; y: number; teinte: string; voile: string};
const POL: any = {serif: {f: 'DMSerifDisplay', w: 400, ls: '0.002em', lh: 1.14}, tiktok: {f: 'TikTokSans', w: 700, ls: '-0.02em', lh: 1.14}};
const attente = delayRender('polices');
if (typeof document !== 'undefined') Promise.all(['DMSerifDisplay', 'TikTokSans'].map(async (n) => { const f = new FontFace(n, `url(${staticFile(`polices/${n}.woff2`)}) format('woff2')`, {weight: '100 900'}); await f.load(); document.fonts.add(f); })).then(() => continueRender(attente));
const O = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ombre = '0 0 34px rgba(0,0,0,.55), 0 3px 10px rgba(0,0,0,.6)';
const Vue: React.FC<{p: Plan; nom: string}> = ({p, nom}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const N = Math.round((p.a - p.de) * fps);
  const z = p.z ?? [1, 1.05]; let s = interpolate(f, [0, N], z); let x = 0, y = 0;
  if (p.coup) { const k = interpolate(f, [0, 5], [1, 0], {...O, easing: Easing.out(Easing.cubic)}); s += 0.13 * p.coup * k; x = Math.sin(f * 2.4 + p.i) * 16 * k * p.coup; y = Math.cos(f * 2.9 + p.i) * 12 * k * p.coup; }
  // léger flottement de la pellicule
  x += (random(`x${f}`) - .5) * 1.6; y += (random(`y${f}`) - .5) * 2.2;
  return <AbsoluteFill style={{transform: `translate(${x}px,${y}px) scale(${s})`, transformOrigin: `${p.ox ?? 50}% ${p.oy ?? 40}%`}}>
    <OffthreadVideo src={staticFile(`plans/${nom}-${p.i}.mp4`)} muted style={{width: '109.6%', height: '110%', position: 'absolute', left: '-4.8%', top: '-5%', objectFit: 'cover'}}/>
    <AbsoluteFill style={{background: `rgba(8,4,10,${p.s ?? 0.2})`}}/></AbsoluteFill>;
};
const Accroche: React.FC<{b: Bloc; police: string}> = ({b, police}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const P = POL[police]; const t = f / fps + b.de;
  return <AbsoluteFill><div style={{position: 'absolute', left: 40, right: 40, top: b.y ?? 1120, transform: 'translateY(-50%)', textAlign: 'center', color: '#fff', fontFamily: P.f, fontWeight: P.w === 700 ? 800 : 400, letterSpacing: P.ls, lineHeight: 1.04, textShadow: ombre}}>
    {b.lignes.map((l, i) => { const t0 = l.mots[0].t; const k = interpolate((t - t0) * fps, [0, 5], [0, 1], {...O, easing: Easing.out(Easing.back(1.6))}); const vu = t >= t0 - 0.001;
      return <div key={i} style={{fontSize: b.taille * (l.c ?? 1), whiteSpace: 'nowrap', opacity: vu ? 1 : 0, transform: `scale(${1.34 - 0.34 * (t0 <= 0.001 ? 1 : k)})`}}>
        {l.mots.map((m, j) => <span key={j} style={{opacity: t >= m.t - 0.02 ? 1 : 0.5}}>{m.m}{j < l.mots.length - 1 ? ' ' : ''}</span>)}</div>; })}
  </div></AbsoluteFill>;
};
const Noir: React.FC<{b: Bloc; police: string; teinte: string}> = ({b, police, teinte}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const P = POL[police]; const t = f / fps + b.de; const N = (b.a - b.de) * fps;
  const s = interpolate(f, [0, N], [1, 1.075]);
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{background: `radial-gradient(60% 34% at 50% 50%, ${teinte}, rgba(0,0,0,0) 100%)`, opacity: interpolate(f, [2, 18, N], [0, .85, .55], O)}}/>
    <div style={{position: 'absolute', left: 30, right: 30, top: 940, transform: `translateY(-50%) scale(${s})`, textAlign: 'center', color: '#fff', fontFamily: P.f, fontWeight: P.w === 700 ? 800 : 400, letterSpacing: P.ls, lineHeight: 1.08}}>
      {b.lignes.map((l, i) => <div key={i} style={{fontSize: b.taille * (l.c ?? 1), whiteSpace: 'nowrap'}}>{l.mots.map((m, j) => { const u = (t - m.t) * fps; const k = interpolate(u, [-1, 7], [0, 1], {...O, easing: Easing.out(Easing.cubic)});
        return <span key={j} style={{display: 'inline-block', opacity: k, filter: k < 1 ? `blur(${(1 - k) * 16}px)` : undefined, transform: `translateY(${(1 - k) * 22}px) scale(${1.12 - .12 * k})`, marginRight: j < l.mots.length - 1 ? '.24em' : 0}}>{m.m}</span>; })}</div>)}
      {b.points ? <div style={{height: 0, position: 'relative'}}><div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', gap: 26}}>{[0, 1, 2].map((n) => { const u = t - b.points! - n * .1; const o = u < 0 ? 0 : .28 + .72 * Math.max(0, Math.sin(u * 7.2 - n * .6)); return <div key={n} style={{width: 22, height: 22, borderRadius: 11, background: '#fff', opacity: o}}/>; })}</div></div> : null}
    </div></AbsoluteFill>;
};
const Texte: React.FC<{l: string[]; police: string; taille: number; y: number; d: number}> = ({l, police, taille, y, d}) => {
  const f = useCurrentFrame(); const P = POL[police]; const o = interpolate(f, [0, 4, d - 3, d], [0, 1, 1, 0], O);
  return <div style={{position: 'absolute', left: 60, right: 60, top: y, transform: `translateY(-50%) scale(${interpolate(f, [0, d], [1, 1.02])})`, textAlign: 'center', color: '#fff', opacity: o, filter: f < 4 ? `blur(${(4 - f) * 2}px)` : undefined, fontFamily: P.f, fontWeight: P.w === 700 ? 650 : 400, letterSpacing: P.ls, lineHeight: P.lh, fontSize: taille, textShadow: ombre}}>{l.map((x, i) => <div key={i} style={{whiteSpace: 'nowrap'}}>{x}</div>)}</div>;
};
// fuite de lumière de pellicule, au retour de l'image
const Fuite: React.FC<{c: string}> = ({c}) => { const f = useCurrentFrame(); const o = interpolate(f, [0, 3, 22], [0, .75, 0], O); const x = interpolate(f, [0, 22], [-10, 45]);
  return <AbsoluteFill style={{mixBlendMode: 'screen', opacity: o, background: `radial-gradient(70% 55% at ${x}% 30%, ${c}, rgba(0,0,0,0) 75%), radial-gradient(50% 40% at ${100 - x}% 88%, ${c}, rgba(0,0,0,0) 75%)`}}/>; };
const Pellicule: React.FC = () => { const f = useCurrentFrame(); const k = f % 8; const n = Math.floor(random(`n${f}`) * 3.2);
  return <><AbsoluteFill style={{opacity: .2, mixBlendMode: 'overlay', overflow: 'hidden'}}><Img src={staticFile(`grain/${k}.png`)} style={{width: '100%', height: '100%'}}/></AbsoluteFill>
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: .5}}>{Array.from({length: n}, (_, i) => { const r = (q: string) => random(`${q}${f}-${i}`); const x = r('a') * 1080, y = r('b') * 1920;
      return r('c') < .8 ? <circle key={i} cx={x} cy={y} r={1 + r('d') * 2.6} fill={r('e') < .6 ? '#fff6e0' : '#120a08'}/> : <path key={i} d={`M${x} ${y}q${r('f') * 40 - 20} ${r('g') * 30} ${r('h') * 50 - 25} ${40 + r('i') * 60}`} stroke="#fff6e0" strokeWidth={1.4} fill="none" opacity={.7}/>; })}</svg></>; };
const Fin: React.FC<{police: string}> = ({police}) => { const f = useCurrentFrame(); const P = POL[police]; const k = interpolate(f, [0, 7], [0, 1], {...O, easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{background: `rgba(4,2,6,${0.66 * k})`}}><div style={{position: 'absolute', left: 40, right: 40, top: 930, transform: `translateY(-50%) scale(${1.06 - .06 * k})`, textAlign: 'center', color: '#fff', opacity: k, fontFamily: P.f, fontWeight: P.w === 700 ? 700 : 400, letterSpacing: P.ls}}>
    <div style={{fontSize: 68}}>test your relationship</div><div style={{fontSize: 104, marginTop: 12}}>quiz-couple.com</div></div></AbsoluteFill>; };
export const Film: React.FC<Montage> = (p) => { const {fps} = useVideoConfig(); const im = (t: number) => Math.round(t * fps); const S = (de: number, a: number, k: any, e: React.ReactNode) => <Sequence key={k} from={im(de)} durationInFrames={Math.max(1, im(a) - im(de))}>{e}</Sequence>;
  return <AbsoluteFill style={{background: '#000'}}>
    {p.plans.map((x, i) => S(x.de, x.a, `p${i}`, <Vue p={x} nom={p.nom}/>))}
    <AbsoluteFill style={{background: `radial-gradient(115% 72% at 50% 44%, rgba(0,0,0,0) 38%, ${p.voile} 100%)`}}/>
    <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,.22) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 48%, rgba(0,0,0,.38) 78%, rgba(0,0,0,.5) 100%)`}}/>
    {p.fuites.map((t, i) => S(t, t + 1, `f${i}`, <Fuite c={p.teinte}/>))}
    {p.textes.map((x, i) => S(x.t[0], x.t[1], `t${i}`, <Texte l={x.l} police={p.police} taille={p.taille * (x.c ?? 1)} y={x.y ?? p.y} d={im(x.t[1]) - im(x.t[0])}/>))}
    {p.accroches.map((x, i) => S(x.de, x.a, `a${i}`, <Accroche b={x} police={p.police}/>))}
    {p.noirs.map((x, i) => S(x.de, x.a, `n${i}`, <Noir b={x} police={p.police} teinte={p.voile.replace(/[\d.]+\)$/, '1)')}/>))}
    <Sequence from={im(p.fin)}><Fin police={p.police}/></Sequence>
    <Pellicule/>
  </AbsoluteFill>; };
