# 指示文を作る規則

図鑑の語彙は生成モデルの動作保証ではない。生成対象は文章で、画像生成サービスの実行は含まない。atlas/prompt.mjs、client.mjs:513以降、catalog.cjs の compactAxisItem を参照。

1. 既定は C-001、A-008、P-001、still。c/a/p のIDは大小を正規化。s は主題、style は仕上げ、mode は形式。条件指定時に未指定軸を勝手に追加しない。空は empty=1。無効形式は still。変更時は現在URLを置換する。
2. 角度・姿勢側から構図、構図・姿勢側から角度、構図・角度側から姿勢を推薦。pairings と関連IDを軸別に集め、実在する候補だけ重複除去して最大6件。選択を強制しない。候補を押すと該当軸を差し替える。
3. 空白を整理し、大小を無視した包含比較で短い重複語を抑える。主語彙と光は角度→姿勢→構図、光は最大2語。レンズは角度→構図→姿勢で最初の1語。動きは角度→構図→姿勢。Avoid と Guard は構図→角度→姿勢で別に集約。
4. 単軸でテンプレートがあれば主題・背景を置換。未指定は the subject と an atmospheric environment。場所を示す英語前置詞を含む主題では背景の重なりを抑える。レンズや光など本文にない補足のみ追加。
5. 複数軸の still は主題、主語彙、レンズ、光。video は主語彙の後に動き、末尾に smooth continuous cinematic motion。tokens は静止画の語群に動きを追加。ja は主題と各軸の名前・指示・要点、回避語・防止策。仕上げは日本語の画風節または英語句を追加。軸が空ならコピー不可。
6. A-005/006 と P-001/003/005/013/014/015 は足元が見えないため A-002 を提案。A-001 と P-019/020/023 は表情や手が小さくなるため A-004 を提案。入力自体は保持する。

表現語の完全一致と別名は directions。例えば疾走感は C-005・A-015・P-014・retro-futurism。プリセットは dramatic-low、quiet-back、dynamic-aerial、cinematic-thirds、wide-reach。具体的な主題とIDは relations.json。

様式の指示は記事・管理画面の文脈、主副の比率と組み方を扱う。副比率は0〜100に丸める。比率は指示の重みで、全プロパティを数値合成する仕様ではない。様式の primaryTokens、avoidTokens、guardHints、uiPromptJa、imagePromptEn は stylePrompt。UI例ではパラメータ付き generatePrompt と選択助言、知識では editorial.aiInstruction とレビュー用要約を区別する。
