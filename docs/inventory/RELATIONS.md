# 関連・分類と廃止

relations.json の edges は from → to の有向多重グラフ。逆リンクは計算できる。1,148本は異なる根拠を持つ同一対を含む。意味のない対称化や推移的推薦を避ける。

- AI候補406本（角度158、姿勢140、構図108）、明示的な構図144・角度72・既存知識4本。
- 構図の代替点検36本、構図間の編集関係11本。15用途は purposes の choices から候補へつながり、用途ごとに選択理由・注意・確認法を持つ。
- 様式とUIの代案108本、収録19本、教材から実用ツール24本。
- 知識同士304本、既存様式8本とUI12本。similar、contrast、complement、application、foundation、example の意味は semantics。reason に個別の理由。relatedIdeaIds と relations.targetId を二重計上しない。

存在しない終点は0。入出辺のない12件はツール企画10件と idea-components-03、idea-motion-07。後二者は retiredRelations の対象。日付選択と住所入力、箱ひげ図とカウントアップの2組は直接の根拠が不足し推薦から除外。孤立を埋めるためのリンクは追加しない。ナビゲーション全体は routes.json、検索同義語7群、方向性6組、画風8種、初期案5組は別格納。

構図の整理前 92d30e9 の120件から廃止84件の旧名と転送先を retiredCatalog に記録。現行 mergedIds は60件分で転送表との矛盾0。残り24件の転送は mergedIds だけでは復元できない。転送先は同義と限らない。
