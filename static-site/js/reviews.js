/**
 * Reviews System - Handles display, form, IP check, star ratings
 */
(function () {
  'use strict';

  var SUPABASE_URL, SUPABASE_KEY;
  var reviewsGrid, reviewForm, reviewFormSection;
  var clientIp = null;
  var selectedRating = 0;
  var lang = document.documentElement.lang || 'fr';

  var UI = {
    fr: {
      title: 'Ce que les couples en pensent',
      subtitle: 'Découvrez les avis de ceux qui ont testé nos quiz',
      leaveReview: 'Laissez votre avis',
      yourName: 'Votre prénom',
      namePlaceholder: 'Prénom ou pseudo',
      ratingLabel: 'Votre note',
      commentLabel: 'Votre commentaire',
      commentPlaceholder: 'Partagez votre expérience (optionnel)',
      submit: 'Envoyer mon avis',
      sending: 'Envoi...',
      thankYou: 'Merci pour votre avis !',
      pending: 'Il sera visible après validation.',
      alreadySubmitted: 'Vous avez déjà laissé un avis, merci !',
      errorGeneric: 'Erreur, veuillez réessayer.',
      errorNameRequired: 'Veuillez entrer votre prénom.',
      errorRatingRequired: 'Veuillez donner une note.',
      basedOn: 'Basé sur',
      reviews: 'avis',
      anonymous: 'Anonyme',
      noReviews: 'Soyez le premier à donner votre avis !',
      timeAgo: { now: "À l'instant", minutes: 'Il y a {n} min', hours: 'Il y a {n}h', days: 'Il y a {n}j', weeks: 'Il y a {n} sem', months: 'Il y a {n} mois' },
      chars: 'caractères'
    },
    en: {
      title: 'What couples think',
      subtitle: 'Discover reviews from those who tried our quizzes',
      leaveReview: 'Leave a review',
      yourName: 'Your name',
      namePlaceholder: 'Name or nickname',
      ratingLabel: 'Your rating',
      commentLabel: 'Your comment',
      commentPlaceholder: 'Share your experience (optional)',
      submit: 'Submit review',
      sending: 'Sending...',
      thankYou: 'Thank you for your review!',
      pending: 'It will be visible after moderation.',
      alreadySubmitted: 'You already left a review, thank you!',
      errorGeneric: 'Error, please try again.',
      errorNameRequired: 'Please enter your name.',
      errorRatingRequired: 'Please give a rating.',
      basedOn: 'Based on',
      reviews: 'reviews',
      anonymous: 'Anonymous',
      noReviews: 'Be the first to leave a review!',
      timeAgo: { now: 'Just now', minutes: '{n}m ago', hours: '{n}h ago', days: '{n}d ago', weeks: '{n}w ago', months: '{n}mo ago' },
      chars: 'characters'
    },
    es: {
      title: 'Lo que piensan las parejas',
      subtitle: 'Descubre las opiniones de quienes probaron nuestros quiz',
      leaveReview: 'Deja tu opinión',
      yourName: 'Tu nombre',
      namePlaceholder: 'Nombre o apodo',
      ratingLabel: 'Tu nota',
      commentLabel: 'Tu comentario',
      commentPlaceholder: 'Comparte tu experiencia (opcional)',
      submit: 'Enviar mi opinión',
      sending: 'Enviando...',
      thankYou: '¡Gracias por tu opinión!',
      pending: 'Será visible tras la validación.',
      alreadySubmitted: '¡Ya dejaste una opinión, gracias!',
      errorGeneric: 'Error, inténtalo de nuevo.',
      errorNameRequired: 'Introduce tu nombre.',
      errorRatingRequired: 'Da una nota.',
      basedOn: 'Basado en',
      reviews: 'opiniones',
      anonymous: 'Anónimo',
      noReviews: '¡Sé el primero en dar tu opinión!',
      timeAgo: { now: 'Ahora', minutes: 'Hace {n} min', hours: 'Hace {n}h', days: 'Hace {n}d', weeks: 'Hace {n} sem', months: 'Hace {n} meses' },
      chars: 'caracteres'
    },
    de: {
      title: 'Was Paare denken',
      subtitle: 'Entdecke Bewertungen von Paaren, die unsere Quiz getestet haben',
      leaveReview: 'Bewertung abgeben',
      yourName: 'Dein Name',
      namePlaceholder: 'Name oder Spitzname',
      ratingLabel: 'Deine Bewertung',
      commentLabel: 'Dein Kommentar',
      commentPlaceholder: 'Teile deine Erfahrung (optional)',
      submit: 'Bewertung senden',
      sending: 'Sende...',
      thankYou: 'Danke für deine Bewertung!',
      pending: 'Sie wird nach Prüfung sichtbar.',
      alreadySubmitted: 'Du hast bereits eine Bewertung abgegeben, danke!',
      errorGeneric: 'Fehler, bitte erneut versuchen.',
      errorNameRequired: 'Bitte gib deinen Namen ein.',
      errorRatingRequired: 'Bitte gib eine Bewertung.',
      basedOn: 'Basierend auf',
      reviews: 'Bewertungen',
      anonymous: 'Anonym',
      noReviews: 'Sei der Erste, der eine Bewertung abgibt!',
      timeAgo: { now: 'Gerade', minutes: 'Vor {n} Min', hours: 'Vor {n}h', days: 'Vor {n}T', weeks: 'Vor {n} Wo', months: 'Vor {n} Mon' },
      chars: 'Zeichen'
    },
    it: {
      title: 'Cosa pensano le coppie',
      subtitle: 'Scopri le recensioni di chi ha provato i nostri quiz',
      leaveReview: 'Lascia una recensione',
      yourName: 'Il tuo nome',
      namePlaceholder: 'Nome o nickname',
      ratingLabel: 'La tua valutazione',
      commentLabel: 'Il tuo commento',
      commentPlaceholder: 'Condividi la tua esperienza (opzionale)',
      submit: 'Invia recensione',
      sending: 'Invio...',
      thankYou: 'Grazie per la tua recensione!',
      pending: 'Sarà visibile dopo la moderazione.',
      alreadySubmitted: 'Hai già lasciato una recensione, grazie!',
      errorGeneric: 'Errore, riprova.',
      errorNameRequired: 'Inserisci il tuo nome.',
      errorRatingRequired: 'Dai una valutazione.',
      basedOn: 'Basato su',
      reviews: 'recensioni',
      anonymous: 'Anonimo',
      noReviews: 'Sii il primo a lasciare una recensione!',
      timeAgo: { now: 'Adesso', minutes: '{n} min fa', hours: '{n}h fa', days: '{n}g fa', weeks: '{n} sett fa', months: '{n} mesi fa' },
      chars: 'caratteri'
    },
    nl: {
      title: 'Wat koppels ervan vinden',
      subtitle: 'Lees de reviews van mensen die onze quizzen hebben gedaan',
      leaveReview: 'Laat je review achter',
      yourName: 'Je voornaam',
      namePlaceholder: 'Voornaam of bijnaam',
      ratingLabel: 'Je beoordeling',
      commentLabel: 'Je reactie',
      commentPlaceholder: 'Vertel over je ervaring (optioneel)',
      submit: 'Review versturen',
      sending: 'Bezig met versturen...',
      thankYou: 'Bedankt voor je review!',
      pending: 'Hij is zichtbaar zodra hij is gecontroleerd.',
      alreadySubmitted: 'Je hebt al een review achtergelaten, bedankt!',
      errorGeneric: 'Er ging iets mis, probeer het opnieuw.',
      errorNameRequired: 'Vul je voornaam in.',
      errorRatingRequired: 'Geef een beoordeling.',
      basedOn: 'Op basis van',
      reviews: 'reviews',
      anonymous: 'Anoniem',
      noReviews: 'Laat als eerste een review achter!',
      timeAgo: { now: 'Zojuist', minutes: '{n} min. geleden', hours: '{n} uur geleden', days: '{n} d. geleden', weeks: '{n} wk. geleden', months: '{n} mnd. geleden' },
      chars: 'tekens'
    },
    ja: {
      title: 'カップルのみなさんの声',
      subtitle: '実際に診断やクイズを試した人のレビューです',
      leaveReview: 'レビューを書く',
      yourName: 'お名前',
      namePlaceholder: '名前またはニックネーム',
      ratingLabel: '評価',
      commentLabel: 'コメント',
      commentPlaceholder: '使ってみた感想（任意）',
      submit: 'レビューを送る',
      sending: '送信中…',
      thankYou: 'レビューありがとうございます！',
      pending: '確認後に表示されます。',
      alreadySubmitted: 'すでにレビューをいただいています。ありがとうございます！',
      errorGeneric: 'エラーが起きました。もう一度お試しください。',
      errorNameRequired: 'お名前を入力してください。',
      errorRatingRequired: '評価を選んでください。',
      basedOn: 'レビュー数',
      reviews: '件',
      nAvis: '{n}件のレビュー',
      anonymous: '匿名',
      noReviews: '最初のレビューを書いてみませんか？',
      timeAgo: { now: 'たった今', minutes: '{n}分前', hours: '{n}時間前', days: '{n}日前', weeks: '{n}週間前', months: '{n}か月前' },
      chars: '文字'
    }
  };

  function t(key) { return (UI[lang] || UI.fr)[key] || UI.fr[key] || key; }

  function timeAgo(dateStr) {
    var ta = t('timeAgo');
    var now = Date.now();
    var date = new Date(dateStr).getTime();
    var diff = Math.floor((now - date) / 1000);
    if (diff < 60) return ta.now;
    if (diff < 3600) return ta.minutes.replace('{n}', Math.floor(diff / 60));
    if (diff < 86400) return ta.hours.replace('{n}', Math.floor(diff / 3600));
    if (diff < 604800) return ta.days.replace('{n}', Math.floor(diff / 86400));
    if (diff < 2592000) return ta.weeks.replace('{n}', Math.floor(diff / 604800));
    return ta.months.replace('{n}', Math.floor(diff / 2592000));
  }

  function esc(s) { return s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : ''; }

  function updateJsonLdRating(avg, total) {
    // Une note absente ou nulle n'a rien à faire dans le balisage : mieux vaut
    // laisser celle du build que d'y écrire un tiret ou un zéro.
    if (!total || isNaN(parseFloat(avg))) return;
    var scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < scripts.length; i++) {
      try {
        var data = JSON.parse(scripts[i].textContent);
        if (data['@type'] === 'WebApplication' && data.aggregateRating) {
          data.aggregateRating.ratingValue = String(avg);
          data.aggregateRating.reviewCount = String(total);
          scripts[i].textContent = JSON.stringify(data);
          break;
        }
      } catch (e) { /* skip */ }
    }
  }

  function starsHtml(rating, size) {
    var cls = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
    var html = '';
    for (var i = 1; i <= 5; i++) {
      html += '<svg viewBox="0 0 24 24" class="' + cls + ' ' + (i <= rating ? 'star-filled' : 'star-empty') + '"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
    }
    return html;
  }

  // ── Load approved reviews ──
  //
  // Deux requetes, et pas une seule, parce qu'elles ne servent pas a la meme
  // chose. La premiere ramene les vingt derniers avis a afficher. La seconde
  // ne ramene que la colonne note, pour tous les avis approuves : c'est elle
  // qui donne le vrai total et la vraie moyenne.
  //
  // Avant, le total et la moyenne etaient calcules sur les vingt lignes
  // affichees. Le compteur restait donc bloque a « 20 avis » quel qu'en soit
  // le nombre reel, la moyenne ne portait que sur les vingt plus recents, et
  // ces deux valeurs fausses partaient aussi dans l'AggregateRating envoye a
  // Google.
  function loadReviews() {
    if (!reviewsGrid) return;
    // Note, nombre et vingt derniers avis sont déjà dans le HTML quand la
    // construction a pu lire la base (data-cuit sur #reviews-config) : on ne
    // redemande rien, un avis approuvé paraît à la reconstruction suivante,
    // sept par jour. Les deux lectures ci-dessous ne servent plus qu'à une
    // page construite sans la base.
    var configEl = document.getElementById('reviews-config');
    if (configEl && configEl.dataset.cuit === '1') return;

    var entetes = { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY };

    // Le total exact vient de l'en-tete Content-Range renvoye par PostgREST,
    // au format « 0-999/25 ». La moyenne se calcule sur les notes ramenees ;
    // au-dela d'un millier d'avis elle porterait sur un echantillon, ce qui
    // ne change rien a une moyenne, alors que le total resterait exact.
    var stats = fetch(SUPABASE_URL + '/rest/v1/reviews?select=rating&is_approved=eq.true&limit=1000', {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Prefer': 'count=exact' }
    }).then(function (res) {
      var plage = res.headers.get('Content-Range') || '';
      var exact = parseInt((plage.split('/')[1] || ''), 10);
      return res.json().then(function (notes) {
        if (!Array.isArray(notes) || notes.length === 0) return null;
        var s = 0;
        notes.forEach(function (n) { s += n.rating || 0; });
        return {
          total: isNaN(exact) ? notes.length : exact,
          avg: (s / notes.length).toFixed(1),
        };
      });
    }).catch(function () { return null; });

    // La note du hero suit les chiffres exacts dès qu'ils arrivent, sans
    // attendre la liste des avis. Jamais avec le calcul de secours sur vingt
    // avis : celui du build est plus juste.
    stats.then(function (s) { if (s) updateHero(s.avg, s.total); });

    fetch(SUPABASE_URL + '/rest/v1/reviews?select=author_name,rating,comment,created_at&is_approved=eq.true&order=created_at.desc&limit=20', {
      headers: entetes
    })
    .then(function (res) { return res.json(); })
    .then(function (reviews) {
      if (!reviews || !Array.isArray(reviews) || reviews.length === 0) {
        // Les avis sont maintenant rendus au build dans le HTML servi. On ne
        // les efface que s'il n'y en avait vraiment aucun : une réponse vide
        // ne doit pas vider une page qui affichait déjà quelque chose.
        if (!reviewsGrid.querySelector('.review-card')) {
          reviewsGrid.innerHTML = '<p class="text-center text-muted-foreground py-8">' + t('noReviews') + '</p>';
          updateStats('-', 0);
        }
        return;
      }

      // Si la requete de statistiques echoue, on garde les chiffres du build,
      // comme le hero : une moyenne sur les vingt derniers avis et « 20 avis »
      // contrediraient la note du haut. L'ancien calcul ne sert que si le
      // build n'avait aucun avis à afficher.
      stats.then(function (s) {
        if (s) return updateStats(s.avg, s.total);
        var avgEl = document.getElementById('reviews-avg');
        if (avgEl && avgEl.textContent.trim() !== '-') return;
        var sum = 0;
        reviews.forEach(function (r) { sum += r.rating || 0; });
        updateStats((sum / reviews.length).toFixed(1), reviews.length);
      });

      // Render cards
      var html = '';
      reviews.forEach(function (r) {
        html += '<div class="review-card glass-card rounded-2xl p-5 space-y-3">';
        html += '<div class="flex items-center justify-between">';
        html += '<span class="font-semibold text-foreground text-sm">' + esc(r.author_name || t('anonymous')) + '</span>';
        html += '<span class="text-xs text-muted-foreground">' + timeAgo(r.created_at) + '</span>';
        html += '</div>';
        html += '<div class="flex items-center gap-0.5">' + starsHtml(r.rating, 'sm') + '</div>';
        if (r.comment) {
          html += '<p class="text-sm text-muted-foreground leading-relaxed">&laquo; ' + esc(r.comment) + ' &raquo;</p>';
        }
        html += '</div>';
      });
      reviewsGrid.innerHTML = html;
    })
    .catch(function () {
      // Réseau coupé, Supabase indisponible : on garde ce que le build a rendu
      // plutôt que de laisser la section vide.
    });
  }

  // La note sur cinq s'écrit avec le séparateur décimal de la langue
  // (« 4,8 » partout sauf en anglais), comme dans le hero ; le « /5 » est
  // posé à côté dans le gabarit.
  function noteLocale(avg) {
    var n = parseFloat(avg);
    if (isNaN(n)) return String(avg);
    return n.toFixed(1).replace('.', (lang.indexOf('en') === 0 || lang.indexOf('ja') === 0) ? '.' : ',');
  }

  function updateStats(avg, total) {
    var avgEl = document.getElementById('reviews-avg');
    var countEl = document.getElementById('reviews-count');
    var starsEl = document.getElementById('reviews-stars-display');
    if (avgEl) avgEl.textContent = noteLocale(avg);
    var sur5 = document.querySelector('.avis-sur5');
    if (sur5) sur5.hidden = false;
    // Une langue qui écrit le nombre au milieu de la phrase (« 12件のレビュー »)
    // a sa phrase entière ; les autres gardent « Basé sur 12 avis ».
    var nAvis = (UI[lang] || {}).nAvis;
    if (countEl) countEl.textContent = nAvis ? nAvis.replace('{n}', total) : t('basedOn') + ' ' + total + ' ' + t('reviews');
    if (starsEl) starsEl.innerHTML = starsHtml(Math.round(parseFloat(avg) || 0), 'sm');
    // Update JSON-LD AggregateRating with real data
    updateJsonLdRating(avg, total);
  }

  // La note moyenne du hero de l'accueil (.note-site). Elle est écrite au
  // build, comme la section du bas, mais rien ne la reprenait ensuite : un
  // avis validé dans l'admin apparaissait en bas tout de suite et en haut
  // seulement à la reconstruction suivante, jusqu'à dix heures plus tard la
  // nuit. Le HTML servi garde la valeur du build ; ici on ne réécrit que si
  // la note ou le nombre a changé, pour ne rien repeindre pour rien.
  function updateHero(avg, total) {
    var bloc = document.querySelector('.note-site');
    var note = parseFloat(avg);
    if (!bloc || !total || isNaN(note)) return;
    var texte = note.toFixed(1).replace('.', (lang.indexOf('en') === 0 || lang.indexOf('ja') === 0) ? '.' : ',');
    var valeur = bloc.querySelector('.note-site-valeur');
    var sur = bloc.querySelector('.note-site-sur');
    var nombre = sur ? parseInt((sur.textContent.match(/\d+/) || [])[0], 10) : NaN;
    if (valeur && valeur.textContent.trim() === texte && nombre === total) return;

    if (valeur) valeur.textContent = texte;
    // Le libellé est traduit au build, seul le nombre change.
    if (sur) sur.textContent = sur.textContent.replace(/\d+/, total);
    // Même remplissage partiel qu'au build : 4,3 donne quatre étoiles pleines
    // et une remplie à 30 %.
    var etoiles = bloc.querySelectorAll('.note-site-etoile');
    for (var i = 0; i < etoiles.length; i++) {
      var plein = Math.max(0, Math.min(1, note - i));
      etoiles[i].style.setProperty('--plein', (plein * 100).toFixed(0) + '%');
    }
    var libelle = bloc.getAttribute('aria-label');
    if (libelle) bloc.setAttribute('aria-label', libelle.replace(/[\d.,]+\/5, \d+/, texte + '/5, ' + total));
  }

  // ── IP check ──
  function checkIp() {
    return fetch(SUPABASE_URL + '/functions/v1/get-client-ip', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' }
    })
    .then(function (res) { return res.json(); })
    .then(function (data) {
      clientIp = data.ip || null;
      if (!clientIp) return false;

      // La colonne ip_address n'est plus lisible avec la clé publique
      // (migration 20261006120000) : la fonction avis_deja_depose répond
      // seulement oui ou non pour cette adresse.
      return fetch(SUPABASE_URL + '/rest/v1/rpc/avis_deja_depose', {
        method: 'POST',
        headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_ip: clientIp })
      })
      .then(function (res) { return res.ok ? res.json() : false; })
      .then(function (deja) {
        return deja === true;
      });
    })
    .catch(function () { return false; });
  }

  // ── Form setup ──
  function setupForm() {
    reviewForm = document.getElementById('review-form');
    if (!reviewForm) return;

    // « Cette adresse a-t-elle déjà laissé un avis ? » coûte une fonction
    // serveur et une lecture à chaque visite de l'accueil, pour une personne
    // sur mille qui touche au formulaire : on ne demande qu'au premier geste
    // dessus (focus ou pointeur), une seule fois.
    var ipDemandee = false;
    var demanderIp = function () {
      if (ipDemandee) return;
      ipDemandee = true;
      checkIp().then(function (alreadySubmitted) {
        if (alreadySubmitted) {
          showAlreadySubmitted();
        }
      });
    };
    reviewForm.addEventListener('focusin', demanderIp);
    reviewForm.addEventListener('pointerdown', demanderIp);

    // Star rating
    var starBtns = document.querySelectorAll('#review-stars .star-btn');
    starBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedRating = parseInt(this.dataset.star);
        starBtns.forEach(function (b) {
          var val = parseInt(b.dataset.star);
          b.querySelector('svg').setAttribute('class', 'w-7 h-7 ' + (val <= selectedRating ? 'star-filled' : 'star-empty'));
        });
      });
      // Hover effect
      btn.addEventListener('mouseenter', function () {
        var hoverVal = parseInt(this.dataset.star);
        starBtns.forEach(function (b) {
          var val = parseInt(b.dataset.star);
          b.querySelector('svg').setAttribute('class', 'w-7 h-7 ' + (val <= hoverVal ? 'star-filled' : 'star-empty'));
        });
      });
    });
    // Reset on mouse leave
    var starsContainer = document.getElementById('review-stars');
    if (starsContainer) {
      starsContainer.addEventListener('mouseleave', function () {
        starBtns.forEach(function (b) {
          var val = parseInt(b.dataset.star);
          b.querySelector('svg').setAttribute('class', 'w-7 h-7 ' + (val <= selectedRating ? 'star-filled' : 'star-empty'));
        });
      });
    }

    // Character counters
    var nameInput = document.getElementById('review-name');
    var commentInput = document.getElementById('review-comment');
    var nameCounter = document.getElementById('review-name-counter');
    var commentCounter = document.getElementById('review-comment-counter');

    if (nameInput && nameCounter) {
      nameInput.addEventListener('input', function () {
        nameCounter.textContent = this.value.length + '/60';
      });
    }
    if (commentInput && commentCounter) {
      commentInput.addEventListener('input', function () {
        commentCounter.textContent = this.value.length + '/200';
      });
    }

    // Submit
    reviewForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var errorEl = document.getElementById('review-error');
      if (errorEl) { errorEl.classList.add('hidden'); errorEl.textContent = ''; }

      var name = nameInput ? nameInput.value.trim() : '';
      var comment = commentInput ? commentInput.value.trim() : '';

      if (!name) {
        showError(t('errorNameRequired'));
        return;
      }
      if (selectedRating === 0) {
        showError(t('errorRatingRequired'));
        return;
      }

      var submitBtn = document.getElementById('review-submit');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = t('sending'); }

      // Re-check IP before submit
      var submitData = {
        author_name: name.substring(0, 60),
        rating: selectedRating,
        is_approved: false
      };
      if (comment) submitData.comment = comment.substring(0, 200);
      if (clientIp) submitData.ip_address = clientIp;
      if (langueAvis(lang)) submitData.lang = langueAvis(lang);

      envoiAvis(SUPABASE_URL + '/rest/v1/reviews', {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Prefer': 'return=minimal'
      }, submitData)
      .then(function (res) {
        if (res.ok || res.status === 201) {
          showSuccess();
        } else { throw new Error('failed'); }
      })
      .catch(function () {
        showError(t('errorGeneric'));
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = t('submit'); }
      });
    });
  }

  // La langue de la page part avec l'avis (colonne lang, 12 octobre 2026) ;
  // sans la colonne en base, ou si la base refuse la langue, l'avis repart
  // sans elle. Meme code que dans
  // quiz-extras.js et quiz-engine-core.js.
  var LANGUES_AVIS = ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja'];
  function langueAvis(l) {
    l = String(l || '').slice(0, 2).toLowerCase();
    return LANGUES_AVIS.indexOf(l) >= 0 ? l : null;
  }
  function envoiAvis(url, entetes, corps) {
    var envoi = function (c) { return fetch(url, { method: 'POST', headers: entetes, body: JSON.stringify(c) }); };
    return envoi(corps).then(function (r) {
      if (r.status !== 400 || !corps.lang) return r;
      return r.clone().json().catch(function () { return null; }).then(function (e) {
        if (!e || (e.code !== 'PGRST204' && !/lang/.test(String(e.message || '')))) return r;
        var sans = {};
        Object.keys(corps).forEach(function (k) { if (k !== 'lang') sans[k] = corps[k]; });
        return envoi(sans);
      });
    });
  }

  function showAlreadySubmitted() {
    var formSection = document.getElementById('review-form-section');
    if (formSection) {
      formSection.innerHTML =
        '<div class="text-center py-8 space-y-3">' +
          '<div class="text-4xl">💜</div>' +
          '<p class="font-medium text-foreground">' + t('alreadySubmitted') + '</p>' +
        '</div>';
    }
  }

  function showSuccess() {
    var formSection = document.getElementById('review-form-section');
    if (formSection) {
      formSection.innerHTML =
        '<div class="text-center py-8 space-y-3">' +
          '<div class="text-4xl">✨</div>' +
          '<p class="font-semibold text-foreground">' + t('thankYou') + '</p>' +
          '<p class="text-sm text-muted-foreground">' + t('pending') + '</p>' +
        '</div>';
    }
  }

  function showError(msg) {
    var errorEl = document.getElementById('review-error');
    if (errorEl) {
      errorEl.textContent = msg;
      errorEl.classList.remove('hidden');
    }
  }

  // ── Init ──
  function init() {
    var section = document.getElementById('avis');
    if (!section) return;

    // Get Supabase config from data attributes
    var configEl = document.getElementById('reviews-config');
    if (configEl) {
      SUPABASE_URL = configEl.dataset.url;
      SUPABASE_KEY = configEl.dataset.key;
    }
    if (!SUPABASE_URL || !SUPABASE_KEY) return;

    reviewsGrid = document.getElementById('reviews-grid');
    reviewFormSection = document.getElementById('review-form-section');

    loadReviews();
    setupForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
