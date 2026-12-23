// Instagram accepte-t-il vraiment ces chansons sur un reel ?
//
// Pour chaque chanson de la liste (reseaux/emotion/atelier/sons.json), on
// demande à Instagram de préparer un reel avec elle : un conteneur, l'étape
// d'avant la publication. Rien n'est jamais publié (ce script n'appelle pas
// media_publish), et Instagram efface seul un conteneur au bout de 24 heures.
// Quand le premier extrait d'une chanson est refusé, on essaie le suivant.
//
// Il lit aussi les derniers reels publiés avec un son : Meta ne rend pas
// l'adresse du fichier (media_url) d'une vidéo qui porte un morceau sous
// licence, son absence dit donc que le son est bien sur le reel en ligne.
//
//   node reseaux/automates/essai-sons.mjs [clé,clé…]
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { connexion } from './lib/supabase.mjs';
import { Instagram } from './lib/instagram.mjs';

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

export async function essayer(ig, videoUrl, chansons, { attendre = dormir, tours = 20 } = {}) {
  const sortie = [];
  // les préparations partent d'abord, leurs états se lisent ensuite ensemble
  for (const c of chansons) sortie.push({ ...c, refus: [], retenu: null, etat: null });
  const enCours = new Map();
  const suivant = async (c) => {
    while (c.refus.length < c.ids.length) {
      const [id, secondes] = c.ids[c.refus.length];
      try {
        const r = await ig.conteneurReel({ videoUrl, legende: '', son: { id, volume: c.volume ?? 24 } });
        c.retenu = { id, secondes };
        enCours.set(c, r.id);
        return;
      } catch (e) {
        if (e.spam) throw e;
        c.refus.push(`${id} : ${e.message}`);
      }
    }
    c.etat = 'REFUSÉE';
  };
  for (const c of sortie) await suivant(c);
  for (let t = 0; t < tours && enCours.size; t++) {
    await attendre(12000);
    for (const [c, conteneur] of [...enCours]) {
      const e = await ig.etat(conteneur);
      if (e.code === 'IN_PROGRESS') continue;
      enCours.delete(c);
      if (e.code === 'FINISHED') c.etat = 'FINISHED';
      else {
        c.refus.push(`${c.retenu.id} : ${e.code} ${e.detail || ''}`);
        c.retenu = null;
        await suivant(c);
      }
    }
  }
  for (const c of enCours.keys()) c.etat = 'IN_PROGRESS';
  return sortie;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const liste = JSON.parse(await readFile(new URL('../emotion/atelier/sons.json', import.meta.url), 'utf8'));
  const cles = String(process.argv[2] || '').split(',').filter(Boolean);
  const chansons = Object.entries(liste).filter(([k]) => k !== '_' && (!cles.length || cles.includes(k))).map(([cle, c]) => ({ cle, ...c }));
  const base = await connexion();
  const [compte] = await base.select('social_comptes', 'select=id,ig_user_id&langue=eq.en');
  const [jeton] = await base.select('social_jetons', `select=jeton&compte_id=eq.${compte.id}`);
  if (process.env.GITHUB_ACTIONS) console.log(`::add-mask::${jeton.jeton}`);
  const ig = new Instagram(jeton.jeton, compte.ig_user_id);

  const publies = await base.select('social_variantes', 'select=ig_media_id,recette,publie_le,fichiers&statut=eq.publie&langue=eq.en&ig_media_id=not.is.null&order=publie_le.desc&limit=6');
  console.log('Derniers reels publiés : le son est-il sur le reel en ligne ?');
  for (const v of publies) {
    const m = await ig.appel('GET', `/${v.ig_media_id}`, { fields: 'media_product_type,media_url' }).catch((e) => ({ erreur: e.message }));
    console.log(`  ${v.publie_le.slice(0, 10)} | ${v.recette?.son?.titre || 'sans son'} | ${m.erreur || (m.media_url ? 'adresse du fichier rendue : pas de morceau sous licence' : 'pas d\'adresse de fichier : morceau sous licence présent')}`);
  }

  // n'importe quelle vidéo déjà dans le stockage fait l'affaire
  let videoUrl = null;
  for (const v of await base.select('social_variantes', 'select=fichiers&fichiers->>reel=not.is.null&order=publier_a.desc&limit=40')) {
    const u = await base.signer(v.fichiers.reel).catch(() => null);
    if (u && (await fetch(u, { headers: { range: 'bytes=0-1' } }).then((r) => r.ok).catch(() => false))) {
      videoUrl = u;
      break;
    }
  }
  if (!videoUrl) throw new Error('aucune vidéo dans le stockage pour l\'essai');
  if (process.env.GITHUB_ACTIONS) console.log(`::add-mask::${videoUrl}`);

  console.log(`\n${chansons.length} chansons, une préparation chacune (rien n'est publié)`);
  let bonnes = 0;
  for (const c of await essayer(ig, videoUrl, chansons)) {
    if (c.etat === 'FINISHED') bonnes++;
    console.log(`${c.etat === 'FINISHED' ? 'OUI' : c.etat === 'IN_PROGRESS' ? '...' : 'NON'}  ${c.titre} | ${c.artiste} | ${c.retenu ? `${c.retenu.id}, ${c.retenu.secondes} s` : 'aucun extrait accepté'}`);
    for (const r of c.refus) console.log(`       refusé ${r}`);
  }
  console.log(`\n${bonnes} chansons acceptées sur ${chansons.length}`);
}
