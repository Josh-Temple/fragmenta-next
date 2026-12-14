/* Fragmenta / 画像を見比べる. No persistence, requests, file names or data URLs. */
(() => {
  "use strict";

  const LIMIT = 20_000_000;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const round = Math.round;
  const labels = ["A", "B"];
  const formats = {
    PNG: ["image/png", "image/x-png"],
    JPEG: ["image/jpeg", "image/jpg", "image/pjpeg"],
    WebP: ["image/webp"],
  };
  const invalid = "破損しているか、読み取れない画像です。別の画像を選んでください。";
  const unsupported = "PNG・JPEG・WebP の静止画を選んでください。";
  const memoryError = "この端末では表示できません。画像を縮小してから選び直してください。";
  class ImageFault extends Error {}
  const fail = (message = invalid) => { throw new ImageFault(message); };
  const dimensions = (w, h) => {
    if (!w || !h) fail();
    if (w > 12_000 || h > 12_000 || w * h > 24_000_000)
      fail("展開すると大きすぎます。長辺12,000px以内、かつ2,400万画素以内に縮小してください。");
    return { w, h };
  };
  const crcTable = Uint32Array.from({length: 256}, (_, n) => {
    for (let i = 0; i < 8; i++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1;
    return n;
  });
  const yieldTask = () => new Promise(resolve => setTimeout(resolve, 0));

  // Some native decoders accept an IHDR with an invalid pixel stream and
  // return an empty bitmap. Verify zlib, scanline filters and Adam7 geometry
  // incrementally; never allocate a second full decoded picture.
  async function checkPixels(view, bytes, size, current) {
    const depth=bytes[24], type=bytes[25], interlace=bytes[28];
    const channels={0:1,2:3,3:1,4:2,6:4}[type];
    const allowed=type===0 ? [1,2,4,8,16] : type===3 ? [1,2,4,8] : [8,16];
    if (!channels || !allowed.includes(depth) || bytes[26] || bytes[27] || interlace>1) fail();
    function* chunks() {
      for (let i=8; i+12<=bytes.length;) {
        const n=view.getUint32(i), tag=view.getUint32(i+4);
        if (tag===0x49454e44) break;
        if (tag===0x49444154)
          for (let offset=0;offset<n;offset+=16384)
            yield bytes.subarray(i+8+offset,i+8+Math.min(offset+16384,n));
        i+=12+n;
      }
    }
    let first=-1, second=-1;
    for (const block of chunks()) {
      if (first!==-1) {second=block[0];break;}
      first=block[0];
      if (block.length>1) {second=block[1];break;}
    }
    if (first<0 || second<0 || (first&15)!==8 || first>127 ||
        (second&32) || (first*256+second)%31) fail();
    if (typeof DecompressionStream!=="function") return;
    const passes = interlace ? [
      [0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],
      [0,2,2,4],[1,0,2,2],[0,1,1,2]
    ] : [[0,0,1,1]];
    const rows=[];
    for (const [x,y,dx,dy] of passes) {
      const cols=Math.ceil((size.w-x)/dx);
      if (cols<=0) continue;
      const length=1+Math.ceil(cols*channels*depth/8);
      for (let line=y;line<size.h;line+=dy) rows.push(length);
    }
    const iterator=chunks();
    const source=new ReadableStream({pull(controller){
      const next=iterator.next();
      if (next.done || !current()) controller.close();
      else controller.enqueue(next.value);
    }});
    let reader;
    try {
      reader=source.pipeThrough(new DecompressionStream("deflate")).getReader();
      let row=0, offset=0;
      while (current()) {
        const {done,value}=await reader.read();
        if (done) break;
        let i=0;
        while (i<value.length) {
          if (row>=rows.length || (!offset && value[i]>4)) fail();
          const length=Math.min(value.length-i,rows[row]-offset);
          i+=length;
          offset+=length;
          if (offset===rows[row]) {row++;offset=0;}
        }
      }
      if (current() && row!==rows.length) fail();
    } catch {
      fail();
    } finally {
      if (reader) await reader.cancel().catch(()=>{});
    }
  }

  // Bound allocation before the native decoder sees the file. A successful
  // preflight is not a substitute for a successful decode.
  async function inspect(file, current) {
    if (file.size > LIMIT) fail("1枚の上限は20,000,000バイトです。圧縮して選び直してください。");
    if (file.size < 12) fail();
    const view = new DataView(await file.arrayBuffer());
    const bytes = new Uint8Array(view.buffer), n = bytes.length;
    const u16 = i => view.getUint16(i);
    const le = i => view.getUint32(i, true);
    const four = i => String.fromCharCode(...bytes.subarray(i,i + 4));
    const mime = file.type.toLowerCase();
    function verified(type, size) {
      if (mime && mime !== "application/octet-stream" && !formats[type].includes(mime))
        fail("画像の種類と内容が一致しません。正しい形式で保存し直してください。");
      return { type, ...size };
    }
    if (!current()) return;
    if (view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a) {
      let size, data = false, last = 8;
      for (let i = 8; i + 12 <= n;) {
        const len = view.getUint32(i), end = i + len + 8;
        const tag = four(i + 4);
        if (end + 4 > n || (i === 8 && tag !== "IHDR")) fail();
        if (tag === "IHDR") {
          if (size || len !== 13) fail();
          size = dimensions(view.getUint32(i + 8), view.getUint32(i + 12));
        }
        if (tag === "acTL") fail(unsupported);
        if (tag === "IDAT" && len) data = true;
        let crc = -1;
        for (let j = i + 4; j < end; j++) {
          crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[j]) & 255];
          if (j - last >= 2_000_000) {
            await yieldTask();
            if (!current()) return;
            last = j;
          }
        }
        if ((~crc >>> 0) !== view.getUint32(end)) fail();
        if (tag === "IEND") {
          if (len || !data) fail();
          await checkPixels(view,bytes,size,current);
          return verified("PNG", size);
        }
        i = end + 4;
      }
      fail();
    }
    if (u16(0) === 0xffd8) {
      let size;
      for (let i = 2; i + 4 <= n;) {
        if (bytes[i++] !== 255) fail();
        while (i < n && bytes[i] === 255) i++;
        const marker = bytes[i++];
        if (i + 2 > n) fail();
        const len = u16(i);
        if (len < 2 || i + len > n) fail();
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4,0xc8,0xcc].includes(marker)) {
          if (size || len < 8) fail();
          size = dimensions(u16(i + 5), u16(i + 3));
        }
        if (marker === 0xda) {
          if (!size || len < 6) fail();
          for (let j = i + len + 1; j + 1 < n; j++)
            if (bytes[j] === 255 && bytes[j+1] === 0xd9) return verified("JPEG", size);
          fail();
        }
        i += len;
      }
      fail();
    }
    if (four(0) === "RIFF" && four(8) === "WEBP") {
      const end = le(4) + 8;
      if (end > n || end < 20) fail();
      const u24 = i => bytes[i] | (bytes[i + 1] << 8) | (bytes[i + 2] << 16);
      let frame, size, i = 12;
      while (i + 8 <= end) {
        const tag = four(i), len = le(i + 4), p = i + 8;
        i = p + len + (len & 1);
        if (i > end) fail();
        if (tag === "ANIM" || tag === "ANMF") fail(unsupported);
        if (tag === "VP8X") {
          if (len !== 10 || frame || size) fail();
          if (bytes[p] & 2) fail(unsupported);
          frame = dimensions(1 + u24(p + 4), 1 + u24(p + 7));
        } else if (tag === "VP8 ") {
          if (size || len < 10 || u24(p + 3) !== 0x2a019d) fail();
          size = dimensions(view.getUint16(p+6,true) & 0x3fff, view.getUint16(p+8,true) & 0x3fff);
        } else if (tag === "VP8L") {
          if (size || len < 5 || bytes[p] !== 0x2f) fail();
          const packed = le(p + 1);
          size = dimensions(1 + (packed & 0x3fff), 1 + ((packed >>> 14) & 0x3fff));
        }
      }
      if (i !== end || !size || (frame && (frame.w !== size.w || frame.h !== size.h))) fail();
      return verified("WebP", size);
    }
    fail(unsupported);
  }

  function surface(w, h, read = false) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    const ctx = el.getContext("2d", { willReadFrequently: read });
    if (!ctx) fail(memoryError);
    return ctx;
  }
  function release(canvas) {
    if (canvas) canvas.width = canvas.height = 1;
  }
  function scaleOf(w, h, edge, area) {
    return Math.min(1, edge / Math.max(w, h), Math.sqrt(area / (w * h)));
  }
  function copy(source, edge, area, read = false) {
    const scale = scaleOf(source.width, source.height, edge, area);
    const w = Math.max(1, Math.floor(source.width * scale));
    const h = Math.max(1, Math.floor(source.height * scale));
    const ctx = surface(w, h, read);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, w, h);
    return ctx;
  }

  // Decode serially, even on a two-file drop. Close ImageBitmaps and fallback
  // blob URLs before handing off the downsampled, orientation-correct surface.
  let tail = Promise.resolve();
  function load(file, current, colorsOnly = false) {
    const job = tail.then(async () => {
      if (!current()) return;
      let info;
      try { info = await inspect(file, current); }
      catch (e) {
        if (e instanceof DOMException || e instanceof RangeError) fail();
        throw e;
      }
      if (!current()) return;
      let source, url, picture;
      try {
        if (typeof createImageBitmap === "function") {
          source = await createImageBitmap(file, { imageOrientation: "from-image" });
        } else {
          const img = new Image();
          url = URL.createObjectURL(file);
          img.src = url;
          await img.decode();
          source = img;
        }
        if (!current()) return;
        const w = source.width, h = source.height;
        if (!(w === info.w && h === info.h || w === info.h && h === info.w)) fail();
        if (colorsOnly) return analyze(source).palette;
        picture = copy(source, 3072, 3_000_000).canvas;
        return { picture, w, h, title: info.type, sample: false, analysis: analyze(picture) };
      } catch (e) {
        release(picture);
        fail(e.message === memoryError ? memoryError : invalid);
      } finally {
        source?.close?.();
        if (url) URL.revokeObjectURL(url);
      }
    });
    tail = job.then(() => {}, () => {});
    return job;
  }

  // Encoded sRGB luma for composition inspection, not WCAG relative luminance.
  function luma(r, g, b) { return (54 * r + 183 * g + 19 * b + 128) >> 8; }
  const hex = rgb => "#" + rgb.map(c => round(c).toString(16).padStart(2,"0")).join("");
  const distance = (a, b) =>
    (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  function clusters(groups, total) {
    if (!total) return [];
    const points = groups.map(([r, g, b, mass]) => ({
      color: [r / mass, g / mass, b / mass], mass, nearest: Infinity
    }));
    points.sort((a, b) => b.mass - a.mass);
    let centers = [points[0].color];
    while (centers.length < 5) {
      let largest = 0, next;
      for (const p of points) {
        p.nearest = Math.min(p.nearest, distance(p.color, centers[centers.length - 1]));
        if (p.nearest < 16 ** 2 || p.nearest * p.mass <= largest) continue;
        largest = p.nearest * p.mass;
        next = p.color;
      }
      if (!next) break;
      centers.push(next);
    }
    let sums;
    for (let round = 0; round < 5; round++) {
      sums = centers.map(() => [0,0,0,0]);
      for (const p of points) {
        let best = Infinity, idx = 0;
        centers.forEach((c, i) => {
          const d = distance(c, p.color);
          if (d < best) { idx = i; best = d; }
        });
        const s = sums[idx];
        for (let i = 0; i < 3; i++) s[i] += p.color[i] * p.mass;
        s[3] += p.mass;
      }
      centers = sums.map(([r,g,b,m], i) => m ? [r / m, g / m, b / m] : centers[i]);
    }
    return centers.map((c, i) => ({hex: hex(c), ratio: sums[i][3] / total}))
      .filter(x => x.ratio).sort((a,b) => b.ratio - a.ratio);
  }

  function analyze(source) {
    const ctx = copy(source, 384, 96_000, true);
    const { width, height } = ctx.canvas;
    const pixels = ctx.getImageData(0,0,width,height).data;
    release(ctx.canvas);
    const hist = new Float64Array(32);
    const groups = new Map();
    let total = 0, sum = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const a = pixels[i+3];
      if (!a) continue;
      const r = pixels[i], g = pixels[i+1], b = pixels[i+2];
      const y = luma(r,g,b);
      hist[y >> 3] += a;
      sum += y * a;
      total += a;
      const id = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      if (!groups.has(id)) groups.set(id,[0,0,0,0]);
      const p = groups.get(id);
      p[0] += r * a; p[1] += g * a; p[2] += b * a; p[3] += a;
    }
    return {
      hist, width, height, mean: total ? round(sum / total) : null,
      opacity: total / (255 * width * height),
      palette: clusters([...groups.values()], total),
    };
  }

  // Separable, alpha-aware box blur. Premultiplication prevents transparent
  // edges from darkening the picture.
  function blur(p, w, h, r) {
    const sums = new Float32Array(p.length);
    for (let y = 0; y < h; y++) {
      let red = 0, green = 0, blue = 0, alpha = 0;
      for (let x = -r; x < w; x++) {
        const j = (y*w + x) * 4, a = j + 4*r, b = j - 4*(r+1);
        if (x+r < w) {
          const m = p[a+3];
          red += p[a]*m; green += p[a+1]*m; blue += p[a+2]*m; alpha += m;
        }
        if (x > r) {
          const m = p[b+3];
          red -= p[b]*m; green -= p[b+1]*m; blue -= p[b+2]*m; alpha -= m;
        }
        if (x >= 0) {
          sums[j] = red; sums[j+1] = green; sums[j+2] = blue; sums[j+3] = alpha;
        }
      }
    }
    for (let x = 0; x < w; x++) {
      let red = 0, green = 0, blue = 0, alpha = 0;
      const cols = Math.min(w-1, x+r) - Math.max(0, x-r) + 1;
      for (let y = -r; y < h; y++) {
        const j = (y*w+x)*4, a = j + 4*w*r, b = j - 4*w*(r+1);
        if (y+r < h) {
          red += sums[a]; green += sums[a+1]; blue += sums[a+2]; alpha += sums[a+3];
        }
        if (y > r) {
          red -= sums[b]; green -= sums[b+1]; blue -= sums[b+2]; alpha -= sums[b+3];
        }
        if (y >= 0) {
          const rows = Math.min(h-1, y+r) - Math.max(0, y-r) + 1;
          p[j] = red / (alpha || 1); p[j+1] = green / (alpha || 1);
          p[j+2] = blue / (alpha || 1); p[j+3] = alpha / (rows * cols);
        }
      }
    }
  }

  function process(ctx, effect, value) {
    const {width: w, height: h} = ctx.canvas;
    const data = ctx.getImageData(0,0,w,h), p = data.data;
    if (effect === "blur") blur(p,w,h,Math.max(1, round(Math.max(w,h) * value / 100)));
    else if (effect === "edge") {
      const gray = new Uint8Array(w * h);
      for (let i = 0; i < gray.length; i++) {
        const j = 4*i;
        gray[i] = 128 + (luma(p[j],p[j+1],p[j+2]) - 128) * p[j+3] / 255;
      }
      for (let y = 0; y < h; y++) {
        const top = y > 0 ? w : 0, bot = y < h - 1 ? w : 0;
        for (let x = 0; x < w; x++) {
          const m = y*w+x, l = x > 0 ? m-1 : m, r = x < w - 1 ? m+1 : m;
          const gx = gray[r-top]+2*gray[r]+gray[r+bot] - gray[l-top]-2*gray[l]-gray[l+bot];
          const gy = gray[l+bot]+2*gray[m+bot]+gray[r+bot] - gray[l-top]-2*gray[m-top]-gray[r-top];
          const j = 4*m;
          p[j] = p[j+1] = p[j+2] = Math.sqrt(gx*gx+gy*gy) / 2;
          p[j+3] = 255;
        }
      }
    } else {
      for (let i = 0; i < p.length; i += 4) {
        let y = luma(p[i], p[i+1], p[i+2]);
        if (effect === "steps") y = round(y * (value-1) / 255) * 255 / (value-1);
        if (effect === "shape") y = y >= value ? 255 : 0;
        p[i] = p[i+1] = p[i+2] = y;
      }
    }
    ctx.putImageData(data,0,0);
  }

  // Original paired linocuts. Same quay, different light and framing.
  function ferry(ctx, night) {
    const sky = night ? "#254a58" : "#e7c37e";
    const glow = night ? "#8caea1" : "#f8e4ab";
    const bright = night ? "#fbe1a2" : "#fff2c3";
    const ridge = night ? "#2b5963" : "#889b86";
    const mid = night ? "#193f4f" : "#40706b";
    const water = night ? "#1b4955" : "#407f80";
    const dark = night ? "#102735" : "#1c4348";
    const ink = night ? "#061321" : "#0b2129";
    const red = night ? "#fb6635" : "#d53f1d";
    let seed = night ? 9394 : 1740;
    function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    function box(c, x, y, w, h) {ctx.fillStyle = c; ctx.fillRect(x,y,w,h);}
    function path(c, ...points) {
      ctx.beginPath();ctx.moveTo(points[0],points[1]);
      for (let i=2; i<points.length; i+=2) ctx.lineTo(points[i],points[i+1]);
      ctx.closePath();ctx.fillStyle=c;ctx.fill();
    }
    function line(c,w,x,y,u,v) {
      ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
    }
    function disc(c,x,y,r) {
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
    }
    ctx.save();
    ctx.scale(ctx.canvas.width/900,ctx.canvas.height/600);
    const gradient = ctx.createLinearGradient(0,0,0,380);
    gradient.addColorStop(0,sky);gradient.addColorStop(1,glow);
    box(gradient,0,0,900,395);
    if (night) {
      for(let i=0;i<105;i++) disc(glow,900*rand(),195*rand(),rand()*1.4);
    }
    const sx = night ? 728 : 215, sy = night ? 114 : 187;
    disc(night ? bright : red,sx,sy,night ? 65 : 119);
    path(night ? mid : glow,0,140,139,124,171,130,189,136,386,146,0,146);
    path(night ? sky : bright,553,178,744,171,782,157,852,150,900,136,900,182);
    path(night ? mid : glow,65,227,181,213,289,215,322,222,483,231);
    box(night ? glow : bright,68,167,223,2);
    path(ridge,0,320,83,284,193,295,320,267,407,303,506,287,560,299,666,257,723,266,900,197,900,398,0,398);
    path(mid,0,264,90,314,122,306,241,354,436,334,578,315,634,305,796,284,900,298,900,390,0,390);
    for (let x=0; x<900;) {
      const y = 322 + rand()*36;
      const w = rand()*32+6;
      box(dark,x,y,w,390-y);
      if (rand() < .2) box(dark,x+3,y-20,4,22);
      if (night && rand() < .6) box(bright,x+1,y+5,w/3,3);
      x += w+rand()*8;
    }
    for (const [x,y,z] of [[95,269,4],[159,287,3],[776,235,5],[857,261,4]]) {
      box(dark,x,y+8,z*2,390-y);
      path(dark,x-6*z,y,x+20*z,y-6*z,x+20*z,y-5*z,x-6*z,y+2*z);
      line(dark,z*.7,x-5*z,y,x+z,y-8*z);
      line(dark,z*.5,x+z,y-8*z,x+14*z,y-4*z);
      line(dark,z*.38,x+15*z,y-4*z,x+15*z,y+6*z);
      box(dark,x+14*z,y+5*z,z*2,z*2);
      box(dark,x-z,y-z,z*4,z*6);
      if(night) disc(red,x+z,y-8*z,z*.7);
    }
    box(water,0,390,900,210);
    for(let i=0;i<265;i++){
      const x=rand()*900, y=390+rand()*210;
      const c=Math.abs(x-sx) < (y-390)*.4+56 ? (night ? glow : bright) : (i%3 ? mid : dark);
      path(c,x,y,x+rand()*80,y-2,x+4,y+rand()*4);
    }
    // The forward hull, steam funnel, cabin windows and crossing rigging.
    ctx.save();
    if(night) {ctx.translate(96,86);ctx.scale(.78,.78);}
    path(ink,252,384,690,327,759,378,697,474,607,502,298,433);
    path(red,292,421,614,483,708,454,697,474,607,502,298,433);
    path(dark,614,376,690,327,759,378,702,459,610,487);
    path(ink,612,426,748,393,710,458,607,484);
    path(dark,317,388,300,312,564,278,688,310,684,373,610,384);
    path(night ? mid : bright,315,370,300,312,551,281,566,353);
    path(glow,300,309,560,277,690,305,688,318,557,290,305,322);
    path(ink,310,330,555,306,558,332,316,352);
    for(let i=0;i<8;i++) {
      const x=326+i*28;
      path(night ? bright : mid,x,332-i*2.7,x+19,330-i*2.7,x+21,343-i*2.7,x+2,345-i*2.7);
    }
    for(let i=0;i<4;i++) path(night ? red : ink,580+i*24,310+i*5,595+i*24,313+i*5,594+i*24,331+i*5,579+i*24,328+i*5);
    path(ink,364,300,344,233,401,228,417,295);
    path(red,353,258,408,253,414,280,361,285);
    path(ink,465,290,456,249,554,233,619,253,608,287);
    path(bright,447,245,555,228,628,246,625,253,555,238,449,254);
    for (let i=0;i<4;i++) box(night ? bright : mid,473+i*21,259-i*3,15,16);
    box(ink,520,122,6,118);box(ink,488,155,83,4);box(ink,504,182,44,3);
    line(ink,2,523,134,323,308);line(ink,2,523,134,689,309);
    line(ink,1.7,523,178,727,363);
    path(red,525,124,565,118,578,122,608,112,574,143,526,149);
    disc(red,524,118,5);
    path(bright,248,373,620,363,733,339,758,375,613,407,255,385);
    path(red,248,373,620,363,731,339,625,379,249,378);
    for (let i=0;i<7;i++) disc(night ? bright : water,322+i*37,396+i*4.7,4+i*.55);
    for(let i=0;i<8;i++) line(ink,2,605+i*17,365-i*3,605+i*17,340-i*3);
    line(ink,2,604,340,730,317);
    path(bright,283,427,603,510,687,486,612,524,443,492,455,500,162,452,379,464);
    path(night ? mid : dark,493,505,640,528,791,483,678,537,794,522,598,577,434,534,580,544);
    ctx.restore();
    for(const [x,y,z] of [[336,95,1],[402,126,.8],[400,69,.57],[245,113,.42]]){
      const u=night ? x-135 : x;
      path(ink,u-31*z,y-9*z,u-15*z,y-8*z,u,y,u+14*z,y-13*z,u+32*z,y-16*z,u+11*z,y-6*z,u,y+7*z,u-12*z,y);
    }
    path(ink,0,392,187,496,383,600,0,600);
    box(ink,31,305,23,142);box(ink,26,303,33,13);
    box(ink,155,406,15,111);box(ink,151,402,23,9);
    ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(35,319);
    ctx.quadraticCurveTo(72,430,162,417);ctx.stroke();
    path(ink,638,600,900,508,900,600);
    box(ink,837,458,29,97);box(ink,830,452,42,15);
    // Deterministic, small grain tile; no external texture request.
    const grain = surface(151,149), dot = grain.createImageData(151,149);
    for (let i=0;i<dot.data.length;i+=4) {
      dot.data[i]=dot.data[i+1]=dot.data[i+2]=rand()*256;dot.data[i+3]=39;
    }
    grain.putImageData(dot,0,0);
    ctx.globalCompositeOperation="soft-light";
    box(ctx.createPattern(grain.canvas,"repeat"),0,0,900,600);
    release(grain.canvas);
    ctx.restore();
  }

  const modes = [
    ["wipe", "境界", "M3 3h18v18H3zM12 1v22M6 9l3 3-3 3M18 9l-3 3 3 3"],
    ["row", "左右", "M2 4h8v16H2zM14 4h8v16h-8z"],
    ["column", "上下", "M4 2h16v8H4zM4 14h16v8H4z"],
    ["flip", "切替", "M3 8h17l-5-5M21 16H4l5 5"],
    ["blend", "重ねる", "M3 3h13v13H3zM8 8h13v13H8z"],
    ["difference", "差分", "M3 3h18v18H3zM8 8h8v8H8zM4 16l4-4M11 20l4-4M9 8l4-4M16 12l4-4"]
  ];
  const effects = {
    original: ["原画"], gray: ["グレースケール"], edge: ["輪郭を抽出"],
    steps: ["明暗を段階に分ける","階調",2,8,4,"段階"],
    blur: ["ぼかして大きな形を見る","半径",1,7,2,"%"],
    shape: ["シルエット","境目",0,255,128,""]
  };
  const guides = {
    thirds: "三分割", center: "中央線", diagonal: "対角線", golden: "黄金比",
    x: "縦の補助線", y: "横の補助線", margin: "余白を囲う"
  };
  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true" width="20" height="20"><path d="${d}"/></svg>`;
  const action = (id, content, label = "") =>
    `<button type="button" data-fi-act="${id}"${label ? ` aria-label="${label}"` : ""}>${content}</button>`;
  const range = (id, text, value = 50, min = 0, max = 100, suffix = "%") =>
    `<label class="fi-range">${text}<input type="range" min="${min}" max="${max}" step="1" value="${value}" data-fi-range="${id}" autocomplete="off"><span>${value}${suffix}</span></label>`;
  const fileRow = key => `<div class="fi-slot" data-fi-slot="${key}">
      <input type="file" aria-label="画像${key}" autocomplete="off" data-fi-file="${key}" accept="image/png,image/jpeg,image/webp" hidden>
      ${action("pick" + key, `<b>${key}</b> <span>画像を選ぶ</span>`)}
      ${action("erase" + key, icon("M4 4l16 16M20 4L4 20"), `画像${key}を削除`)}
    </div>`;

  const markup = `
  <div class="fi-heading">
    <h1>画像を見比べる</h1>
    <p>画像は端末内で比較。送信・保存はしません。</p>
  </div>
  <div class="fi-grid">
    <div class="fi-files">
      <div class="fi-picker">
        ${fileRow("A")}
        ${action("swap",icon("M2 8h19l-6-6M22 16H3l6 6"),"画像AとBを入れ替える")}
        ${fileRow("B")}
      </div>
      <p class="fi-notice" role="status" aria-atomic="true"></p>
      <p class="fi-alert" role="alert"></p>
    </div>
    <div class="fi-display">
      <div class="fi-screen">
        <canvas class="fi-view" role="img" width="900" height="600" tabindex="0"></canvas>
        <div class="fi-seam" aria-hidden="true"><span>${icon("M10 6l-6 6 6 6M14 6l6 6-6 6")}</span></div>
        <div class="fi-poster">${action("try","作例の2枚で試す →")}</div>
      </div>
      <div class="fi-live">
        <div class="fi-wipe">${range("wipe","A の幅")}</div>
        <div class="fi-blend">${range("blend","B の濃さ")}</div>
        <div class="fi-flip">${action("showA","A を見る")}${action("showB","B を見る")}</div>
        <p class="fi-context"></p>
        <p class="fi-fit"></p>
      </div>
    </div>
    <div class="fi-controls">
      <div class="fi-modes" role="group" aria-label="比較方法">
        ${modes.map(([id,title,d]) => action(id,icon(d) + title)).join("")}
      </div>
      <div class="fi-zoom">
        ${action("minus","−","縮小")}<span class="fi-scale"></span>${action("plus","＋","拡大")}
        ${action("reset","元の位置","元の位置と倍率に戻す")}${action("thumbnail","縮小見本")}
      </div>
      <div class="fi-move">
        <p>画像をドラッグするか、矢印で2枚を一緒に動かせます。</p>
        ${["←","↑","↓","→"].map((x,i)=>action("move"+i,x,["左","上","下","右"][i]+"に画像を動かす")).join("")}
      </div>
      <div class="fi-analysis">
        <label class="fi-effect">見え方
          <select autocomplete="off">${Object.entries(effects).map(([key,[t]])=>`<option value="${key}">${t}</option>`).join("")}</select>
        </label>
        ${Object.entries(effects).filter(([,e]) => e.length > 1).map(([key,[,t,min,max,val,suffix]])=>range(key,t,val,min,max,suffix)).join("")}
        <fieldset><legend>構図のガイド</legend>
          <div class="fi-guides">
            ${Object.entries(guides).map(([id,title]) => `<label><input type="checkbox" data-fi-guide="${id}" autocomplete="off">${title}</label>`).join("")}
            ${action("clear","線を消す")}
          </div>
          ${range("x","左から")}${range("y","上から")}${range("margin","各辺から",10,1,45)}
          <p class="fi-guide-note"></p>
        </fieldset>
      </div>
    </div>
    <div class="fi-help">
      <p>PNG・JPEG・WebP の静止画に対応。1枚20,000,000バイトまで。長辺12,000px、2,400万画素以内。</p>
      <p>2枚まとめて画面にドロップするか、A・Bを別々に選べます。ページを離れると画像は消えます。</p>
    </div>
  </div>
  <div class="fi-data">
    <h2>元の画像の色と明るさ</h2>
    <p>下の数値は画像全体の縮小標本から求めた近似値です。ガイドや見え方の変更は含みません。</p>
    <div class="fi-comparison">
      ${labels.map(key => `<div class="fi-reading" data-fi-read="${key}">
        <h3></h3>
        <p class="fi-crop"></p>
        <p class="fi-raster"></p>
        <figure>
          <svg class="fi-histogram" role="img" height="100" viewBox="0 0 320 100" preserveAspectRatio="none"><path fill="currentColor"/></svg>
          <figcaption><span>暗 0</span><span class="fi-mean"></span><span>255 明</span></figcaption>
        </figure>
        <ol></ol>
        ${action("palette"+key, key+" の色だけを配色に渡す →")}
        <small class="fi-transfer">上の色だけをURLに入れて移動します。比較中の画像は残りません。</small>
      </div>`).join("")}
    </div>
    <details><summary>計算方法と限界</summary>
      <p>明るさは sRGB の赤・緑・青に 54・183・19 の重みを付け、合計を256で割り四捨五入。ヒストグラムは8段階ずつ32区間に分け、各画像の最多区間を同じ高さにしています。WCAGの相対輝度や視線の推定ではありません。</p>
      <p>透明部分を除き、半透明は不透明度で重み付けしています。主な色は各色成分を16段階でまとめ、近い色を最大5群に分けた平均色と占有率です。面積の小さな色や細い線は残らないことがあります。</p>
      <p>表示用に長辺3,072px・300万画素以内に縮小します。輪郭は中間灰色に重ねた明暗の変化をソーベル法で検出。シルエットは明暗の二値化で、被写体の自動認識ではありません。ぼかしは長辺に対する半径をとる平均フィルターです。変換時は長辺1,200px・72万画素以内です。</p>
      <p>余白を囲う線は各辺からの距離を示す目安です。良し悪しに点数を付けず、どの配置が意図に合うかをご自身で確かめてください。</p>
    </details>
  </div>`;


  function mount(host, options = {}) {
    const root = document.createElement("div");
    root.className = "fi";
    root.innerHTML = markup;
    host.replaceChildren(root);
    const q = s => root.querySelector(s);
    const button = id => q(`[data-fi-act="${id}"]`);
    const slider = id => q(`[data-fi-range="${id}"]`);
    const value = id => +slider(id).value;
    const reading = i => q(`[data-fi-read="${labels[i]}"]`);
    const visible = (el, show) => {el.hidden = !show;};
    const pressed = (id, state) => button(id).setAttribute("aria-pressed", String(state));
    const say = message => { q(".fi-notice").textContent = message; };
    const canvas = q(".fi-view"), ctx = canvas.getContext("2d");
    if (!ctx) {
      root.textContent = "画像比較には Canvas 2D の使えるブラウザが必要です。";
      return {destroy: () => root.remove()};
    }
    const files = labels.map(k => q(`[data-fi-file="${k}"]`));
    const slots = [null, null], generation = [0,0], loading = [false,false], errors = ["",""];
    const checker = surface(24,24);
    checker.fillStyle = "#dce0de"; checker.fillRect(0,0,24,24);
    checker.fillStyle = "#b8c1bf"; checker.fillRect(0,0,12,12); checker.fillRect(12,12,12,12);
    const grid = ctx.createPattern(checker.canvas,"repeat");
    const listeners = new AbortController();
    const bind = (obj,name,fn) => obj.addEventListener(name,fn,{signal:listeners.signal});
    const guidesOn = new Set();
    let zoom = 1, dx = 0, dy = 0, thumb = false, mode = "wipe", flipped = 0, effect = "original";
    let raf = 0, scratch, disposed = false, drag, boxes = [], pendingPreview = false, paintError = false;
    const count = () => slots.filter(Boolean).length;

    function dropFilter(slot) {
      if (!slot) return;
      release(slot.filter);
      slot.filter = null;
    }
    function evict(i) {
      if (slots[i]) {
        dropFilter(slots[i]);
        release(slots[i].proof);
        release(slots[i].picture);
        slots[i] = null;
      }
    }
    function cancel(i) {
      generation[i]++;
      loading[i] = false;
      errors[i] = "";
    }
    function setOrigin() {
      zoom = 1; dx = dy = 0; thumb = false;
    }
    // Cache a view-sized proof. A 12 MP source need not be resampled for
    // every pixel of a wipe, nor filtered at desktop resolution on a phone.
    // Zooming past the proof switches back to the full working surface.
    function toCanvas(slot,need) {
      if (effect==="original" && need>1200) return slot.picture;
      const edge = pendingPreview ? 384 : clamp(128*Math.ceil(need/128),320,1200);
      const area = pendingPreview ? 138_000 : 720_000;
      const proofKey = edge+"/"+area;
      let source = slot.picture;
      if (scaleOf(source.width,source.height,edge,area)<1) {
        if (!slot.proof || slot.proofKey!==proofKey) {
          release(slot.proof);
          slot.proof = copy(source,edge,area).canvas;
          slot.proofKey = proofKey;
        }
        source = slot.proof;
      }
      if (effect === "original") return source;
      const v = effects[effect].length > 1 ? value(effect) : 0;
      const key = [effect, v, proofKey].join("/");
      if (slot.filter && slot.key === key) return slot.filter;
      dropFilter(slot);
      const work = surface(source.width,source.height,true);
      work.drawImage(source,0,0);
      process(work, effect, v);
      slot.filter = work.canvas;
      slot.key = key;
      return slot.filter;
    }
    function layout(slot, i, w, h, kind) {
      const row = kind === "row", col = kind === "column";
      const vw = row ? w/2-2 : w, vh = col ? h/2-2 : h;
      const vx = row && i ? w-vw : 0, vy = col && i ? h-vh : 0;
      const z = thumb ? Math.min(1,112 / Math.max(vw,vh)) : zoom;
      const fit = Math.min(vw/slot.w,vh/slot.h);
      const iw = fit * slot.w * z, ih = fit * slot.h * z;
      const x = vx + (vw-iw)/2 + (thumb ? 0 : dx * iw/z);
      const y = vy + (vh-ih)/2 + (thumb ? 0 : dy * ih/z);
      return {x,y,iw,ih,vx,vy,vw,vh,scale:fit*z};
    }
    function clip(c,x,y,w,h) {
      c.beginPath();c.rect(x,y,Math.max(0,w),Math.max(0,h));c.clip();
    }
    function paint(c, i, background, opacity = 1) {
      const {x,y,iw,ih,vx,vy,vw,vh} = boxes[i];
      c.save();clip(c,vx,vy,vw,vh);
      if (background) { c.fillStyle=background; c.fillRect(x,y,iw,ih); }
      c.globalAlpha = opacity;
      const need = Math.max(iw,ih) * c.getTransform().a;
      c.drawImage(toCanvas(slots[i],need),x,y,iw,ih);
      c.restore();
    }
    function comparison(w,h,dpr) {
      if (!scratch || scratch.canvas.width !== canvas.width || scratch.canvas.height !== canvas.height) {
        release(scratch?.canvas);
        scratch = surface(canvas.width,canvas.height);
      }
      const [a,b] = boxes, left = Math.max(a.x,b.x), top = Math.max(a.y,b.y);
      const right = Math.min(a.x+a.iw,b.x+b.iw), bottom = Math.min(a.y+a.ih,b.y+b.ih);
      ctx.save();
      clip(ctx,left,top,right-left,bottom-top);
      const matte = "#808080";
      paint(ctx,0,matte);
      scratch.setTransform(dpr,0,0,dpr,0,0);
      scratch.imageSmoothingQuality = "high";
      scratch.fillStyle=matte;scratch.fillRect(0,0,w,h);
      paint(scratch,1,null);
      ctx.setTransform(1,0,0,1,0,0);
      ctx.globalCompositeOperation="difference";
      ctx.drawImage(scratch.canvas,0,0);
      ctx.restore();
    }
    function guideLines(b) {
      if (!guidesOn.size) return;
      const {x,y,iw,ih,vx,vy,vw,vh} = b;
      ctx.save();clip(ctx,vx,vy,vw,vh);clip(ctx,x,y,iw,ih);
      ctx.beginPath();
      function line(a,b,c,d) {ctx.moveTo(x+a*iw,y+b*ih);ctx.lineTo(x+c*iw,y+d*ih);}
      function cross(t) {line(t,0,t,1);line(0,t,1,t);}
      for (const g of guidesOn) {
        if (g === "center") cross(.5);
        if (g === "thirds") {cross(1/3);cross(2/3);}
        if (g === "diagonal") {line(0,0,1,1);line(0,1,1,0);}
        if (g === "golden") {cross((3-Math.sqrt(5))/2);cross((Math.sqrt(5)-1)/2);}
        if (g === "x") line(value("x")/100,0,value("x")/100,1);
        if (g === "y") line(0,value("y")/100,1,value("y")/100);
        if (g === "margin") {
          const r = value("margin")/100, mx = iw*r, my = ih*r;
          ctx.fillStyle = "rgba(0,0,0,.4)";
          ctx.fillRect(x,y,iw,my);ctx.fillRect(x,y+ih-my,iw,my);
          ctx.fillRect(x,y+my,mx,ih-2*my);ctx.fillRect(x+iw-mx,y+my,mx,ih-2*my);
          ctx.rect(x+mx,y+my,iw-2*mx,ih-2*my);
        }
      }
      ctx.strokeStyle="#081112aa";ctx.lineWidth=2.6;ctx.stroke();
      ctx.strokeStyle="#fff";ctx.lineWidth=1.1;ctx.stroke();
      ctx.restore();
    }

    function annotate(b,i) {
      const {x,y,iw,ih,vx,vy,vw,vh,scale} = b;
      const px = n => round(Math.max(n,0) * 100);
      const cuts = [px((vx-x)/iw),px((vy-y)/ih),px((x+iw-vx-vw)/iw),px((y+ih-vy-vh)/ih)];
      const cropped = ["左","上","右","下"].flatMap((edge,i) => cuts[i] ? [edge+cuts[i]+"%"] : []);
      const pos = !thumb && (dx||dy)
        ? "枠の中心から " + [dx && (dx<0?"左":"右")+px(Math.abs(x+iw/2-vx-vw/2)/vw)+"%",dy && (dy<0?"上":"下")+px(Math.abs(y+ih/2-vy-vh/2)/vh)+"%"].filter(Boolean).join("・")
        : "中央";
      const text = [round(iw)+"×"+round(ih)+" CSS px（原寸の"+(scale*100).toFixed(1)+"%）",
        pos, cropped.length ? "枠外 "+cropped.join("・") : "切り抜きなし"].join(" ／ ");
      const el = reading(i).querySelector(".fi-crop");
      if (el.textContent !== text) el.textContent = text;
    }

    function draw() {
      raf=0;
      if (disposed || document.hidden || !root.isConnected) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!(w && h)) return;
      const dpr = Math.min(window.devicePixelRatio || 1,1.5,Math.sqrt(1_800_000 / (w*h)));
      if (canvas.width !== round(w*dpr)) canvas.width = round(w*dpr);
      if (canvas.height !== round(h*dpr)) canvas.height = round(h*dpr);
      const n = count(), kind = n === 2 ? mode : "single";
      const seam = value("wipe");
      if (kind !== "difference" && scratch) { release(scratch.canvas); scratch=null; }
      q(".fi-seam").style.left = seam + "%";
      q(".fi-seam span").hidden = seam === 0 || seam === 100;
      ctx.setTransform(1,0,0,1,0,0);
      ctx.fillStyle="#283934";ctx.fillRect(0,0,canvas.width,canvas.height);
      if (!n) {
        q(".fi-fit").textContent="";
        for (let i = 0; i < 2; i++) {
          ctx.save();
          clip(ctx,i*canvas.width/2,0,canvas.width/2,canvas.height);
          ferry(ctx, i === 1);
          ctx.restore();
        }
        ctx.fillStyle="#fff";ctx.fillRect(canvas.width/2,0,2,canvas.height);
        canvas.setAttribute("aria-label","作例の予告。手前に船を大きく置いた夕景と、同じ埠頭を引いて描いた夜景。");
        return;
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.imageSmoothingQuality = "high";
      boxes = slots.map((s,i) => s && layout(s,i,w,h,kind));
      const single = slots[0] ? 0 : 1;
      const separate = kind==="row" || kind==="column";
      if (kind === "single") paint(ctx,single,grid);
      else if (separate) {paint(ctx,0,grid); paint(ctx,1,grid);}
      else if (kind === "wipe") {
        const x = seam*w/100;
        ctx.save();clip(ctx,0,0,x,h);paint(ctx,0,grid);ctx.restore();
        ctx.save();clip(ctx,x,0,w-x,h);paint(ctx,1,grid);ctx.restore();
      } else if (kind === "flip") paint(ctx,flipped,grid);
      else if (kind === "blend") {paint(ctx,0,grid);paint(ctx,1,null,value("blend")/100);}
      else comparison(w,h,dpr);
      if (separate) boxes.forEach(guideLines);
      else guideLines(boxes[kind === "flip" ? flipped : single]);
      boxes.forEach((b,i)=> {if(b) annotate(b,i);});
      const caption = {
        single:"画像"+labels[single]+"を表示", wipe:"左A "+seam+"%、右B "+(100-seam)+"%",
        row:"左A・右B",column:"上A・下B",flip:labels[flipped]+"だけを表示",
        blend:"画像AにBを不透明度"+value("blend")+"%で重ねた状態",
        difference:"2枚の重なる部分のRGB絶対差。黒は一致"
      }[kind];
      const mismatch = n === 2 && (slots[0].w !== slots[1].w || slots[0].h !== slots[1].h);
      const fit = q(".fi-fit");
      const fitText = mismatch ? slots.map((s,i) => labels[i]+" "+s.w+"×"+s.h+" px").join("・")+
        (thumb || zoom === 1 ? "。比率を保って中央揃え。" : "。同じ倍率で拡大中。枠外の範囲は下の分析へ。") : "";
      if(fit.textContent!==fitText) fit.textContent=fitText;
      canvas.setAttribute("aria-label",caption+"。"+effects[effect][0]+"。"+(thumb?"縮小見本":round(zoom*100)+"%。拡大後に矢印キーで移動、0で戻す。"));
    }
    function render() {
      if (raf || disposed || document.hidden) return;
      raf=requestAnimationFrame(() => {
        try {draw(); paintError = false;}
        catch {
          raf=0;
          q(".fi-alert").textContent=memoryError;
          if (paintError || (effect==="original" && mode==="wipe")) return;
          paintError=true;
          effect="original";mode="wipe";slots.forEach(dropFilter);
          q(".fi-effect select").value = effect;refresh();
        }
      });
    }


    // Only calculated numbers and six-digit colours enter the readout.
    function readings() {
      slots.forEach((slot,i) => {
        const pane = reading(i), histogram=pane.querySelector(".fi-histogram");
        visible(pane,!!slot);
        pane.querySelector("ol").replaceChildren();
        pane.querySelector("path").removeAttribute("d");
        histogram.removeAttribute("aria-label");
        for (const el of pane.querySelectorAll("h3, p, .fi-mean")) el.textContent="";
        visible(pane.querySelector(".fi-transfer"),false);
        if (!slot) return;
        const {width,height,hist,opacity,mean,palette} = slot.analysis;
        const {picture,w,h,title} = slot;
        pane.querySelector("h3").textContent=labels[i]+"　"+title+"　"+w+"×"+h+" px";
        pane.querySelector(".fi-raster").textContent=
          (w!==picture.width||h!==picture.height ? "表示用 "+picture.width+"×"+picture.height+" ／ " : "")
          +"標本 "+width+"×"+height+" ／ 平均不透明度 "+(100*opacity).toFixed(1)+"%";
        const peak = Math.max(1,...hist);
        const plot = Array.from(hist,(a,i)=>a ? "M"+(i*10)+" 100v-"+Math.max(.5,round(96*a/peak))+"h9V100Z" : "").join("");
        pane.querySelector("path").setAttribute("d",plot);
        const stats = mean===null ? "全て透明です" : "明るさの平均 "+mean;
        pane.querySelector(".fi-mean").textContent=stats;
        const peakIndex = hist.indexOf(peak);
        histogram.setAttribute("aria-label",labels[i]+"の明度ヒストグラム。"+stats+
          (peakIndex < 0 ? "" : "。最多は"+peakIndex*8+"から"+(peakIndex*8+7)));
        for (const color of palette) {
          const li=document.createElement("li"), swatch=document.createElement("span");
          swatch.style.backgroundColor=color.hex;
          li.append(swatch, color.hex, Object.assign(document.createElement("span"), {
            textContent:(color.ratio*100).toFixed(1)+"%"
          }));
          pane.querySelector("ol").append(li);
        }
        const transfer = !!palette.length && typeof options.onPalette === "function";
        visible(button("palette"+labels[i]),transfer);
        visible(pane.querySelector(".fi-transfer"),transfer);
      });
    }

    function refresh() {
      const n=count();
      const busy = loading.some(Boolean);
      root.dataset.count=String(n);
      root.dataset.mode=mode;
      root.dataset.zoomed=String(zoom>1 && !thumb);
      for (let i=0;i<2;i++) {
        const key=labels[i], pick=button("pick"+key);
        const state = loading[i] ? "読込中" : slots[i] ? "変更" : "画像を選ぶ";
        pick.querySelector("span").textContent=state;
        pick.setAttribute("aria-label",key+" "+state+(slots[i] ? "（画像を差し替える）" : ""));
        pick.setAttribute("aria-busy",String(loading[i]));
        visible(button("erase"+key),!!slots[i]||loading[i]);
        button("erase"+key).setAttribute("aria-label",loading[i]?"画像"+key+"の読み込みを中止":"画像"+key+"を削除");
      }
      button("swap").disabled = !n || busy;
      button("try").disabled=busy;
      canvas.tabIndex=n?0:-1;
      visible(q(".fi-poster"),!n);
      visible(q(".fi-live"),!!n);
      visible(q(".fi-seam"),n===2 && mode==="wipe");
      visible(q(".fi-wipe"),n===2 && mode==="wipe");
      visible(q(".fi-blend"),n===2 && mode==="blend");
      visible(q(".fi-flip"),n===2 && mode==="flip");
      visible(q(".fi-controls"),!!n);
      visible(q(".fi-modes"),n===2);
      visible(q(".fi-data"),!!n);
      visible(q(".fi-move"),zoom>1 && !thumb);
      q(".fi-context").textContent=n===1
        ? (slots[0] ? "B" : "A")+"を選ぶと、2枚を並べたり重ねたりできます。"
        : {
          wipe:"",row:"左がA、右がBです。",column:"上がA、下がBです。",flip:"画面を押すと交互に切り替わります。",
          blend:"Aの上にBを重ねます。",difference:"重なる範囲のRGBの絶対差です。黒は一致。透過は灰色（128）に合成。"
        }[mode];
      q(".fi-scale").textContent=thumb?"縮小":round(zoom*100)+"%";
      button("minus").disabled=zoom<=1||thumb;
      button("plus").disabled=zoom>=8||thumb;
      button("reset").disabled=zoom===1&&!thumb;
      pressed("thumbnail",thumb);
      pressed("showA",!flipped);pressed("showB",!!flipped);
      for (const [key] of modes) pressed(key,mode===key);
      for (const key of ["x","y","margin"]) visible(slider(key).parentElement,guidesOn.has(key));
      for (const key of ["steps","blur","shape"]) visible(slider(key).parentElement,effect===key);
      q(".fi-guide-note").textContent=guidesOn.size && n===2 && ["blend","wipe","difference"].includes(mode)
        ? "線はAの画像を基準にしています。" : "";
      button("clear").disabled=!guidesOn.size;
      q(".fi-alert").textContent=errors.filter(Boolean).join(" ");
      render();
    }

    async function choose(i, file) {
      if (!file || disposed) return;
      cancel(i);
      const id=generation[i], active=() => !disposed && generation[i]===id;
      loading[i]=true;
      say(labels[i]+"を読み込んでいます。");refresh();
      try {
        const next=await load(file,active);
        if (!active()) {release(next?.picture);return;}
        evict(i);
        slots[i]=next;
        readings();
        say(labels[i]+"に"+next.title+"を表示しました。");
      } catch (e) {
        if (!active()) return;
        // Never expose browser error strings that may include a filename.
        const message = e instanceof ImageFault ? e.message : invalid;
        errors[i]=labels[i]+"："+message+(slots[i] ? "元の画像を残しました。" : "");
        say("");
      } finally {
        if (active()) {loading[i]=false; refresh();}
      }
    }
    function samples() {
      if (count() || loading.some(Boolean)) return;
      for (let i=0;i<2;i++) {
        const view=surface(1440,960);
        ferry(view,!!i);
        slots[i]={picture:view.canvas,w:1440,h:960,title:i?"作例・夜の便":"作例・夕の便",sample:true,analysis:analyze(view.canvas)};
        cancel(i);
      }
      setOrigin();mode="wipe";effect="original";q(".fi-effect select").value=effect;
      slider("wipe").value="50";slider("wipe").nextElementSibling.textContent="50%";
      readings();refresh();say("Aは夕景、Bは夜景。境界を左右に動かしてみてください。");
      slider("wipe").focus({preventScroll:true});
    }
    function erase(i) {
      drag=null;
      const pending=loading[i];
      cancel(i);
      if (!pending) {
        evict(i);
        release(canvas);
        release(scratch?.canvas);scratch=null;
        if (!count()) resetControls();
        q(".fi-fit").textContent="";
      }
      readings();refresh();
      say(labels[i]+(pending?"の読み込みを中止しました。":"だけを削除しました。"));
      button("pick"+labels[i]).focus({preventScroll:true});
    }
    function resetControls() {
      setOrigin();guidesOn.clear();mode="wipe";flipped=0;effect="original";
      q(".fi-effect select").value=effect;
      root.querySelectorAll("[data-fi-guide]").forEach(el=>el.checked=false);
      root.querySelectorAll("[data-fi-range]").forEach(el=>{
        el.value=el.defaultValue;
        writeValue(el);
      });
    }
    function move(x,y) {
      const d=(zoom-1)/2;
      dx=clamp(x,-d,d);dy=clamp(y,-d,d);
      render();
    }
    function zoomBy(dir) {
      if (thumb) return;
      zoom=clamp(zoom+dir*(zoom < 2 || (zoom===2 && dir<0) ? .25 : .5),1,8);
      move(dx,dy);refresh();
    }
    function pan(index) {
      if (thumb || zoom===1) return;
      const [x,y]=[[-1,0],[0,-1],[0,1],[1,0]][index];
      move(dx+x*.1,dy+y*.1);
    }
    function writeValue(el) {
      const id=el.dataset.fiRange, suffix=effects[id]?.[5]??"%";
      el.nextElementSibling.textContent=el.value+suffix;
      el.setAttribute("aria-valuetext",el.value+suffix);
    }
    function setWipe(x) {
      const el=slider("wipe");
      el.value=String(clamp(round(100*x/canvas.clientWidth),0,100));
      writeValue(el);render();
    }
    bind(root,"click",e => {
      const key=e.target.closest("button")?.dataset.fiAct;
      if (!key) return;
      if (key.startsWith("pick")) return files[key.endsWith("B")?1:0].click();
      if (key.startsWith("erase")) return erase(key.endsWith("B")?1:0);
      if (key==="try") return samples();
      if (key==="swap") {
        slots.reverse();errors.fill("");readings();refresh();say("AとBを入れ替えました。");return;
      }
      if (key.startsWith("palette")) {
        const i=key.endsWith("B")?1:0;
        const colors=slots[i]?.analysis.palette.map(c=>c.hex);
        if (!colors?.length || !options.onPalette) return;
        try {options.onPalette(colors); say(labels[i]+"の色だけを配色に渡しました。");}
        catch { say("色を渡せませんでした。下のHEX値をお使いください。"); }
        return;
      }
      if (key==="minus"||key==="plus") return zoomBy(key==="plus"?1:-1);
      if (key.startsWith("move")) return pan(+key.slice(-1));
      if (key==="clear") {
        guidesOn.clear();root.querySelectorAll("[data-fi-guide]").forEach(el=>el.checked=false);
      }
      if (key==="reset") setOrigin();
      if (key==="thumbnail") thumb=!thumb;
      if (key==="showA"||key==="showB") flipped=key==="showA"?0:1;
      if (modes.some(([m])=>m===key)) mode=key;
      refresh();
    });
    bind(root,"input",e=>{
      const el=e.target;
      if (!el.dataset.fiRange) return;
      writeValue(el);
      if (effects[el.dataset.fiRange]) pendingPreview=true;
      render();
    });
    bind(root,"change",e=>{
      const el=e.target;
      if (files.includes(el)) {
        const file=el.files[0];el.value="";
        choose(files.indexOf(el),file);return;
      }
      if (el===q(".fi-effect select")) {
        slots.forEach(dropFilter);
        effect=el.value;
      }
      if (el.dataset.fiGuide) {
        if (el.checked) guidesOn.add(el.dataset.fiGuide);
        else guidesOn.delete(el.dataset.fiGuide);
      }
      pendingPreview=false;
      refresh();
    });


    bind(canvas,"keydown",e=>{
      if (e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
      const i=["ArrowLeft","ArrowUp","ArrowDown","ArrowRight"].indexOf(e.key);
      if (e.key==="0") {setOrigin();refresh();}
      else if (e.key==="+" || e.key==="=") zoomBy(1);
      else if (e.key==="-") zoomBy(-1);
      else if (i>=0 && zoom>1 && !thumb) pan(i);
      else if ((i===0 || i===3) && count()===2 && mode==="wipe")
        setWipe((value("wipe")+(i===0?-1:1))*canvas.clientWidth/100);
      else if ((e.key===" " || e.key==="Enter") && count()===2 && mode==="flip") {
        flipped=1-flipped;refresh();
      } else return;
      e.preventDefault();
    });
    bind(canvas,"pointerdown",e=>{
      if (!e.isPrimary || e.button!==0 || !count()) return;
      const rect=canvas.getBoundingClientRect();
      const x=e.clientX-rect.left, y=e.clientY-rect.top;
      const wipe=count()===2 && mode==="wipe" && Math.abs(x-rect.width*value("wipe")/100)<=24;
      if (!wipe && (zoom===1 || thumb) && mode!=="flip") return;
      const box=boxes.find(b=>b && x>=b.vx && x<=b.vx+b.vw && y>=b.vy && y<=b.vy+b.vh);
      if (!box) return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy,box,wipe,moved:false};
      canvas.setPointerCapture(e.pointerId);
    });
    bind(canvas,"pointermove",e=>{
      if (!drag || drag.id!==e.pointerId) return;
      const x=e.clientX-drag.x,y=e.clientY-drag.y;
      if (Math.abs(x)+Math.abs(y)>4) drag.moved=true;
      if (drag.wipe) setWipe(e.clientX-canvas.getBoundingClientRect().left);
      else if (zoom>1 && !thumb) move(drag.dx+x*zoom/drag.box.iw,drag.dy+y*zoom/drag.box.ih);
    });
    bind(canvas,"pointerup",e=>{
      if (!drag || drag.id!==e.pointerId) return;
      if (!drag.moved && mode==="flip" && count()===2) {flipped=1-flipped;refresh();}
      drag=null;
    });
    for (const evt of ["pointercancel","lostpointercapture"]) bind(canvas,evt,()=>{drag=null;});

    // No navigation to dropped files. Read File objects only on explicit drop.
    bind(document,"dragover",e=>{
      if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
    });
    bind(document,"drop",e=>{
      if (!e.dataTransfer?.files.length) return;
      e.preventDefault();
      if (!root.contains(e.target)) return;
      const dropped=[...e.dataTransfer.files], key=e.target.closest("[data-fi-slot]")?.dataset.fiSlot;
      if (dropped.length>2 || (key && dropped.length>1)) {
        q(".fi-alert").textContent="A・Bには1枚ずつ、比較画面には2枚までドロップできます。";
        return;
      }
      if (dropped.length===2) {choose(0,dropped[0]);choose(1,dropped[1]);}
      else choose(key ? labels.indexOf(key) : slots[0] && !slots[1] ? 1 : 0,dropped[0]);
    });
    function purge() {
      drag=null;boxes=[];pendingPreview=false;
      cancelAnimationFrame(raf);raf=0;
      files.forEach((file,i)=>{file.value="";cancel(i);evict(i);});
      release(canvas);release(scratch?.canvas);scratch=null;
      resetControls();readings();say("");q(".fi-alert").textContent="";
      canvas.removeAttribute("aria-label");
      q(".fi-fit").textContent = "";
    }
    const observer=window.ResizeObserver ? new ResizeObserver(render) : null;
    observer?.observe(canvas);
    bind(window,"resize",render);
    bind(document,"visibilitychange",()=>{
      if (document.hidden) {cancelAnimationFrame(raf);raf=0;drag=null;}
      else render();
    });
    bind(window,"pagehide",purge);
    bind(window,"pageshow",e=>{if(e.persisted){refresh();say("画像はページを離れる際に消去しました。");}});
    resetControls();refresh();
    return {
      destroy() {
        if (disposed) return;
        disposed=true;
        listeners.abort();
        observer?.disconnect();
        purge();release(checker.canvas);
        root.remove();
      }
    };
  }

  window.FragmentaImage = Object.freeze({
    mount,
    extract: file=>load(file,()=>true,true),
  });
})();

