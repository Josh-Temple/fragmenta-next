const scenes = [
  ['prints/#landscape','朝凪の峡谷','霞で奥行きを描く'],
  ['exhibition/city/','終電のあと','街の消失点を探す'],
  ['exhibition/sea/','風待ちの岬','水平線を動かす'],
  ['exhibition/camera/','二つの瞳','質感と光を見る'],
  ['exhibition/pose/','風を切る','走る姿を捉える']
];
export const home = `<div class="front">
<a class="crossing" href="/prints/">
<picture><source media="(max-width:600px)" srcset="/prints/portrait.webp"><img fetchpriority="high" src="/prints/city.webp" alt="夕日の架線の下、階段の手前に立つ赤い旅人"></picture>
<div><small>光と遠近　／　01</small><h1>空の渡し場</h1><span>光と視点を動かす　↗</span></div></a>
<div class="overture"><h2>絵の印象は、<wbr>何で変わる？</h2><p>視点をずらす。光の向きを変える。<br>作品を動かして、絵づくりの工夫を見つけよう。</p></div>
<div class="sceneList">${scenes.map(([path,title,lesson],i)=>`<a href="/${path}"><img loading="lazy" src="/prints/${i?i:'landscape'}.webp" alt=""><b>${title}</b><small>${lesson}　↗</small></a>`).join('')}</div>
<div class="overture"><h2>表現の図鑑</h2><a href="/find/">図鑑を検索　↗</a></div>
<div class="directory">${[['composition','構図','どこに置く？'],['angles','視点','どこから見る？'],['poses','ポーズ','どう動く？'],['styles','デザインスタイル','色と書体'],['ui','UIパターン','操作と反応']].map(([path,title,detail])=>`<a href="/${path}/"><small>${detail}</small>${title}　↗</a>`).join('')}</div>
<a class="workbench" href="/make/"><h2>制作室へ　→</h2>思い描く印象から構図を選び、絵と制作指示を持ち帰る。</a>
<div class="directory"><a href="/compare/">画像比較 ↗</a><a href="/entry/tool-color-contrast/">配色とコントラスト ↗</a><a href="/entry/tool-japanese-typography/">日本語組版 ↗</a><a href="/saved/">保存した制作案 ↗</a></div>
</div>`;
