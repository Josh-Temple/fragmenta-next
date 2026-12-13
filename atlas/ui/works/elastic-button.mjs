const grid =
  Array.from({ length: 31 }, (_, i) => `M${i * 20} 0v150`).join("") +
  Array.from({ length: 9 }, (_, i) => `M0 ${i * 18.75}h600`).join("");
const ticks = Array.from(
  { length: 29 },
  (_, i) => `M${i * 5} 0v${i % 7 ? 4 : 9}`,
).join("");

export default {
  lead: "lift",
  fonts: ["FInter", "FMono", "FArchi"],
  access:
    "実行は指やキーを離したときに一度だけ。無効時は押下を数えません。Space、Enter、キャンセルと動き低減を試してください。",
  extra: [
    {
      key: "depth",
      label: "押し込み",
      min: 2,
      max: 24,
      default: 12,
      step: 1,
      unit: "px",
    },
    {
      key: "spring",
      label: "ばねの強さ",
      min: 100,
      max: 900,
      default: 460,
      step: 20,
      unit: "N/m",
    },
    {
      key: "damping",
      label: "減衰",
      min: 5,
      max: 45,
      default: 17,
      step: 1,
      unit: "N·s/m",
    },
  ],
  html: `<div class="device" data-box>
   <div class="legend">
    <div class="brand"><svg viewBox="0 0 54 32" width="54" aria-hidden="true"><path d="M1 17h8l4-8 6 17 7-23 7 25 6-18 4 7h10" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></svg>PULSE<span>01</span></div>
    <div class="count"><span>押下<span class="sr">回数</span></span><b>000</b></div>
   </div>
   <div class="scope" data-box>
    <div class="display"><span class="lamp"></span><span class="trace">見本・0.25 秒押下</span><strong>0.0 px</strong></div>
    <div class="plot">
     <svg viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true">
      <path d="${grid}" fill="none" stroke="currentColor" opacity=".19"/>
      <path d="M0 75h600" stroke="currentColor" stroke-dasharray="5 4" opacity=".68"/>
      <path class="target" fill="none" stroke="#ffc275" stroke-width="1.7" stroke-dasharray="4 5"/>
      <path class="signal" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
     </svg>
    </div>
    <div class="axis"><span>0 s</span><span>変位 <i></i>　目標 <i></i></span><span class="time">1.5 s</span></div>
   </div>
   <div class="keys">
    <div class="gauge">
     <span>浮き上がり</span>
     <b class="lift">4 <small>px</small></b>
     <svg aria-hidden="true" viewBox="-5 -3 152 19"><path d="${ticks}" stroke="currentColor"/><path class="needle" d="M0 0v13" stroke-width="4" stroke="#c83f12"/></svg>
     <label><input type="checkbox" class="lock">無効にする</label>
    </div>
    <div class="seat">
      <button class="key" type="button"><span class="cap">
       <svg viewBox="0 0 52 45" aria-hidden="true"><path d="M26 1v30M12 18l14 14 14-14M3 33v9h46v-9" fill="none" stroke="currentColor" stroke-width="5"/></svg>
       <span>押す</span></span></button>
      <span class="key-line">PUSH &amp; RELEASE</span>
    </div>
   </div>
   <span class="result sr" role="status"></span>
  </div>`,
  css: `
    .device {
      --skin: #e3e3d9;
      --shade: #aaada4;
      --text: #252724;
      --bezel: #444842;
      position: relative;
      padding: 4.4cqi 5.8cqi 5cqi;
      background: linear-gradient(128deg, #ffffff60, transparent 46%, #292e2222), var(--skin);
      box-shadow:
        inset 0 2px 1px #fff9,
        inset 0 -5px 2px #0002,
        inset 0 -1px 1px 1px #0002;
      color: var(--text);
      user-select: none;
    }
    [data-theme="dark"] .device {
      --skin: #343735;
      --shade: #1b1e1b;
      --text: #f7f6ea;
      --bezel: #222421;
      background: linear-gradient(140deg, #ffffff18, transparent 70%), var(--skin);
      box-shadow:
        inset 0 2px 1px #fff3,
        inset 0 -5px 2px #0004;
    }
    .legend,
    .brand,
    .count,
    .display,
    .axis,
    .gauge label,
    .cap,
    .keys {
      display: flex;
      align-items: center;
    }
    .legend,
    .keys,
    .axis {
      justify-content: space-between;
    }
    .legend {
      margin-bottom: 3.6cqi;
    }
    .brand {
      font:
        900 5.4cqi/1 FArchi,
        var(--sans);
      letter-spacing: -0.055em;
      font-stretch: 116%;
      gap: 1.4cqi;
    }
    .brand span {
      font-weight: 420;
      font-stretch: 90%;
      margin-left: -0.7cqi;
    }
    .brand svg {
      color: #d63f13;
      width: 7.5cqi;
    }
    .count {
      gap: 1.6cqi;
      font-size: clamp(0.76rem, 2cqi, 1rem);
      font-weight: 650;
    }
    .count b {
      background: linear-gradient(#111, #30322f 48%, #090b0999 51%, #242622 54%, #10120f);
      color: #fff6e4;
      display: block;
      padding: 0.45cqi 0 0.45cqi 1.2cqi;
      border-radius: 0.45cqi;
      letter-spacing: 1cqi;
      font: 400 clamp(1.125rem, 4cqi, 2rem)/1.2 var(--mono);
      box-shadow:
        0 1px 1px #fffc,
        0 -1px 1px #0006,
        inset 0 0 1cqi #000;
    }
    .scope {
      color: #92f9c5;
      background:
        linear-gradient(116deg, #fff1 0 26%, transparent 26.2%),
        radial-gradient(ellipse at 52% 76%, #123a32, #0b1b1c 90%);
      border: 1cqi solid var(--bezel);
      border-top-color: #252721;
      border-bottom-color: #62665d;
      box-shadow:
        0 2px 1px #fff9,
        0 -1px 2px #343a3499,
        inset 0 2px 8px #000;
      border-radius: 1.7cqi;
      padding: 2.1cqi 3.4cqi 1.8cqi;
      font:
        400 clamp(0.75rem, 2cqi, 1.02rem)/1.4 var(--mono),
        "Noto Sans CJK JP",
        sans-serif;
      font-variant-numeric: tabular-nums;
    }
    .lamp {
      width: 0.65em;
      height: 0.65em;
      border-radius: 50%;
      background: currentColor;
      box-shadow: 0 0 0.65em;
      flex-shrink: 0;
      margin-right: 0.6em;
    }
    .display {
      gap: 0 0.25em;
      flex-wrap: wrap;
    }
    .display strong {
      margin-left: auto;
      font-size: 1.14em;
      white-space: nowrap;
    }
    .axis i {
      display: inline-block;
      vertical-align: middle;
      width: 3.3cqi;
      border-top: 2px solid;
    }
    .axis i + i {
      border-top: 2px dashed #ffc275;
    }
    .axis {
      margin-top: 1.15cqi;
    }
    .plot {
      margin-top: 1.3cqi;
      filter: drop-shadow(0 0 0.5cqi #43f29444);
    }
    .plot svg {
      width: 100%;
      height: 20cqi;
      min-height: 64px;
      overflow: visible;
    }
    .signal {
      filter: drop-shadow(0 0 3px #43ed9f84);
    }
    .keys {
      margin-top: 4.5cqi;
      gap: 6%;
      padding-inline: 1cqi;
    }
    .gauge {
      width: 32%;
      line-height: 1.35;
      font-weight: 650;
      font-size: clamp(0.78rem, 2.2cqi, 1.05rem);
    }
    .lift {
      display: block;
      font:
        700 clamp(1.7rem, 6cqi, 3.2rem)/1.1 FInter,
        sans-serif;
      letter-spacing: -0.05em;
      font-variant-numeric: tabular-nums;
      margin: 0.4cqi 0 1.2cqi;
    }
    .lift small {
      font-size: 0.55em;
      letter-spacing: 0;
    }
    .gauge label {
      gap: clamp(5px, 1.2cqi, 10px);
      min-height: 44px;
      margin-top: 1.1cqi;
      font-size: clamp(0.76rem, 2cqi, 0.99rem);
      white-space: nowrap;
    }
    .lock {
      width: clamp(17px, 3cqi, 22px);
      height: clamp(17px, 3cqi, 22px);
      accent-color: #87290f;
    }
    .seat {
      width: 60%;
      text-align: center;
    }
    .key {
      display: block;
      position: relative;
      width: 100%;
      border-radius: 2.6cqi;
      height: clamp(76px, 19cqi, 144px);
      padding: 0;
      background: #393833;
      box-shadow:
        0 2px 2px #fff9,
        0 -2px 3px #25252270,
        inset 1px 3px 6px #1119;
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
    }
    .cap {
      display: flex;
      position: absolute;
      inset: 3% 2% 16%;
      pointer-events: none;
      border-radius: 2cqi;
      color: #361811;
      font-weight: 800;
      font-size: clamp(1.45rem, 5.4cqi, 2.9rem);
      letter-spacing: 0.045em;
      line-height: 1.1;
      justify-content: center;
      gap: 2.5cqi;
      background: linear-gradient(173deg, #ff7844, #ff5721 76%, #ff7036);
      border-top: 2px solid #ffaf83;
      box-shadow:
        inset 1px 2px 3px #ffba816e,
        inset -1px -2px 2px #9e280b77,
        0 var(--shadow, 1.8cqi) 0 #aa2605,
        0 calc(var(--shadow, 1.8cqi) + 0.8cqi) 1.6cqi #29120580;
      text-shadow: 0 1px 0 #ffe59852;
    }
    .cap svg {
      width: 6.7cqi;
    }
    .key-line {
      display: flex;
      align-items: center;
      gap: 2cqi;
      font: 700 clamp(0.69rem, 1.96cqi, 1rem)/1.4 var(--sans);
      letter-spacing: 0.12em;
      margin-top: 2.6cqi;
    }
    .key-line:before,
    .key-line:after {
      content: "";
      height: 1.9cqi;
      background: repeating-linear-gradient(
        -60deg,
        currentColor 0 0.5cqi,
        transparent 0.5cqi 1.05cqi
      );
      flex: 1;
    }
    .key:disabled .cap {
      background: #acaea1;
      color: #494b41;
      box-shadow: none;
      border-color: #deded2;
      inset-block: 10%;
    }
    .key[aria-pressed="true"] .cap,
    .key[data-down] .cap {
      background: linear-gradient(#ff5325, #f74d0a);
    }
    [data-bad] .key {
      height: 38px;
      min-height: 38px;
      border-radius: 6px;
    }
    [data-bad] .cap {
      font-size: 1rem;
      border-radius: 4px;
    }
    [data-bad] .cap svg {
      width: 20px;
    }
    [data-bad] .key:focus-visible {
      outline-color: currentColor !important;
      box-shadow: none !important;
      color: var(--text);
    }
    [data-reduced] .key[data-down] .cap {
      background: #ffe8b1;
    }
    @container (max-width:330px) {
      .gauge label {
        font-size: 0.745rem;
        letter-spacing: -0.03em;
      }
      .legend {
        margin-bottom: 12px;
      }
      .key-line {
        letter-spacing: 0.05em;
      }
    }
    @media (forced-colors: active) {
      .scope,
      .key,
      .cap,
      .count b {
        border: 2px solid ButtonText;
      }
      .signal {
        stroke: CanvasText;
      }
      .target {
        stroke: Highlight;
      }
      .key[data-down] .cap {
        outline: 4px solid Highlight;
      }
    }
  `,
  setup: function elastic(api) {
    const { $, on, v, state, frame } = api;
    const key = $(".key"),
      cap = $(".cap"),
      lock = $(".lock"),
      counter = $(".count b");
    const dt = 1 / 120;
    let y = 0,
      velocity = 0,
      scale = 1,
      goal = 0,
      clock = 0,
      bank = 0,
      count = 0;
    let down = false,
      over = false,
      keyboard = false,
      frozen = false,
      demo = true,
      pointer = null;
    let points = [],
      trigger = 0,
      lastInput = -Infinity;
    const force = (x, s, target) => {
      // m = 1 kg, semi-implicit Euler. Duration scales the simulation clock.
      const step = (dt * 0.2) / v.duration;
      const next = s + (-v.spring * (x - target) - v.damping * s) * step;
      return [x + next * step, next];
    };
    function plot() {
      const from = points[0][0],
        duration = Math.max(1.5, clock - from);
      const amp = Math.max(20, ...points.map((p) => Math.abs(p[1]) * 1.08));
      const line = (i) =>
        points
          .map(
            (p, j) =>
              (j ? "L" : "M") +
              (((p[0] - from) * 600) / duration).toFixed(2) +
              " " +
              (75 - (p[i] * 70) / amp).toFixed(2),
          )
          .join("");
      $(".target").setAttribute("d", line(2));
      $(".signal").setAttribute("d", line(1));
      $(".time").textContent = duration.toFixed(1) + " s";
      $(".display strong").textContent = y.toFixed(1) + " px";
    }
    function model() {
      // Reference input only, clearly distinguished from actual presses.
      let x = 0,
        s = 0;
      points = [];
      for (let i = 0; i <= 180; i++) {
        const target =
          i >= 12 && i < 34 ? -v.lift : i >= 34 && i < 64 ? v.depth : 0;
        [x, s] = force(x, s, target);
        points.push([i * dt, x, target]);
      }
      clock = 1.5;
      $(".trace").textContent = "見本・0.25 秒押下";
      plot();
    }
    function paint() {
      const offset = api.reduced ? 0 : y;
      cap.style.setProperty(
        "--shadow",
        Math.max(0, key.clientHeight * 0.1 - offset * 0.77) + "px",
      );
      cap.style.transform = api.bad
        ? "none"
        : "translateY(" +
          offset +
          "px) scale(" +
          (api.reduced ? 1 : scale) +
          ")";
      $(".seat").style.paddingBlockStart = api.bad
        ? Math.max(0, offset * 2) + "px"
        : "0px";
      $(".seat").style.paddingBlockEnd = api.bad
        ? Math.max(0, -offset * 2) + "px"
        : "0px";
      key.toggleAttribute("data-down", down);
    }
    function advance(ms) {
      bank += Math.min(100, ms) / 1000;
      while (bank >= dt) {
        bank -= dt;
        clock += dt;

        [y, velocity] = force(y, velocity, goal);
        const target = down ? v.scale : 1;
        scale += (target - scale) * Math.min(1, (dt * 6) / v.duration);
        points.push([clock, y, goal]);
        if (points.length > 600) points.shift();
      }
      const more =
        (down && clock - trigger < 5) ||
        Math.abs(y - goal) > 0.015 ||
        Math.abs(velocity) > 0.08 ||
        clock - trigger < 0.45;
      if (!more) {
        y = goal;
        velocity = 0;
        scale = down ? v.scale : 1;
        points.push([clock, y, goal]);
      }
      paint();
      plot();
      return more;
    }
    function move() {
      state(
        lock.checked
          ? "disabled"
          : down
            ? "active"
            : keyboard
              ? "focus"
              : over
                ? "hover"
                : "default",
      );
      const next = lock.checked ? 0 : down ? v.depth : over ? -v.lift : 0;
      if (api.reduced || lock.checked) {
        y = velocity = goal = 0;
        scale = 1;
        bank = 0;
        points = [
          [0, 0, 0],
          [1.5, 0, 0],
        ];
        clock = 1.5;
        $(".trace").textContent = lock.checked ? "無効" : "静止・変位なし";
        paint();
        plot();
        return;
      }
      if (next === goal && !down) {
        if (!demo)
          $(".trace").textContent = api.bad ? "余白の変化" : "操作・キー変位";
        paint();
        return;
      }
      if (demo || (performance.now() - lastInput > 1800 && goal <= 0)) {
        demo = false;
        points = [
          [0, y, goal],
          [0.12, y, goal],
        ];
        clock = 0.12;
      }
      lastInput = performance.now();
      trigger = clock;
      goal = next;
      $(".trace").textContent = api.bad ? "余白の変化" : "操作・キー変位";
      paint();
      frame((ms) => (api.reduced || lock.checked ? false : advance(ms)));
    }
    function press() {
      if (lock.checked || down) return;
      down = true;
      frozen = false;
      keyboard = api.focusVisible(key);

      move();
    }
    function release(commit) {
      if (!down) return;
      down = false;
      if (commit && !lock.checked) {
        counter.textContent = String(++count).padStart(3, "0");
        $(".result").textContent = count + "回押しました";
      }
      // Even a tap shorter than one paint has a measurable impulse.
      if (!api.reduced && !lock.checked && clock === trigger) {
        [y, velocity] = force(y, velocity, goal);
        points.push([(clock += dt), y, goal]);
      }
      // On a very short tap, carry a small downward impulse into the return.
      if (commit && !api.reduced && clock - trigger < 0.05)
        velocity = Math.max(velocity, v.depth * Math.sqrt(v.spring) * 0.88);
      move();
    }
    function cancel() {
      pointer = null;
      over = keyboard = frozen = false;
      release(false);
      move();
    }
    on(key, "pointerenter", (e) => {
      if (e.pointerType === "mouse" && !lock.checked && !frozen) {
        over = true;
        move();
      }
    });
    on(key, "pointerleave", () => {
      if (!frozen) {
        over = false;
        move();
      }
    });
    on(key, "pointerdown", (e) => {
      if (e.button !== 0 || !e.isPrimary || lock.checked) return;
      if (frozen) {
        down = false;
        over = false;
      }
      pointer = e.pointerId;
      key.setPointerCapture(pointer);
      press();
    });
    on(key, "pointerup", (e) => {
      if (e.pointerId !== pointer) return;
      pointer = null;
      const r = key.getBoundingClientRect();
      const within =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;
      over = e.pointerType === "mouse" && within;
      release(within);
    });
    on(key, "pointercancel", cancel);
    on(key, "lostpointercapture", (e) => {
      if (e.pointerId === pointer) cancel();
    });
    on(key, "focus", () => {
      keyboard = api.focusVisible(key);
      move();
    });
    on(key, "blur", cancel);
    on(window, "blur", () => {
      if (!frozen) cancel();
    });
    on(key, "keydown", (e) => {
      if (e.key === "Escape") cancel();
      if (![" ", "Enter"].includes(e.key)) return;
      e.preventDefault();
      if (!e.repeat) {
        if (frozen) down = false;
        press();
      }
    });
    on(key, "keyup", (e) => {
      if ([" ", "Enter"].includes(e.key)) {
        e.preventDefault();
        release(true);
      }
    });
    on(key, "click", (e) => {
      if (e.detail === 0) {
        press();
        release(true);
      }
    });
    function enable(disabled) {
      key.disabled = lock.checked = disabled;
      if (disabled) cancel();
      else {
        demo = true;
        model();
        move();
      }
    }
    on(lock, "change", () => enable(lock.checked));
    return {
      pick(id) {
        if (id === "disabled") {
          enable(true);
          return;
        }
        if (lock.checked) enable(false);
        cancel();
        if (id === "focus") {
          keyboard = true;
          key.focus();
        }
        if (id === "hover") {
          over = true;
          frozen = true;
        }
        if (id === "active") {
          down = true;
          frozen = true;
        }
        move();
      },
      update() {
        $(".lift").firstChild.textContent = v.lift + " ";
        $(".needle").setAttribute(
          "transform",
          "translate(" + 7 * v.lift + " 0)",
        );
        if (demo || (!down && !over && !keyboard && !lock.checked && y === 0)) {
          demo = true;
          model();
        }
        move();
      },
      measure() {
        return {
          押す範囲: Math.round(key.getBoundingClientRect().height) + " px",
          下向き変位: y.toFixed(2) + " px",
          目標: goal + " px",
          速度: ((velocity * 0.2) / v.duration).toFixed(1) + " px/s",
          押下回数: count + " 回",
          波形:
            api.reduced || lock.checked
              ? "静止"
              : demo
                ? "計算見本"
                : "操作記録",
        };
      },
    };
  },
};
