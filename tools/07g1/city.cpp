// The last ferry. Artwork and software scan converter. C++17
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <vector>
using namespace std;
struct Point {
  double x, y;
};
using C = int;
constexpr C ink = 0x0d151e, red = 0xff3924, paper = 0xffefc6;
int W, H, mode;
double scale, dx, dy, cam, light, fog, t;
vector<unsigned char> rgb;
uint32_t seed = 721;
double rnd() {
  seed ^= seed << 13;
  seed ^= seed >> 17;
  seed ^= seed << 5;
  return seed / 4294967296.;
}
C blend(C a, C b, double f) {
  f = clamp(f, 0., 1.);
  int c = 0;
  for (int i : {0, 8, 16})
    c |= int(((a >> i) & 255) * (1 - f) + ((b >> i) & 255) * f) << i;
  return c;
}
void span(int y, int x, int end, C c) {
  if (y < 0 || y >= H)
    return;
  auto p = rgb.data() + 3 * (y * W + clamp(x, 0, W));
  for (int i = max(x, 0); i < min(end, W); i++) {
    *p++ = c >> 16;
    *p++ = c >> 8;
    *p++ = c;
  }
}
void poly(C c, initializer_list<Point> points) {
  Point p[32];
  int n = 0;
  double a = H, b = 0;
  for (auto v : points) {
    p[n++] = {v.x * scale + dx, v.y * scale + dy};
    a = min(a, p[n - 1].y);
    b = max(b, p[n - 1].y);
  }
  for (int y = max(0, int(a)); y < min(H, int(b) + 1); y++) {
    double x[32];
    int k = 0;
    for (int i = 0; i < n; i++) {
      auto u = p[i], v = p[(i + 1) % n];
      double h = y + .5;
      if ((u.y > h) != (v.y > h))
        x[k++] = u.x + (v.x - u.x) * (h - u.y) / (v.y - u.y);
    }
    sort(x, x + k);
    for (int j = 1; j < k; j += 2)
      span(y, round(x[j - 1]), round(x[j]), c);
  }
}
void box(C c, double x, double y, double w, double h) {
  poly(c, {{x, y}, {x + w, y}, {x + w, y + h}, {x, y + h}});
}
void line(C c, double x, double y, double X, double Y, double w) {
  double f = w * .5 / hypot(X - x, Y - y), a = (Y - y) * f, b = (x - X) * f;
  poly(c, {{x + a, y + b}, {X + a, Y + b}, {X - a, Y - b}, {x - a, y - b}});
}
void disk(C c, double x, double y, double r) {
  x = x * scale + dx;
  y = y * scale + dy;
  r *= scale;
  for (int j = max(0, int(y - r)); j < min(H, int(y + r) + 1); j++) {
    double d = sqrt(max(0., r * r - (j + .5 - y) * (j + .5 - y)));
    span(j, round(x - d), round(x + d), c);
  }
}
void wire(C c, double x, double y, double X, double Y, double sag, double w) {
  double px = x, py = y;
  for (int i = 1; i <= 70; i++) {
    double s = i / 70., a = x + s * (X - x),
           b = y + s * (Y - y) + 4 * s * (1 - s) * sag;
    line(c, px, py, a, b, max(w, 1.1 / scale));
    px = a;
    py = b;
  }
}
C mist(double d) {
  return blend(ink,
               mode == 1                  ? 0xf8b370
               : (mode == 0 || mode == 3) ? 0xb4cac9
                                          : 0xffaf79,
               (mode == 1 ? round(d * 3) / 3 : d) * fog);
}
void tower(double x, double y, double width, double depth, int s) {
  dx -= cam * depth;
  C c = mist(1 - depth), shade = mist(.91 - depth),
    edge = blend(c, paper, .15 + .09 * s * light);
  double w = width * s, k = width / 170;
  box(c, x, y, w, 2000);
  box(shade, x + w * .31, y, w * .69, 2000);
  box(c, x + w * .18, y - 19 * k, w * .59, 22 * k);
  for (int i = 0; i < 10; i++) {
    double a = x + w * (.23 + rnd() * .4), h = (30 + rnd() * 124) * k;
    box(c, a, y - h, 1 * k, h);
    box(c, a - 2 * k, y - h * .5, 4 * k, h * .5);
    if (i == 3)
      box(red, a, y - h, 2 * k, 2 * k);
  }
  // recessed shafts, lift fins and service decks
  for (int i = 0; i < 5; i++)
    box(shade, x + w * (.04 + i * .045), y, w * .017, 1800);
  for (double j = y + 8 * k; j < 1140; j += k * 98) {
    box(shade, x, j, w, 15 * k);
    for (int i = 0; i < 32; i++) {
      double a = x + i * w / 32;
      if (rnd() < .54)
        box(rnd() < .1 ? paper : edge, a, j + 8 * k, w * .021, k * 1.6);
      if (mode == 3)
        box(edge, a, j, w * .002, 95 * k);
    }
    double a = x - w * .059;
    box(c, a, j + 25 * k, w * .58, k * 11);
    poly(shade, {{a, j + 36 * k},
                 {x + w * .5, j + 36 * k},
                 {x + w * .45, j + 58 * k},
                 {x + w * .045, j + 58 * k}});
    box(edge, a, j + 25 * k, w * .58, k * 1.4);
    for (int i = 0; i < 15; i++)
      box(c, a + w * i * .038, j + 19 * k, k, k * 7);
    box(c, a, j + 19 * k, w * .57, k);
  }
  box(edge, x, y, k, 1900);
  dx += cam * depth;
}
void bridge(double y, double h, double slope, double z) {
  dx -= cam * z;
  C c = mist(1 - z);
  auto Y = [&](double x) { return y + (x - 800) * slope; };
  for (double x = -400; x < 2100; x += h) {
    line(c, x, Y(x), x + h, Y(x + h) + h, h * .09);
    line(c, x, Y(x) + h, x + h, Y(x + h), h * .09);
    box(c, x, Y(x) - .24 * h, .07 * h, 1.24 * h);
    if (mode == 3)
      disk(paper, x, Y(x) + h, h * .05);
  }
  for (double i : {-.24, 0., 1.})
    line(c, -400, Y(-400) + i * h, 2200, Y(2200) + i * h,
         h * (i < 0 ? .025 : .2));
  dx += cam * z;
}
void render() {
  double sun = 975 + light * 185;
  for (int y = 0; y < H; y++) {
    double v = (y - dy) / scale;
    C c = blend((mode == 0 || mode == 3) ? 0x547586 : 0xc74739,
                (mode == 0 || mode == 3) ? 0xe8edcd : 0xffcb88,
                mode == 1 ? .55 : (v + 180) / 730);
    span(y, 0, W, c);
  }
  if (mode != 1)
    for (int y = 0; y < H; y++) {
      double v = (y - dy) / scale;
      for (int x = 0; x < W; x++) {
        double u = (x - dx) / scale;
        double f = clamp(1. - hypot(u - sun, v - 365) / 495, 0., 1.);
        auto p = rgb.data() + 3 * (y * W + x);
        C c = blend(p[0] * 65536 + p[1] * 256 + p[2], 0xff8849,
                    min(1., f * f * 1.85));
        span(y, x, x + 1, c);
      }
    }
  disk(paper, sun, 365, mode == 1 ? 214 : 155);
  for (int i = 0; i < 150; i++) {
    double y = 290 + 360 * rnd();
    double h = .25 + rnd() * 1.3, w = 10 + rnd() * 234, x = rnd() * 1850;
    box(blend(paper, 0xff9961, rnd()), x, y, w, h);
  }
  for (int j = 0; j < 3; j++)
    for (double x = -300; x < 1800;) {
      double w = 24 + rnd() * 89;
      tower(x, 370 + j * 85 + rnd() * 235 + (abs(x - 895) < 194 ? 234 : 0), w,
            .09 + j * .105, 1);
      x += w * .88;
    }
  bridge(721, 11, -.05, .35);
  tower(1100, 283, 158, .41, 1);
  tower(680, 175, 205, .49, -1);
  tower(1245, 105, 180, .54, 1);
  bridge(787, 21, .097, .56);
  tower(538, -154, 329, .64, -1);
  tower(1175, 536, 273, .68, 1);
  // stepped cantilevers
  for (int s : {-1, 1}) {
    dx -= cam * .84;
    double x = s < 0 ? 355 : 1330;
    for (int i = -1; i < 3; i++) {
      double y = -108 + 340 * i;
      C c = mist(.14);
      poly(c, {{x, y},
               {x + s * 700, y - 270},
               {x + s * 700, y + 760},
               {x + 58 * s, y + 340},
               {x + 58 * s, y + 232},
               {x, y + 173}});
      for (int n = 0; n < 9; n++)
        line(ink, x, y + 5 + n * 16, x + s * 750, y - 266 + n * 24, 10);
      poly(ink, {{x, y + 173},
                 {x + s * 700, y - 29},
                 {x + s * 700, y + 183},
                 {x + 58 * s, y + 232}});
      for (int j = 0; j < 5; j++)
        box(ink, x + s * (2 + j * 9), y + 176, 3, 168);
    }
    dx += cam * .84;
  }
  bridge(64, 49, -.126, .78);
  for (int i = 0; i < 6; i++)
    wire(ink, 240 - cam * .84 / scale, -130 + i * 21, 1590 - cam * .84 / scale,
         12 - i * 29, 223 + i * 9, i == 0 ? 4 : 1.4);
  for (int i = 0; i < 3; i++)
    wire(ink, 169 - cam * .84 / scale, 300 + i * 31, 645 - cam * .49 / scale,
         248, 115 + i * 9, 2);
  tower(1440, -440, 960, .99, 1);
  tower(182, -466, 940, .98, -1);
  // Signal pier, elevator struts, stencilled berth number.
  dx -= cam * .99;
  poly(ink, {{1335, 294},
             {1445, 251},
             {1670, 279},
             {1670, 1390},
             {1412, 1390},
             {1412, 676},
             {1335, 551}});
  for (int j = 0; j < 6; j++) {
    double x = 1343 + j * 11;
    box(0x39404a, x, 273, 2, 267);
    line(0x39404a, x, 540, x + 72, 661, 2);
    box(ink, x - 2, 236 - j * 14, 5, 74 + j * 14);
  }
  box(0x99342e, 1420, 255, 109, 289);
  box(0xd94532, 1420, 255, 7, 289);
  for (double x : {1433., 1477.}) {
    C p = 0xffcea3;
    box(p, x, 299, 36, 61);
    box(0x99342e, x + 8, 307, 20, 45);
  }
  box(0xffcea3, 1484, 330, 22, 8);
  box(0x99342e, 1475, 338, 22, 14);
  for (int i = 0; i < 15; i++)
    box(ink, 1420, 440 + i * 7, 109, i * .38);
  for (int i = 0; i < 7; i++) {
    double y = 550 + 102 * i;
    line(0x29323c, 1416, y + 3, 1680, y + 19, 4);
    line(0x29323c, 1416, y + 3, 1630, y + 104, 8);
    line(0x29323c, 1416, y + 105, 1630, y, 8);
    for (int j = 0; j < 12; j++)
      box(j % 5 ? 0x29323c : paper, 1423 + j * 12, y + 13, 6, 2);
  }
  dx += cam * .99;
  // flock
  for (int i = 0; i < 13; i++) {
    double x = 948 + rnd() * 200 - 18 * t,
           y = 241 + rnd() * 75 + sin(t + i) * 4, a = 3 + rnd() * 6;
    line(ink, x, y, x - a, y - a * .45, 1.45);
    line(ink, x, y, x + a, y - a * (.45 + .5 * sin(7 * t + i)), 1.5);
  }
  dx -= cam;
  poly(ink, {{-600, 646},
             {890, 646},
             {890, 668},
             {773, 687},
             {390, 1230},
             {-600, 1600}});
  poly(0x34404a, {{-400, 646}, {890, 646}, {685, 661}, {-400, 703}});
  line(paper, 0, 646, 889, 646, 2);
  for (int i = 0; i < 6; i++)
    line(0x28303a, 0, 735 + i * 56, 770, 683, 4);
  for (int i = 0; i < 60; i++) {
    double x = 871 + i * 16, y = 668 + i * 11;
    box(ink, x, y, 22, 13);
    box(ink, x, y - 40, 2, 41);
  }
  line(ink, 871, 628, 1831, 1288, 3);
  line(ink, 870, 679, 1831, 1339, 8);
  for (int i = 0; i < 10; i++)
    box(ink, 243 + i * 55, 611, 3, 35);
  line(ink, 239, 610, 740, 610, 3);
  line(ink, 239, 626, 740, 626, 1);
  // traveller
  double x = 804;
  line(ink, x, 607, x - 8, 647, 6);
  line(ink, x + 5, 609, x + 11, 647, 6);
  disk(ink, x + 5, 565, 8);
  poly(ink, {{x - 10, 575},
             {x + 11, 573},
             {x + 16, 609},
             {x + 12, 620},
             {x - 19, 620}});
  double a = sin(t * 5) * 5;
  poly(red, {{x - 10, 572},
             {x + 8, 573},
             {x + 2, 589},
             {x + 10, 617},
             {x - 14, 618},
             {x - 38, 611 + a},
             {x - 24, 600}});
  poly(0xb21e20, {{x - 3, 583}, {x - 8, 618}, {x - 25, 615}});
  poly(red, {{x, 574},
             {x - 36, 569 + a},
             {x - 72, 579 - a},
             {x - 37, 574 + a},
             {x, 580}});
  // grain
  for (size_t i = 0; i < rgb.size(); i += 3) {
    int d = int(14 * rnd()) - 7;
    for (int j = 0; j < 3; j++)
      rgb[i + j] = clamp(rgb[i + j] + d, 0, 255);
  }
}
int main(int argc, char **argv) {
  if (argc != 9)
    return 1;
  W = atoi(argv[1]);
  H = atoi(argv[2]);
  if (W < 8 || H < 8 || W > 8192 || H > 8192 ||
      !(abs(atof(argv[3])) <= 2 && atof(argv[4]) >= .7 &&
        atof(argv[4]) <= 1.31 && abs(atof(argv[5])) <= 2 &&
        abs(atof(argv[6])) <= 2 && abs(atof(argv[7])) <= 30))
    return 1;
  cam = atof(argv[3]) * (H > W ? 64 : 110);
  t = atof(argv[7]);
  cam += 54 * sin(t * .83);
  light = atof(argv[5]);
  fog = atof(argv[6]);
  mode = atoi(argv[8]);
  scale = max(W / 1600., H / 1150.) / atof(argv[4]);
  dx = W * .5 - scale * (H > W ? 884 : 865);
  dy = H * .5 - scale * (H > W ? 465 : 470);
  cam *= scale;
  rgb.resize(3 * W * H);
  render();
  fwrite(rgb.data(), 1, rgb.size(), stdout);
}
