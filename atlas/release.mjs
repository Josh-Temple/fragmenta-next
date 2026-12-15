import {readFileSync,writeFileSync,copyFileSync,mkdirSync,readdirSync,existsSync,renameSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const out='../dist/', origin='https://fragmenta-next.pages.dev';
if(existsSync(out))renameSync(out,'../.previous-dist-'+Date.now());
execFileSync(process.execPath,['build.mjs'],{stdio:'inherit',env:{...process.env,RELEASE_OUT:''}});
const read=p=>readFileSync(p,'utf8'), save=(p,data)=>writeFileSync(out+p,data);
mkdirSync(out+'prints');
for(const name of ['city.webp','landscape.webp','city.wasm','landscape.wasm','print.js','WASM-NOTICES.txt'])
  copyFileSync('07g1/'+name,out+'prints/'+name);
for(const name of readdirSync('covers'))copyFileSync('covers/'+name,out+'prints/'+name);
save('prints/index.html',read('07g1/index.html')
.replace('光と重さ','空の渡し場・朝凪の峡谷')
.replace(/<strong>Fragmenta.*<\/small>/,'<a href="/"><strong>Fragmenta</strong></a><small>光と遠近</small>')
.replace('<a href="body.html">03　人体 ↗</a>','<a href="/exhibition/">次の展示 ↗</a>')
.replace(/<footer>[\s\S]*?<\/footer>/,'<footer><a href="/">展示一覧</a><a href="/composition/">構図の図鑑</a><a href="/about/">利用条件</a></footer>'));
save('prints/gallery.js',read('07g1/gallery.js').replace(/  const base=[\s\S]*?  sync\(\);/,'  sync();'));
save('favicon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#183631" d="M0 1H31L19 12H0ZM0 15H17L0 31Z"/><circle cx="25" cy="23" r="6" fill="#c43b20"/></svg>');
const fonts=readdirSync(out+'styles/fonts').filter(n=>n.endsWith('.txt')).map(n=>`<a href="/styles/fonts/${n}">${n.split('-LICENSE')[0]}</a>`).join(' ・ ');
mkdirSync(out+'about');
save('about/index.html',read(out+'index.html').replace('視覚表現の図鑑 ｜','このサイトについて ｜').replace(/<main[^>]*>[\s\S]*?<\/main>/,`<main id="main" tabindex="-1"><article class="reader"><h1>Fragmentaについて</h1>
<p>絵や画面を動かして、印象が変わる理由を探る視覚表現の図鑑です。<a href="/prints/">光と遠近の展示</a>から始めて、<a href="/make/">制作室</a>で自分の案を試せます。制作室では題材を簡略化して描きます。展示と同じ絵や設定を再現する機能はありません。</p>
<h2 id="terms">利用条件と著作権</h2>
<p>作品、図版、文章、コードの権利は各権利者に帰属します。保存やコピーができても、転載・再配布の許諾を意味しません。法令や個別のライセンスで認められた範囲を超える利用は、事前に権利者へご確認ください。</p>
<p>UIパターンの出力コードには各作例の利用条件が適用されます。MITと明記された対象を利用する際は、著作権表示と許諾文を保持してください。周囲の解説や図版には適用されません。</p>
<p>制作指示は構想の出発点です。結果や権利処理を保証しません。外部の制作サービスに貼り付ける前に、入力内容に機密情報がないか、利用条件に沿うかをご確認ください。</p>
<h2 id="privacy">プライバシーと保存</h2>
<p>画像比較は端末のブラウザ内で行います。選んだ画像や制作メモをサイトが外部へ送信することはありません。保存した項目と制作案はこのブラウザのサイトデータに残ります。別端末には同期されず、サイトデータの消去やプライベート閲覧の終了で失われることがあります。</p>
<p>ページや素材はCloudflare Pagesから配信し、IPアドレスや検索語を含むリクエストURLが配信元に届く場合があります。URLを共有するときは検索条件や作品の設定にご注意ください。独自のアクセス解析や広告用トラッキングは導入していません。</p>
<h2>素材とクレジット</h2><p>展示はFragmentaのオリジナル作品です。<a href="/prints/WASM-NOTICES.txt">描画に使用したライブラリの表示</a></p>
<p>欧文書体はFontsource経由で取得したSIL Open Font Licenseのフォントを自サイトから配信しています。各書体の権利表示と許諾文をご覧ください。</p><p>${fonts}</p></article></main>`));
import {metadata} from './seo.mjs';
const cards=JSON.parse(read(out+'catalog.json')).cards;
copyFileSync('share.js',out+'share.js');
const linkBar = `<div data-public-link style="padding:12px 0;font-size:14px;line-height:1.65">
<button type="button" hidden style="color:inherit;background:transparent;min-height:44px;font:inherit;border:0;text-decoration:underline;text-underline-offset:4px;cursor:pointer"></button>
<span role="status"></span><textarea aria-label="共有URL" hidden readonly style="width:100%"></textarea></div><script type="module" src="/share.js"></script>`;
const urls=[];
const works={city:'終電のあと',sea:'風待ちの岬',camera:'二つの瞳',pose:'風を切る'};
for(const path of readdirSync(out,{recursive:true}).filter(p=>p.endsWith('.html'))){
  const url=origin+'/'+path.replace(/index.html$/,'');
  const error=path==='404.html', work=works[path.split('/')[1]];
  let html=read(out+path).replace('<meta name="robots" content="noindex">','').replace('<link rel="icon" href="data:,">','').replace('<footer><a href="/">Fragmenta　／　視覚表現の図鑑</a>','<footer><a href="/about/">Fragmentaについて・利用条件</a>');
  if(['index.html','about/index.html','404.html'].includes(path))
    html=html.replace('<script type="module" src="/atlas.js"></script>','').replace('<link rel="stylesheet" href="/styles/gallery.css">','');
  if(work)html=html.replace('光の距離 ｜',work+' ｜');
  if(path.startsWith('entry/') || path==='find/index.html')
    html=html.replace('</main>',linkBar+'</main>');
  if(path.startsWith('exhibition/') || path==='prints/index.html')
    html=html.replace('</html>',linkBar+'</html>');
  const title=html.match(/<title>(.*?)<\/title>/s)?.[1];
  if(!title)throw Error(path);
  const {desc,markup}=error ? {markup:'<meta name="robots" content="noindex">'} : metadata(url,title,cards);
  html=html.replace('<h1></h1>',()=>'<h1>'+title.split(' ｜')[0]+'</h1>')
    .replace('<p id="lesson"></p>',()=>'<p id="lesson">'+desc+'</p>');
  const meta=markup;
  save(path,html.replace('</title>',()=>'</title><link rel="icon" href="/favicon.svg">'+meta));
  if(!error)urls.push(url);
}
save('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
save('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.sort().map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'</urlset>');
save('_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Cache-Control: public, max-age=0, must-revalidate\n');
execFileSync('python3',['social.py'],{stdio:'inherit'});
