# 画面と操作の記録

[図鑑の案内](README.md)　[初稿の検討と改稿](critique.md)　[照合表](coverage.md)　[検証環境](verification.md)

[![UIパターン図鑑の全30作品。上段の乗船券から下段の航海誌まで](media/overview.webp)](media/overview.webp)

一覧は各作品をブラウザで1件ずつ動かし、表示を切り出して並べた。読み込み完了、反射の傾き、点灯、メニュー展開など、動かした後の画面も含む。ページを開くときの初期状態は作品ごとに異なる。

## 代表6作品

作品を大きく見るには左のリンクを開く。右側は図鑑の見出し、作品、操作部を含む最初の1画面。Chromiumに日本語フォントを入れ、画素比2で収録した。390px幅はAndroidの実機撮影を伴わない。

|作例を拡大|画像の寸法|390 × 844 CSS px|1440 × 1040 CSS px|
|---|---|---|---|
|図鑑の入口| |[スマートフォン幅](media/screens/index-390.webp)|[デスクトップ幅](media/screens/index-1440.webp)|
|[01　入力欄のエラー表示](media/large/inline-validation.webp)|1614 × 1158 px|[スマートフォン幅](media/screens/inline-validation-390.webp)|[デスクトップ幅](media/screens/inline-validation-1440.webp)|
|[23　押すと沈むボタン](media/large/elastic-button.webp)|1614 × 1302 px|[スマートフォン幅](media/screens/elastic-button-390.webp)|[デスクトップ幅](media/screens/elastic-button-1440.webp)|
|[11　コマンドパレット](media/large/command-palette.webp)|1614 × 1234 px|[スマートフォン幅](media/screens/command-palette-390.webp)|[デスクトップ幅](media/screens/command-palette-1440.webp)|
|[25　傾くガラスカード](media/large/glass-tilt.webp)|1614 × 1292 px|[スマートフォン幅](media/screens/glass-tilt-390.webp)|[デスクトップ幅](media/screens/glass-tilt-1440.webp)|
|[20　動きのある文字組み](media/large/kinetic-typography.webp)|1614 × 1332 px|[スマートフォン幅](media/screens/kinetic-typography-390.webp)|[デスクトップ幅](media/screens/kinetic-typography-1440.webp)|
|[10　横にスクロールできる比較表](media/large/responsive-data-table.webp)|1614 × 1274 px|[スマートフォン幅](media/screens/responsive-data-table-390.webp)|[デスクトップ幅](media/screens/responsive-data-table-1440.webp)|

## 動きと操作

リンク先は無音MP4。下表の手順は動画の文字による代替にもなる。赤い輪は指す場所を示すための表示で、UI操作には関与しない。486 × 864 px、25 fps。実時間でブラウザ上のマウスとキーを操作して収録した。タッチ操作は別に検査している。GitHubで動画が再生できないときはファイルを保存して開く。

|動画|長さ|何が起きるか|
|---|---:|---|
|[キーの高さと反発](media/motion/elastic-button.mp4)|12.40秒|長押し、連打、浮き上がる距離の変更。押した長さは波形に残ります。|
|[灯台の光を切り替える](media/motion/fluid-toggle.mp4)|11.48秒|つまみを指で追うように右へ引き、途中から左へ戻します。点灯の言葉と光の変化を見比べます。|
|[ガラスと反射の関係](media/motion/glass-tilt.mp4)|10.56秒|カードを斜めに傾けて止め、背景と光が文字を横切る様子を見ます。|
|[光の強さと読みやすさ](media/motion/aurora-gradient.mp4)|11.96秒|強さを上げ、同じ位置で一時停止。暗い層を外すと、白文字との最小比が下がります。|
|[文字の時間差](media/motion/kinetic-typography.mp4)|10.36秒|見出しの動きを止め、位相を送ってから、長い見出しで再生します。|
|[地図上で操作を展開](media/motion/morph-fab.mp4)|7.52秒|開閉を途中で反転し、記録の種類を選択。もう一度開いて Esc で戻ります。|
|[写真が届くまで](media/motion/smart-skeleton.mp4)|9.64秒|読み込みを一度止め、再開後、同じ待ち時間で回転表示を試します。|
|[架空の島への行き方](media/motion/ai-chat-interface.mp4)|10.36秒|地名を入力して送信し、端末内で作った応答を途中で止めて再試行します。|
|[境界をなぞる](media/motion/before-after-slider.mp4)|8.28秒|港の同じ位置を往復し、帆船、橋、海の色の違いを見比べます。|
|[文字から作品を探す](media/motion/command-palette.mp4)|6.60秒|候補を絞って矢印で選択し、Enter で表示。次に開くと最近の作品が先頭に並びます。|

