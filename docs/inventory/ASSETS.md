# 素材台帳

visuals.json の assets はビルド後の物理パス・バイト数・SHA-256。画像318ファイルを列挙した。項目表紙SVG138、同数の補助線SVG、トップ用SVG5、favicon.svg 1、版画調JPEG36。配布先の images として別ファイルにならないインライン図は重複加算しない。

- atlas/build.cjs:155 から art.cjs（抽象パス、heron.json、実例の注釈）、angle-art.cjs、pose-art.cjs、style-art.cjs、pattern-art.cjs と pattern-art-batch-b.cjs を辿る。補助線は別パスのSVG。構図の詳細図は components/CompositionDiagram.tsx と data/composition-guides.json。JPEGの原本位置は public/art/composition/woodblock/ID.jpg。原画制作工程・許諾は未確定。
- atlas/pose-plates/ID.json は example と comparison のWebPとガイド経路を持つ。48枚分の静止画をSVG内で利用。scripts/pose-render/README.md と render.js に Mannequin.js 5.2.3、Three.js 0.187.0、WebGLでの姿勢投影とWebP書出し手順がある。今回は既存出力を検査し、レンダー環境の再構築はしていない。
- atlas/lessons.cjs、site.css、studio.css、data/design-style-motion.ts、各 pattern の ref.file が文字・色・動きの根拠。アイコンや補助図、CSS描画をファイル件数で代用しない。画像検査は参照・表示と整合性が中心。全ピクセルの目視比較、色校正、関節角度と歴史的な正確さの監修は未実施。
