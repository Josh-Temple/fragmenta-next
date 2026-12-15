const summaries = {
  '': '絵の印象は、何で変わる？ 夕日の中の旅人や峡谷の光を動かし、構図・視点・ポーズを学べる図鑑。制作室では自分の案を画像や制作指示にできます。',
  prints: '「空の渡し場」の夕日と旅人、「朝凪の峡谷」の霞。光と遠近の条件を動かし、同じ風景の奥行きがどう変わるかを見比べます。',
  exhibition: '街、岬、カメラ、走る人物を題材に、消失点や水平線、光、姿勢を変える四つの展示。',
  'exhibition/city': '街の消失点を動かして、道の奥行きと人物への視線の集まり方を確かめます。',
  'exhibition/sea': '水平線を上げ下げして、灯台を囲む空と海の広さを比べます。',
  'exhibition/camera': '二眼カメラに当たる光を変えて、レンズとボディの質感の違いを探ります。',
  'exhibition/pose': '走る人を正面や横から眺め、手足の重なりや肩と骨盤の傾きを観察します。',
  composition: '主役をどこに置く？ 三分割法や中央構図など、配置による視線の変化を図版で見比べます。',
  angles: '港の旅人をどこから撮る？ 被写体との距離やカメラの高さを変えて、視点による印象の差を観察します。',
  poses: '日暮れの埠頭に立つ人物の重心や手足の向きを見比べ、自然な立ち姿や動きの描き方を学びます。',
  styles: 'ミニマリズムやスイススタイルなど、色・文字・余白の使い方を作例から探すデザインスタイル図鑑。',
  'styles/compare': 'デザインスタイルの作例を並べ、配色や書体、レイアウトの違いを比べます。',
  ui: 'ボタンの反応、フォームのエラー表示、記事のナビゲーションなど、画面の動きと実装を試せるUIパターン集。',
  make: '印象を選び、構図や視点、光を調整して絵の案を作る制作室。PNGと制作指示を書き出せます。',
  tools: '文字と背景のコントラストを調べたり、日本語の行間や文字間を調整したりできる制作の道具。',
  find: '孤独や迫力といった印象や技法の名前から、構図、視点、ポーズ、デザインスタイル、UIパターンを検索できます。',
  saved: 'このブラウザで保存した図鑑項目や制作案を開く場所です。別の端末とは同期されません。',
  about: '視覚表現の図鑑Fragmentaの使い方、作品と出力コードの利用条件、ブラウザ内の保存、素材のクレジット。',
  compare: '手元の画像をブラウザの中で比較できます。選んだ画像はサイトから外部に送信されません。',
};

const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

export function metadata(url, title, cards) {
  const {origin, pathname} = new URL(url);
  const key = pathname.slice(1,-1);
  const entry = cards.find(c => key === 'entry/'+c.id);
  const desc = entry ? escape(entry.t+'。'+entry.desc) : summaries[key];
  if (!desc) throw Error('Missing description for '+url);
  const image = origin+'/social/'+(key.replaceAll('/','-') || 'home')+'.jpg';
  const tags = {
    description: desc,
    'og:title': title, 'og:url': url, 'og:type':'website', 'og:site_name':'Fragmenta',
    'og:locale':'ja_JP', 'og:description':desc, 'og:image':image, 'og:image:alt':title,
    'og:image:width':1200, 'og:image:height':630, 'og:image:type':'image/jpeg',
    'twitter:card':'summary_large_image', 'twitter:image':image, 'twitter:image:alt':title,
    'twitter:title':title, 'twitter:description':desc,
  };
  const markup = Object.entries(tags).map(([name,value]) =>
    `<meta ${name.startsWith('og:')?'property':'name'}="${name}" content="${value}">`).join('');
  const site = key ? '' : `<script type="application/ld+json">${JSON.stringify({
    '@context':'https://schema.org','@type':'WebSite',name:'Fragmenta',url,inLanguage:'ja'
  })}</script>`;
  return {desc, markup: '<link rel="canonical" href="'+url+'">'+markup+site};
}
