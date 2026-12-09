// Les noms et les titres du rapport, en japonais (9 décembre 2026). Les
// signes sont écrits comme sur les pages japonaises du site (おひつじ座),
// un prénom prend toujours « さん », et les textes n'ont ni pronoms à
// accorder ni espaces entre les mots : on n'y écrit que {{p}}, {{x}}, {{y}}
// et les valeurs du ciel.
export default {
  signes: {
    belier: { nom: 'おひつじ座', en: 'おひつじ座' },
    taureau: { nom: 'おうし座', en: 'おうし座' },
    gemeaux: { nom: 'ふたご座', en: 'ふたご座' },
    cancer: { nom: 'かに座', en: 'かに座' },
    lion: { nom: 'しし座', en: 'しし座' },
    vierge: { nom: 'おとめ座', en: 'おとめ座' },
    balance: { nom: 'てんびん座', en: 'てんびん座' },
    scorpion: { nom: 'さそり座', en: 'さそり座' },
    sagittaire: { nom: 'いて座', en: 'いて座' },
    capricorne: { nom: 'やぎ座', en: 'やぎ座' },
    verseau: { nom: 'みずがめ座', en: 'みずがめ座' },
    poissons: { nom: 'うお座', en: 'うお座' },
  },
  // `le` suit un prénom (« 美咲さんの金星 ») : le nom seul.
  planetes: {
    soleil: { nom: '太陽', le: '太陽', Le: '太陽', il: '太陽' },
    lune: { nom: '月', le: '月', Le: '月', il: '月' },
    mercure: { nom: '水星', le: '水星', Le: '水星', il: '水星' },
    venus: { nom: '金星', le: '金星', Le: '金星', il: '金星' },
    mars: { nom: '火星', le: '火星', Le: '火星', il: '火星' },
  },
  aspects: {
    conjonction: { nom: 'コンジャンクション' },
    sextile: { nom: 'セクスタイル' },
    carre: { nom: 'スクエア' },
    trigone: { nom: 'トライン' },
    opposition: { nom: 'オポジション' },
  },
  relations: {
    meme: '同じエレメント',
    allie: '助け合うエレメント',
    contraste: 'ぶつかるエレメント',
  },
  ui: {
    titrePersonne: '{{p}}さんの{{planete}}：{{en}}',
    doute: '{{p}}さんが生まれた日に、{{Planete}}の星座が変わっています。生まれた時刻がわからないので、正午の位置の{{ici}}で読んでいます。朝早くか夜遅くに生まれた場合は、{{en}}だった可能性もあります。',
    doutePlus: '{{planete}}が{{en}}だった場合',
    lienAspect: '{{planetes}}',
    lienRelation: '{{planetes}}',
    croiseAspect: '{{x}}さんの{{P1}}と{{y}}さんの{{p2}}',
    croiseRelation: '{{x}}さんの{{P1}}と{{y}}さんの{{p2}}',
    atoutMeme: '{{planetes}}',
    atoutCroise: '{{x}}さんの{{P1}}と{{y}}さんの{{p2}}',
    chapitres: {
      soleil: {
        titre: 'あなたの根っこにあるもの',
        intro: '占星術では、太陽はその人の根っこにあるものと、自分らしくいるために必要なものを表します。雑誌の星占いでおなじみの、いわゆる「星座」がこれです。カップルにとっては、それぞれがふたりの関係に持ちこむものと、相手にわかってほしいことを教えてくれます。',
        vos: 'ふたりの太陽',
      },
      lune: {
        titre: '気持ちの動き',
        intro: '月は気持ちの動きを表します。何に安心し、何に傷つき、いやなことがあった日にどう反応するか。月は2日半ごとに星座を移るので、同じ月に生まれたふたりでも、月星座が同じになることはめったにありません。カップルにとっては、相手をどうなぐさめればいいかを教えてくれる天体です。',
        vos: 'ふたりの月',
      },
      venus: {
        titre: '愛し方',
        intro: '金星は愛し方を表します。どんな人にひかれるか、愛情をどう表すか、相手に何を求めるか。「ちっとも好きって伝えてくれない」とすれ違うとき、じつはふたりの金星が、ちがう言葉で愛情を話していることがよくあります。',
        vos: 'ふたりの金星',
      },
      mars: {
        titre: '情熱とケンカのしかた',
        intro: '火星は情熱とエネルギー、そして怒りを表します。どうやって一歩をふみ出すか、何にひかれるか、どんなふうにケンカするか。火星どうしの相性がいいカップルは、ケンカが少なく、仲直りも早いことが多いものです。',
        vos: 'ふたりの火星',
      },
      mercure: {
        titre: '話し方',
        intro: '水星は考え方と話し方を表します。問題を話し合うとき、メッセージを送るとき、相手の話を聞くとき。ケンカの多くは、何を言ったかよりも、どう言ったかから始まります。水星が教えてくれるのは、その「どう言うか」のほうです。',
        vos: 'ふたりの水星',
      },
      liens: {
        titre: 'ふたりをつなぐもの',
        intro: 'ここでは、ふたりのホロスコープを重ねて、ひとりの天体ともうひとりの天体を向かい合わせます。カップルを見るとき、占星術師がまず確かめるところです。ひかれ合う気持ちもやさしさも、こすれ合うところも、ここにあらわれます。',
      },
    },
    fin: [
      'これが、ふたりの星空です。忘れないでほしいのは、これが楽しむための読みものだということ。占星術は何も予言しませんし、ふたりがうまくいくかどうかを決める天体もありません。',
      'このレポートは、何よりふたりで話すためのものです。思わず笑ってしまったところ、ちょっと引っかかったところを、読み返してみてください。話し合いたいことは、たいていそこにあります。',
    ],
  },
};
