import * as T from "three";
import { light, rad, refs } from "./model.js";
import { topView } from "./svg.js";
const vertexShader = `
varying vec3 pos;
void main(){
 pos=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`;
const fragmentShader = `
varying vec3 pos;
uniform vec3 sun, pigment;
uniform float bands, power, blur, resolution;
uniform mat4 lightVP;
uniform sampler2D depths;
float shade(){
 vec3 uv=(lightVP*vec4(pos,1.)).xyz*.5+.5;
 if(resolution==0.||any(greaterThan(abs(uv-.5),vec3(.5)))) return 1.;
 float sum=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 sum+=step(uv.z-.0006,texture2D(depths,uv.xy+vec2(i,j)*blur/resolution).r);
 if(blur==0.)return sum;
 }
 return sum/9.;
}
void main(){
 vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
 float d=max(0.,dot(n,sun));
 if(bands==2.)d=step(.48,d)*.85;
 if(bands==3.)d=.43*step(.24,d)+.47*step(.72,d);
 gl_FragColor=vec4(pigment*(.36+.68*d*power*shade()),1.);
 #include <colorspace_fragment>
}`;
export function setup(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    stencil: false,
  });
  const gl = renderer.getContext(),
    scene = new T.Scene(),
    shell = new T.Scene();
  const main = new T.PerspectiveCamera(),
    front = new T.OrthographicCamera(-1.8, 1.8, 1.2, -1.2, 0.01, 100),
    side = front.clone();
  const h = 24,
    top = new T.OrthographicCamera(-h, h, h / 1.5, -h / 1.5, 0.01, 100);
  top.position.set(0, 30, 0);
  top.rotation.x = -Math.PI / 2;
  side.position.set(-10, 0.95, 0);
  side.rotation.y = -Math.PI / 2;
  const sunCam = new T.OrthographicCamera(-5, 5, 5, -5, 0.01, 30);
  const depth = new T.WebGLRenderTarget(512, 512, {
    depthTexture: new T.DepthTexture(512, 512),
  });
  const plain = new T.MeshBasicMaterial();
  const outline = new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: `
 void main(){
 vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
 vec2 n=(normalMatrix*normal).xy;
 p.xy+=n/max(.001,length(n))*vec2(.004,.006)*p.w;
 gl_Position=p;
 }`,
    fragmentShader: "void main(){gl_FragColor=vec4(.05,.11,.19,1.);}",
  });
  const uniforms = Object.fromEntries(
    ["sun", "bands", "power", "blur", "resolution", "lightVP", "depths"].map(
      (k) => [k, { value: null }],
    ),
  );
  const materials = new Map(),
    geometries = new Map(),
    up = new T.Vector3(0, 1, 0);
  function mesh(o, i) {
    const kind = o.a ? "rod" + o.R / o.r : o.round ? "sphere" : "box";
    if (!geometries.has(kind))
      geometries.set(
        kind,
        o.a
          ? new T.CylinderGeometry(o.R / o.r, 1, 1, 12)
          : o.round
            ? new T.SphereGeometry(0.5, 20, 14)
            : new T.BoxGeometry(),
      );
    if (!materials.has(o.color))
      materials.set(
        o.color,
        new T.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: {
            ...uniforms,
            pigment: { value: new T.Color("#" + o.color) },
          },
        }),
      );
    if (!scene.children[i]) {
      scene.add(new T.Mesh(geometries.get(kind), materials.get(o.color)));
      shell.add(new T.Mesh(geometries.get(kind), outline));
    }
    const m = scene.children[i],
      b = shell.children[i];
    m.geometry = b.geometry = geometries.get(kind);
    m.material = materials.get(o.color);
    m.quaternion.identity();
    if (o.a) {
      const a = new T.Vector3(...o.a),
        v = new T.Vector3(...o.b).sub(a);
      m.position.copy(a).addScaledVector(v, 0.5);
      m.scale.set(o.r, v.length(), o.r);
      m.quaternion.setFromUnitVectors(up, v.normalize());
    } else {
      m.position.set(...o.p);
      m.scale.set(...o.size);
    }
    b.position.copy(m.position);
    b.scale.copy(m.scale);
    b.quaternion.copy(m.quaternion);
  }
  let cam, aux, stats;
  function draw(s, w, width) {
    const pose = s.scene === "P-001",
      dual = s.view === "GL",
      W =
        3 *
        Math.max(1, Math.round((width * Math.min(devicePixelRatio, 1.5)) / 3)),
      H = (2 * W) / 3;
    if (canvas.width !== W * (dual ? 2 : 1) || canvas.height !== H)
      renderer.setSize(W * (dual ? 2 : 1), H, false);
    main.position.set(s.x, s.y, s.d);
    main.rotation.x = s.pitch * rad;
    main.fov = s.v;
    main.aspect = 1.5;
    main.far = 150;
    main.near = 0.02;
    main.updateProjectionMatrix();
    front.position.set(0, 0.95, s.back ? -10 : 10);
    front.rotation.y = s.back ? Math.PI : 0;
    const map = topView(s);
    top.position.z = map.z;
    top.zoom = 48 / map.width;
    top.updateProjectionMatrix();
    cam = pose ? front : main;
    aux = pose ? side : top;
    cam.updateMatrixWorld();
    aux.updateMatrixWorld();
    sunCam.position.set(...light(s)).multiplyScalar(14);
    sunCam.lookAt(0, 0, 0);
    sunCam.updateMatrixWorld();
    const values = {
      sun: new T.Vector3(...light(s)),
      lightVP: new T.Matrix4().multiplyMatrices(
        sunCam.projectionMatrix,
        sunCam.matrixWorldInverse,
      ),
      resolution: s.shadow,
      depths: s.shadow ? depth.depthTexture : null,
      ...s,
    };
    for (const key in uniforms) uniforms[key].value = values[key];
    w.parts.forEach(mesh);
    renderer.info.autoReset = false;
    renderer.info.reset();
    renderer.autoClear = false;
    renderer.setClearColor(0xc5dfe0);
    if (s.shadow) {
      depth.setSize(s.shadow, s.shadow);
      renderer.setRenderTarget(depth);
      renderer.clear();
      scene.children.forEach((m, i) => {
        const tag = w.parts[i]?.tag;
        m.visible =
          tag === "post" || tag === "ball" || (tag === "body" && s.body);
      });
      scene.overrideMaterial = plain;
      renderer.render(scene, sunCam);
      scene.overrideMaterial = null;
      renderer.setRenderTarget(null);
    } else if (depth.width > 1) {
      depth.dispose();
      depth.setSize(1, 1);
    }
    scene.children.forEach((m, i) => {
      const o = w.parts[i];
      m.visible = !!o && (o.tag !== "body" || s.body);
      shell.children[i].visible =
        m.visible && ["body", "post", "ball"].includes(o.tag);
    });
    renderer.clear();
    scene.overrideMaterial = pose && s.lineOnly ? plain : null;
    for (const [i, c] of (dual ? [cam, aux] : [cam]).entries()) {
      renderer.setViewport(i * W, 0, W, H);
      renderer.render(scene, c);
      if (s.outline || (pose && s.lineOnly)) renderer.render(shell, c);
    }
    stats = {
      W,
      H,
      draws: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      projection: cam.projectionMatrix.elements.slice(),
      view: cam.matrixWorldInverse.elements.slice(),
      auxPV: new T.Matrix4().multiplyMatrices(
        aux.projectionMatrix,
        aux.matrixWorldInverse,
      ).elements,
      bufferBytes: [...geometries.values()].reduce(
        (n, g) =>
          n +
          g.index.array.byteLength +
          Object.values(g.attributes).reduce(
            (a, b) => a + b.array.byteLength,
            0,
          ),
        0,
      ),
    };
  }
  // Separate point pass, actual raster samples in bottom-left coordinates.
  function probe() {
    const { W, H } = stats,
      rt = new T.WebGLRenderTarget(W, H),
      points = new T.Scene();
    const geo = new T.BufferGeometry().setFromPoints(
      refs.map((p) => new T.Vector3(...p)),
    );
    const mat = new T.PointsMaterial({ size: 1, sizeAttenuation: false });
    points.add(new T.Points(geo, mat));
    renderer.setRenderTarget(rt);
    renderer.setClearColor(0);
    renderer.clear();
    renderer.render(points, cam);
    const data = new Uint8Array(W * H * 4),
      hits = [];
    renderer.readRenderTargetPixels(rt, 0, 0, W, H, data);
    for (let i = 0; i < W * H; i++)
      if (data[i * 4])
        hits.push([((i % W) + 0.5) / W, 1 - (Math.floor(i / W) + 0.5) / H]);
    renderer.setRenderTarget(null);
    rt.dispose();
    mat.dispose();
    geo.dispose();
    return hits;
  }
  function shadowProbe(profile = false) {
    const rt = new T.WebGLRenderTarget(64, 600);
    const c = new T.OrthographicCamera(-0.32, 0.32, 3, -3, 0.01, 100);
    c.position.set(1.24, 10, 0);
    c.rotation.x = -Math.PI / 2;
    scene.children.forEach((m, i) => (m.visible = i === 0));
    renderer.setRenderTarget(rt);
    renderer.clear();
    renderer.render(scene, c);
    const data = new Uint8Array(600 * 64 * 4),
      hits = [];
    renderer.readRenderTargetPixels(rt, 0, 0, 64, 600, data);
    for (let i = 0; i < 600; i++)
      if (data[(i * 64 + 32) * 4] < data[i * 256] * 0.85)
        hits.push((299.5 - i) / 100);
    renderer.setRenderTarget(null);
    rt.dispose();
    if (profile)
      return Array.from(
        { length: 41 },
        (_, i) => data[((486 + i) * 64 + 32) * 4],
      );
    return [Math.min(...hits), Math.max(...hits)];
  }
  return {
    draw,
    probe,
    shadowProbe,
    gl,
    stats: () => stats,
    dispose() {
      for (const a of [
        ...geometries.values(),
        ...materials.values(),
        plain,
        outline,
        depth,
      ])
        a.dispose();
      renderer.dispose();
    },
  };
}
