// Objets et lieux dessinés à partir de la vidéo 17. (0, 0) = point au sol ou centre, dit pour chacun.
import React from 'react';
import { borne, hasard, mix } from '../lib/motion';
import { C, melange } from '../lib/theme';
import { lisse, Perso, type Pose, type PropsPerso } from './perso';
import { RouteFuite } from './exterieur';
import { Forme, LUM, LUNE, poly, rect, rond, type Lum } from './trait';

type B = { l?: Lum; c?: string };

/** Papillon collé : une idée dessinée dessus. (0,0) = centre. */
export const Papillon: React.FC<B & { rz?: number; w?: number; children?: React.ReactNode }> = ({ rz = 0, w = 200, c = '#E8B45E', l = LUM, children }) => <g transform={`rotate(${rz})`}><Forme d={`M${-w / 2} ${-w / 2}H${w / 2}V${w / 2 - 34}Q${w / 2 - 6} ${w / 2 - 6} ${w / 2 - 40} ${w / 2}H${-w / 2}Z`} c={c} l={l} /><path d={`M${w / 2} ${w / 2 - 34}Q${w / 2 - 34} ${w / 2 - 40} ${w / 2 - 40} ${w / 2}Z`} fill="#8A5A2A" opacity={0.7} />{children}</g>;
/** Pictogrammes au trait d'encre, pour ce qui est écrit sur un papier. (0,0) = centre, environ 120 px. */
export const Icone: React.FC<{ t: 'haltere' | 'piece' | 'mallette' | 'journal' | 'mail' | 'gens' | 'coeur' | 'cloche' | 'eclair' | 'note'; s?: number; c?: string; e?: number }> = ({ t, s = 1, c = '#3A2226', e = 9 }) => {
  const D: Record<string, string> = {
    haltere: 'M-34 0H34M-34 -26V26M34 -26V26M-50 -16V16M50 -16V16', piece: 'M0 -40A40 40 0 1 1 -0.1 -40ZM14 -16C-18 -30 -22 0 0 0C24 2 16 28 -14 16M0 -28V28', mallette: 'M-48 -20H48V36H-48ZM-18 -20V-36H18V-20M-48 4H48',
    journal: 'M-44 -38H44V38H-44ZM-28 -20H28M-28 0H-2M-28 16H-2M12 0H28V18H12Z', mail: 'M-46 -30H46V30H-46ZM-46 -30L0 8L46 -30', gens: 'M-20 -22A14 14 0 1 1 -20.1 -22ZM22 -18A12 12 0 1 1 21.9 -18ZM-46 32C-44 4 4 4 6 32M10 30C12 10 44 10 46 32',
    coeur: 'M0 34C-40 6 -46 -14 -40 -28C-32 -42 -8 -40 0 -18C8 -40 32 -42 40 -28C46 -14 40 6 0 34Z', cloche: 'M-34 22C-22 10 -26 -34 0 -36C26 -34 22 10 34 22ZM-8 34H8', eclair: 'M10 -44L-24 6H2L-10 44L26 -10H0Z', note: 'M-14 28A13 13 0 1 1 -14.1 28ZM-2 36V-34L30 -26V-8L-2 -16',
  };
  return <path d={D[t]} transform={`scale(${s})`} fill="none" stroke={c} strokeWidth={e} strokeLinecap="round" strokeLinejoin="round" />;
};
/** Notification : pastille avec une icône, qui arrive et s'écrase. */
export const Notif: React.FC<{ t: Parameters<typeof Icone>[0]['t']; s?: number; o?: number; c?: string }> = ({ t, s = 1, o = 1, c = '#24346E' }) => <g transform={`scale(${s})`} opacity={o}><rect x={-74} y={-60} width={148} height={120} rx={30} fill={c} stroke="#BFD6FF" strokeOpacity={0.6} strokeWidth={4} /><Icone t={t} s={0.92} c="#EAF1FF" e={8} /><circle cx={66} cy={-54} r={17} fill="#E4637C" /></g>;

