import assert from "node:assert/strict";
import { plate, choicePrint } from "./plates.mjs";

// A reading of each print, separate from the catalogue's definition.
const notes = {
  "C-001": [
    "木を真ん中に置くと？",
    "樹冠の中心を右上の交点から画面の中央へ移した。",
    "木の大きさ、地平線と雲の位置。",
    "左の空に見出しを置く。",
    "一本の木を正面から見せる。",
    "点線で画面を縦横に三分割。丸は葉のかたまりの中心です。",
  ],
  "C-002": [
    "顔の横に何を置ける？",
    "胸像を中央から左の三分線へ移した。",
    "顔の向きと大きさ、背景。",
    "正面の顔と向き合う緊張感を出す。",
    "右に名前や言葉を添える。",
    "実線は鼻を通る顔の軸。点線は画面の中央です。",
  ],
  "C-003": [
    "門と人の中心は重なる？",
    "手前の門と松を、奥の人物より大きく右へずらした。",
    "門の幅、人物の大きさ、松の間隔。",
    "左右を揃え、厳かな入口にする。",
    "門の脇からのぞく奥行きを見せる。",
    "門の中心を通る実線と、奥の人物を通る点線のずれを見ます。",
  ],
  "C-004": [
    "小舟は岩からどれだけ離す？",
    "右の舟を岩のすぐそばへ移した。",
    "岩の形、舟の大きさと高さ。",
    "離れた小さな赤で岩の重さと釣り合いを取る。",
    "岩陰に寄る舟を一つのまとまりにする。",
    "横線は岩の先から舟の左端までの間隔です。",
  ],
  "C-005": [
    "土手を寝かせると速さは？",
    "自転車を乗せた土手を、右上がりから水平に戻した。",
    "前後輪の接地点の中点と自転車の大きさ。",
    "坂を駆け上がる勢いを見せる。",
    "平地をゆったり進む場面にする。",
    "実線は車輪が接する土手の縁。水平の点線と角度を比べます。",
  ],
  "C-006": [
    "瓶を手前に引くと？",
    "奥の瓶を果物と同じ高さまで下げた。",
    "二つの果物の位置と三つの品の大きさ。",
    "奥に一点を置き、食卓に奥行きを出す。",
    "横一列に並べ、品ごとの形を比べやすくする。",
    "品の底を結んだ実線。瓶の底の丸が果物の底を結ぶ点線に近づきます。",
  ],
  "C-010": [
    "線路の先に何が見える？",
    "レールの交わる点を人物の足元から左へ移した。",
    "人物の位置、手前のレールの幅。",
    "線の先に主人公を置き、立ち姿に目を集める。",
    "人物と、線路が続く先を別々に見せる。",
    "レールが集まる丸と、旅人の足元の距離を見ます。",
  ],
  "C-011": [
    "アーチを外すと何が広がる？",
    "手前の暗いアーチを外した。",
    "旅人と、海や山の位置と大きさ。",
    "暗い内側からのぞく感覚を出す。",
    "海岸の左右の広がりを見せる。",
    "実線はアーチの内側。外した後も同じ位置を点線で示します。",
  ],
  "C-017": [
    "旅人を大きくしたら？",
    "旅人の足元を固定して、背丈を大きくした。",
    "背景の範囲、水平線、足元。",
    "人の小ささで海岸の広さを伝える。",
    "服や荷物で旅人の人柄を描く。",
    "縦の実線が帽子の上から靴底まで。画面の高さと比べます。",
  ],
  "C-023": [
    "横顔の前にどれだけ空ける？",
    "左端で切れた横顔を内側へずらした。",
    "顔の大きさと右を向く角度。",
    "顔の一部を切り、画面の外へ続く緊張を出す。",
    "頭の輪郭を収め、顔つきを見せる。",
    "横線は鼻先から右端まで。顔の前に残る幅だけを測ります。",
  ],
  "C-025": [
    "くちばしの先はどこ？",
    "背景の円だけを朱から鳥と同じ黒にした。",
    "鳥の形と位置、円の大きさ。",
    "明暗を分けて鳥の種類を伝える。",
    "輪郭を溶かして正体を隠す。",
    "丸は先端。点線は、黒い円の中で消えるくちばしの輪郭です。",
  ],
  "C-037": [
    "廊下の角はどこへ集まる？",
    "四隅の奥行き線の収束先を一点から四つに分けた。",
    "奥の人物、天井と床の奥の高さ。",
    "視点の定まった深い廊下にする。",
    "収束を意図的に崩して、落ち着かない廊下にする。",
    "天井と床の縁を点線で延長。丸が消失点です。B は遠近を崩した例です。",
  ],
  "C-040": [
    "空を広くするなら地平線は？",
    "空の高さが画面の4分の3から4分の1になるよう、地平線を上げた。",
    "旅人の位置と大きさ、雲の配置。",
    "広い空に雲を見せる。",
    "足元まで続く地面を広く描く。",
    "横線が空と地面の境。線の上下で、広いのはどちらでしょう。",
  ],
  "C-056": [
    "廊下を傾けると足元は？",
    "画面全体を傾き16度から水平に戻した。",
    "画面の中心と拡大率、廊下と人物の位置関係。",
    "足場の揺れや緊張を感じさせる。",
    "水平と垂直で建物の安定感を出す。",
    "実線は奥の壁の上辺と左辺。点線は画面の水平・垂直です。",
  ],
  "C-014": [
    "舟が静かに見えるのは？",
    "雲や島、鳥、もう一艘の舟を加えた。",
    "赤い舟の位置と大きさ、水平線。",
    "広い空に、一艘だけの静けさを残す。",
    "ほかの舟も行き交う港を描く。",
    "四隅の印は同じ舟。点線は雲や島に遮られない空の一部です。",
  ],
};

