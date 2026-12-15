# 既存版の回帰検査

Linux 上の Python Playwright、Chromium 151.0.7922.34 で実行した。フレームの検査には Firefox 153.0 と WebKit 26.5 も使った。WebKit に必要な共有ライブラリを利用者領域に展開し、3エンジンの Canvas 2D が起動することを別途確認した。OS 全体のライブラリを検査する Playwright の事前チェックはこの環境でのみ省略した。

リポジトリのルートで `node atlas/build.mjs --offline` を実行してから `python -m http.server 3197 --bind 127.0.0.1 --directory dist` を別端末で起動し、`STUDIO_URL=http://127.0.0.1:3197/make/` をエクスポートする。秒数は各コマンドの初回所要時間で、描画性能の測定には使わない。

|検査コマンド|結果|秒|
|---|---|---:|
|`node atlas/studio/revision.test.mjs`|通過|0|
|`node atlas/test-camera.mjs`|通過|3|
|`python atlas/test-coverage-07f.py`|通過|16|
|`node atlas/test-directions-07f.mjs`|通過|3|
|`python atlas/test-frames.py`|通過|100|
|`env OFFLINE=preview/Fragmenta-07E.html python atlas/test-gallery.py`|通過|90|
|`python atlas/test-image.py`|通過|30|
|`node atlas/test-plans.mjs`|通過|0|
|`python atlas/test-plans.py`|通過|39|
|`env OFFLINE=preview/Fragmenta-07E.html python atlas/test-poses.py`|通過|56|
|`node atlas/test-prompts.mjs`|通過|1|
|`python atlas/test-studio.py --widths 390 --editions site --out /tmp/studio2 --cases 20-settings,21-gestures`|通過|23|
|`python atlas/test-studio.py --widths 390 --editions site --out /tmp/studio`|分割・再走で通過|150|
|`node atlas/test-style-effects.mjs`|通過|0|
|`python atlas/test-styles.py --width 390 --file preview/Fragmenta-07D-Styles.html`|分割・再走で通過|150|
|`python atlas/test-ui-return.py`|通過|34|
|`python atlas/test-ui.py --base http://127.0.0.1:3197 --suite gallery,actions`|通過|95|
|`node atlas/studio/test.mjs`|通過|2|
|`env OFFLINE=preview/Fragmenta-07E.html python atlas/test.py`|分割・再走で通過|150|

## 検査範囲

対象は従来の図鑑、画像比較、制作室、保存・共有、UI、様式など。既存制作室のシナリオは静的配信の Chromium 390px に絞った。様式は同幅の静的配信と単体版、UI は gallery と actions を指定した。21シナリオを全端末幅・配信方式・ブラウザで組み合わせた試験、実機の入力や支援技術はこの結果に含まない。

制作室シナリオは初回の 150 秒で 19 件、残る 2 件はケースを指定して再開した。合計 21 件中 21 件通過。

## 補足

- UI は一覧と 30 件の操作で 31 件すべて通過した。`test-gallery.py` と `test-poses.py` は単体版で視点 24 作と姿勢 24 作の全件を通過した。
- `test-styles.py` は 390px、WebGL 無効で静的配信の 24 作とタッチスクロールが通過した。単体版の 21 作を確認した段階で初回の制限に達した。その後、同じスクリプトの `exercise` 関数を単体版の file URL（末尾に `#`）、幅 390px、Chromium の WebGL 無効で再実行し、24 作とタッチスクロールの PASS を確認した。
- `test.py` の初回は静的 URL の 360、390、430、768、1440px の完了ログと PASS を確認した。続く単体 HTML の file URL で 360px の完了後、全体の上限 150 秒に達した。時間制限を外して同じコマンドを再実行し、静的 URL、単体 HTML の file URL、単体 HTML の HTTP URL の 3 経路で 5 幅ずつの PASS を確認した。
- `test-frames.py` は 390px で静的配信と単体版を Chromium、Firefox、WebKit の各エンジンで完走した。保存・共有は `test-plans.py` で静的配信と単体版を検査した。
- `test-image.py` は 320、360、390、430、768、1440px で検査した。通信を止めた検査区間で外部要求 0、開いた画像 11 点の解放と作成した 2 URL の破棄を確認した。
- `test-coverage-07f.py` は既存の各題材で 108 条件を検査し、画素差は港 108、街 108、カメラ 79、岬 73 条件で検出した。人物姿勢などの適用範囲が異なる。美術評価や 07G の新作 4 点の検査とは独立した測定である。
