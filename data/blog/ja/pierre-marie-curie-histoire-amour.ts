import type { BlogArticleData } from '@/types/blog';
import { AUTHORS } from '@/data/blog/authors';

const article: BlogArticleData = {
  slug: 'curie-fusai',
  title: `キュリー夫妻の恋の物語。自転車の新婚旅行から、亡き夫にあてた日記まで`,
  metaTitle: `キュリー夫人と夫ピエール｜出会いから結婚、突然の別れまで`,
  metaDescription: `キュリー夫人の夫は、物理学者のピエール・キュリー。1894年にパリで出会い、翌年、白いドレスも指輪もない結婚式を挙げました。新婚旅行は自転車、ふたりでラジウムを発見し、1906年の事故で突然の別れ。そのあとの日記まで、ふたりの物語。`,
  featuredImage: '/blog/pierre-marie-curie-histoire-amour.webp',
  featuredImageAlt: `実験室の装置の前に立つピエールと、座っているマリー。左には同僚の姿`,
  publishedAt: '2026-10-23T08:10:00+02:00',
  author: AUTHORS['thomas'],
  excerpt: `ピエールが事故で亡くなったあと、マリー・キュリーは夫に語りかける日記をつけていました。1894年の出会いから、パンテオンにふたりで眠るまでの物語です。`,
  introduction: `<p>キュリー夫人といえば、ノーベル賞を2度受けた科学者です。けれど、夫のピエール・キュリーと<strong>10年あまりの恋</strong>をしていたことは、意外と知られていません。その恋は1906年、雨のパリで、突然終わりました。</p>
<p>ふたりは恋人であり、研究でもパートナーでした。そしてピエールが亡くなったあと、マリーは夫に語りかけるように、日記を書きはじめます。</p>`,
  quickSummary: [
    `マリー（本名マリア・スクウォドフスカ）とピエール・キュリーは1894年にパリで出会い、1895年7月26日に結婚した`,
    `白いドレスも指輪もない結婚式。新婚旅行は、結婚祝いで買った自転車でフランスをめぐった`,
    `1898年、ふたりでポロニウムとラジウムを発見。1903年、ノーベル物理学賞をそろって受けた`,
    `夫ピエールの死因は事故。1906年4月19日、雨のなかで荷馬車にひかれた。マリーは亡き夫にあてて日記をつけはじめる`,
    `1995年、ふたりの遺骨はそろってパリのパンテオンに移された`,
  ],
  sections: [
    {
      id: 'deai',
      title: `キュリー夫妻の出会い`,
      content: `<p>キュリー夫人こと、マリー・キュリーは、1867年11月7日、ポーランドのワルシャワで生まれました。本名はマリア・スクウォドフスカ。1891年の秋、24歳でパリに出て、ソルボンヌで学びはじめます。</p>
<p>1894年の春、マリーは鋼鉄の磁気を調べる研究のために、実験のできる場所を探していました。そのことを知り合いのポーランド人の物理学者に話すと、紹介されたのがピエール・キュリーです。パリ市立の工業物理化学学校で実験室の責任者をしていた、8歳年上の物理学者でした。</p>
<p>1894年のあいだ、ピエールはマリーに何通も手紙を書き、パリで博士号をめざすよう説得します。</p>
<blockquote><p>「夢に心を奪われたまま、いっしょに人生を歩んでいけたら。あなたの祖国のための夢、私たちの人類のための夢、私たちの科学のための夢」<br><small>ピエール・キュリーからマリーへ、1894年の手紙</small></p></blockquote>
<p>マリーはパリで研究を続けることを選び、翌年の夏、ふたりは結婚します。</p>`,
    },
    {
      id: 'kekkon',
      title: `結婚はいつ？白いドレスも指輪もない結婚式`,
      content: `<p>ふたりが結婚したのは、1895年7月26日のことです。パリの近くの町ソーで、役所での簡素な式を挙げました。教会での式はなく、指輪の交換もありません。どちらも、宗教的な式を望まなかったのです。</p>
<p>ウエディングドレスも着ませんでした。マリーが選んだのは紺色の服で、そのあと何年も、実験室での作業着として着ています。</p>
<p>ふたりの考え方がそのまま出た、<a href="/ja/kekkonshiki-shindan/">ふたりらしい結婚式</a>でした。</p>
<figure class="blog-portrait"><img src="/blog/pierre-marie-curie-1895.webp" alt="1895年のピエールとマリー。並んで立ち、マリーがピエールの腕をとっている" width="620" height="826" loading="lazy"><figcaption>結婚した1895年のピエールとマリー。</figcaption></figure>
<aside class="blog-tip-box"><p class="blog-tip-box-title">🚲 新婚旅行は自転車で</p><p>結婚祝いで、ふたりは自転車を買いました。新婚旅行は、その自転車でフランスをめぐる旅です。</p></aside>`,
    },
    {
      id: 'radium',
      title: `ふたりで見つけたポロニウムとラジウム`,
      content: `<p>1896年のはじめ、フランスの物理学者アンリ・ベクレルが、ウランの化合物から目に見えない放射線が出ていることを報告します。マリーは、博士号のための研究にこのテーマを選びました。</p>
<p>鉱石を調べていくと、ピッチブレンドとチャルコライトという2つのウラン鉱石が、純粋なウランよりもずっと強い放射線を出していることがわかりました。ウランのほかに、何かが入っているはずです。</p>
<p>ピエールは、自分の結晶の研究を<strong>わきに置いて</strong>、マリーの研究に加わります。1898年7月、ふたりは新しい元素を見つけたと発表し、マリーの祖国ポーランドにちなんで「ポロニウム」と名づけました。同じ年の12月には、もうひとつの元素「ラジウム」を発表します。</p>
<div class="blog-chiffres">
<p class="blog-chiffres-titre">キュリー夫妻を数字で見ると</p>
<ul class="blog-chiffres-grille">
<li><span class="blog-chiffres-nombre">約11年</span>ふたりが結婚していた年月</li>
<li><span class="blog-chiffres-nombre">2つ</span>1898年にふたりで見つけた元素</li>
<li><span class="blog-chiffres-nombre">5つ</span>キュリー家の人が受けたノーベル賞</li>
<li><span class="blog-chiffres-nombre">1903年</span>マリーが女性で初めてノーベル賞を受けた年</li>
</ul>
</div>
<p>1897年9月には、長女のイレーヌが生まれていました。ふたりが研究を続けたのは、学校の中庭の向こうにある、使われなくなった小屋です。もとは医学校の解剖室で、雨風もろくに防げない建物でした。</p>`,
    },
    {
      id: 'nobel',
      title: `1903年のノーベル賞と、妻を対等に見ていたピエール`,
      content: `<p>1903年、フランスの科学アカデミーは、ノーベル物理学賞の候補として、アンリ・ベクレルとピエール・キュリーを推薦しました。推薦された候補に、<strong>マリーの名前はありませんでした</strong>。</p>
<p>スウェーデンのミッタク＝レフラーから手紙を受けとったピエールは、返事にこう書きます。「キュリー夫人といっしょに考えていただきたいと、強く願っています」。その年の12月、ベクレルとキュリー夫妻の3人がノーベル物理学賞を受け、マリーは女性で初めてのノーベル賞受賞者になりました。</p>
<p>女性の科学者が、夫の助手のように見られがちだった時代のことです。ピエールは、<a href="/ja/kenzen-na-renai-shindan/">妻を対等な相手として</a>見ていました。</p>`,
    },
    {
      id: 'shiin',
      title: `夫ピエールの死因：1906年4月19日の事故`,
      content: `<p>1906年4月19日の木曜日、パリは激しい雨でした。ピエールは傘を手に出かけ、ドーフィーヌ通りを急いで渡ろうとしたところで、<strong>軍服を積んだ荷馬車</strong>にひかれます。荷馬車の重さは、およそ6トンありました。即死でした。46歳でした。</p>
<p>残されたマリーは38歳で、長女のイレーヌは8歳、次女のエーヴはまだ1歳でした。</p>`,
    },
    {
      id: 'nikki',
      title: `亡き夫にあてた日記`,
      content: `<p>ピエールが亡くなって11日後、マリーは日記をつけはじめます。亡き夫に語りかけるように書かれた日記です。</p>
<p>そこには、ピエールの棺に自分の写真を1枚入れたことが書かれています。「あなたが伴侶に選んだ人の写真でした」。5月13日には、大学がマリーに、ピエールのポストを引き継ぐよう申し出ました。</p>
<aside class="blog-tip-box"><p class="blog-tip-box-title">💡 ソルボンヌで初めての女性教授</p><p>1906年11月5日、マリーはソルボンヌで最初の講義をします。教室は満員でした。夫を亡くしたばかりの、女性で初めてのソルボンヌの教授がどんな講義をするのか、見に来た人も大勢いたのです。けれど彼女は、夫をたたえる言葉を述べることもなく、<strong>この10年の物理学の進歩について、淡々と講義をしました</strong>。</p></aside>`,
    },
    {
      id: 'pantheon',
      title: `キュリー夫人の死因と、パンテオンにふたりで眠るまで`,
      content: `<p>1911年、マリーは2度目のノーベル賞を、今度はひとりで受けます。化学賞でした。</p>
<p>マリーが亡くなったのは、1934年7月4日のことです。診断は、再生不良性の悪性貧血でした。療養所の所長は、長いあいだ放射線を浴びつづけたことで骨髄が傷ついていたのだろう、と述べています。</p>
<p>マリーは7月6日、ピエールとその両親が眠るソーの墓地に埋葬されました。そして1995年、ふたりの遺骨はそろってパリのパンテオンに移されます。マリーは、<strong>自分自身の功績によってパンテオンに眠る、初めての女性</strong>になりました。</p>`,
    },
    {
      id: 'musume',
      title: `ふたりの娘、イレーヌとエーヴ`,
      content: `<p>長女のイレーヌも、両親と同じ道を進みました。夫のフレデリック・ジョリオとともに、1935年のノーベル化学賞を受けています。ここにも、科学者の夫婦がいたのです！</p>
<p>次女のエーヴは、母の生涯を伝記にまとめました。日本語でも『キュリー夫人伝』（河野万里子訳、白水社）として読むことができます。2019年のイギリス映画『キュリー夫人 天才科学者の愛と情熱』（日本公開は2022年）でも、ピエールとマリーの物語が描かれています。</p>
<aside class="blog-tip-box"><p class="blog-tip-box-title">💌 いまの私たちなら</p><p>新しい元素を見つける必要はありません。同じことに夢中になれる<a href="/ja/ishin-denshin-game/">ふたりの共通点</a>がひとつあれば、カップルには、自分たちだけの場所ができます。</p></aside>
<a href="/ja/blog/marie-antoinette-fersen/" class="blog-read-also"><span class="blog-read-also-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span><span class="blog-read-also-content"><span class="blog-read-also-label">あわせて読みたい</span><span class="blog-read-also-title">マリー・アントワネットとフェルゼン｜黒塗りの手紙の内容</span></span><svg class="blog-read-also-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></a><a href="/ja/blog/juliette-drouet-victor-hugo/" class="blog-read-also"><span class="blog-read-also-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span><span class="blog-read-also-content"><span class="blog-read-also-label">あわせて読みたい</span><span class="blog-read-also-title">ヴィクトル・ユゴーとジュリエット・ドルーエ｜2万通の手紙</span></span><svg class="blog-read-also-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></a>
<p class="blog-sources">出典：アメリカ物理学協会（AIP）のオンライン展示「<a href="https://history.aip.org/exhibits/curie/" rel="noopener">Marie Curie and the Science of Radioactivity</a>」。結婚式の場所、パンテオン、事故の起きた通り、伝記の翻訳と映画については、フランス語版ウィキペディア「<a href="https://fr.wikipedia.org/wiki/Marie_Curie" rel="noopener">Marie Curie</a>」と日本語版「マリ・キュリー」「ピエール・キュリー」「エーヴ・キュリー」「キュリー夫人 天才科学者の愛と情熱」による。</p>
<p class="blog-sources">画像：実験室のピエールとマリー（写真、Wellcome Collection、CC BY 4.0、トリミング）。1895年のピエールとマリー（写真、パブリックドメイン）。</p>`,
    },
  ],
};

export default article;