const choices = [
  [
    "center",
    "中央と左右対称",
    "旅人の位置は同じ。背景も揃える？",
    ["C-002", "中央構図", "旅人を中央に据え、左の松で景色に偏りを残す。"],
    ["C-003", "左右対称", "松も左右に揃え、旅人を軸に場を落ち着かせる。"],
  ],
  [
    "space",
    "余白と視線の余白",
    "同じ広さの余白を、顔の前と後ろのどちらへ？",
    ["C-014", "余白", "背後を空け、右端に寄せた顔を際立たせる。"],
    ["C-023", "視線の余白", "顔の前を空け、見つめる先を想像させる。"],
  ],
  [
    "lines",
    "対角線と誘導線",
    "自転車は同じ位置。道の線をどこへ通す？",
    ["C-005", "対角線", "斜面を端から端まで通し、上る勢いを出す。"],
    ["C-010", "誘導線", "道の両端を寄せ、奥の自転車へ目を向ける。"],
  ],
];

function comparisons() {
  return `<section class="choose" id="choices" aria-labelledby="choice-title">
    <h2 id="choice-title">似た構図を選び分ける</h2>
    <div class="choiceSpread">${choices
      .map(
        ([key, title, question, ...prints]) =>
          `<article id="choice-${key}"><h3>${title}</h3><p>${question}</p>
        <div class="choicePair">${prints
          .map(
            ([id, name, reason], i) =>
              `<a href="/entry/${id}/"><div class="print">${choicePrint(key, i === 1)}</div>
          <b>${name} ↗</b><small>${reason}</small></a>`,
          )
          .join("")}</div>
      </article>`,
      )
      .join("")}
    </div>
  </section>`;
}

export function compositionPages(sequence, esc) {
  assert.equal(sequence.length, 15);
  assert.deepEqual(Object.keys(notes).sort(), sequence.map((x) => x.id).sort());
  for (const row of Object.values(notes)) assert(row.length === 6 && row.every(Boolean));
  const first = sequence[0].id;
  // Continue with the next print instead of showing the trial boat twice in a row.
  const tiles = [...sequence.slice(1), sequence[0]];
  const index = `<section class="compositions">
    <div class="folioTop"><span class="kicker">構図　／　${sequence.length}作</span><a href="#choices">似た構図を比べる ↓</a><a href="/find/?section=composition">用語で探す ↗</a></div>
    <h1>構図を見比べる</h1>
    <div class="boatTrial">
      <div class="print" id="sampleBoat" role="img" aria-label="空と海に一艘の赤い舟">${plate(first)}${plate(first, true)}</div>
      <div>
        <h2>舟は同じ。<wbr>余白を埋めると？</h2>
        <button type="button" class="action" aria-controls="sampleBoat" data-boat>余白を埋める</button>
        <a href="/entry/${first}/">舟を詳しく見る ↗</a>
      </div>
    </div>
    <div class="gallery">${tiles
      .map(
        (x) => `<a href="/entry/${x.id}/" title="${x.id}"><div class="print">
      <img width="600" height="400" loading="lazy" src="/plates/${x.id}.svg" alt=""></div>
      <b>${esc(x.titleJa)}</b><small>${notes[x.id][0]}</small>
    </a>`,
      )
      .join("")}</div>
    ${comparisons()}
    </section>`;

  function detail(x) {
    const a = plate(x.id, false, true),
      b = plate(x.id, true, true);
    assert.notEqual(plate(x.id), plate(x.id, true));
    const pair = choices.find(([, , , left, right]) => left[0] === x.id || right[0] === x.id);
    const follow = sequence[(sequence.indexOf(x) + 1) % sequence.length];
    const [question, change, keep, intentA, intentB, guide] = notes[x.id];
    return `<figure class="composition" data-plate="${x.id}">
      <h2>${question}</h2>
      <div class="print pair" role="img" aria-label="${esc(x.example)}" data-a="${esc(x.example)}" data-b="${esc(x.contrast)}">${b}${a}<div class="cut" hidden></div></div>
      <div class="switch"><button aria-pressed="true">A　元の例</button><button aria-pressed="false">B　変更後</button><button aria-pressed="false">並べる</button></div>
      <label class="wipe"><span>境界を動かす</span><span>左 A ／ 右 B</span><input type="range" min="0" max="100" value="100" aria-label="左に作例A、右に比較B"></label>
      <div class="layers">
        <label><input type="checkbox" name="guide">補助線</label>
        <label><input type="checkbox" name="mono">白黒</label>
      </div>
      <figcaption>
        <p class="readLines">${guide}</p>
        <div><b>A</b> ${intentA}</div><div><b>B</b> ${intentB}</div>
        <dl><dt>変えた条件</dt><dd>${change}</dd><dt>同じ条件</dt><dd>${keep}</dd></dl>
      </figcaption>
      <div class="next"><a href="/composition/">構図${sequence.length}作の一覧</a><a href="/entry/${follow.id}/">次は${esc(follow.titleJa)} →</a></div>
      ${pair ? `<a class="seePair" href="/composition/#choice-${pair[0]}">同じ題材で「${pair[1]}」を比べる ↗</a>` : ""}
    </figure>`;
  }
  return { index, detail };
}
