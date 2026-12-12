# URLと配布境界

基点 https://fragmenta-6ke.pages.dev 。routes.json にサイトマップ354件の正規URL・見出し・alternate・本文内リンク、noindex 2件、転送規則209行を格納。http.json に検査した具体パス、期待値、実応答、Location を収録。

- トップ、/guide、/licenses、/prompt-builder の4件。/search とエラー用 /404 は索引外。/404 自体の直接表示はローカル200、無効項目は404。
- /composition、/angles、/poses、/styles、/browse、/knowledge、/collections、/tools、/tools/upcoming の9一覧と /knowledge/page/2〜8。構図・UIは1頁36枠、他は24。絞込中は page クエリを使う。
- 詳細334件は原則一覧パスに /ID を追加。UIは /p/ID、実用は /tools/contrast、/tools/typography。空の /upcoming は未生成。
- /catalog/index/search.json と分野別索引、/catalog/filters.json、/catalog/prompt-builder.json、/catalog/items{詳細パス}.json、/knowledge/ 以下の ideas.json・ideas.md・composition-guides.json・style-guides.json・pattern-guides.json、/llms.txt、/sitemap.xml、/robots.txt。配布設定 _headers では catalog は CORS *、再検証指定。
- /ui → /browse、/ui/:id と /a/:id → /p/:id、/saved → /collections、/settings → /。構図小文字36、廃止ID大小168。atlas/paths.mjs が #/、構図 id・view、様式 style、ビルダー内の旧構図と軸の大小を正規化する。旧ブックマークの目的条件も検査対象。

全配布ファイルのうち内部設定2ファイルとCI専用fixtureを除く1,043パスをHTTP取得。さらに動的規則を各30件に展開して267転送を非追従で検査。外部資料リンクと無限に作れるクエリの全組合せは対象外。
