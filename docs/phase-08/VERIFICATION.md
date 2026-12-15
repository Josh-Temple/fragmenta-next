# 確認記録

- 121 HTML、図鑑等101件。scripts/check08.py で内部参照、OG画像指定、noindex、転送先、配信形式を確認。プレビュー https://c40b3243.fragmenta-next.pages.dev/ は scripts/http08.py で404を含む306ファイルが一致。
- Python Playwright の Chromium、Firefox、WebKit。ローカル9経路で320/360/390/430/768/1440pxの横幅、390pxで2作品の描画、検索・詳細・戻る、制作指示、保存復元、画像比較、配色、組版を確認。ほか4作品は320pxで各ブラウザの操作を確認。別途 Chromium で6印象、日英、比較、PNG、非公開ID混在の旧保存を確認。
- 独立レビューは360pxで表紙から制作、保存、再読み込みまで操作。指摘された表紙の文字のコントラストを調整した。実機・長時間負荷・外部出典の全リンクは未検証。
- 再現は Python Playwright と各エンジンを用意し、`python -m http.server 8090 -d dist` と別端末で `python scripts/verify08.py`。配信後は verify08.py と http08.py にHTTPSのベースURLを渡す。Firefox用に検証環境のCAを登録した一時プロファイルは FF_TEST_PROFILE で指定可能。
