# 光と重さ ｜ Fragmenta Next 07G.1

**[単体HTMLをダウンロード](Fragmenta.html)**　／　[スマートフォンの操作画面](mobile.webp)　／　[07G 軽量版](../phase-07g/downloads/Fragmenta.html)

GitHub のファイル画面ではダウンロードしてブラウザで開く。単体版に二つの描画器と人体を収録した。動画と原画は下表から個別に開ける。端末がローカル HTML を開けない場合は下の HTTP 版を使う。

![左列が07G。右列が今回の都市、峡谷、疾走](before-after.webp)

|作品|原画|縦位置|動画|検討|
|---|---|---|---|---|
|[空の渡し場](city.md)|[4K](city.webp)|[1080×1920](city-phone.webp)|[6秒](city.mp4)|[4案](city-studies.webp) ・ [制作順](city-process.webp)|
|[朝凪の峡谷](landscape.md)|[4K](landscape.webp)|[1080×1920](landscape-phone.webp)|[5秒](landscape.mp4)|[6条件](landscape-studies.webp) ・ [制作順](landscape-history.webp)|
|[軸と歩幅](anatomy.md)|[三面](model.webp)|[スマートフォン](body-mobile.webp)|[操作例](controls.mp4)|[12姿勢](poses.webp) ・ [60視点](directions.webp) ・ [4表現](modes.webp)|

[立位から歩行](start.mp4)　[歩行](walk.mp4)　[疾走](run.mp4)　[跳躍と着地](jump.mp4)　[振り返り](turn.mp4)　[動作の分解](motion.webp)

![同じ走者を四方式で](modes.webp)

## 制作室と一緒に開く

Node 24 と Python 3。リポジトリ直下で実行し、[展示の入口](http://127.0.0.1:8042/atlas/07g1/)を開く。ビルド済みの Wasm と GLB が入っている。手元の端末だけで動作する。

```sh
node atlas/build.mjs
python tools/07g1/package.py
python -m http.server 8042 --bind 127.0.0.1 -d dist
```

- [美術方針](art-direction.md) ・ [独立講評](independent-review.md) ・ [表現の比較](rendering-comparison.md)
- [C++ と Wasm](cpp-renderer.md) ・ [Blender とリグ](rigging.md) ・ [モーションと正本の対応](animation.md)
- [Web統合](web-integration.md) ・ [性能](performance.md) ・ [素材とライセンス](licenses.md)
- [再制作と検証](verification.md) ・ [残る課題](remaining-issues.md) ・ [次の判断](next-phase.md)
- [Blender 制作ファイル](../../tools/07g1/Relay.blend) ・ [GLB](../../atlas/07g1/body.glb) ・ [制作用コード](../../tools/07g1/)
