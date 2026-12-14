# 風を渡す一枚のマスク

[同一のC++ソース](../../atlas/plates/lab/wave.cpp)をネイティブとWasmにコンパイルした。格子点の整数ハッシュに seed 1761 を加え、横方向に伸ばした4帯域の値ノイズを双線形補間する。水平線からの距離を分母にして、画面手前で白波の間隔を開く。600×400 のうち水平線 y=226 以下の 600×174 バイトだけを生成する。灯台と岩は共通の簡易クリップで保護する。自由な水平線移動にはマスクの再投影が必要になる。

## 再現

Linux、g++、Python 3.12 を使用。リポジトリ直下で以下を実行する。計測を再実行すると lab.json と lab.webp を更新する。

```sh
python -m pip install ziglang==0.17.1 Pillow playwright
python -m playwright install chromium
python atlas/plates/lab/build.py
python atlas/plates/lab/verify.py
python -m http.server 8090 -d /tmp/fragmenta-wave --bind 127.0.0.1
```

[生成手順](../../atlas/plates/lab/build.py)は g++ -O3 で作った実行ファイルの標準出力を白の輝度と8ビットの透明度を持つ PNG にする。風50で焼き、表示時には風に応じて合成の濃度を変える。ネイティブ実行ファイル bake は計算用。配信するファイルは index.html、wave.png、wave.wasm の3つ。/tmp/lab.html は同じ2素材を Base64 で埋め込んだ単体版。生成物はコミット不要。

## 実測

[実験コード](../../atlas/plates/lab/lab.js)と[検証コード](../../atlas/plates/lab/verify.py)で Chromium 151 にて確認した。静的 HTTP とネットワーク遮断した file の両方で、風50の JS と Wasm のマスク全104,400画素で差が0。合成後もネイティブ生成 PNG、Wasm、WebGL2 の RGBA 各成分の対 JS 最大差は0だった。風50以外では PNG の飽和処理が異なる。波の位置は固定し、元の Canvas で描く波頭の長さ・高さと反射は全方式とも操作できる。

Wasm は 2,806 B。線形メモリーの実測値は 1,179,648 B。初期化は HTTP 22.3 ms、単体 32.3 ms。波の演算を省き、同一ポインターから JS ビューを作り RGBA のアルファへ転記して putImageData するまでの1,000回平均はそれぞれ 0.086 / 0.111 ms。JS 側に共有するのは画素ごとの呼び出しではなく1フレームにつき一つのバッファ。Wasm リクエストを遮断すると JS へ移り、同じ画を維持した。WebGL2 はコンテキスト消失を強制した後、風77に変えた結果を JS と照合した。試作は消失中に JS で操作を継続し、再初期化にはページを開き直す。実作品に GPU 依存はない。
