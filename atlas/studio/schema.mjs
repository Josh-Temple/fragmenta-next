// Stable IDs only. A description typed by the reader must never enter the public section.
export const STUDIO_OPTIONS = {
  impression: { calm:"静けさ",alone:"孤独",power:"迫力",unease:"不安",speed:"疾走感",backlight:"逆光" },
  scene: { harbor:"埠頭の旅人", city:"高架の街", camera:"二眼のカメラ", cape:"岬の灯台", portrait:"横顔の肖像" },
  purpose: { poster:"ポスター", book:"書籍の装画", frame:"映画の一場面", product:"商品の紹介", study:"制作の習作" },
  view: { image:"静止画", video:"動画" },
  mode: { ja:"日本語の制作メモ", stillEn:"静止画｜英文", videoEn:"動画｜英文", tokens:"語彙一覧", story:"ショット設計", short:"短いキーワード", brief:"アートディレクション", changes:"変更した条件だけ", negative:"避けたい条件", json:"指示データ（JSON）" },
  aspect: { "3:2":"3:2　横長", "16:9":"16:9　ワイド", "1:1":"1:1　正方形", "4:5":"4:5　縦長", "9:16":"9:16　縦動画" },
  art: { print:"木版のかすれ", flat:"色面の切り絵", dots:"網点印刷", etch:"斜線の銅版", dither:"ディザの濃淡", outline:"輪郭の版" },
  palette: { ferry:"埠頭の朱", moss:"青磁と山吹", night:"夜の蛍光", sand:"砂と藍", mono:"墨と白", custom:"取り込んだ配色" },
  haze:{thin:"薄い霞",dense:"濃い霞"},
  chroma:{rich:"高彩度",muted:"低彩度"},
  occupancy:{small:"小さく",large:"大きく"},
  light: { front:"順光",side:"左からの光", reverse:"右からの光", back:"逆光", flat:"影のない曇天", low:"夜の照明" },
  guide: { thirds:"三分割", center:"中心線", diagonal:"対角線", golden:"黄金分割", horizon:"水平線", bones:"骨格" },
  movement: { still:"カメラ固定", push:"近づく", pull:"遠ざかる", right:"右へ移動", left:"左へ移動", rise:"上昇" },
  tempo: { even:"一定", ease:"ゆっくり始めて止める", in:"加速", out:"減速" },
  c: ["001","002","003","004","005","006","007","008","009","010","011","012","013","014","017","020","021","022","023","025","027","028","029","037","040","041","049","054","056","061","065","067","068","070","072","088"].map(x=>"C-"+x),
  a: Array.from({length:24},(_,i)=>"A-"+String(i+1).padStart(3,"0")),
  p: Array.from({length:24},(_,i)=>"P-"+String(i+1).padStart(3,"0")),
  finish: "minimalism swiss bauhaus editorial scandinavian constructivism brutalism neo-brutalism memphis maximalism postmodern flat glass neumorphism skeuomorphism claymorphism art-deco y2k vaporwave retro-futurism pixel-art cyberpunk organic wabi-sabi".split(" "),
};
const availableIds = /*PUBLIC_IDS*/null;
if (availableIds) {
  for(const axis of ["c","a","p","finish"])
    STUDIO_OPTIONS[axis]=STUDIO_OPTIONS[axis].filter(id=>availableIds.includes(id));
}
STUDIO_OPTIONS.end=STUDIO_OPTIONS.c;
export const STUDIO_PRIVATE = {
  subject:"主題",setting:"場所・環境",gaze:"表情・視線",moment:"瞬間の姿・しぐさ",action:"被写体の動き（動画）",
  material:"材質",mood:"雰囲気",time:"時刻・季節",avoid:"避けたい表現",
  lock:"変えない条件",change:"変えてよい条件",continuity:"カットのつなぎ",
};
export const STUDIO_RANGE = { space:[0,100], lens:[16,200], duration:[1,30] };
export const STUDIO_COLORS = ["customInk","customPaper","customAccent"];
export const STUDIO_DEFAULT = { c:"C-001",a:"A-008",p:"P-001",finish:"",scene:"harbor",mode:"ja",space:42,aspect:"3:2",light:"side",art:"print",view:"image" };
export function studioIsPerson(choice) { return !choice.scene || choice.scene==="harbor" || choice.scene==="city"; }
export function clean(value) {
  const fail = (k)=>{throw new TypeError("制作条件を確認してください: "+k)};
  function record(obj,name){
    if (!obj || typeof obj!=="object" || Array.isArray(obj) || ![null,Object.prototype].includes(Object.getPrototypeOf(obj))) fail(name);
  }
  record(value,"形式");
  for (const k of Object.keys(value)) if(!["public","personal"].includes(k)) fail(k);
  record(value.public,"public");
  const pub = {}, personal={};
  for (const [k,v] of Object.entries(value.public)){
    if(Object.hasOwn(STUDIO_OPTIONS,k)){
      const def=STUDIO_OPTIONS[k];
      if(typeof v!=="string" || (v!=="" && !(Array.isArray(def)?def.includes(v):Object.hasOwn(def,v)))) fail(k);
    }else if(Object.hasOwn(STUDIO_RANGE,k)){
      const [min,max]=STUDIO_RANGE[k];
      if(!Number.isInteger(v)||v<min||v>max) fail(k);
    }else if(STUDIO_COLORS.includes(k)){
      if(typeof v!=="string"||!/^#[a-f0-9]{6}$/i.test(v)) fail(k);
    }else fail(k);
    pub[k]=v;
  }
  if (pub.palette==="custom" && !STUDIO_COLORS.every(k=>Object.hasOwn(pub,k))) fail("配色");
  if(Object.hasOwn(value,"personal")){
    record(value.personal,"personal");
    for(const [k,v] of Object.entries(value.personal)){
      if(!Object.hasOwn(STUDIO_PRIVATE,k) || typeof v!=="string" || v.length>200 || /[\u0000-\u001F\u007f]/.test(v)) fail(k);
      if(v) personal[k]=v;
    }
  }
  return {public:pub,personal};
}

// Suppress the *whole* axis, not just its most recognisable mark. In particular,
// an unavailable gaze relay must not move the camera or resize the lighthouse.
export function studioException(id,s) {
 const person=studioIsPerson(s);
 if(s.scene==="portrait"){
  if(id?.startsWith("P-")||id==="C-088")return ["X","単独の胸像では全身姿勢・視線リレーは対象外"];
  if(["A-011","A-013","A-014","A-016","A-018"].includes(id))return ["X","横顔の肖像では側面の輪郭を保つため対象外"];
 }
 if(!person&&id==="C-088")return ["X","人の視線がない題材のため、視線リレーは対象外"];
 if(!person&&id?.startsWith("P-"))return ["X","人物のいない題材では反映・出力しない。選択は保持"];
 if(id?.startsWith("P-")&&["A-011","A-018"].includes(s.a))return ["T","この視点では関節の形を省略"];
 if(s.scene==="cape"&&["C-020","C-021","C-022","C-068"].includes(id))return ["T","灯台と岬にはこの構成を重ねず、指示文で指定"];
 if(s.scene==="camera"&&["C-065","C-067"].includes(id))return ["T","商品模型に局所的な明度分布は適用しない"];
 if(id==="C-025"&&s.a==="A-018"&&person)return ["T","一人称では全身の輪郭は省略"];
 if(!person&&id==="A-018")return ["T","観察者の位置からの眺めは指示文のみ"];
 if(s.scene==="cape"&&["A-013","A-014","A-015","A-016","A-023"].includes(id))return ["T","この岬の模型では指示文のみ"];
 if(s.scene==="camera"&&id==="A-023")return ["T","商品模型は元から輪郭を明瞭に描画"];
 return null;
}
