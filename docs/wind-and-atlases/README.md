# 「風を切る」と三つの図鑑

Fragmenta NEXT の公開用ビルドを `main` の `8c81d3c` と比較。対象は `https://fragmenta-next.pages.dev/` 向けの生成元。収録数は公開101件のまま。

[トップの5枚と幅160px](00-top.webp)　[展示の視点と姿勢](02-views.webp)　[三つの図鑑の変更前後](03-atlases.webp)

![旧版、夕方の高架脇、朝の海沿い、採用版とほかの表紙の並び](01-wind.webp)

海沿いの案では、蹴り出す足と海岸の暗部が小さな画面で重なった。高架を左に寄せ、右に光を残した夕景を採用。肩と骨盤を逆に振り、前の靴と路面の影を離した。初期値は視点70、仰俯角15、疾走。別案はこの比較画像だけに収録。

| 図鑑 | 試すこと | 全作の確認 |
| --- | --- | --- |
| 構図 | 舟を動かさずに余白を埋める。詳細では補助線と白黒を別々に切り替える。 | [15作のA/Bと補助線、同じ題材の3組](04-composition.webp) |
| 様式 | 19時40分発・B乗り場を、縦長の券でも先に読ませるには何を残すか。 | [24作](07-posters.webp) ・ [ポスターと乗船券6組、カラーと白黒](05-passes.webp) |
| UI | 同じ申込や便で一つの判断を変え、誤りの修正、条件解除、固定列、座席変更の中止、復元、再試行を試す。 | [30作](08-patterns.webp) ・ [6課題の検査表示](06-practice.webp) |

乗船券は比較時に1組ずつ読み込む。UIの操作は端末内の練習用。基本見本には従来のコード・AI指示文、応用例には入力内容を含まない再現条件のコピーを用意した。

## 再現

Node 24、Python 3.12、Pillow、CairoSVG、Noto CJK、Playwright を使用。ブラウザは Chromium、Firefox、WebKit。展示の未調整のPNG出力（3000×2000）から表紙を切り出す。`CHROME_BIN` を省略すると Playwright の Chromium を使う。

```sh
node atlas/release.mjs
CHROME_BIN=/usr/bin/chromium python3 atlas/plates/cover.py
node atlas/release.mjs
python3 -m http.server 8101 --bind 127.0.0.1 --directory dist
```

別のターミナルでリポジトリのルートから実行。Node 用のブラウザ試験には `playwright` と `axe-core` も使用。

```sh
site=http://127.0.0.1:8101
python3 scripts/check08.py
node atlas/plates/pose.test.mjs
python3 atlas/plates/touch.py "$site"
node atlas/plates/transfer.cjs "$site/"
for engine in chromium firefox webkit; do
  python3 atlas/test-applications.py "$site" --engine "$engine"
done
python3 scripts/crawl09c.py "$site"
python3 atlas/test-styles.py
python3 atlas/test-ui.py --base "$site" --suite gallery,actions,states,comparisons,journey,export,standalone,split,changed
```

## 結果と範囲

- 公開用HTML 121件、公開項目101件、転送先172件。ローカルで404ページを含む444ファイルのHTTP応答とビルドを照合。欠落ファイル、画像の復号失敗、重複IDは各0件。パンくず見本の `#level-0` と `#level-1` は変更前から見本内で処理する仮リンク。
- 展示6姿勢の投影150通りと表紙の切り抜きを検査。3エンジンで初期比較、構図15作のA/B・並列・境界と回転、乗船券12点の入替と再訪、UI6課題の成功と復旧を確認。表紙は再生成して両サイズともバイト一致。
- Chromium で360・390・768・1440pxと200%拡大の各21画面を確認。Tab移動552回、縦スクロールと横操作、動きを減らす設定、axeによる追加20場面を点検。幅ゼロ時の描画、縦スクロールでの値変更、拡大比較のSVG参照を修正して再検査。ブラウザの画面幅・タッチを模擬した自己点検。実機・第三者レビューは未実施。
- 様式24作×5幅、UIの既存212件と追加37件を通過。`scripts/` の `verify08`、`check09c`、`smoke09`、`share09c`、`revisit09c`、`state09` などで検索、制作室、戻る操作、共有、端末内の保存・復元、書き出しを確認。保存の比較元は変更前の公開用ビルド。
- PR [#24](https://github.com/Josh-Temple/fragmenta-next/pull/24) は未統合の `f5d2857`。一時作業ツリーで競合なく組み合わせ、公開ビルドと検索・制作室・観察・応用例等7系統を検証。この差分には含めていない。

### 初回転送量

Chromium、DPR 1、キャッシュのないローカルHTTP、圧縮なし。初回通信が落ち着いた時点の `transferSize` 合計をバイトで表示。CDNでの実測値とは異なる。

| 画面 | 390px 変更前 → 変更後 | 1440px 変更前 → 変更後 |
| --- | ---: | ---: |
| トップ | 270,899 → 282,660 | 313,611 → 325,372 |
| 走者展示 | 56,068 → 51,074 | 56,068 → 51,074 |
| 構図一覧 | 492,374 → 532,569 | 492,374 → 532,569 |
| 様式一覧 | 1,261,974 → 1,271,035 | 1,599,398 → 1,608,459 |
| UI一覧 | 968,080 → 907,110 | 992,490 → 996,814 |

表紙は716×476（9,666 B）から720×405（21,136 B）と1280×720（44,398 B）の自動選択へ。トップの高さは390pxで3,643px、1440pxで2,582pxのまま。主作品とほかの表紙は同一。展示の別作品は選択時に読み込む。

### 変更前からの制約

既存試験24系統中、変更前は5系統、変更後は3系統が通らなかった。展示のランドマーク不足と様式の保存キーの試験を修正。残る3系統は次の通り。

- `python3 atlas/test.py` は旧334件を要求。公開版は101件。
- `node atlas/test-prompts.mjs` は旧83,280通りを要求。公開データで10,244通り。#24との一時検証では公開版の検査が通過。
- `python3 atlas/test-ui-return.py` は静的サイト30作を通過後、旧単一HTML（07E）への `file:` 遷移で停止。07E・07Gの旧単一HTMLは公開ビルドに含まれず未検証。`atlas/plates/check.py` は公開サイト部分を実行した。
