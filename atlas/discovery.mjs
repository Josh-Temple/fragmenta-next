// Editorial cues apply only to existing public pairs without a catalog reason.
const cue = {
  "C-001": "主役を交点に移し、背景の広がりを比べる。",
  "C-002": "主役を中央に置き、視線の集まり方を見る。",
  "C-003": "左右を揃えて、わずかなずれがどこに出るか探す。",
  "C-004": "大小の形を左右に分けて、重心を探す。",
  "C-005": "動きの方向を画面の対角線に合わせる。",
  "C-006": "足元を底辺に見立てて安定感を出す。",
  "C-010": "背景の線を主役に向けて視線を導く。",
  "C-014": "人物の周りに空間を残し、距離を感じさせる。",
  "C-017": "建物に対して人物を小さくし、規模を伝える。",
  "C-023": "進む方向の余白を狭めて緊張を作る。",
  "C-025": "背景と輪郭が重なる部分を見直す。",
  "C-037": "奥へ向かう線をたどって消失点を探す。",
  "C-040": "目の高さに合わせて空と地面の割合を変える。",
  "C-056": "近いものを大きく描き、傾きと合わせて勢いを出す。",
  "A-001": "遠くに引いて、景色の中で人がどう見えるか確かめる。",
  "A-002": "足先まで画面に入れて、重心の位置を見る。",
  "A-005": "顔に寄って、視線の向きを強調する。",
  "A-007": "同じ目の高さで向き合い、自然な距離を探る。",
  "A-008": "足元から見上げて高さを強調する。",
  "A-013": "正面から見て、左右の違いを探す。",
  "A-015": "真横から輪郭を見て、手足の重なりを減らす。",
  "A-016": "背中越しに人物の見ている景色を広げる。",
  "A-019": "広角で近づき、手前と奥の大きさの差を見る。",
  "A-020": "自然な遠近感で、配置の効果を確かめる。",
  "A-021": "遠くから望遠で切り取り、背景との距離を縮めて見せる。",
  "A-022": "背景をぼかして、輪郭の読みやすさを比べる。",
  "A-024": "視点を傾け、安定感の変化を見る。",
  "P-001": "片足に重心を移して肩と腰の傾きを見る。",
  "P-003": "両脚を開いて、形に安定感を出す。",
  "P-009": "腕と胴の間に背景をのぞかせて動きを伝える。",
  "P-012": "上体を前に倒し、迫ってくる感じを強める。",
  "P-013": "踏み出す足の先に空間をつくる。",
  "P-014": "上体の傾きで走る方向を伝える。",
  "P-016": "伸ばした手と顔の大きさを比べる。",
  "P-017": "動き出す直前の重心を探る。",
  "P-019": "視線を外し、画面のどこへ目が向くか試す。",
};

export function recommendations(entry, ids) {
  if (entry.section === "collections") return entry.related;
  const ranked = [...entry.related].sort((a,b) => Number(!!b.reason) - Number(!!a.reason));
  const chosen = new Map(), sections = new Set();
  for (const diverse of [true, false]) {
    for (const edge of ranked) {
      const { to, reason } = edge;
      const section = ids.get(to).section;
      if (chosen.size >= 3 || chosen.has(to) || to === entry.id) continue;
      if (diverse && sections.has(section)) continue;
      if (!reason && !cue[to]) throw Error("Missing cue for " + to);
      chosen.set(to, {to, reason: reason || cue[to]});
      sections.add(section);
    }
  }
  return [...chosen.values()];
}
