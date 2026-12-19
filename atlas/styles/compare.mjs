import { lastDeparture, ticketLinks } from "./tickets.mjs";
import { notes } from "./notes.mjs";
import { esc, rect, sheet, circle, path, line, group, at, ink, star, many } from "./drawing.mjs";

// Two extra experiments from phase 03. The schedule and the poster carry
// identical information in each direction. These are not extra entries.
const rows = [
  ["17:10", "ISLAND", "A"],
  ["18:25", "EAST QUAY", "C"],
  lastDeparture,
];
const white = "#fff8e8",
  black = "#131319",
  // The last departure can be as small as 16px on a split phone screen.
  red = "#d72d0d", // 4.65:1 against the timetable paper.
  purple = "#bdabff",
  pink = "#ff76b6",
  yellow = "#ffdf31";
const head = (x, y, text, size, c = black, width, weight = 780) =>
  ink(x, y, text, size, c, { width, weight, tracking: -size * 0.04 });
const swissTable = () =>
  sheet(white) +
  head(45, 142, "Departures", 113) +
  circle(894, 96, 52, red) +
  line("M50 203H951M50 377H951M50 553H951M50 734H951", black, 5) +
  rows
    .map(([time, port, gate], i) =>
      at(
        0,
        324 + 176 * i,
        head(47, 0, time, 101, i === 2 ? red : black, 286) +
          head(393, 0, port, 56) +
          head(861, 0, gate, 101, i === 2 ? red : black),
      ),
    )
    .join("");
const swissAd = () =>
  sheet(white) +
  head(42, 112, "LAST FERRY", 94) +
  head(52, 173, "NORTH QUAY", 42) +
  circle(708, 404, 211, red) +
  many(6, (i) => line(`M0 ${333 + i * 41}H332L519 ${223 + i * 41}`, black, 22)) +
  line("M50 639H950", black, 6) +
  head(42, 759, "19:40", 126, black, 357) +
  line("M682 707H778L743 673M778 707L743 741", black, 15) +
  head(864, 759, "B", 126);
const block = (x, y, w, h, c, more) =>
  at(x, y, rect(14, 14, w, h, black) + rect(0, 0, w, h, c, 0, 'stroke="#131319" stroke-width="10"') + more);
const neoTable = () =>
  sheet(pink) +
  head(60, 130, "Departures", 107, black, 693, 920) +
  star(866, 98, 79, yellow, 10, 0.57) +
  rows
    .map(([time, port, gate], i) =>
      block(
        51,
        182 + 190 * i,
        880,
        148,
        i === 2 ? yellow : white,
        head(25, 107, time, 93, black, 261, 910) +
          head(328, 94, port, 51) +
          circle(805, 73, 55, purple, 'stroke="#131319" stroke-width="7"') +
          head(779, 102, gate, 78),
      ),
    )
    .join("");
const neoAd = () =>
  sheet(purple) +
  path("M0 60L1000 206V800H0Z", yellow) +
  group(
    "rotate(-6 500 362)",
    block(
      72,
      157,
      837,
      386,
      white,
      rect(38, 38, 586, 78, black) +
        head(53, 98, "LAST FERRY", 66, white, 531, 905) +
        head(30, 326, "19:40", 221, black, 652, 905),
    ),
  ) +
  at(
    800,
    159,
    circle(15, 16, 124, black) +
      circle(0, 0, 124, pink, 'stroke="#131319" stroke-width="9"') +
      head(-54, 61, "B", 168),
    8,
  ) +
  group(
    "rotate(4 500 650)",
    block(
      123,
      595,
      734,
      125,
      "#c3fe4a",
      head(30, 88, "NORTH QUAY", 84, black, 543, 870) + path("M607 47H645V24L695 62L645 100V76H607Z", black),
    ),
  );
