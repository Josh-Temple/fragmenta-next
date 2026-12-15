import { crc32, deflateSync } from "node:zlib";
import { lessons, settings, render } from "./camera.mjs";
// Static posters are generated from the same meshes as the interactive views.
function png(id, t) {
  const w = 540,
    h = 360,
    pixels = render(settings(id, t), w, h);
  const word = (n) => {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(n);
    return b;
  };
  const chunk = (type, bytes) => {
    const data = Buffer.concat([Buffer.from(type), bytes]);
    return Buffer.concat([word(bytes.length), data, word(crc32(data))]);
  };
  const rows = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++)
    rows.set(pixels.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  return (
    "data:image/png;base64," +
    Buffer.concat([
      Buffer.from("89504e470d0a1a0a", "hex"),
      chunk(
        "IHDR",
        Buffer.concat([word(w), word(h), Buffer.from([8, 6, 0, 0, 0])]),
      ),
      chunk("IDAT", deflateSync(rows)),
      chunk("IEND", Buffer.alloc(0)),
    ]).toString("base64")
  );
}
const posters = lessons.map(([id]) => png(id, 1));
export function studio(id, ids) {
  const active = lessons.filter(([key])=>ids.has(key));
  const i = lessons.findIndex((l) => l[0] === id);
  if (i < 0) return "";
  const [, name, q, label, a, b, conditions] = lessons[i],
    next = active[(active.indexOf(lessons[i])+1) % active.length];
  return `<div data-camera="${id}">
 <h2>${q}</h2>
 <div class="print"><canvas width="540" height="360" role="img" style="background-image:url(${posters[i]})">赤い鞄を持った旅人と灯台</canvas></div>
 <div class="camPanel"><div class="switch"><button>A　元の例</button><button>B　変更後</button><button>並べる</button></div>
 <label for="motion">${label}<output for="motion"></output></label>
 <input id="motion" type="range" min="0" max="${[100, 90, 111][i] ?? 100}" value="0">
 <div class="scale"><small>${a}</small><small>${b}</small></div>
 <small>絵を左右にドラッグしても動かせます。</small>
 ${i === 2 ? '<label class="fixed"><input type="checkbox">その場でレンズだけ変える</label>' : ""}
 ${i === 0 ? '<label class="fixed"><input type="checkbox" id="horizon">水平線の位置を示す</label>' : ""}
 <p class="observation"></p><p class="conditions">${conditions}</p>
 <div class="next"><a href="/angles/">視点の一覧</a><a href="/entry/${next[0]}/">次は「${next[1]}」 →</a></div></div>
 </div>`;
}

export function cameraIndex(ids) {
  const groups = [
    ["距離と切り取り", 1, 6],
    ["高さと向き", 7, 12],
    ["旅人との位置関係", 13, 18],
    ["レンズと傾き", 19, 24],
  ];
  return `<section class="cinema"><div class="kicker">港の撮影実験　／　全${lessons.filter(([id])=>ids.has(id)).length}作</div><h1>視点を変える</h1><p>一人の旅人を、違う位置から撮ってみましょう。絵を選んだら、指で左右に動かせます。</p>
 ${groups
   .map(
     ([label, start, end], i) =>
       `<h2><small>0${i + 1}</small>${label}</h2><div class="gallery">${Array.from(
         { length: end - start + 1 },
         (_, j) => {
           const id = "A-" + String(start + j).padStart(3, "0");
           if(!ids.has(id)) return "";
           const k = lessons.findIndex((l) => l[0] === id);
           return `<a href="/entry/${id}/"><div class="print"><img width="540" height="360" alt="" loading="lazy" src="${posters[k]}"></div><small>${ids.get(id).titleJa}</small>${lessons[k][2]}</a>`;
         },
       ).join("")}</div>`,
   )
   .join("")}
 <a href="/find/?section=angles">撮影用語から探す →</a></section>`;
}
