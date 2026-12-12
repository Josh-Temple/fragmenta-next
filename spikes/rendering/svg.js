import { project, light, rad, add, mul, sub } from "./model.js";
export const topView = (s) => ({
  width: 48 + 1.5 * Math.max(0, s.d - 12),
  z: Math.max(0, s.d - 12) / 2,
});
export function coord(s, p, aux = false) {
  const [x, y, z] = p;
  if (s.scene === "P-001")
    return [
      0.5 + (aux ? z : s.back ? -x : x) / 3.6,
      0.5 + (0.95 - y) / 2.4,
      aux ? 10 + x : 10 + (s.back ? z : -z),
    ];
  if (aux)
    return [
      0.5 + x / topView(s).width,
      0.5 + ((z - topView(s).z) * 1.5) / topView(s).width,
      30 - y,
    ];
  return project(s, p);
}
const fmt = (x) => Number(x.toFixed(2));
const path = (points, fill, stroke = "none", width = 1) =>
  '<path d="M' +
  points.map((p) => p.slice(0, 2).map(fmt).join(",")).join("L") +
  (fill === "none" ? "" : "Z") +
  '" fill="' +
  fill +
  '" stroke="' +
  stroke +
  '" stroke-linejoin="round" stroke-width="' +
  width +
  '"/>';
