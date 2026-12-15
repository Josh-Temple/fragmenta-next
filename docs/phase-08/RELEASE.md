# 初回公開の運用

公開先は https://fragmenta-next.pages.dev/ 。旧 fragmenta と別の Cloudflare Pages Direct Upload プロジェクト。Git 連携なし。main が本番で、ほかのブランチはプレビュー。独自ドメイン変更なし。

main の初期コミット ee8780f からの累積履歴を保持した。#17 → #18 → #19 の順に積み上がった f1e59f7a60e0538bfa9d5e4ba12b0d41044aa603 を起点に、リリースPRで一括統合。独立した試作ブランチは取り込まない。

1. Node 24.22.3 でリポジトリ直下から `node atlas/release.mjs`。既存 dist は .previous-dist-* に退避する。配信対象は新しい dist のみ。旧フェーズの build.mjs 単独では公開ページが揃わない。
2. `python scripts/check08.py`、ローカル配信と VERIFICATION.md の操作試験を行う。
3. Pages に dist のみをプレビュー用ブランチでアップロードし、確認後 main の同一成果物をアップロードする。今回は Pages API を使用。更新時は認証済みの環境で `npx wrangler pages deploy dist --project-name fragmenta-next --branch main --commit-hash "$(git rev-parse HEAD)"` でも可能。キャッシュは再検証。最大ファイルは 1 MiB 未満で、無料枠の 25 MiB/ファイル、20,000 ファイル以内。
4. 公開後に HTTP 比較と操作試験を再実行する。障害時は Pages の Deployments で直前の正常な本番版にロールバック。初回で戻し先がなければ正常なコミットを別作業ツリーで再生成・再配信する。権利事故の際は該当項目を除外した版に差し替え、影響のある過去のデプロイも確認する。

## 初回の記録

[PR #20](https://github.com/Josh-Temple/fragmenta-next/pull/20) のマージコミット `cbc2cee8d9948d8076b1b5097589fce70d807551` を公開。Cloudflare Pages の本番デプロイは `26b8728b-7fa4-4843-897f-9ad04652b17e`。この記録と画面写真の追記は配信内容を変更しない。