function samples() {
  const strip = rows.map((row) => row.join(" ")).join("、");
  return Object.entries({ swiss: [swissAd, swissTable], "neo-brutalism": [neoAd, neoTable] })
    .map(([id, list]) =>
      list
        .map(
          (draw, i) =>
            `<template id="sample-${id}-${i + 1}"><svg viewBox="0 0 1000 800" width="1000" height="800" class="ferry-print" role="img" aria-label="${i ? strip : "最終便 NORTH QUAY 19:40 B"}">${draw()}</svg></template>`,
        )
        .join(""),
    )
    .join("");
}

// Specific decisions a visitor could carry over to a second design.
// The two columns below are prompts, never catalog parameter values.
const ideas = {
  minimalism: ["主題を一点に絞り、周囲を広く空ける", "時刻の隣に一段広い余白を残す"],
  swiss: ["左端を共通の列に揃え、行き先と時刻を整列させる", "時刻と乗り場の基準線を揃える"],
  bauhaus: ["円と三角、長方形に情報の役割を割り当てる", "行き先に原色の基本図形を一つ添える"],
  editorial: ["大きな見出しから本文へ、段を使って読み順をつくる", "見出しを段からはみ出させる"],
  scandinavian: ["自然の形を繰り返し、穏やかな地色を間に残す", "案内の縁に小さな自然の柄を繰り返す"],
  constructivism: ["絵と見出しを斜めに横断させて、進行方向を示す", "矢印と見出しの角度を合わせる"],
  brutalism: ["情報の境界を露出させ、文字を欄いっぱいに組む", "時刻欄に極太文字と生の区切り線を使う"],
  "neo-brutalism": ["鮮やかな色面を黒い太枠で囲い、硬い影で重ね順を示す", "乗船時刻を黒い太枠で囲う"],
  memphis: ["異なる柄と色を組み合わせ、模様のない場所に情報を置く", "矢印の周囲に水玉や折れ線を散らす"],
  maximalism: ["装飾を幾重にも重ね、中央に静かな文字の居場所を設ける", "文字の外に細かな柄を重ねる"],
  postmodern: ["由来の異なる文字と図版を切り抜き、読む順番を飛躍させる", "題字に異質な一文字を混ぜる"],
  flat: ["陸と海を面で分け、形と記号で選択状態を示す", "乗り場を影のないピクトグラムで示す"],
  glass: ["背景の一部を透過させ、手前の案内だけをくっきり見せる", "時刻の背後だけをすりガラスのようにぼかす"],
  neumorphism: ["同色の面に明暗の影を対で置き、表示の凹凸を分ける", "表示窓の内側に対の影を落とす"],
  skeuomorphism: ["実物の機構を借り、材質ごとに反射を描き分ける", "時刻を機械式の反転板に載せる"],
  claymorphism: ["角を丸めた色の塊を、広い光源で柔らかく照らす", "船を丸みのある粘土の形に置き換える"],
  "art-deco": ["正面の軸から左右対称に段形や放射線を展開する", "案内の周りを対称な金線で縁取る"],
  y2k: ["光沢のある立体文字を楕円の軌道で囲う", "題字の曲面に色の帯を映す"],
  vaporwave: ["パステルの風景と古い記録媒体を思わせる画面を重ねる", "背景に古い映像の色ずれを残す"],
  "retro-futurism": ["流線形の乗り物と開けた空で未来への期待を描く", "移動方向に沿う長い航跡を足す"],
  cyberpunk: ["暗い高層街に発光する案内を重ね、奥行きを作る", "時刻の周りに細い光をにじませる"],
  "pixel-art": ["格子と少数の色に合わせて輪郭と光を設計する", "乗り場の文字を升目に組む"],
  organic: ["枝の成長に沿って形を反復させ、隙間に文字を収める", "葉脈を思わせる分岐を外周に加える"],
  "wabi-sabi": ["均質に塗らず、素材の風合いと静かな空白を残す", "絵の縁にだけ顔料のかすれを残す"],
};
export function comparison(items, back) {
  const options = items
    .map(({ id, titleJa }) => {
      const [base, accent] = ideas[id];
      return `<option value="${id}" data-base="${esc(base)}" data-accent="${esc(accent)}" data-desc="${esc(notes[id].scene)}" data-peer="${notes[id].compare}" data-difference="${esc(notes[id].difference)}">${esc(titleJa)}</option>`;
    })
    .join("");
  const side = (label, id, name) => `<section class="pair-side">
    <label><span>${label}</span><select aria-label="${label}のスタイル">${options.replace('value="' + id + '"', 'selected value="' + id + '"')}</select></label>
    <a href="/entry/${id}/"><span class="pair-image"><noscript><img width="1000" height="800" alt="" src="/styles/images/${id}.webp"></noscript></span><b>${name}を開く ↗</b></a>
    <p></p>
  </section>`;
  return `<article class="ferry-pair" data-ferry="compare">
    <div class="pair-top"><a href="/styles/">${back}スタイル一覧</a>
      <button type="button" id="alternate" aria-haspopup="dialog" hidden>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 5H3V21H17V16M8 3H21V16H8Z"/></svg>
        交互に見る
      </button>
      <button type="button" id="swap" hidden>主と副を交換 ⇄</button>
    </div>
    <div class="pair-head"><h1>2つの様式を比べる</h1>
      <div class="study-mode" hidden>
       <label>比べるもの<select id="example"><option value="0">図鑑の作品</option><option value="1">告知ポスター</option><option value="2">時刻表</option></select></label>
      </div>
    </div>
    <div class="ticket-switch" hidden>
      <p></p>
      <div role="group" aria-label="比べる媒体">
        <button type="button" data-medium="poster" aria-pressed="true">最終便ポスター</button>
        <button type="button" data-medium="pass" aria-pressed="false">スマホ乗船券</button>
        <label><input type="checkbox" name="gray">白黒</label>
      </div>
    </div>
    <p class="ferry-alert" role="status"></p>
    <div class="pair-sheets">
      ${side("主", "swiss", "スイス・スタイル")}
      ${side("副", "neo-brutalism", "ネオ・ブルータリズム")}
    </div>
    <div id="study-note" aria-live="polite"></div>
    ${ticketLinks(items)}
    <section class="blend" hidden>
     <div>
      <h2>次の一枚に取り入れるなら</h2>
      <p>副の様式をどこまで使うか選び、制作の指示文にします。画像や数値は合成しません。</p>
      <fieldset><legend>副の様式の割合</legend>
      ${["主だけ", "両方", "副だけ"].map((s, i) => `<label><input type="radio" name="blend" value="${i * 50}" ${i === 1 ? "checked" : ""}>${i * 50}% <span>${s}</span></label>`).join("")}</fieldset>
     </div>
     <div>
      <h3>配合の指示文</h3>
      <p id="direction" role="status"></p>
      <button id="choose-direction">全文を選択</button>
      <p class="fine">単独のCSS・JSONは各作品の制作メモから取り出せます。</p>
     </div>
    </section>
    <dialog class="pair-focus" aria-label="同じ位置で交互に見る">
      <div class="pair-stage">
        <div class="pair-rail">
          <span>タップ・左右キーで切替</span>
          <button type="button" class="pair-close">閉じる ×</button>
        </div>
        <div class="pair-proof">
          <div id="pair-detail" role="status" aria-atomic="true">
            <span class="pair-title"></span>
            <div class="pair-prints"></div>
          </div>
          <button type="button" class="pair-flip" aria-label="もう一方の絵に切り替える" aria-describedby="pair-detail"></button>
        </div>
        <div class="pair-choices">
          <button type="button"><span>主</span><b></b></button>
          <button type="button"><span>副</span><b></b></button>
        </div>
      </div>
    </dialog>
    ${samples()}
  </article>`;
}
