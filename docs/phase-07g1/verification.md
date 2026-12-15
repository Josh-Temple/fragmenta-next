# 再制作と確認

基準はPR #18の未マージ先端 `5db86502888e8bf4421b0bc73f1e0a7c124b7a8f`。07Gの works、poses、methods、iterations、before-after と制作記録、plates と studio の描画・条件管理を参照。既存の正本・旧作は維持。追加試作は専用のディレクトリにまとめた。

## 制作

Linux、Python 3.12、Node 24.22.3、Blender 4.3.2、GNU Make、g++ 14.2、FFmpeg 7.1.5（libx264、libwebp、ffprobe）、ImageMagick 7、awk、Chromium 156（/usr/bin/chromium）。実行場所はリポジトリ直下。下記は制作ファイル・比較図・測定結果を上書きする。

```sh
python -m pip install ziglang==0.15.2 numpy==2.3.5 Pillow==13.0.0 playwright==1.62.0
python -m playwright install chromium --only-shell
make -C tools/07g1 all
bash tools/07g1/notices.sh
bash tools/07g1/three.sh
bash tools/07g1/city.sh
bash tools/07g1/landscape.sh
BLEND_PATH=tools/07g1/Relay.blend blender -b -t 1 --python-exit-code 1 -P tools/07g1/body.py
blender -b tools/07g1/Relay.blend -t 1 --python-exit-code 1 -P tools/07g1/contact.py
python tools/07g1/test_motion.py
python tools/07g1/test_body.py
node tools/07g1/parity.mjs
python tools/07g1/bench.py
```

[制作と検証のスクリプト](../../tools/07g1/)では撮影用に二つのルートを区別する。次の例は同じシェルで実行する。映像撮影はGPUのない環境で数分かかる。

```sh
python -m http.server 8041 --bind 127.0.0.1 & source_pid=$!
python tools/07g1/capture.py stills videos
python tools/07g1/controls.py
kill "$source_pid"
python tools/07g1/proof.py
node atlas/build.mjs
python tools/07g1/package.py
python -m http.server 8042 --bind 127.0.0.1 -d dist & site_pid=$!
python tools/07g1/verify.py
kill "$site_pid"
```

制作途中の city-process、landscape-history、sprint-study、elbow と調整前計測は保存記録。現在のコードで過去の画面まで生成しない。出力のバイナリ一致はブラウザ、エンコーダー、Blender の版に依存する。

## 観察と自動検査

- 2作品の3840×2160、1080×1920、映像の長さ・視差・光の位置を確認。[符号化した映像から5コマずつ抽出](film-wide.webp)。最下段は操作例。
- C++ と Worker の640×360のRGB出力を初期値、全操作量の最小側、最大側で比較。街の最大側に最大1階調の差。ほか5条件は同一。
- [12行×5列](directions.webp)は上から立位、片脚荷重、歩行、疾走、振り返り、しゃがみ、跳躍、着地、前傾、椅子、リーチ、見上げ。左から正面、側面、斜め、俯瞰、あおり。膝と腕の重なり、接地、足裏、肩の継ぎ目を確認。背面は[三面図](model.webp)へ。
- [5動作の映像](film.webp)は上から歩き出し、歩行、疾走、跳躍、振り返り。移行後に脚が過伸展した初稿を修正し再撮影した。骨長、主骨の位置、左右の支持中の足首移動、周期、靴底は[動作記録](animation.md)を参照。
- Playwright Chromium 151でHTTPとネットワーク遮断下の file を検査。2作品の4入力、初期比較、補助線、制作室の右光と岬、人体の姿勢変更、コマ送り、骨格、補助線、速度、再生と停止、単体版からの復帰を操作。ページ例外なし。OS管理下のChromiumは file のナビゲーションを拒否したため、単体試験にはPlaywright付属の独立したHeadless Shellを使用。
- `node atlas/build.mjs --offline`、atlas/plates/pose.test.mjs、atlas/studio/test.mjs、atlas/studio/revision.test.mjs、atlas/test-plans.mjs を実行。334件、参照1148件、廃止84件。atlas/plates/check.py は一時コピーでブラウザをChromiumに絞り、出力先を /tmp/oldpreview に設定。旧4作は320、360、390、430、768、1440幅で操作、単体とリンクも通過。atlas/test-plans.py は通常版、単体版とも通過。Firefox、WebKit、Android実機は今回の検査外。
