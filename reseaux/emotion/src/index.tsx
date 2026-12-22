import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Film, type Montage} from './Film';

const vide = {nom: '', plans: [], accroches: [], noirs: [], textes: [], fuites: [], fin: 1, duree: 2, police: 'serif', taille: 80, y: 1235, teinte: 'rgba(0,0,0,0)', voile: 'rgba(0,0,0,1)'} as Montage;
registerRoot(() => (
  <Composition id="film" component={Film as React.FC<any>} width={1080} height={1920} fps={24} durationInFrames={48} defaultProps={vide}
    calculateMetadata={({props}: any) => ({durationInFrames: Math.round(props.duree * 24)})}/>
));
