# 日英の照合

生成例は4題材ごとに印象6組、視点24組、構図36組。その後に様式24組と動画2組を収録。各例は条件、和文、英文を保持する。

|条件|日本語|English|
|---|---|---|
|カメラ・真横|真横から本体の厚みと鏡筒の突出を見せる。|Show the body depth and projecting lens barrels in profile.|
|岬・疾走感|岬を横から捉え、断崖の稜線を見せる。|Show the headland in profile to reveal the cliff edge.|
|旅人・仁王立ち|両足を広く開き、肩を水平に張る。|Plant both feet wide and square the shoulders.|

岬の側面は指示文のみ。動勢は構図の斜線と波頭で伝える。人物用の走る姿勢と視線リレーは適用外。人物のいない題材の視線入力は出力しない。JSONの omitted と warnings は確認用のメタデータ。

実出力でカメラが卓上の中にあるように読める英文、人物向けのAIへの助言、構図未指定の動画の不自然な結びを修正。望遠と24 mmが競合するときは数値を優先し、警告を残す。自由記述の言語は維持する。
