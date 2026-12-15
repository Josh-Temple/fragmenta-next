# 検索と共有カード

旧版は全ページで共通の説明にタイトルを足し、共通の share.jpg を参照。展示の h1 と導入は JS 実行前には空。今回、公開図鑑の要約と個別の紹介文、展示の初期見出しと説明を HTML に収録した。検索結果・保存一覧・描画と操作は引き続き JS が必要。作品名が隣接する一覧の装飾画像では空の alt を許容する。

- [Google のスニペット指針](https://developers.google.com/search/docs/appearance/snippet) に沿い、ページ固有の説明を使用。表示文は検索側で変わり得る。
- [正規化](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) に沿い、末尾スラッシュの絶対 URL を HTML とサイトマップで統一。条件違いは同じ索引へ canonical を向け、サイトマップには含めない。robots.txt は取得を許可。これは検索結果からの除外保証ではない。既存の旧 ID の 301 を維持。404 は noindex。
- [構造化データの指針](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) に沿い、トップのサイト名に WebSite を採用。表示にない評価や固定のパンくず階層は設定しない。Search Console の所有権と登録状態は未確認。

## 再生成

Node の公開ビルドは python3 を呼ぶ。Python 3.12、Pillow 13.0.0、CairoSVG 2.9.1、libcairo、Noto Serif CJK Bold を使用。ネットワークは生成時に不要。制作室は初期状態の pressCanvas の WebP を atlas/social-studio.webp に収録。図鑑は公開ビルドの図版、インライン SVG、描画の代替 PNG、様式と UI のサムネイルから生成。共有画像は本文から読み込まない。

[1200×630 JPEG 一覧](ogp.jpg) は公開ビルド後に python3 scripts/social09c.py で再生成。図鑑以外を先頭に配置。空の渡し場と朝凪の峡谷は同じ /prints/ を使うため、トップは旅人、展示の共有は峡谷を採用。フラグメントごとの切り替えや個人の制作案の画像化は行わない。各サービス側のクロップ、キャッシュ、実投稿の表示は未検証。
