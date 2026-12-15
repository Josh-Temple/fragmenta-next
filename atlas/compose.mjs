export function composeText(recipes,choice){
  const axes=["c","a","p"];
  const { specs, finishes } = recipes;
  const ids = axes.map((k) => choice[k]).filter(Boolean);
  const order = ["a", "c", "p"].map((k) => choice[k]).filter(Boolean);
  const style = finishes[choice.finish];
  const subject = choice.subject.trim(),
    setting = choice.setting.trim(),
    mode = choice.mode;
  const fields = (f) => [
    ...new Set(order.flatMap((id) => f(specs[id])).filter(Boolean)),
  ];
  const mods = (k) => fields((s) => s.modifiers[k]);
  const conflict = ids.includes("A-005") && ids.includes("P-001");
  let advice = conflict
    ? "顔の寄りでは足元の重心が見えません。全身を見せるなら A-002 を試してください。"
    : ids.length
      ? "使用する草稿　" + ids.join(" ／ ")
      : "構図・視点・姿勢から１つ以上選んでください。";
  let text = "";
  if (ids.length) {
    if (mode === "ja")
      text = [
        subject,
        setting,
        ...ids.map((id) => id + "　" + specs[id].templates.jaGuide),
        style?.[2],
      ]
        .filter(Boolean)
        .join("\n");
    else if (mode === "tokens")
      text = [
        ...ids.map((id) => id + "　" + specs[id].primaryTokens.join(", ")),
        style?.[1],
      ]
        .filter(Boolean)
        .join("\n");
    else if (!subject || !setting)
      advice += "　主題と場所を入力してください。";
    else if (ids.length === 1)
      text = [
        specs[ids[0]].templates[mode].replace(
          /\{(subject|setting)\}/g,
          (_, k) => (k === "subject" ? subject : setting),
        ),
        style?.[1],
      ]
        .filter(Boolean)
        .join(" ");
    else
      text = [
        subject,
        setting,
        ...fields((s) => s.primaryTokens),
        mods("lens")[0],
        ...mods("lighting").slice(0, 2),
        ...(mode === "videoEn" ? mods("motion").slice(0, 2) : []),
        style?.[1],
      ]
        .filter(Boolean)
        .join(", ");
  }
  const avoid = ids.length
    ? "曖昧な語　" +
      fields((s) => s.avoidTokens).join(", ") +
      "　／　避けたい状態　" +
      fields((s) => s.negativeHints).join(", ")
    : "";
  return {text,advice,avoid};
}
