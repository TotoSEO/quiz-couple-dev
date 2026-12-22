import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

// Fichiers dans public/polices (rendu hors ligne et identique partout) : Fraunces pour les mots dits, comme les
// rapports de Quiz Couple, et une sans-serif pour les petites choses écrites dans le décor (messages, adresse).
loadFont({ family: 'Fraunces', url: staticFile('polices/fraunces.woff2'), weight: '300 700' });
loadFont({ family: 'Fraunces', url: staticFile('polices/fraunces-italique.woff2'), weight: '300 700', style: 'italic' });
loadFont({ family: 'Texte', url: staticFile('polices/texte.woff2'), weight: '100 900' });
