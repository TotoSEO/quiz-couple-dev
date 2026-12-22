// Enveloppe de chaque vidéo : le son mixé et, à la demande, les zones cachées par l'interface du réseau.
import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { useFormat } from './moteur';

export type PropsCadre = { audio?: string | null; reperes?: boolean };

const Zones: React.FC = () => {
  const F = useFormat();
  const s: React.CSSProperties = { position: 'absolute', background: 'rgba(255,0,60,0.28)' };
  const c = F.colonne;
  return (
    <AbsoluteFill>
      <div style={{ ...s, left: 0, right: 0, top: 0, height: F.marge.haut }} />
      <div style={{ ...s, left: 0, right: 0, bottom: 0, height: F.marge.bas }} />
      <div style={{ ...s, left: 0, width: F.marge.cote, top: F.marge.haut, bottom: F.marge.bas }} />
      <div style={{ ...s, right: 0, width: F.marge.cote, top: F.marge.haut, bottom: F.marge.bas }} />
      {c && <div style={{ ...s, right: F.marge.cote, width: c.largeur, top: c.y, bottom: F.marge.bas }} />}
      <div style={{ position: 'absolute', left: F.cx - 1, width: 2, top: 0, bottom: 0, background: 'rgba(255,0,60,0.6)' }} />
    </AbsoluteFill>
  );
};

export const Cadre: React.FC<PropsCadre & { children: React.ReactNode }> = ({ audio, reperes, children }) => (
  <AbsoluteFill style={{ overflow: 'hidden' }}>
    {children}
    {reperes && <Zones />}
    {audio && <Audio src={staticFile(audio)} />}
  </AbsoluteFill>
);