## 改善例と問題例

各画像の左が改善例、右が問題例。390px幅の同一画面で同じ操作を行い、作品領域の幅が両側とも約359px、数値設定が同一であることを[撮影時に照合した](media/captures.json)。12は画面全体に重なるシートを開き直して撮影。13は同じエラーをもう一度起こした。08は同じ5階層でも途中の省略を外すため、表示の状態名が変わる。問題例では正本に書かれた危険のうち、周囲に影響を与えずに再現できる点を選んだ。

|比較画像|題材|見比べる問い|実装|
|---|---|---|---|
|[01　入力欄のエラー表示](media/compare/inline-validation.webp)|最終便の乗船券|どこを直せば、次へ進める？|[制作ファイル](../../atlas/ui/works/inline-validation.mjs)|
|[02　記事の目次](media/compare/article-table-of-contents.webp)|灯台を歩く|今、どの章を読んでいる？|[制作ファイル](../../atlas/ui/works/article-table-of-contents.mjs)|
|[03　読みやすい記事の組版](media/compare/readable-article.webp)|海辺の活版所|次の行の頭を見失わない？|[制作ファイル](../../atlas/ui/works/readable-article.mjs)|
|[04　開閉できるFAQ](media/compare/native-faq.webp)|自転車と渡船|開けた質問を見分けられる？|[制作ファイル](../../atlas/ui/works/native-faq.mjs)|
|[05　料金プランの比較](media/compare/pricing-comparison.webp)|音の素材庫|年払いでいくら変わる？|[制作ファイル](../../atlas/ui/works/pricing-comparison.mjs)|
|[06　更新履歴](media/compare/release-timeline.webp)|海図アプリの更新記録|更新する前に、気をつける点は？|[制作ファイル](../../atlas/ui/works/release-timeline.mjs)|
|[07　指標の要約](media/compare/metric-summary.webp)|群島航路の月報|その増減、いつと比べた数？|[制作ファイル](../../atlas/ui/works/metric-summary.mjs)|
|[08　パンくずリスト](media/compare/breadcrumb-trail.webp)|潮の標本室|同じ分類の標本に戻れる？|[制作ファイル](../../atlas/ui/works/breadcrumb-trail.mjs)|
|[09　検索結果が0件のときの案内](media/compare/empty-state.webp)|島の録音アーカイブ|0件。録音は消えた？|[制作ファイル](../../atlas/ui/works/empty-state.mjs)|
|[10　横にスクロールできる比較表](media/compare/responsive-data-table.webp)|出航案内板|右端まで動かしても、何便か分かる？|[制作ファイル](../../atlas/ui/works/responsive-data-table.mjs)|
|[11　コマンドパレット](media/compare/command-palette.webp)|図鑑の早引き|指をキーから離さず、作品を探せる？|[制作ファイル](../../atlas/ui/works/command-palette.mjs)|
|[12　ダイアログとドロワー](media/compare/modal-dialog-drawer.webp)|客室の変更|閉じると、どこに戻る？|[制作ファイル](../../atlas/ui/works/modal-dialog-drawer.mjs)|
|[13　トースト通知](media/compare/toast-notifications.webp)|音源の書き出し|通知を読み終えるまで残せる？|[制作ファイル](../../atlas/ui/works/toast-notifications.mjs)|
|[14　AIチャットの操作画面](media/compare/ai-chat-interface.webp)|島めぐりの相談室|答えの途中で、読み返せる？|[制作ファイル](../../atlas/ui/works/ai-chat-interface.mjs)|
|[15　タブと区分選択](media/compare/tabs-segmented-control.webp)|ふたつの潮だまり|ページを替える？ 値を選ぶ？|[制作ファイル](../../atlas/ui/works/tabs-segmented-control.mjs)|
|[16　絞り込みチップ](media/compare/filter-chips.webp)|港のポスター市|いま、何を絞り込んでいる？|[制作ファイル](../../atlas/ui/works/filter-chips.mjs)|
|[17　変更前後の比較スライダー](media/compare/before-after-slider.webp)|海峡の色校正|同じ場所を見比べられる？|[制作ファイル](../../atlas/ui/works/before-after-slider.mjs)|
|[18　スクロールの進み具合と表示効果](media/compare/scroll-progress-reveal.webp)|波を数える航海記|進み具合は、何を基準にする？|[制作ファイル](../../atlas/ui/works/scroll-progress-reveal.mjs)|
|[19　オーロラ風グラデーション](media/compare/aurora-gradient.webp)|極夜の音楽会|一番明るい瞬間も、読める？|[制作ファイル](../../atlas/ui/works/aurora-gradient.mjs)|
|[20　動きのある文字組み](media/compare/kinetic-typography.webp)|波の速度|何文字ずらすと、波に見える？|[制作ファイル](../../atlas/ui/works/kinetic-typography.mjs)|
|[21　画面幅に応じたカードのグリッド](media/compare/responsive-bento-grid.webp)|観測船の甲板日誌|幅を変えても、読む順は同じ？|[制作ファイル](../../atlas/ui/works/responsive-bento-grid.mjs)|
|[22　ドラッグでファイルを選ぶ領域](media/compare/file-upload-dropzone.webp)|ポートフォリオの表紙|選んだだけ？ もう送った？|[制作ファイル](../../atlas/ui/works/file-upload-dropzone.mjs)|
|[23　押すと沈むボタン](media/compare/elastic-button.webp)|波形を記録するキー|指を離すと、どう戻る？|[制作ファイル](../../atlas/ui/works/elastic-button.mjs)|
|[24　読み込み中の仮表示](media/compare/smart-skeleton.webp)|連絡船の写真便|待つ間に、どこまで分かる？|[制作ファイル](../../atlas/ui/works/smart-skeleton.mjs)|
|[25　傾くガラスカード](media/compare/glass-tilt.webp)|海底展の招待状|光が横切っても、日付は読める？|[制作ファイル](../../atlas/ui/works/glass-tilt.mjs)|
|[26　伸び縮みするスイッチ](media/compare/fluid-toggle.webp)|夜の航路灯|どこまで動かすと、オンになる？|[制作ファイル](../../atlas/ui/works/fluid-toggle.mjs)|
|[27　グリッチ文字](media/compare/glitch-text.webp)|海賊放送の番組表|ずらす文字と、読む文字を分けられる？|[制作ファイル](../../atlas/ui/works/glitch-text.mjs)|
|[28　展開式のフローティングボタン](media/compare/morph-fab.webp)|航海ノート|開いた操作を、迷わず閉じられる？|[制作ファイル](../../atlas/ui/works/morph-fab.mjs)|
|[29　太い枠と影で見せる記事](media/compare/warm-neo-brutalist-editorial.webp)|印刷市の号外|どの一枚を、先に読ませる？|[制作ファイル](../../atlas/ui/works/warm-neo-brutalist-editorial.mjs)|
|[30　本文と補足を分ける段組み](media/compare/editorial-split-layout.webp)|海流調査の記録|補足をどこで一段に戻す？|[制作ファイル](../../atlas/ui/works/editorial-split-layout.mjs)|

## 同じ作品の改稿

初稿は `38979bf` で撮影。作品内で切り替える問題例と区別するため、ここでは左を「初稿」、右を「改稿」と表記した。画面幅390pxでの見え方と、操作上のねらいを合わせて読む。

|変更前後の画像|改稿のねらい|
|---|---|
|[05　料金プランの比較](media/changes/pricing-comparison.webp)|月額と年額、支払いの単位、選択を一つの視野に収める|
|[06　更新履歴](media/changes/release-timeline.webp)|手元の版から影響のある変更までを絞り込む|
|[14　AIチャットの操作画面](media/changes/ai-chat-interface.webp)|乗り継ぎの回答と時刻表を一緒に読み、例文から相談を続ける|
|[16　絞り込みチップ](media/changes/filter-chips.webp)|条件を増やす前に候補数を見て、三つの絵柄を比べる|
|[22　ドラッグでファイルを選ぶ領域](media/changes/file-upload-dropzone.webp)|冊子の表紙を選ぶ目的を示し、手元の画像なしでも試せるようにする|
|[24　読み込み中の仮表示](media/changes/smart-skeleton.webp)|写真の枠と次の行を手掛かりに、時間と位置の変化を分けて読む|
