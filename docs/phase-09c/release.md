# 公開と復旧

[PR #23](https://github.com/Josh-Temple/fragmenta-next/pull/23)　[本番](https://fragmenta-next.pages.dev/)　[履歴](https://github.com/Josh-Temple/fragmenta-next/commits/main/)

開始時の main は c776b8ca3f7b0eb558bc3f1ab8c47bb32fe2f78e（PR #22 統合済み）。Cloudflare Pages の本番コミットと合致。正常な復旧先は [a98d16ba](https://a98d16ba.fragmenta-next.pages.dev/)（a98d16ba-0abe-4e9a-a8f9-1527e2080465）。

1. [SEOの依存環境](seo.md)とNode 24を用意し、ルートで `node atlas/release.mjs`。配信対象は dist 内のみ。開発資料と動画は含めない。`python scripts/check08.py` と `python scripts/social09c.py` を実行。
2. fragmenta-next の Pages Direct Upload API で静的ファイルを送信し、配信設定の _headers と _redirects は別添。ブランチ feature/09c-discovery-and-navigation で [初回プレビュー](https://95c496e9.fragmenta-next.pages.dev/)（95c496e9-a32d-45b5-a1ea-16dba7782382）、検索から戻る処理を修正した [最終候補](https://2e334ea7.fragmenta-next.pages.dev/)（2e334ea7-63da-4b7d-9e71-e0356e04915b）を確認。後者は 2a1ba026a60baf3932b1b39e25ae49b9f8de3683。後続の資料追加は配信に影響しない。
3. 最終候補で430ファイルのHTTPステータスと本文を照合し、制作・共有試験に合格。GitHubに別系統の Workers Builds の失敗表示あり。このサイトは Pages の手動配信を使う。Workers の設定は変更していない。
4. 統合後は main の新しい SHA で再ビルドした dist をプレビューと照合し、同じ内容を main 指定でアップロードする。公開後のSHA、配信ID、照合結果はPR本文に記録する。
5. 重大な問題があれば Cloudflare Pages の fragmenta-next → Deployments → 復旧先 a98d16ba → Rollback を選ぶ。配信中のコミットとトップ、作品、制作、既存保存の読み込みを確認する。復旧時にも端末データは消さない。
