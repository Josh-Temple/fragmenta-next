# 公開と復旧

[本番](https://fragmenta-next.pages.dev/) ／ [制作室](https://fragmenta-next.pages.dev/make/) ／ [PR #22](https://github.com/Josh-Temple/fragmenta-next/pull/22) ／ [マージSHAと公開後の記録](https://github.com/Josh-Temple/fragmenta-next/pull/22)

開始時のmainは 3fc8e06513c3c8c7d1d23bfc9cf2c13711e5a5f7。本番は[PR #20](https://github.com/Josh-Temple/fragmenta-next/pull/20)の cbc2cee8d9948d8076b1b5097589fce70d807551。制作室HTMLの一致を確認。復旧先は [26b8728b](https://26b8728b.fragmenta-next.pages.dev/)（26b8728b-7fa4-4843-897f-9ad04652b17e）。

1. node atlas/release.mjs で公開用の dist を作る。python scripts/check08.py で公開リスト・内部リンクを照合する。
2. Cloudflare Pages の fragmenta-next に限り、Direct Upload APIで dist 内のファイルを送る。_headers と _redirects は配信設定として別添する。feature/09-studio-and-interaction の[プレビュー](https://bbda81ef.fragmenta-next.pages.dev/)は 2a2e3f037e4b7e60c178ed350554e0636d07f42a。306ファイルのHTTP照合、展示→制作・比較端・入力・PNG・保存完了・共有の試験に通過した。
3. main統合後、公開ビルドとプレビューの一致を確認し、main指定で同じ成果物を配信する。Git連携による自動公開はない。python scripts/http08.py と node scripts/smoke09.cjs に本番オリジンを渡し、公開SHAと配信IDをPRに記録する。
4. 重大な異常時は Pages の fragmenta-next → Deployments で上記08本番を選び Rollback。配信URLと本番の応答を再確認する。端末のデータは削除しない。旧Fragmentaや他ドメインの操作は不要。
