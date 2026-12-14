// Run the same argv-based renderer as the print shop. No filesystem or clock.
const modules = new Map();
async function printFrame({name, width, height, values, binaryURL}) {
  if (!modules.has(name)) {
    const binary = binaryURL ? Uint8Array.from(atob(binaryURL.split(',')[1]), c => c.charCodeAt(0)) : await (await fetch(name + '.wasm')).arrayBuffer();
    modules.set(name, await WebAssembly.compile(binary));
  }
  const args = [name, width, height, ...values, 0, 0].map(
    s => new TextEncoder().encode(s + '\0'));
  const rgb = new Uint8Array(width * height * 3);
  let offset = 0;
  const memory = () => instance.exports.memory.buffer;
  const set = (p, x) => new DataView(memory()).setUint32(p, x, true);
  const get = p => new DataView(memory()).getUint32(p, true);
  const instance = new WebAssembly.Instance(modules.get(name), {
    wasi_snapshot_preview1: {
      args_sizes_get(n, len) {
        set(n, args.length);
        set(len, args.reduce((a,b) => a + b.length, 0));
        return 0;
      },
      args_get(p, dest) {
        for (const a of args) {
          set(p, dest);
          new Uint8Array(memory(), dest, a.length).set(a);
          dest += a.length;
          p += 4;
        }
        return 0;
      },
      fd_write(fd, p, count, written) {
        let n = 0;
        for (;count--;p += 8) {
          const data = new Uint8Array(memory(), get(p), get(p+4));
          if (fd === 1) {
            rgb.set(data, offset);
            offset += data.length;
          }
          n += data.length;
        }
        set(written, n);
        return 0;
      },
      fd_fdstat_get: () => 8,
      fd_seek: () => 70,
      fd_close: () => 0,
      proc_exit(code) { throw Error('exit ' + code); }
    }
  });
  instance.exports._start();
  if (offset !== rgb.length) throw Error('Incomplete print');
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i=0,j=0;i<offset;) {
    rgba[j++] = rgb[i++];
    rgba[j++] = rgb[i++];
    rgba[j++] = rgb[i++];
    rgba[j++] = 255;
  }
  return new ImageData(rgba, width, height);
}
onmessage = async e => {
  try {
    const frame = await printFrame(e.data);
    postMessage(frame, [frame.data.buffer]);
  } catch (err) {
    postMessage(String(err));
  }
};
