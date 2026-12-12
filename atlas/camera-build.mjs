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
export const cameras = `<section class="start angles"><div class="kicker">港の撮影実験　／　3D</div><h2>同じ旅人を、どこから撮る？</h2><div class="studies">${lessons.map(([id, name, q], i) => `<a href="/entry/${id}/"><div class="print"><img width="540" height="360" alt="" src="${posters[i]}"></div><div><small>0${i + 1}　${name}　／　草稿</small>${q}</div></a>`).join("")}</div><a href="/find/?section=angles">カメラ図鑑24項目を見る →</a></section>`;
export function studio(id) {
  const i = lessons.findIndex((l) => l[0] === id);
  if (i < 0) return "";
  const [, name, q, label, a, b, conditions] = lessons[i],
    next = lessons[(i + 1) % 3];
  return `<div data-camera="${id}">
 <h2>${q}</h2>
 <div class="print"><canvas width="540" height="360" role="img" style="background-image:url(${posters[i]})">赤い鞄を持った旅人と灯台</canvas></div>
 <div class="camPanel"><div class="switch"><button>A　元の例</button><button>B　変更後</button><button>並べる</button></div>
 <label for="motion">${label}<output for="motion"></output></label>
 <input id="motion" type="range" min="0" max="${[100, 90, 111][i]}" value="0">
 <div class="scale"><small>${a}</small><small>${b}</small></div>
 <small>絵を左右にドラッグしても動かせます。</small>
 ${i === 2 ? '<label class="fixed"><input type="checkbox">その場でレンズだけ変える</label>' : ""}
 ${i === 0 ? '<label class="fixed"><input type="checkbox" id="horizon">水平線の位置を示す</label>' : ""}
 <p class="observation"></p><p class="conditions">${conditions}</p>
 <div class="next"><a href="/find/?section=angles">カメラ図鑑へ</a><a href="/entry/${next[0]}/">次は「${next[1]}」 →</a></div></div>
 </div>`;
}
