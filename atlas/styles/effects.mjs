// The same transforms run at build time and during an interaction.
// Only attributes on named parts may change. Artwork outside them is static.
const fade = opacity => ({opacity});
const show = on => ({display:on?"inline":"none"});
const move = (x,y=0) => ({transform:`translate(${x} ${y})`});
const rotate = (a,x,y) => ({transform:`rotate(${a} ${x} ${y})`});
const scale = (s,x,y) => ({transform:`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`});

export function changes(id,value,alt) {
  const t=value/100;
  switch(id){
    case "swiss": return {
      grid:show(alt), title:move(79*t,18*t), sail:move(-160*t,12*t),
      berth:move(46*t,-28*t), destination:move(-20*t,21*t),
      label:move(68*t), time:move(26*t,19*t),
      badge:move(57*t,-29*t), rules:move(-34*t)
    };
    case "art-deco": return {
      filaments:fade(Math.max(0,2*t-1)), thin:fade(Math.min(1,2*t)), rays:fade(t),
      facets:fade(t), reflection:fade(t), brass: show(!alt), silver:show(alt)
    };
    case "claymorphism": return {
      rounded:show(!alt), sharp:show(alt), model:fade(t), block:fade(t),
      tag:fade(t), lip:move(0,t*9), card:{rx:alt?10:57}
    };
    case "pixel-art": return {
      colors8:show(value===1), colors16:show(value===2), colors32:show(value===3),
      lens:show(alt)
    };
    default: throw Error("Missing artwork controls for " + id);
  }
}