/** L'intérieur d'une voiture vu de la banquette arrière : route, pare-brise, tableau de bord, deux dossiers. (0,0) = centre du pare-brise. */
export const Habitacle: React.FC<{ f: number; v?: number; heure?: string; chauffeur?: React.ReactNode; passager?: React.ReactNode; ciel?: [string, string]; k?: number; dehors?: React.ReactNode }> = ({ f, v = 1, heure = '2:00', chauffeur, passager, ciel = ['#0A1030', '#4A3A78'], k = 1, dehors }) => (
  <g>
    <defs><linearGradient id="hab" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={ciel[0]} /><stop offset="1" stopColor={ciel[1]} /></linearGradient><clipPath id="habc"><path d="M-420 -330Q0 -386 420 -330L520 150H-520Z" /></clipPath></defs>
    <g clipPath="url(#habc)">
      <rect x={-560} y={-420} width={1120} height={600} fill="url(#hab)" />
      {dehors}
      <g transform="translate(0 -70)"><RouteFuite f={f} h={330} v={v} w={1300} /></g>
      {Array.from({ length: 10 }, (_, i) => { const u = (((i + f * 0.022 * v) % 10) / 10) ** 2.6, s = i % 2 ? 1 : -1; return <g key={i} opacity={borne(u * 5) * k}><circle cx={s * (20 + 620 * u)} cy={-74 - 330 * u} r={3 + 26 * u} fill="#FFD9A0" /><path d={`M${s * (20 + 620 * u)} ${-74 - 330 * u}V${-70 + 240 * u}`} stroke="#4A5070" strokeWidth={1 + 9 * u} /></g>; })}
      <path d="M-250 -400L-420 200H-300L-130 -400Z" fill="#FFFFFF" opacity={0.045} />
    </g>
    <path d="M-420 -330Q0 -386 420 -330L520 150H-520Z" fill="none" stroke="#1B2040" strokeWidth={34} strokeLinejoin="round" /><path d="M-404 -316Q0 -368 404 -316" fill="none" stroke="#7F9BE0" strokeWidth={3} opacity={0.5} />
    <Forme d={rect(-92, -330, 184, 62, 22)} c="#2A3158" l={LUNE} /><rect x={-8} y={-364} width={16} height={40} fill="#1B2040" />
    <Forme d="M-640 140Q0 60 640 140L700 420H-700Z" c="#191E3C" l={LUNE} />
    <g transform="translate(0 168)"><rect x={-74} y={-30} width={148} height={62} rx={12} fill="#0B0F22" /><text textAnchor="middle" y={17} fontFamily="Texte" fontWeight={700} fontSize={46} fill="#FFB36B">{heure}</text></g>
    <g fill="none" stroke="#3A4478" strokeWidth={20}><ellipse cx={-250} cy={196} rx={120} ry={104} /><path d="M-250 196L-360 176M-250 196L-140 176M-250 196V298" strokeWidth={15} /></g>
    {[chauffeur, passager].map((p, i) => <g key={i} transform={`translate(${i ? 262 : -262} 0)`}>{p}<Forme d="M-150 1000C-176 420 -150 300 -96 290H96C150 300 176 420 150 1000Z" c="#232A52" l={LUM} /><Forme d={rect(-62, 226, 124, 74, 26)} c="#2B3362" l={LUM} /></g>)}
  </g>
);
/** La même voiture vue de face : pare-brise, phares. Dans l'image, le conducteur (à gauche en vrai) est à droite. (0,0) = sol. */
export const VoitureFace: React.FC<B & { f?: number; phares?: number; conducteur?: React.ReactNode; passager?: React.ReactNode; vitre?: string }> = ({ f = 0, phares = 1, conducteur, passager, c = '#7A2F3E', l = LUM, vitre = '#1C2650' }) => (
  <g transform={`translate(0 ${1.4 * Math.sin(f * 0.9)})`}>
    <defs><clipPath id="vfc"><path d="M-268 -640Q0 -676 268 -640L356 -350H-356Z" /></clipPath></defs>
    <Forme d="M-300 -668Q0 -716 300 -668L400 -340H-400Z" c={c} l={l} />
    <path d="M-268 -640Q0 -676 268 -640L356 -350H-356Z" fill={vitre} />
    <g clipPath="url(#vfc)">{[passager, conducteur].map((p, i) => <g key={i} transform={`translate(${i ? 152 : -152} 0)`}><Forme d={rect(-84, -600, 168, 320, 44)} c="#2B3362" l={LUNE} />{p}</g>)}<g fill="none" stroke="#5A6694" strokeWidth={16}><path d="M44 -330A110 92 0 0 1 262 -330" /></g><path d="M-120 -680L-240 -340H-150L-30 -680Z" fill="#FFFFFF" opacity={0.05} /></g>
    <Forme d="M-430 -350Q0 -398 430 -350C470 -300 476 -200 470 -120H-470C-476 -200 -470 -300 -430 -350Z" c={c} l={l} /><Forme d={rect(-490, -140, 980, 74, 30)} c="#2A2F4C" l={l} />
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 340} -238)`}><circle r={62} fill={melange('#4A5070', '#FFF4D6', phares)} /><circle r={62} fill="none" stroke="#2A2F4C" strokeWidth={10} /><rect x={-60} y={170} width={120} height={78} rx={20} fill="#0B0D17" transform="translate(0 -10)" /></g>)}
    {[0, 1, 2].map((i) => <rect key={i} x={-190} y={-272 + i * 30} width={380} height={13} rx={6} fill="#2A2F4C" />)}
  </g>
);
/** Buste assis au volant ou sur un siège, à poser dans Habitacle (dos) ou VoitureFace (face). */
export const Buste: React.FC<PropsPerso & { pose?: Pose }> = ({ pose, y = 0, s = 1, ...p }) => <Perso {...p} sansJambes pose={{ h: 0, ...pose }} y={y} s={s} />;

/** Tee-shirt troué, tenu par les épaules. (0,0) = centre. */
export const TeeShirt: React.FC<B & { s?: number; f?: number }> = ({ s = 1, f = 0, c = '#5E7A6A', l = LUM }) => <g transform={`scale(${s}) rotate(${2 * Math.sin(f * 0.05)})`}><Forme d="M-70 -170C-40 -140 40 -140 70 -170L190 -110L150 -10L104 -40V180H-104V-40L-150 -10L-190 -110Z" c={c} l={l} /><text y={24} textAnchor="middle" fontFamily="Texte" fontWeight={700} fontSize={54} fill="#E9E2D2" opacity={0.6}>1998</text>{[[-56, 96, 20], [48, 130, 13], [70, -72, 11]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#0E1226" />)}<path d="M-104 168L-88 184L-70 170L-48 186L-26 170" fill="none" stroke="#8FB09E" strokeWidth={5} /></g>;
/** Grille-pain ; saut : 0 dedans, 1 en l'air. (0,0) = posé. */
export const GrillePain: React.FC<B & { saut?: number }> = ({ saut = 0, c = '#7A86B8', l = LUM }) => <g>{[-44, 40].map((x, i) => <g key={x} transform={`translate(${x} ${-120 - 250 * saut + i * 26 * saut}) rotate(${(i ? 9 : -12) * saut})`}><Toast /></g>)}<Forme d="M-140 -150C-140 -176 -120 -186 -100 -186H100C120 -186 140 -176 140 -150V-14H-140Z" c={c} l={l} /><rect x={-104} y={-188} width={208} height={14} rx={7} fill="#1A2038" /><rect x={128} y={-120} width={24} height={16} rx={6} fill="#C9D2F2" /><rect x={-120} y={-14} width={240} height={14} rx={6} fill="#1A2038" /></g>;
/** Tranche grillée. */
export const Toast: React.FC<{ s?: number; coeur?: boolean }> = ({ s = 1, coeur }) => <g transform={`scale(${s})`}><Forme d="M-46 40V-24C-66 -34 -58 -66 -28 -64H28C58 -66 66 -34 46 -24V40Z" c="#C98A4A" l={LUM} /><path d="M-34 30V-18C-50 -30 -40 -54 -24 -52H24C40 -54 50 -30 34 -18V30Z" fill="#E8B878" />{coeur && <g transform="translate(0 -6) scale(0.44)"><path d="M0 34C-40 6 -62 -14 -62 -40C-62 -62 -46 -74 -28 -74C-14 -74 -4 -66 0 -54C4 -66 14 -74 28 -74C46 -74 62 -62 62 -40C62 -14 40 6 0 34Z" fill="#B2404E" /></g>}</g>;
/** Vêtements et objets en tas. (0,0) = sol. n : hauteur. */
export const Tas: React.FC<{ w?: number; n?: number; g?: number; l?: Lum }> = ({ w = 520, n = 26, g = 0, l = LUM }) => <g>{Array.from({ length: n }, (_, i) => { const u = i / n, x = (hasard(i + g) - 0.5) * w * (1 - 0.72 * u), y = -16 - u * w * 0.46, r = 46 + 34 * hasard(i + g + 5), cs = ['#5A3A5E', '#34588E', '#A8485E', '#C08A4A', '#4F7A6A', '#6E7799']; return <g key={i} transform={`translate(${x} ${y}) rotate(${(hasard(i + g + 9) - 0.5) * 70})`}><Forme d={lisse([[-r, 6], [-r * 0.6, -r * 0.42], [0, -r * 0.3], [r * 0.7, -r * 0.46], [r, 4], [r * 0.4, r * 0.4], [-r * 0.5, r * 0.36]])} c={cs[Math.floor(hasard(i + g + 2) * 6)]} l={l} /></g>; })}</g>;
/** Mouchoirs en boule autour d'une boîte. (0,0) = sol. */
export const Mouchoirs: React.FC<{ n?: number; w?: number; g?: number }> = ({ n = 9, w = 560, g = 0 }) => <g>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${(hasard(i + g) - 0.5) * w} ${-14 - 10 * hasard(i + 3)})`}><Forme d={lisse([[-24, 6], [-20, -16], [-2, -22], [20, -14], [24, 6], [4, 14]], 0.12)} c="#C9D2EA" l={LUM} /></g>)}</g>;
/** Boule de fumée ou de poussière qui se dissipe : u 0 → 1. */
export const Bouffee: React.FC<{ u: number; r?: number; c?: string; n?: number }> = ({ u, r = 180, c = '#C9B8A8', n = 9 }) => u <= 0 || u >= 1 ? null : <g opacity={0.5 * (1 - u)}>{Array.from({ length: n }, (_, i) => { const a = hasard(i) * 6.28, d = r * (0.3 + 0.7 * hasard(i + 4)) * Math.sqrt(u); return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.7 - 40 * u} r={mix(14, 60, u) * (0.5 + hasard(i + 8))} fill={c} />; })}</g>;
export const EtoileTir = C.a;
/** Tour de silhouettes en éclats : ce qui s'efface d'une personne. u 0 → 1. (0,0) = pieds. */
export const Poudre: React.FC<{ u: number; h?: number; w?: number; c?: string; n?: number; g?: number }> = ({ u, h = 560, w = 170, c = '#FFD9A0', n = 70, g = 0 }) => u <= 0 || u >= 1 ? null : <g>{Array.from({ length: n }, (_, i) => { const y = -h * hasard(i + g), t = borne(u * 1.6 - (1 + y / h) * 0.5); return <circle key={i} cx={(hasard(i + g + 7) - 0.5) * w + 260 * t * hasard(i + 3)} cy={y - 220 * t * (0.4 + hasard(i + 5))} r={2 + 5 * hasard(i + 9)} fill={c} opacity={t > 0 ? 1 - t : 0} />; })}</g>;
export const pastille = (x: number, y: number, r: number) => rond(x, y, r);
export const polyg = poly;
/** Une main levée, vue de paume ; n doigts dépliés (dans l'ordre index, majeur, annulaire, auriculaire). (0,0) = poignet. */
export const MainLevee: React.FC<B & { n?: number; s?: number; manche?: string }> = ({ n = 2, s = 1, c = '#7E5A54', manche = '#34588E', l = LUM }) => <g transform={`scale(${s})`}><Forme d={rect(-46, 30, 92, 240, 18)} c={manche} l={l} /><Forme d={rect(-34, -20, 68, 80, 20)} c={c} l={l} />{[[-46, 178, -7], [-14, 196, -1], [18, 178, 5], [47, 140, 12]].map(([x, h, a], i) => { const k = borne(n - i); return <Forme key={i} d={rect(-14, -mix(62, h, k), 28, mix(62, h, k) + 20, 14)} c={melange(c, '#2A1A20', 0.22 * (1 - k))} l={l} t={`translate(${x} -92) rotate(${a * k})`} />; })}<Forme d="M-62 -104C-66 -30 -44 0 0 0C44 0 66 -30 62 -104C40 -124 -40 -124 -62 -104Z" c={c} l={l} /><Forme d={rect(-16, -86, 32, 100, 16)} c={c} l={l} t="translate(-52 -20) rotate(58)" /></g>;
/** Guirlande d'ampoules entre deux points. */
export const Guirlande: React.FC<{ f?: number; w?: number; n?: number; creux?: number; k?: number }> = ({ f = 0, w = 1600, n = 15, creux = 120, k = 1 }) => <g><path d={`M${-w / 2} 0Q0 ${creux * 2} ${w / 2} 0`} fill="none" stroke="#3A3450" strokeWidth={6} />{Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n, x = mix(-w / 2, w / 2, t), y = 4 * creux * t * (1 - t), o = (0.75 + 0.25 * Math.sin(f * 0.09 + i * 2)) * k; return <g key={i} transform={`translate(${x} ${y})`}><circle cy={26} r={40} fill="#FFC36B" opacity={0.14 * o} /><rect x={-7} y={0} width={14} height={14} fill="#2A2540" /><circle cy={26} r={14} fill={melange('#5A4030', '#FFE9BC', o)} /></g>; })}</g>;
/** Verre à pied. (0,0) = pied. */
export const Verre: React.FC<B & { s?: number; plein?: number }> = ({ s = 1, plein = 0.6, c = '#C98A4A' }) => <g transform={`scale(${s})`}><path d="M-26 -128C-28 -80 -14 -66 0 -64C14 -66 28 -80 26 -128Z" fill="#BFD6FF" opacity={0.24} /><path d={`M${-24} ${-66 - 52 * plein}C-24 -80 -12 -68 0 -66C12 -68 24 -80 24 ${-66 - 52 * plein}Z`} fill={c} opacity={0.85} /><path d="M0 -64V-6M-22 -2H22" stroke="#DCE8FF" strokeWidth={5} opacity={0.7} strokeLinecap="round" /><path d="M-26 -128C-28 -80 -14 -66 0 -64C14 -66 28 -80 26 -128" fill="none" stroke="#DCE8FF" strokeWidth={4} opacity={0.6} /></g>;
/** Chat assis, de profil. (0,0) = sol. */
export const Chat: React.FC<B & { f?: number; s?: number }> = ({ f = 0, s = 1, c = '#2A2438', l = LUM }) => <g transform={`scale(${s})`}><path d={`M-52 -14C-110 -10 -132 ${-50 + 14 * Math.sin(f * 0.07)} -108 ${-86 + 18 * Math.sin(f * 0.07)}`} fill="none" stroke={c} strokeWidth={17} strokeLinecap="round" /><Forme d="M-62 0C-74 -60 -44 -112 0 -130L6 -180L30 -158L56 -178L58 -140C74 -120 62 -96 44 -90C52 -50 56 -20 52 0Z" c={c} l={l} /><circle cx={44} cy={-134} r={4} fill="#FFE3BF" /></g>;
/** Rocher qu'on porte. (0,0) = centre bas. */
export const Rocher: React.FC<B & { s?: number }> = ({ s = 1, c = '#4A5074', l = LUNE }) => <g transform={`scale(${s})`}><Forme d={poly([[-120, 0], [-150, -80], [-96, -170], [0, -206], [96, -180], [146, -92], [120, 0]])} c={c} l={l} /><path d={poly([[-96, -170], [-20, -120], [0, -206]]) + poly([[-20, -120], [96, -180], [40, -60]])} fill="#8E9AC8" opacity={0.16} /></g>;
/** Bocal rempli de petites lumières ; n lumières. (0,0) = sol. */
export const Bocal: React.FC<{ f: number; n: number; s?: number }> = ({ f, n, s = 1 }) => <g transform={`scale(${s})`}><rect x={-80} y={-210} width={160} height={210} rx={34} fill="#BFD6FF" opacity={0.12} stroke="#DCE8FF" strokeWidth={5} strokeOpacity={0.6} /><Forme d={rect(-62, -240, 124, 34, 10)} c="#8A6A48" l={LUM} />{Array.from({ length: Math.ceil(n) }, (_, i) => <g key={i} opacity={borne(n - i)}><circle cx={-50 + 100 * hasard(i) + 5 * Math.sin(f * 0.05 + i)} cy={-24 - 156 * hasard(i + 9) + 5 * Math.cos(f * 0.06 + i)} r={15} fill="#FFC36B" opacity={0.22} /><circle cx={-50 + 100 * hasard(i) + 5 * Math.sin(f * 0.05 + i)} cy={-24 - 156 * hasard(i + 9) + 5 * Math.cos(f * 0.06 + i)} r={6} fill="#FFE9BC" /></g>)}</g>;
/** Petite chose à raconter : une étincelle dans une bulle. */
export const Etincelle: React.FC<{ f?: number; s?: number; k?: number }> = ({ f = 0, s = 1, k = 1 }) => <g transform={`scale(${s}) rotate(${6 * Math.sin(f * 0.06)})`} opacity={0.35 + 0.65 * k}><circle r={64} fill="#FFC36B" opacity={0.16 * k} /><circle r={40} fill="#FFC36B" opacity={0.2 * k} /><path d="M0 -40C5 -10 10 -5 40 0C10 5 5 10 0 40C-5 10 -10 5 -40 0C-10 -5 -5 -10 0 -40Z" fill={melange('#6E7290', '#FFE9BC', k)} /></g>;
/** Éclair d'orage. */
export const Eclair: React.FC<{ s?: number; o?: number }> = ({ s = 1, o = 1 }) => <path d="M20 -300L-70 -90H-6L-60 130L90 -140H16L80 -300Z" transform={`scale(${s})`} fill="#E9F0FF" opacity={o} />;
/** Boîte à outils. (0,0) = sol. */
export const Outils: React.FC<B & { s?: number }> = ({ s = 1, c = '#9A3A42', l = LUM }) => <g transform={`scale(${s})`}><path d="M-60 -110V-150Q-60 -166 -44 -166H44Q60 -166 60 -150V-110" fill="none" stroke="#8E97B8" strokeWidth={14} /><Forme d={rect(-130, -116, 260, 116, 12)} c={c} l={l} /><rect x={-130} y={-78} width={260} height={10} fill="#1A1220" opacity={0.5} /><rect x={-22} y={-92} width={44} height={36} rx={6} fill="#C9D2F2" /></g>;