function hull(ps) {
  ps.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  function half(list) {
    const out = [];
    for (const p of list) {
      while (out.length >= 2) {
        const a = out.at(-2),
          b = out.at(-1);
        if ((b[0] - a[0]) * (p[1] - a[1]) > (b[1] - a[1]) * (p[0] - a[0]))
          break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  }
  return [...half(ps), ...half(ps.reverse())];
}
function corners(o, side, top) {
  if (o.a)
    return [o.a, o.b].flatMap((p, i) =>
      Array.from({ length: 8 }, (_, j) =>
        add(
          p,
          mul(
            [
              side ? 0 : Math.cos((j * Math.PI) / 4),
              top ? 0 : Math.sin((j * Math.PI) / 4),
              side
                ? Math.cos((j * Math.PI) / 4)
                : top
                  ? Math.sin((j * Math.PI) / 4)
                  : 0,
            ],
            i ? o.R : o.r,
          ),
        ),
      ),
    );
  return Array.from({ length: 8 }, (_, i) =>
    o.p.map((x, k) => x + o.size[k] * ((i >> k) & 1 ? 0.5 : -0.5)),
  );
}
export function svg(s, w, aux = false, overlay = false) {
  const pose = s.scene === "P-001",
    top = aux && !pose,
    L = light(s);
  const point = (p) => {
    const [x, y, d] = coord(s, p, aux);
    return [900 * x, 600 * y, d];
  };
  const line = (ps, c, width = 3) => path(ps.map(point), "none", c, width);
  const circle = (p, r, c) => {
    const [x, y] = point(p);
    return (
      '<circle cx="' +
      fmt(x) +
      '" cy="' +
      fmt(y) +
      '" r="' +
      r +
      '" fill="' +
      c +
      '"/>'
    );
  };
  let out = "";
  if (!overlay) {
    const horizon = point([0, 0, -100000])[1];
    out = '<rect width="900" height="600" fill="#c5dfe0"/>';
    if (!top && !pose)
      out +=
        '<rect y="' +
        horizon +
        '" width="900" height="2000" fill="' +
        (s.scene === "渡し場" ? "#659aa9" : "#91b6ba") +
        '"/>';
    const shapes = [];
    for (const o of w.parts) {
      if (
        s.quick &&
        s.scene === "渡し場" &&
        o.tag !== "body" &&
        o.tag !== "post" &&
        !(o.p[2] === -13 && o.size[1] > 1) &&
        !(o.tag === "floor" && o.p[2] > -0.1 && o.p[2] < 0.07)
      )
        continue;
      if (
        (o.tag === "body" && !s.body) ||
        (!top &&
          (o.tag === "water" || (o.tag === "floor" && s.scene !== "渡し場")))
      )
        continue;
      const center = o.p || mul(add(o.a, o.b), 0.5),
        [x, y, d] = point(center);
      if (d <= 0) continue;
      const pts = corners(o, aux && pose, top)
        .map(point)
        .filter((p) => p[2] > 0.01);
      if (!pts.length) continue;
      const color = pose && s.lineOnly ? "#f5f6f1" : "#" + o.color,
        stroke =
          (s.outline || (pose && s.lineOnly)) && o.tag === "body"
            ? "#102136"
            : "none";
      let shape = path(hull(pts), color, stroke, 4);
      if (o.round) {
        const [a, b, c] = o.size,
          rx = Math.abs(
            point(add(center, aux && pose ? [0, 0, c / 2] : [a / 2, 0, 0]))[0] -
              x,
          ),
          ry = Math.abs(
            point(add(center, top ? [0, 0, c / 2] : [0, b / 2, 0]))[1] - y,
          );
        shape =
          '<ellipse cx="' +
          fmt(x) +
          '" cy="' +
          fmt(y) +
          '" rx="' +
          fmt(rx) +
          '" ry="' +
          fmt(ry) +
          '" fill="' +
          color +
          '" stroke="' +
          stroke +
          '" stroke-width="4"/>';
      }
      shapes.push([
        o.tag === "water"
          ? 1000
          : o.tag === "floor"
            ? 900 + d
            : d - (o.size?.[2] || 0) * 0.5,
        shape,
      ]);
      if (o.tag === "post" && !top) {
        const a = [1.24, 0, 0],
          b = sub(a, mul([L[0], 0, L[2]], 2 / L[1]));
        if (point(b)[2] > 0) shapes.push([899, line([a, b], "#395868", 12)]);
      }
    }
    out += shapes
      .sort((a, b) => b[0] - a[0])
      .map((x) => x[1])
      .join("");
  }
  if (top) {
    const p = [s.x, s.y, s.d],
      z = s.d + 13,
      dx = (z * 1.5 * Math.tan((s.v * rad) / 2)) / Math.cos(s.pitch * rad);
    out +=
      path(
        [p, add(p, [-dx, 0, -z]), add(p, [dx, 0, -z])].map(point),
        "#ffffff35",
        "#163e52",
        3,
      ) +
      circle(p, 9, "#102132") +
      circle([0, 0, 0], 7, "#fff");
  } else {
    if (pose)
      out += line(
        [
          [-3, 0, -3],
          [3, 0, 3],
        ],
        "#73999e",
        2,
      );
    if (s.bones)
      for (const pair of [...w.lines, ...w.guides])
        out +=
          line(pair, "#101b36", 7) +
          line(pair, "white", 3) +
          circle(pair[0], 5, "white");
    if (s.guides)
      for (const [a, b] of w.guides) {
        const u = mul(sub(a, b), 0.7);
        out += line([add(a, u), sub(b, u)], "#961349", 5);
      }
    if (s.support) {
      if (w.feet.length === 2)
        out += line(
          w.feet.map((p) => add(p, [0, -0.08, 0])),
          "#00684e",
          4,
        );
      for (const p of w.feet)
        out += line(
          [add(p, [-0.057, -0.08, -0.066]), add(p, [0.057, -0.08, 0.174])],
          "#004639",
          10,
        );
      out +=
        line([w.root, [s.shift, 0, 0]], "#254568", 2) +
        circle([s.shift, 0, 0], 5, "#fff");
    }
    for (const l of w.legs)
      if (l.error > 1e-6)
        out +=
          line([l.target, l.end], "#ae173e", 4) +
          circle(l.target, 5, "#ae173e") +
          circle(l.end, 5, "white");
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600">' +
    out +
    "</svg>"
  );
}
