// The narrows. All geometry in projected height units about the horizon.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <vector>
using namespace std;
struct C {
  float r, g, b;
  C operator+(C c) const { return {r + c.r, g + c.g, b + c.b}; }
  C operator*(float a) const { return {r * a, g * a, b * a}; }
};
float sat(float a) { return clamp(a, 0.f, 1.f); }
C mix(C a, C b, float u) { return a * (1 - sat(u)) + b * sat(u); }
uint32_t seed;
float rand1() {
  seed = seed * 1664525u + 1013904223u;
  return (seed >> 8) / 16777216.f;
}
float grainHash(int x, int y) {
  uint32_t a = x * 133337u + y * 341837u;
  a = (a ^ (a >> 16)) * 0x7feb352du;
  a = (a ^ (a >> 15)) * 0x846ca68bu;
  return (a ^ (a >> 16)) / 4294967296.f;
}
float noise(float x, float y) {
  int i = floor(x), j = floor(y);
  x -= i;
  y -= j;
  x *= x * (3 - 2 * x);
  y *= y * (3 - 2 * y);
  return (grainHash(i, j) * (1 - x) + grainHash(i + 1, j) * x) * (1 - y) +
         (grainHash(i, j + 1) * (1 - x) + grainHash(i + 1, j + 1) * x) * y;
}
int w, h, studyMode;
float scale, hor, cam, sun, alt, fog, t;
vector<C> img, reflection;
vector<unsigned char> dry;
struct P {
  float x, y;
};
void tri(P a, P b, P c, C col) {
  if (a.y > b.y)
    swap(a, b);
  if (b.y > c.y)
    swap(b, c);
  if (a.y > b.y)
    swap(a, b);
  for (int y = max(0, int(ceil(a.y))); y <= min(h - 1, int(floor(c.y))); y++) {
    P p = y < b.y ? a : b, q = y < b.y ? b : c;
    float l = a.x + (c.x - a.x) * (y - a.y) / (c.y - a.y + .000001f);
    float r = p.x + (q.x - p.x) * (y - p.y) / (q.y - p.y + .000001f);
    if (l > r)
      swap(l, r);
    fill_n(&img[y * w] + clamp(int(l + .5), 0, w),
           max(0, min(w, int(r + 1.0)) - max(0, int(l + .5))), col);
  }
}
void line(P a, P b, float d, C col) {
  float l = hypot(a.x - b.x, a.y - b.y) + .001;
  float x = d * (a.y - b.y) / l, y = d * (b.x - a.x) / l;
  P p{a.x + x, a.y + y}, q{b.x + x, b.y + y}, r{a.x - x, a.y - y},
      s{b.x - x, b.y - y};
  tri(p, q, r, col);
  tri(r, s, q, col);
}
void pine(float x, float y, float size, C c) {
  float lean = (rand1() - .5) * size * .16;
  tri({x + lean, y - size}, {x - size * .026f, y + 1},
      {x + size * .026f, y + 1}, c);
  for (int k = 1; k <= 10; k++) {
    float u = k * .09, dy = y - size * (1 - u), dx = x + lean * (1 - u);
    for (int s : {-1, 1}) {
      float d = s * size * (.02 + .18 * u) * (.3 + .7 * rand1());
      tri({dx, dy - .18f * size}, {dx + d, dy + size * .08f * rand1()},
          {dx - d * .2f, dy + size * .03f}, c);
    }
  }
}
C gold{255, 195, 108}, paper{255, 236, 173}, ink{9, 33, 43};
void sky() {
  for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++) {
      float u = (x - w * .5f) / scale, v = (hor - y) / scale;
      float d = hypot(u - sun, v - alt);
      float n = noise(u * 6, v * 48) + .4f * noise(u * 12, v * 140);
      C c = mix({255, 166, 102}, {74, 114, 134}, v * 1.68f + .11 * n);
      c = mix(c, gold, .42f / (1 + 6 * d) + sat((n - .75) * .5f));
      c = mix(c, paper, .86f / (1 + 35 * d * d));
      if (d < .069)
        c = {255, 254, 208};
      if (studyMode == 1)
        c = paper;
      img[y * w + x] = c;
    }
}
struct Peak {
  float x, y, width;
};
void ridge(int id, float base, C pigment, initializer_list<Peak> peaks) {
  seed = 1481 + id;
  float offset = cam * base;
  int level = hor + base * scale;
  vector<C> behind = img;
  float prev = 0;
  for (int i = 0; i < w; i++) {
    float x = (i - w * .5f) / scale + offset;
    float height = -.051;
    for (auto p : peaks) {
      float d = abs((x - p.x) / p.width);
      height =
          max(height, p.y * (1 - powf(d, id == 4 ? 4.f : 1.48f)) - .09f * d);
    }
    float rock = noise(x * 28, id) + .55f * noise(x * 76, id) +
                 .24f * noise(x * 184, id) + .11f * noise(x * 499, id);
    height += (rock - .95) * (id == 4 ? .036 : id == 6 ? .048 : .078);
    float y = level - height * scale;
    float mist = sat(fog * (1 - id * .135f));
    float glow = 1 / (1 + 9 * abs(x - offset - sun));
    C haze = mix({219, 153, 105}, paper, glow);
    C c = mix(pigment, haze, mist * .68);
    float slope = clamp((prev - height) * scale, -1.f, 1.f);
    prev = height;
    if (height <= 0)
      continue;
    int stride = max(1, int(scale / 260));
    for (int j = max(0, int(y)); j <= min(h - 1, level); j += stride) {
      float z = (level - j) / scale;
      float q = x - z * .19f + .018f * noise(x * 17, z * 9);
      float planes =
          noise(q * 27, id + z * 1.7) + .35f * noise(q * 121, id + z * 3);
      float light = sat((planes - (id == 4 ? .62 : .83)) * 2 + .16 * slope) *
                    (id == 4 ? .76f : ((sun > x - offset) ? .62f : .17f));
      C stone = mix(c, gold, light * (id == 4 ? .62f : .14f + .36f * glow));
      float f = sat(1 - z * 6 + .18f * noise(x * 9, z * 35));
      if (studyMode != 1)
        stone = mix(stone, haze, f * f * mist * .88f);
      else
        stone = c;
      for (int k = j; k < min({j + stride, level + 1, h}); k++)
        img[k * w + i] = stone;
    }
    seed = grainHash(int(floor(x * 334)), id) * 100000;
    if (id >= 4 && studyMode != 1 &&
        floor(x * 334) != floor((x - 1 / scale) * 334)) {
      float size = (.008 + rand1() * .039) * scale * id / 7;
      if (y > 0 && y < level - size * .2)
        pine(i, y + size * .12, size, c);
    }
  }
  // Mirror each ridge independently around its own shoreline.
  for (int j = int(hor); j < h; j++) {
    int b = level - abs(j - level);
    if (b < 0)
      continue;
    for (int i = 0; i < w; i++) {
      int k = b * w + i;
      if (img[k].r != behind[k].r) {
        reflection[j * w + i] = img[k];
        if (j <= level)
          dry[j * w + i] = 1;
      }
    }
  }
}
void boat() {
  float sz = .105f * scale;
  float x = w * .5f + scale * (.105f - .155f * cam - .009f * t),
        y = hor + .155f * scale;
  auto p = [=](float a, float b) -> P { return {x + a * sz, y - b * sz}; };
  C dark{47, 34, 33};
  tri(p(-.52, .085), p(-.33, -.011), p(.37, 0), dark);
  tri(p(-.52, .085), p(.37, 0), p(.5, .065), dark);
  line(p(0, 0), p(0, .99), sz * .009, dark);
  line(p(0, .95), p(-.46, .055), sz * .003, dark);
  line(p(0, .9), p(.42, .06), sz * .003, dark);
  for (int i = 0; i < 7; i++) {
    float a = i / 7.f, b = (i + 1) / 7.f;
    auto edge = [&](float u) {
      return p(.26f + .075f * sin(4 * u) - .19f * u, .10f + .79f * u);
    };
    auto mast = [&](float u) { return p(-.016f, .165f + .755f * u); };
    C color{212 + 39 * a, 49 + 46 * a, 27 + 15 * a};
    tri(mast(a), mast(b), edge(b), color);
    tri(mast(a), edge(a), edge(b), color * .91);
    line(mast(a), edge(a), sz * .005, dark);
  }
  tri(p(-.06, .80), p(-.34, .17), p(-.065, .23), {169, 47, 26});
  for (int j = 1; j < sz * .8 && int(y + j) < h; j++)
    for (int i = max(0, int(x - sz)); i < min(w, int(x + sz)); i++) {
      float u = i + sz * .09f * (noise(i / sz * 5, j / sz * 38 + t) - .5);
      if (u >= 0 && u < w && y > j)
        img[int(y + j) * w + i] =
            mix(img[int(y + j) * w + i], img[int(y - j) * w + int(u)],
                .6f * (1 - j / (sz * .8f)));
    }
}
int main(int argc, char **argv) {
  if (argc != 9)
    return 1;
  w = atoi(argv[1]);
  h = atoi(argv[2]);
  t = atof(argv[7]);
  studyMode = atoi(argv[8]);
  if (!isfinite(t) || abs(t) > 30 || !(abs(atof(argv[3])) <= 2) ||
      !(abs(atof(argv[5])) <= 2) ||
      !(atof(argv[4]) >= .7 && atof(argv[4]) <= 1.31) ||
      !(abs(atof(argv[6])) <= 2))
    return 1;
  if (w < 8 || h < 8 || w > 8192 || h > 8192)
    return 1;
  scale = min(float(h), w * 1.15f) / atof(argv[4]);
  hor = h * .65;
  cam = atof(argv[3]) + .58f * sin(.94 * t);
  sun = -.071f + .22f * atof(argv[5]);
  alt = .333f + .036f * atof(argv[5]) + .008f * t;
  fog = atof(argv[6]);
  img.resize(w * h);
  dry.resize(w * h);
  sky();
  reflection = img;
  for (int j = int(hor); j < h; j++)
    for (int i = 0; i < w; i++)
      reflection[j * w + i] = img[max(0, 2 * int(hor) - j) * w + i];
  ridge(1, .004, {158, 102, 99},
        {{-.5, .56, .51}, {.35, .39, .39}, {0, .23, .42}, {.95, .62, .61}});
  ridge(2, .013, {116, 83, 93},
        {{-.53, .5, .56}, {.19, .27, .29}, {.67, .49, .41}});
  ridge(3, .025, {74, 77, 87}, {{-.48, .39, .67}, {.64, .6, .48}});
  ridge(4, .043, {42, 77, 85}, {{.62, .42, .63}, {.44, .67, .241}});
  ridge(5, .067, {22, 65, 75},
        {{-.61, .36, .43}, {-.91, .78, .63}, {-.27, .23, .39}});
  ridge(6, .094, {11, 48, 62}, {{.76, .41, .54}, {.49, .19, .32}});
  ridge(7, .122, ink, {{-.87, .38, .67}, {-.52, .13, .43}});
  // Reflect visible sky and ridges, roughened by travelling wave normals.
  for (int j = int(hor); j < h; j++)
    for (int i = 0; i < w; i++) {
      float v = (j - hor) / scale, u = (i - w * .5f) / scale;
      float n = noise(26 * u, 672 * v + t * 2) +
                .6f * noise(58 * u + t, 1300 * v - t);
      float wave = n - .8f;
      int a = clamp(int(i + scale * v * .035 * wave), 0, w - 1);
      int b = clamp(int(j + scale * v * .25f * wave), int(hor), h - 1);
      C c = reflection[b * w + a];
      if (dry[j * w + i])
        continue;
      c = mix(c, {16, 73, 84}, sat(v * 1.45f + .13f - wave * .21f));
      float shine = sat(1 - abs(u - sun) / (.024f + .4f * v));
      c = mix(c, paper, shine * (.34f + wave));
      if (shine + n > 1.71f)
        c = {255, 243, 176};
      if (studyMode != 1)
        img[j * w + i] = c;
    }
  if (studyMode != 1) {
    boat();
    seed = 125;
    for (int i = 0; i < 8; i++) {
      float x =
          w * .5f + scale * (-.255f + .021f * i + .018f * t - .018f * cam);
      float y = hor - scale * (.40f + .024f * rand1() - .017f * min(i, 8 - i));
      float span = (.005f + .005f * rand1()) * scale;
      for (int s : {-1, 1}) {
        float dy = span * (.32f + .3f * sin(5 * t + i));
        P tip{x + s * span, y - dy},
            elbow{x + s * span * .43f, y - dy - .1f * span};
        tri({x, y}, {elbow.x, elbow.y + span * .2f}, elbow, ink);
        tri(tip, {elbow.x, elbow.y + span * .2f}, elbow, ink);
      }
    }
  }
  vector<unsigned char> rgb;
  for (int i = 0; i < w * h; i++) {
    C c = img[i];
    float grain = (grainHash(i % w, i / w) - .5) * 13;
    if (studyMode == 2)
      c = C{1, 1, 1} * (.299 * c.r + .587 * c.g + .114 * c.b);
    for (float u : {c.r, c.g, c.b})
      rgb.push_back(clamp(u + grain, 0.f, 255.f));
  }
  fwrite(rgb.data(), 1, rgb.size(), stdout);
}
