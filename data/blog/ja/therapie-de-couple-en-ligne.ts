import type { BlogArticleData } from '@/types/blog';
import { AUTHORS } from '@/data/blog/authors';

const article: BlogArticleData = {
  slug: 'fufu-counseling-online',
  title: `オンライン夫婦カウンセリングの選び方。研究でわかっている効果と、申し込む前に確かめたいこと`,
  metaTitle: `夫婦カウンセリングはオンラインでも効果がある？選び方と注意点`,
  metaDescription: `オンラインの夫婦カウンセリングは、カウンセラーが画面の向こうにいる、ふつうのカウンセリングです。研究でわかっている効果、向いているカップル、申し込む前に確かめたいこと、画面ごしでうまく話すための準備まで。`,
  featuredImage: '/blog/therapie-de-couple-en-ligne.webp',
  featuredImageAlt: `ハートが映ったノートパソコンの前に立つふたり`,
  publishedAt: '2026-12-09T08:30:00+01:00',
  author: AUTHORS['thomas'],
  excerpt: `画面ごしの夫婦カウンセリングにも、効果を確かめた研究があります。ただ、相談先の選び方と部屋の準備で、面談の質は大きく変わります。`,
  introduction: `<p>オンラインの夫婦カウンセリングは、カウンセラーが画面の向こうにいる、ふつうのカウンセリングです。家から受けられるので、移動の時間がかからず、子どもを預ける先を探す必要もありません。ネットで受けるプログラムには、効果を確かめた研究もあります。</p>
<p>研究でわかっていること、オンラインが向いているカップル、申し込む前に確かめたいこと、画面ごしでうまく話すための準備を見ていきます。</p>`,
  quickSummary: [
    `オンラインの面談は、ふたりで同じ画面の前に座るか、それぞれの画面から入って受ける`,
    `アメリカで2016年に発表された研究では、ネットで受けるプログラムを試した300組の満足度が、待っていたカップルよりはっきり上がった`,
    `2020年の研究でも、収入の少ない742組で関係がよくなった。ただし、半年後の別れは減らなかった`,
    `遠くに住むカップル、子どもが小さい家庭、面談の部屋に行くのが苦手な人には、オンラインが始めやすい`,
    `申し込む前に、カウンセラーの資格、1回の料金と時間、解約の条件を確かめる`,
  ],
  sections: [
    {
      id: 'koka',
      title: `オンラインの夫婦カウンセリングに効果はある？`,
      content: `<p>オンラインの効果は、ネットで受けるプログラムで調べられています。よく知られているのが、アメリカの「OurRelationship」というプログラムで、カップルがネット上で8時間ほどの課題に取り組み、スタッフとの15分の電話を4回受けます。</p>
<p>2016年に発表された研究では、300組のカップルを、すぐにこのプログラムを始めるグループと、2か月待つグループに、くじ引きのように分けました。プログラムを受けたカップルは、待っていたカップルより、関係への満足度がはっきり上がっていました。落ちこみや不安といった、ひとりひとりの状態もよくなっていました。</p>
<p>2020年には、収入の少ない742組のカップルで、このプログラムともうひとつのプログラム（ePREP）が試されました。ここでも、関係への満足度や話し合いのときの対立など、調べた5つの面すべてで関係がよくなり、その効果は、終わってから4か月続いていました。ただし、半年後に別れたカップルの割合は、プログラムを受けても減っていません。万能ではないのです。</p>
<p>どちらもアメリカの英語のプログラムで、日本のカウンセリングを直接調べたものではありません。それでも、画面ごしでもふたりの関係に取り組めることを示しています。</p>`,
    },
    {
      id: 'mukuhito',
      title: `オンラインが向いているカップル`,
      content: `<ul>
<li><strong>近くに相談先がないカップル：</strong>夫婦の相談を受けるカウンセラーが、車で1時間先にしかいないなら、オンラインで状況が変わります。</li>
<li><strong>遠距離のカップル：</strong>別々の町で、それぞれの画面から入れば、ふたりそろって相談できます。<a href="/ja/enkyori-renai-shindan/">離れて暮らすふたり</a>には、ほかに方法がないこともあります。</li>
<li><strong>小さい子どもがいる家庭：</strong>預け先を探さなくてすみ、子どもが寝たあとに面談を入れられます。</li>
<li><strong>面談の部屋が苦手な人：</strong>家から話すほうが、気が楽だという人もいます。<a href="/ja/blog/fufu-counseling-kyohi/">パートナーがカウンセリングを嫌がる</a>とき、オンラインが歩み寄りになることもあります。</li>
<li><strong>予算が限られているカップル：</strong>交通費がかからず、住んでいる町の外の相談先も選べるので、<a href="/ja/blog/fufu-counseling-ryokin/">料金</a>をくらべて選びやすくなります。</li>
</ul>`,
    },
    {
      id: 'chui',
      title: `申し込む前に確かめたいこと`,
      content: `<p>オンラインで相談を受けるところはたくさんあり、どこも同じではありません。申し込む前に、次の4つを見てください。</p>
<ul>
<li><strong>カウンセラーは誰か：</strong>公認心理師などの資格や、夫婦の相談の経験が書かれているか。「恋愛コーチ」「関係の専門家」とだけあって、どんな経歴かわからないなら、ほかを探しましょう。</li>
<li><strong>実際の料金：</strong>「月○円から」という表示は、1回の料金ではなく、月額の料金のことがあります。人と話す1時間の面談に、実際いくらかかるのかを計算してください。</li>
<li><strong>解約の条件：</strong>止めるまで毎月引き落とされ、やめ方がわかりにくい月額制もあります。払う前に、この部分を読んでおきましょう。</li>
<li><strong>1回の時間：</strong>チャットで20分やりとりするのは、夫婦カウンセリングとはちがいます。ふたりそろって、まとまった時間、その場で話せる形を選んでください。たとえばFPICの夫婦そろっての面談は、90分か120分です。</li>
</ul>
<p>いちばん簡単なのは、プラットフォームを探すより、オンラインの面談も受けている夫婦カウンセラーを探すことかもしれません。資格も料金もわかり、問い合わせ先もはっきりしています。</p>`,
    },
    {
      id: 'junbi',
      title: `画面ごしでうまく話すための準備`,
      content: `<p>中身は同じでも、場の作り方はちがいます。次のような準備で、面談の質がずいぶん変わります。</p>
<ul>
<li><strong>ドアを閉めた部屋で：</strong>子どもが近くにいない、スマホの通知も切った部屋で受けます。片方がメッセージに返信しているあいだにもう片方が話す面談や、末っ子がパジャマで後ろを通る面談では、うまくいきません。ちゃんとした予約として扱いましょう。</li>
<li><strong>向かい合わず、並んで：</strong>同じ画面から入るなら、同じソファに、カウンセラーからふたりの顔が見える近さで座ります。話すときはカメラではなく、相手の顔を見てください。</li>
<li><strong>安定した通信：</strong>ばかばかしく聞こえますが、片方がやっとむずかしいことを口にした瞬間に通信が切れると、すべてが台無しになりかねません。</li>
<li><strong>終わったあとの10分：</strong>面談の部屋に通うなら、帰り道で気持ちを落ち着かせられます。オンラインでは、パソコンを閉じたら、もう台所です！外を少し歩くか、5分だけ座ったままでいてから、ふだんの生活に戻りましょう。</li>
</ul>
<p class="blog-sources">出典：Doss、Cicila、Georgia、Roddy「<a href="https://doi.org/10.1037/ccp0000063" rel="noopener">A randomized controlled trial of the web-based OurRelationship program: Effects on relationship and individual functioning</a>」、Journal of Consulting and Clinical Psychology、2016年。Doss、Knopp、Roddyほか「<a href="https://doi.org/10.1037/ccp0000479" rel="noopener">Online programs improve relationship functioning for distressed low-income couples: Results from a nationwide randomized controlled trial</a>」、Journal of Consulting and Clinical Psychology、2020年。</p>
<a href="/ja/blog/fufu-counseling-towa/" class="blog-read-also"><span class="blog-read-also-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span><span class="blog-read-also-content"><span class="blog-read-also-label">あわせて読みたい</span><span class="blog-read-also-title">夫婦カウンセリングとは？効果、料金、受けるタイミング</span></span><svg class="blog-read-also-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></a>`,
    },
  ],
};

export default article;
