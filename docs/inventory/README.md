# Fragmenta Next 01　現行版調査

2026-12-12 UTC。対象は [Josh-Temple/Fragmenta の固定版](https://github.com/Josh-Temple/Fragmenta/tree/c4b4df3c376ae38802e681c641acd5de38215d7b)。このフォルダ内の旧ファイル名と行番号はすべてこの版を指す。公開観測・過去資料は例外として明示した。

- 初読は [要約](SUMMARY.md) → [既知問題](KNOWN_ISSUES.md) → [検証](VERIFICATION.md)。
- 現行調査は [全件](CONTENTS.md)、[機能](FEATURES.md)、[操作](INTERACTIONS.md)、[URL](ROUTES.md)、[表現](VISUALS.md)、[素材](ASSETS.md)、[権利](RIGHTS.md)、[モデル](DATA_MODEL.md)、[関係](RELATIONS.md)、[指示生成](PROMPTS.md)、[経緯](HISTORY.md)。
- 設計担当は [プロダクト入力](../requirements/PRODUCT_INPUT.md) から開始できる。調査した実装は新設計の指定ではない。

## 検索例

リポジトリのルートで実行する。

```sh
node -p "require('./docs/inventory/inventory.json').find(x=>x.id==='P-001')"
node -p "require('./docs/inventory/relations.json').edges.filter(e=>e.from==='P-001')"
node -p "require('./docs/inventory/features.json').find(x=>x.id==='F40')"
```

inventory.json と features.json は配列。visuals.json は作例と物理ファイルを分離。relations.json は関連と廃止履歴、routes.json は文書と転送を収録。browser.json、actions.json、http.json は実測、checks.json は差異の索引。public.json は公開索引との差分。github.json と branches.tsv は取得時点の履歴資料。旧ソース・配布コード・図版・画面画像は同梱していない。
