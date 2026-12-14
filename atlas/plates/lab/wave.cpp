// 8-bit value noise, seeded with 1761. Pixels increase toward the viewer.
using U = unsigned;
static unsigned char field[600*174];
static int noise(int x,int y) {
 U h=(U(x)*374761393u + U(y)*668265263u + 1761u);
 return ((h^(h>>13))*1274126177u)>>24;
}
extern "C" unsigned char* wave(int wind){
 for(int y=0;y<174;y++)for(int x=0;x<600;x++){
 int sum=0;
 for(int k=0;k<4;k++){
 int u=((x*480+12000)<<k)/(y+90), v=((y*6200)<<k)/(y+120);
 int a=u>>5,b=v>>5,f=u&31,g=v&31;
 int m=noise(a,b)*(32-f)+noise(a+1,b)*f,n=noise(a,b+1)*(32-f)+noise(a+1,b+1)*f;
 sum+=(m*(32-g)+n*g)>>(10+k);
 }
 int q=(sum-297)*wind/18;
 field[600*y+x]=q<0?0:q>255?255:q;
 }
 return field;
}
#ifndef __wasm__
#include <cstdio>
int main(){return fwrite(wave(50),1,sizeof field,stdout)!=sizeof field;}
#endif
