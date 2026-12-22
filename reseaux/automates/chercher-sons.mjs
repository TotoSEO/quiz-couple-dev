// Quelles chansons Instagram laisse-t-il poser sur un reel par l'API ?
//
// La bibliothèque que voit une application n'est pas celle de l'appli
// Instagram : seuls les sons « autorisés pour les tiers » y sont. Ce script
// cherche chaque titre demandé et écrit ce qui revient (titre, artiste, durée,
// identifiant), rien d'autre. Lecture seule, aucun reel n'est créé.
//
//   node reseaux/automates/chercher-sons.mjs "sailor song gigi perez|space song beach house" [music|original_sound]
import { fileURLToPath } from 'node:url';
import { connexion } from './lib/supabase.mjs';
import { Instagram } from './lib/instagram.mjs';

const sansAccents = (t) => String(t).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export const mots = (t) => sansAccents(t).match(/[a-z0-9]+/g) || [];

// Un résultat est « le bon » quand le titre et l'artiste rendus couvrent tous
// les mots de la demande (« space song beach house »).
export const estLeBon = (demande, son) => {
  const trouves = new Set([...mots(son.titre), ...mots(son.artiste)]);
  return mots(demande).every((m) => trouves.has(m));
};

export async function chercher(ig, demandes, type = 'music') {
  const sortie = [];
  for (const d of demandes) {
    let sons = [];
    let erreur = null;
    try {
      sons = await ig.sons({ type, ...(d ? { recherche: d } : {}) });
    } catch (e) {
      erreur = e.message;
    }
    sortie.push({ demande: d, erreur, sons, bon: sons.find((s) => d && estLeBon(d, s)) || null });
  }
  return sortie;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const demandes = String(process.argv[2] ?? '').split('|').map((x) => x.trim());
  const type = process.argv[3] === 'original_sound' ? 'original_sound' : 'music';
  const base = await connexion();
  const [compte] = await base.select('social_comptes', 'select=id,ig_user_id&langue=eq.en');
  const [jeton] = await base.select('social_jetons', `select=jeton&compte_id=eq.${compte.id}`);
  if (process.env.GITHUB_ACTIONS) console.log(`::add-mask::${jeton.jeton}`);
  const duree = (ms) => `${Math.floor(ms / 60000)}:${String(Math.round((ms % 60000) / 1000)).padStart(2, '0')}`;
  for (const r of await chercher(new Instagram(jeton.jeton, compte.ig_user_id), demandes, type)) {
    console.log(`\n${r.bon ? 'OUI' : 'non'}  « ${r.demande || 'tendances'} »${r.erreur ? ` : ${r.erreur}` : ''}`);
    for (const s of r.sons.slice(0, 15)) console.log(`     ${r.bon === s ? '→' : ' '} ${s.titre} | ${type === 'music' ? s.artiste : 'son original'} | ${duree(s.dureeMs)} | ${s.id}`);
  }
}
