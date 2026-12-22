// Le contrôle d'un reel fabriqué : le 22 décembre 2026, il refusait les
// premiers reels « émotion », à 24 images par seconde, après dix minutes de
// rendu chacun.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fautesReel } from '../lib/fichier.mjs';

const reel = (video = {}, format = {}) => ({
  streams: [
    { codec_type: 'video', codec_name: 'h264', width: 1080, height: 1920, pix_fmt: 'yuv420p', r_frame_rate: '30/1', ...video },
    { codec_type: 'audio', codec_name: 'aac', sample_rate: '48000' },
  ],
  format: { duration: '21.4', size: '23248559', ...format },
});

test('un reel du studio (30 images) et un reel émotion (24) passent', () => {
  assert.deepEqual(fautesReel(reel()), []);
  assert.deepEqual(fautesReel(reel({ r_frame_rate: '24/1' })), []);
});

test('une autre cadence, une autre taille ou un son absent sont refusés', () => {
  assert.deepEqual(fautesReel(reel({ r_frame_rate: '15/1' })), ['cadence 15/1']);
  assert.match(fautesReel(reel({ width: 720, height: 1280 }))[0], /^dimensions 720x1280/);
  const muet = reel();
  muet.streams.pop();
  assert.deepEqual(fautesReel(muet), ['son AAC absent']);
});
