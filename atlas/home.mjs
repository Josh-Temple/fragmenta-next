const scenes = [
  ['prints/#landscape','朝凪の峡谷','霞で奥行きを描く'],
  ['exhibition/city/','終電のあと','街の消失点を探す'],
  ['exhibition/sea/','風待ちの岬','水平線を動かす'],
  ['exhibition/camera/','二つの瞳','質感と光を見る'],
  ['exhibition/pose/','風を切る','走る姿を捉える']
];
const runner = 'width="1280" height="720" srcset="/prints/4-720.webp 720w, /prints/4.webp 1280w" sizes="(max-width:600px) 91vw, min(29vw, 423px)" alt="夕方の高架脇で逆光を横切る赤いシャツの走者"';
export const home = `<div class="front">
<a class="crossing" href="/prints/">
<picture><source media="(max-width:600px)" srcset="/prints/portrait.webp"><img fetchpriority="high" src="/prints/city.webp" alt="夕日の架線の下、階段の手前に立つ赤い旅人"></picture>
<div><small>光と遠近　／　01</small><h1>空の渡し場</h1><span>光と視点を動かす　↗</span></div></a>
<div class="overture"><h2>絵の印象は、<wbr>何で変わる？</h2><p>視点をずらす。光の向きを変える。<br>作品を動かして、絵づくりの工夫を見つけよう。</p>
<div class="journeys"><a href="/find/">印象から探す</a><a href="#start">自分でつくる</a><a href="/tools/">道具を使う</a><a hidden id="resumeStudio" href="/make/">制作室の続きを開く →</a></div><script defer src="/resume.js"></script></div>
<div class="sceneList">${scenes.map(([path,title,lesson],i)=>`<a href="/${path}"><img loading="lazy" src="/prints/${i?i:'landscape'}.webp" ${i===4?runner:'alt=""'}><b>${title}</b><small>${lesson}　↗</small></a>`).join('')}</div>
<div class="overture"><h2>表現の図鑑</h2><a href="/find/">図鑑を検索　↗</a></div>
<div class="directory">${[['composition','構図','舟の余白を埋めてみる'],['angles','視点','どこから見る？'],['poses','ポーズ','どう動く？'],['styles','デザインスタイル','ポスターと乗船券を比べる'],['ui','UIパターン','失敗から戻る6つの課題']].map(([path,title,detail])=>`<a href="/${path}/"><small>${detail}</small>${title}　↗</a>`).join('')}</div>
<section class="workbench" id="start">
<div><h2><a href="/make/">制作室へ　→</a></h2>同じ港の旅人も、構図と視点でこの違い。<br>作例を選んで調整し、PNGと制作指示を持ち帰れます。</div>
<a href="/make/?scene=harbor&amp;c=C-014&amp;a=A-016&amp;p=P-001&amp;finish=wabi-sabi"><img loading="lazy" width="360" height="240" src="/prints/harbor0.webp" alt="港の片隅に小さく立つ旅人">静けさから始める ↗</a>
<a href="/make/?scene=harbor&amp;c=C-002&amp;a=A-008&amp;p=P-003&amp;finish=brutalism"><img loading="lazy" width="360" height="240" src="/prints/harbor2.webp" alt="港に立つ旅人を足元から見上げる">迫力から始める ↗</a>
</section>
<div class="directory"><a href="/compare/">画像比較 ↗</a><a href="/entry/tool-color-contrast/">配色とコントラスト ↗</a><a href="/entry/tool-japanese-typography/">日本語組版 ↗</a><a href="/saved/">保存した制作案 ↗</a></div>
</div>`;
