# 再現と結果

Node 24、Python 3、Playwright、Pillow。リポジトリ直下で実行する。

```sh
node atlas/build.mjs --offline
for t in atlas/test-*.mjs atlas/studio/test.mjs atlas/tools/test.mjs; do node "$t" || exit 1; done
node atlas/studio/revision.test.mjs > examples.json
python atlas/test-coverage-07f.py
for n in 1 2 3; do python atlas/test-plans.py || exit 1; done
python atlas/test-image.py
python atlas/test-studio.py --browsers chromium,firefox,webkit --widths 320,360,390,430,768,1440
```

別端末で `python -m http.server 8080 -d dist` を起動して以下を実行。

```sh
STUDIO_URL=http://localhost:8080/make/ python atlas/test-frames.py
```

- 正本334件、参照1148件、転送84件。docs/requirements に差分なし。
- Node既存7本を実行。新規の生成検査は290組。4題材×108の画素検査は港108、街108、物体79、岬73が基準と異なり、指示文のみの項目による画像変化なし。
- Chromiumの保存試験は静的・単体で連続3周、保存中の排他追加後も両版2周を確認。画像試験はオフラインで要求0。
- 3エンジンそれぞれで静的・単体の両方を操作。動画を寄りに設定し100%で固定、中間へ移動、補助線、比率変更、復帰。静止画へ形式と媒体の両方から戻し、Canvas・拡大・PNGのハッシュを比較。再生中にも固定。6環境で一致。
- 共有URLを連続で開く試験はChromium静的390pxで旧画面を取得。主題の反映を待つ修正後に3エンジン×両版で再実行し6件合格。
- 320、360、390、430、768、1440pxで3エンジンの静的版をタッチ相当で操作。動きを低減し「疾走感」の姿勢と横幅を確認。WebKitでbodyのCSS zoomを2にして表示中のselect右端を調査し、初期画面での超過なし。3エンジンで合成IMEイベントの変換中は指示文を保ち確定後に更新。
- 既存21シナリオにはキーボード、履歴、保存拒否、画像と自由記述の非送信の検査を含む。全組合せの完走状況は remaining-issues.md を参照。
