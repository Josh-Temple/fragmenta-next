import { STUDIO_OPTIONS,STUDIO_PRIVATE,studioIsPerson,studioException } from "./schema.mjs";
import { studioInks } from "./render.mjs";

// Editorial directions written for the local studies. They do not modify or promote the catalogue.
// L = literal visual change; A = approximation; G = diagram. Runtime exceptions are below.
const compositionNotes={
 "001":["L","右の三分割線に主役を置き、左側を開ける","Use the rule of thirds. Set the focal point on the right third and leave the opposite side open."],
 "002":["L","主役を中央に据え、左右の量を見比べる","Centre the subject so that neither margin dominates."],
 "003":["A","左右に同じ柱を立てる。背景全体は鏡像にしない","Balance the two sides with a pair of matching verticals."],
 "004":["L","大きな主題を小さな差し色で受ける","Balance a large, quiet mass against a small accent across the frame."],
 "005":["L","背景の斜線と画面の傾きをそろえる","Lead a strong diagonal through the subject, carrying momentum from lower left to upper right."],
 "006":["G","主役を包む三角の面で頂点と底辺を示す","Gather the main shapes into a triangle with a broad base and a single apex."],
 "007":["L","一つの点から放射状に線を伸ばす","Let the surrounding lines radiate from one focal point."],
 "008":["G","奥へ続くS字の帯を添える","Build a winding S-curve from the near edge into the distance."],
 "009":["L","画面の左辺と下辺を暗く囲う","Anchor the composition with a dark vertical and a horizontal base, forming an L."],
 "010":["L","手前から主役へ線を集める","Direct the foreground lines towards the subject."],
 "011":["L","暗い前景を内枠として使う","Frame the scene with a darker opening in the foreground."],
 "012":["G","黄金比の位置と螺旋を重ねる","Place the focal point near the inner turn of a golden spiral."],
 "013":["A","小さな副題と大きい主役に差をつける","Keep the secondary motif small enough not to compete with the main subject."],
 "014":["L","主役を小さくし、広い空きを残す","Reduce the apparent size of the subject and preserve a broad, uninterrupted field around it."],
 "017":["L","主役の占有率を下げ、周囲の大きさを見せる","Dwarf the subject against the larger forms around it."],
 "020":["A","大きな形と細かい反復を左右に分ける","Contrast a dense area of small marks with a quiet expanse."],
 "021":["A","同じ高さの形を規則的に繰り返す","Repeat a clear visual unit at a steady interval."],
 "022":["A","反復する列に一か所だけ段差をつける","Break one interval in an otherwise regular sequence."],
 "023":["L","主役を画面端に寄せ、先の空間を短くする","Place the subject near the edge so the clipped lead room creates tension."],
 "025":["L","背景を明るくし、主役を暗い輪郭で分離する","Separate the silhouette from a light ground; keep important contours clear of other dark edges."],
 "027":["G","近接した点を共通の色面で囲む","Group nearby marks on one shared plane."],
 "028":["G","同形の印を一列に置く","Use a shared baseline and repeated shapes to imply a group."],
 "029":["L","前景で形の一部を隠し、残る輪郭で読ませる","Occlude a small part of the subject but leave enough contour to complete its shape."],
 "037":["G","収束線を一点に集める。二点透視ではない","Align the receding edges with one clear vanishing point."],
 "040":["L","水平線の位置を変え、空と地面の比を調整する","Choose the horizon deliberately to control the balance of sky and ground."],
 "041":["L","左右の暗い前景から中景と遠景を見せる","Separate a dark foreground from the middle distance and a lighter background."],
 "049":["A","主役に寄って、周囲の情報を減らす","Move closer to the subject and reduce environmental detail at the edges."],
 "054":["A","水平線を下げ、見上げる量を増やす","Lower the viewpoint and look up to emphasise height."],
 "056":["A","画面と奥行きの線を傾ける","Roll the frame and emphasise the near end of the perspective lines."],
 "061":["L","明度の境で二色に分ける","Reduce the frame to two connected masses of light and shadow."],
 "065":["A","背景を暗くし、明るい面を絞る","Use a low key, reserving a few bright planes for the focal area."],
 "067":["A","主役のすぐそばに明るい面を作る","Keep the strongest light–dark contrast immediately beside the subject."],
 "068":["A","主役の背後に光源を置き、縁に光を残す","Backlight the subject with a thin rim of light along the silhouette."],
 "070":["A","抑えた色面に強い差し色を置く。面積比は固定しない","Concentrate a single saturated accent against quieter colour fields."],
 "072":["A","手前を鮮明に、遠景を柔らかくする","Soften distant edges while keeping the subject sharply defined."],
 "088":["A","視線の先に鳥を置く。視線方向の自動追跡はしない","Use the subject’s gaze to lead towards a second focal point."],
};
// Each pair is a production instruction. Preview limitations stay in coverage.
const objectViews={
 2:["主役の上端から接地面まで収める","Include the entire subject from top to base."],
 3:["下部の四分の一を切り、主要な形を残す","Crop the lower quarter while retaining the defining shapes."],
 4:["上半分で画面を満たす","Fill the frame with the upper half."],
 5:["上部の構造に寄る","Move close to the upper structure."],
 6:["最上部の細部を一点だけ切り取る","Isolate one detail at the top."],
 7:["主役の中心と同じ高さで水平に構える","Shoot level from the height of the subject’s centre."],
 11:["真上から外形と接地面の関係を見せる","Look straight down to relate the outline to its base."],
 12:["接地面すれすれで水平に構える","Keep the camera level just above the ground."],
 17:["手前の遮蔽物の縁越しに主役を捉える","Frame the subject past the edge of a foreground obstruction."],
 18:["観察者の位置から手前の空間を含める","Include the near foreground from the observer’s viewpoint."],
 22:["主役にピントを合わせて背景をぼかす","Focus on the subject and soften the background."],
 23:["手前から遠景まで輪郭を鮮明に保つ","Keep edges sharp from foreground to distance."]
};
const orbitViews={
 camera:[
 ["正面から二つのレンズを縦にそろえる","Align both lenses vertically in a straight frontal view."],
 ["斜めから正面と側面を同時に見せる","Show both front and side panels in a three-quarter view."],
 ["真横から本体の厚みと鏡筒の突出を見せる","Show the body depth and projecting lens barrels in profile."],
 ["背面から裏蓋の輪郭を見せる","Show the outline of the film door from behind."]],
 cape:[
 ["海から塔の正面を捉える","Face the tower from the sea."],
 ["岬を斜めから捉え、海岸線を奥へ導く","Show the headland obliquely with the shore receding into depth."],
 ["岬を横から捉え、断崖の稜線を見せる","Show the headland in profile to reveal the cliff edge."],
 ["陸から塔の背面越しに海を見せる","Look past the back of the tower towards the sea from inland."]]
};
const productViews={
 1:["卓上の広がりを主にして機体を小さく置く","Step back and let the tabletop dominate the frame."],
 5:["上のレンズと金属枠に寄る","Move in on the upper lens and its metal rim."],
 6:["ファインダーの細部を切り取る","Isolate a detail of the viewfinder."],
 8:["卓上近くから機体を見上げて高さを強調する","Look up from near the tabletop to emphasise the height of the camera body."],
 9:["底面のすぐ下から急角度で見上げる","Look steeply upwards from just below the base."],
 12:["卓上すれすれに光軸を水平に置く","Align the optical axis parallel to the tabletop just above its surface."],
 24:["卓上の縁が斜めになるよう画面を傾ける","Roll the frame so the table edge runs diagonally."]
};
// Free subjects have no inferred anatomy, props or setting. Keep only framing.
const neutralViews={
 2:["主役の全体を画面に収める","Keep the entire subject in frame."],
 5:["主役の特徴が分かる部分に寄る","Move close to a defining feature."],
 6:["細部を一点だけ切り取る","Isolate a single detail."],
 8:["低い位置から見上げる","Look up from a low viewpoint."],
 11:["真上から輪郭を捉える","Show the outline from directly above."],
 13:["正面から捉える","Use a frontal view."],
 14:["斜めから奥行きを見せる","Use a three-quarter view to reveal depth."],
 15:["真横から輪郭を見せる","Show the outline in profile."],
 16:["背後から捉える","View the subject from behind."],
 24:["画面を斜めに傾ける","Tilt the frame."]
};
function subjectView(s,n){
 if(s.scene==="custom")return neutralViews[n]||objectViews[n];
 if(s.scene==="portrait")return ({2:["髪の先から襟まで収める","Frame the head and collar."],5:["横顔に寄る","Move in on the profile."],6:["目元を切り取る","Isolate the eye."]})[n]||neutralViews[n]||objectViews[n];
 if(s.scene==="camera"&&productViews[n])return productViews[n];
 return studioIsPerson(s)?null:orbitViews[s.scene]?.[n-13]||objectViews[n];
}
const viewNotes=[
 ["L","環境を主役にして遠く離れる","Step far back so the setting dominates the frame."],
 ["L","頭から足元までを収める","Frame the full figure with both the crown and the soles visible."],
 ["A","太ももから上の切り取り","Crop at mid-thigh and keep the hands visible."],
 ["A","腰から上の切り取り","Frame the subject from the waist up."],
 ["A","顔と肩まで寄る","Move in for a close-up of the face and shoulders."],
 ["A","目元に寄る","Isolate a single detail around the eyes in an extreme close-up."],
 ["A","視線と近い位置へ水平線を上げる","Keep the camera level with the subject’s eyes."],
 ["A","水平線を下げ、見上げた空を広げる","Use a low-angle shot. Look up from near the ground and let the sky open behind the subject."],
 ["A","地平を最下部へ寄せ、下からの極端な見上げを示す","Aim steeply upwards from the ground."],
 ["A","地面を広げ、上方から見下ろす","Look down from an elevated, oblique position."],
 ["A","頭上からの略図。身体の細部は省略","Aim straight down for an overhead view."],
 ["A","接地線に近い地平を置く","Place the lens at ground level with a level optical axis."],
 ["A","顔と肩を手前に向ける","Face the subject head-on."],
 ["A","顔と肩を斜めにして奥行きを出す","Show the subject from a three-quarter angle."],
 ["A","肩の幅を狭め、横顔にする","Use a strict side profile."],
 ["A","顔を隠し、背中を見せる","Keep the subject turned away from the camera."],
 ["A","手前に別の人物の肩を入れる","Frame the subject over a second person’s shoulder."],
 ["A","旅人に代わり手元の切符を見せる","Show the scene through the traveller’s eyes with a ticket at the lower edge."],
 ["L","背景を小さくし、主役との距離差を強める","Use a wide-angle perspective, making the background appear smaller relative to the subject."],
 ["L","主題と背景の大きさを標準域で比べる","Choose a natural perspective with restrained depth exaggeration."],
 ["L","主役の大きさを保って、背景を近く見せる","Move back for a telephoto view. Hold the subject size and let the background grow behind it."],
 ["A","遠景の層だけをぼかす。光学的な被写界深度の計算ではない","Hold focus on the subject and soften the background."],
 ["A","奥の建物の縁をくっきりさせる","Keep foreground and background in focus."],
 ["L","画面を斜めに傾ける","Tilt the horizon deliberately."],
];
const poseJa=[
 "片脚に重心を移し、肩と腰を逆向きに傾ける","背骨をS字に曲げ、頭と骨盤の位置をずらす","両足を広く開き、肩を水平に張る","壁にもたれ、片膝を緩める",
 "片膝を立て、もう一方の足を下ろして座る","椅子に深くもたれて脚を組む","片方の肩越しに振り向く","胴のねじれと逆に頭を向ける",
 "両腕と胴の間に細い隙間を残す","胸の前で腕を組む","顎を上げて空に向けて胸を開く","肩から前へ上体を傾ける",
 "歩行の踵が着く瞬間に反対の腕を振る","上体を前傾させ、脚と逆に腕を振って疾走する","跳躍の頂点で後ろ足と地面の間を空ける","片手をレンズへ伸ばし遠近差を強調する",
 "動き出す直前に腰を落とす","旋回の途中で上着を遅れてなびかせる","レンズの少し先へ視線を外す","指先を軽く顎に添える",
 "背中で両手をゆるく組む","腰に両手を当て、肘を外へ張る","片手で帽子のつばを直す","両腕を頭上へ長く伸ばす"
];
function directionJa(id){
 const n=Number(id.slice(2));
 if(id.startsWith("P-"))return poseJa[n-1];
 if(id.startsWith("A-"))return ({11:"真上から見下ろす",22:"主役にピントを合わせ遠景をぼかす",23:"手前から遠景まで鮮明に写す"})[n]||viewNotes[n-1][1];
 if(id.startsWith("C-"))return compositionNotes[id.slice(2)][1].split("。")[0];
 return styleActions[id][0];
}
const poseActions=[
 "Shift the figure’s weight onto one leg. Tilt the shoulders and hips in opposition.",
 "Curve the spine into an S and offset the head from the pelvis.",
 "Plant both feet wide and square the shoulders.",
 "Let the figure rest against a wall, one knee loose.",
 "Seat the figure with one knee raised and the other foot down.",
 "Recline the figure in a chair with the legs crossed.",
 "Turn the figure’s head back over one shoulder.",
 "Turn the head against the rotation of the torso.",
 "Open small gaps between the torso and both arms.",
 "Fold the arms in close across the chest.",
 "Lift the chin and open the chest towards the sky.",
 "Incline the torso forward, leading with the shoulders.",
 "Catch the heel strike of a walking stride as the opposite arm swings.",
 "Show the runner sprinting, torso pitched forward and arms driving opposite the legs.",
 "Catch the jumper at the apex, leaving a clear gap below the trailing foot.",
 "Reach one hand towards the lens and exaggerate foreshortening.",
 "Lower the figure’s centre of gravity before a sudden movement.",
 "Catch the figure mid-turn, coat following the rotation.",
 "Let the gaze drift just beyond the lens.",
 "Bring the fingertips lightly to the chin.",
 "Join both hands loosely behind the back.",
 "Rest the hands at the hips with the elbows angled out.",
 "Lift one hand to adjust the brim of the hat.",
 "Raise both arms overhead in a long stretch.",
];
const styleActions={
 minimalism:["大きな形に絞り、細部を減らす","Reduce the scene to a few large shapes."],
 swiss:["軸をそろえ、赤い長方形を一つ立てる","Align a red block and narrow rules to a precise grid."],
 bauhaus:["円・三角形・矩形と原色の面を組む","Build the image from circles, triangles and rectangles in primary colours."],
 editorial:["余白と細い罫線で見出しの場所を作る","Reserve a clear headline area with fine editorial rules."],
 scandinavian:["温かい白と寒色、木立を思わせる丸みを合わせる","Combine warm white with cool tones and rounded botanical forms."],
 constructivism:["黒と赤の斜めの帯を通す","Drive a diagonal of red and black across the frame."],
 brutalism:["荒い素材感と重い直方体を対置する","Use heavy block forms with a raw, mineral finish."],
 "neo-brutalism":["強い輪郭とずらした影を使う","Use emphatic borders, flat colour and offset shadows."],
 memphis:["ジグザグ、三角、円をずらして重ねる","Layer zigzags, triangles and circles in playful offsets."],
 maximalism:["放射状の装飾と色の反復を重ねる","Build a dense rhythm of radial ornaments and colour."],
 postmodern:["傾いた色面と円の縮尺を対比する","Contrast tilted blocks with oversized circular forms."],
 flat:["平らな色面に影の少ない形を置く","Define each shape through flat, clear colour."],
 glass:["透ける板を重ね、端を白く光らせる","Overlap translucent planes with light along their edges."],
 neumorphism:["同じ面から浮くような柔らかい明暗を置く","Model a low relief using soft highlights and shadows."],
 skeuomorphism:["目盛りや金属縁で触感を表す","Use engraved markings and polished rims to suggest physical controls."],
 claymorphism:["丸い面とやわらかな陰影で量感を出す","Shape rounded masses with soft modelling like coloured clay."],
 "art-deco":["段状の枠と扇形を反復する","Repeat stepped frames and geometric fans."],
 y2k:["金属光沢と細い軌道の線を重ねる","Cross glossy metallic forms with slender orbital lines."],
 vaporwave:["光の帯と遠近の格子を組み合わせる","Set bands of light above a receding neon grid."],
 "retro-futurism":["背景光を帯に分け、流線と金属色を重ねる","Slice the background light into bands and echo its motion with streamlined chrome accents."],
 "pixel-art":["低解像度に描き直し、画素の段差を残す","Resolve the silhouette into crisp, deliberately stepped pixel clusters."],
 cyberpunk:["暗い輪郭とネオンの筋を対比する","Break the dark silhouette with sparse neon reflections."],
 organic:["葉の反復と土の色を使う","Echo leaf forms in an earth-toned palette."],
 "wabi-sabi":["抑えた土色に欠けた円を添える","Keep the earth tones quiet and leave an irregular circular brush mark."],
};
export const studioScopes={L:"描画",A:"近似",G:"補助図",T:"指示文のみ",X:"適用外"};
export function coverage(id,s={}) {
 const exception=studioException(id,s);
 if(exception){
  const pair=id?.startsWith("A-")&&subjectView(s,Number(id.slice(2)));
  return pair?[exception[0],pair[0]+"。"+exception[1]]:exception;
 }
 const n=Number(id.slice(2)),person=studioIsPerson(s);
 if(id.startsWith("C-")){
  if(n===40&&s.scene==="camera")return ["L","卓上の縁を動かし、背景と天板の比を調整する"];
  if(n===25&&!person)return ["A","明るい背景に暗い主役を置く。完全な二値化ではない"];
  return compositionNotes[id.slice(2)];
 }
 if(id.startsWith("A-")){
  const pair=subjectView(s,n);
  if(pair)return ["A",pair[0]+(n===11?"。絵では基準面の移動で近似":"")];
  if(n===20&&s.lens)return ["A","個別の焦点距離を優先"];
  return viewNotes[n-1];
 }
 if(id.startsWith("P-")){
  return ["A",n===19?"顔の向きのみ。瞳の精密な角度は示さない":n===23?"帽子に手を添える動きで代用":"肩・腰と手足の位置を変える。図解用の関節模型"];
 }
 return [id==="pixel-art"?"L":"A",styleActions[id][0]+"。図鑑の作例そのものは再現しない"];
}
const studioSubjects={
 portrait:["髪を束ね、濃い立ち襟の服を着た人物の左向きの横顔","the left-facing profile of a person with tied-back hair and a dark high collar","海辺","the seashore"],
 harbor:["埠頭にいる旅人","a traveller","対岸の見える港","a harbour with the far shore in view"],
 city:["高架を渡る旅人","a lone traveller","高層街の歩道","an elevated walkway between city towers"],
 camera:["二眼レフカメラ","a twin-lens reflex camera","卓上","a tabletop"],
 cape:["岬の灯台","a lighthouse","岩礁の連なる岬","a rocky headland above the water"],
};
const natural={
 purpose:{poster:"Compose a poster.",book:"Design a book cover.",frame:"Frame a cinematic still.",product:"Prepare a product study.",study:"Compose a visual study."},
 light:{front:"Light the subject from the front.",side:"Light from the left.",reverse:"Light from the right.",back:"Keep the light behind the subject.",flat:"Use soft overcast light without cast shadows.",low:"Use sparse night lighting."},
 art:{print:"Leave a fine woodblock grain.",flat:"Separate the planes like cut paper.",dots:"Break the tones into halftone dots.",etch:"Use diagonal engraved hatching.",dither:"Dither the tonal transitions.",outline:"Emphasise the edges with a contour pass."},
 movement:{still:"Hold the camera still.",push:"Move the camera towards the subject.",pull:"Pull the camera back.",left:"Track the camera left.",right:"Track the camera right.",rise:"Raise the camera."},
 tempo:{even:"Maintain a constant speed.",ease:"Ease into and out of the move.",in:"Accelerate.",out:"Decelerate."},
};
export function studioWarnings(s) {
 const messages=[];
 const note=(text,key,value,patch)=>messages.push({text,key,value,patch});
 const words=[s.subject,s.action,s.gaze,s.mood,s.lock,s.change].filter(Boolean).join(" ");
 if(studioIsPerson(s)&&["A-005","A-006"].includes(s.a)&&s.p)
  note("顔の寄りでは足元や全身の重心が見えません。全身を見せるなら、頭から足元まで収めましょう。","a","A-002");
 if(studioIsPerson(s)&&s.a==="A-011"&&(/正面|カメラ目線|front|look at (?:the )?camera/i.test(words)||s.p==="P-019"))
  note("真上からは正面の表情が隠れます。目の高さで試せます。","a","A-007");
 if((s.a==="A-021"&&s.lens&&s.lens<70)||(s.a==="A-019"&&s.lens>80)||((s.a==="A-021"||s.lens>80)&&/広角|wide.angle/i.test(words)))
  note("望遠の圧縮と広角の誇張は同じ撮影条件では両立しません。両方を広角にそろえるなら 24 mm に。","lens",24,{a:"A-019",lens:24});
 if(studioIsPerson(s)&&(["A-003","A-004","A-005","A-006"].includes(s.a)||s.lens>=135)&&/全身|足元|head.to.toe|full.body/i.test(words))
  note("全身が必要なら、寄りをやめて足元まで収めるか、撮影距離を確保します。","a","A-002",s.lens>=135?{a:"A-002",lens:50}:undefined);
 if(studioIsPerson(s)&&s.p==="P-014"&&/完全に静止|直立不動|静止した|動かない|still figure|motionless/i.test(words))
  note("疾走と完全な静止が混在しています。止まる直前の溜めに置き換えられます。","p","P-017");
 if((s.light==="flat"&&s.c==="C-068")||((s.light==="back"||s.c==="C-068")&&/影なし|影をなく|影のない|no shadows/i.test(words)))
  note("影をなくす指示と逆光の縁取りが競合します。輪郭は曇天でも明度差で残せます。","c","C-025",{c:"C-025",light:"flat"});
 if(!studioIsPerson(s)&&s.p)note("人物がいないため姿勢は使いません。旅人に戻せば同じ姿勢を試せます。","scene","harbor");
 if(s.movement==="still"&&s.end&&s.end!==s.c)
  note("カメラ固定でも、主役の移動やカットの切替で構図は変えられます。固定構図なら終了条件を外します。","end","");
 if(s.c==="C-061" && s.palette)note("二値化では配色の中間色と差し色を省きます。色を残すならシルエット分離に。","c","C-025");
 return messages;
}

const studioLabels={chroma:"彩度",occupancy:"画面占有率",haze:"霞",impression:"印象",c:"構図",a:"視点",p:"姿勢",finish:"様式",mode:"形式",scene:"題材",purpose:"用途",aspect:"比率",art:"画風",palette:"配色",light:"光",movement:"カメラ移動",end:"終了構図",tempo:"速度",space:"余白",lens:"焦点距離",duration:"秒数",view:"媒体",...STUDIO_PRIVATE};
function studioLabel(recipes,key,value){
 if(Object.hasOwn(STUDIO_PRIVATE,key))return String(value||"指定なし");
 if(key==="lens" && value) return value+" mm";
 if(key==="duration"&&value)return value+" 秒";
 if(key==="space" && value!==undefined)return (value<30?"画面の縁まで主役を広げる":value>63?"周囲に広い空きを残す":"主役の周囲に適度な空きを残す")+"（"+value+" / 100）";
 const choices=STUDIO_OPTIONS[key];
 if(Array.isArray(choices))return recipes.names[value]?.[0] || "指定なし";
 return choices?.[value] || String(value??"") || "指定なし";
}
function studioJoin(parts,sep=" "){return [...new Set(parts.filter(Boolean))].join(sep)}
function imageDirective(s,id) {
 const n=Number(id.slice(2));
 if(id==="C-040"&&s.scene==="camera")return "Set the table edge to balance the work surface against the backdrop.";
 if(id.startsWith("C-"))return compositionNotes[id.slice(2)][2];
 if(id.startsWith("P-")) return poseActions[n-1];
 if(id.startsWith("A-")){
  const pair=subjectView(s,n);
  if(pair)return pair[1];
  if(s.lens&&[19,20,21].includes(n))return "Maintain the subject size at the specified focal length.";
  return viewNotes[n-1][2];
 }
 return styleActions[id][1];
}
export function composeStudio(recipes,choice,ref) {
 const mode=choice.mode||"ja",s={...choice};
 const video=mode==="videoEn"||mode==="story"||(mode!=="stillEn"&&s.view==="video");
 const motionKeys=["movement","end","tempo","duration","continuity","action","lock","change"];
 if(!video){
  for(const key of motionKeys)delete s[key];
  if(s.view==="video")s.view="image";
 }
 const custom=!!s.subject?.trim();
 const exclusions=[];
 if(custom){
  s.scene="custom";
  for(const key of ["p","c","end"]){
   if(s[key]&&(key==="p"||s[key]==="C-088")){
    exclusions.push(s[key]+"　自由入力では人物を前提とする条件を省きます。");
    delete s[key];
   }
  }
 }else if(!studioIsPerson(s))delete s.gaze;
 if(!s.movement||s.movement==="still")delete s.tempo;
 if(s.c==="C-068"&&s.light&&s.light!=="back"){
  exclusions.push("背後の光源を優先し、別方向の照明は省きます。");
  s.light="back";
 }
 if(s.c==="C-061")delete s.palette;
 if(s.occupancy||["A-003","A-004","A-005","A-006"].includes(s.a)){
  if(s.space!==undefined)exclusions.push("主役の大きさや切り取りを優先し、余白の指定を省きます。");
  delete s.space;
 }
 const pair=s.a&&!studioIsPerson(s)&&(subjectView(s,Number(s.a.slice(2)))||viewNotes[Number(s.a.slice(2))-1].slice(1));
 const adapted=id=>id===s.a&&pair?pair:!studioIsPerson(s)&&id.startsWith("C-")&&id!=="C-088"?[id==="C-040"&&s.scene==="camera"?coverage(id,s)[1]:directionJa(id),imageDirective(s,id)]:null;
 const label=(k)=>studioLabel(recipes,k,s[k]);
 const ids=[s.c,s.a,s.p,s.finish].filter(Boolean);
 const active=ids.filter(id=>coverage(id,s)[0]!=="X");
 const warnings=studioWarnings(s.scene==="portrait"?{...s,p:""}:s);
 const omitted=ids.filter(id=>!active.includes(id)).map(id=>id+"　"+coverage(id,s)[1]);
 omitted.push(...exclusions);
 if(s.end&&coverage(s.end,s)[0]==="X")omitted.push("終了構図 "+s.end+"："+coverage(s.end,s)[1]);
 const meaningful=active.length||s.space!==undefined||["impression","moment","scene","subject","setting","action","material","gaze","mood","time","avoid","purpose","light","art","palette","movement","end","duration","lens","aspect","lock","change","continuity"].some(k=>s[k]);
 if(!meaningful)return {text:"",advice:"構図か視点を選ぶと、指示文がここに現れます。",warnings,avoid:"",omitted};
 const scene=custom?[s.subject.trim(),"","",""]:studioSubjects[s.scene||"harbor"];
 const subject=s.subject?.trim()||scene[0], place=s.setting?.trim()||scene[2];
 const q=text=>"“"+text+"”";
 const subjectEn=s.subject?.trim()?q(subject):scene[1], placeEn=s.setting?.trim()?q(place):scene[3];
 const start=s.c&&active.includes(s.c)?s.c:"";
 const end=s.end&&coverage(s.end,s)[0]!=="X"?s.end:start, reference=ref?{...ref.public,...ref.personal}:null;

 const note=(key,v=s[key])=>(v||v===0)?studioLabels[key]+"："+studioLabel(recipes,key,v):"";
 const values=(keys)=>keys.map(k=>note(k)).filter(Boolean);
 const colors=s.palette?studioInks(s).filter((_,i)=>[0,4,6].includes(i)).join(" / "):"";
 const source=active.map(id=>id+"　"+(adapted(id)?.[0]||recipes.names[id][0]));
 if(video&&end&&end!==start)source.push("終了 "+end+"　"+recipes.names[end][0]);
 const fields=active.map(id=>[id,adapted(id)||recipes.specs[id]?.primaryTokens || [recipes.names[id][1],recipes.finishes[id]?.[1]].filter(Boolean)]);
 const avoidWords=studioJoin(active.filter(id=>!adapted(id)).flatMap(id=>recipes.specs[id]?.avoidTokens||[])," / ");
 const prevent=studioJoin(active.filter(id=>!adapted(id)).flatMap(id=>recipes.specs[id]?.negativeHints||[])," / ");
 const avoid=studioJoin([s.avoid&&"指定："+s.avoid,avoidWords&&"曖昧な語　"+avoidWords,prevent&&"破綻を防ぐ観点　"+prevent],"\n");
 const jpDirectives=active.map(id=>{
  if(s.lens&&["A-019","A-020","A-021"].includes(id))return "焦点距離を変えても主役の大きさを保つ。";
  return (adapted(id)?.[0]||directionJa(id))+"。";
 });
 const lightEn=s.c!=="C-068"&&natural.light[s.light],styleEn=natural.art[s.art];
 const detailKeys=["haze","chroma","occupancy"];
 const cues=[
  s.haze&&(s.haze==="thin"?"Keep the haze light.":"Veil the distance in dense haze."),
  s.chroma&&(s.chroma==="rich"?"Use saturated colours.":"Mute the colours."),
  s.occupancy&&(s.occupancy==="small"?"Keep the subject small in the frame.":"Give the subject a large share of the frame."),
  video&&s.purpose==="frame"?"Compose a cinematic shot.":natural.purpose[s.purpose],
  "Show "+subjectEn+"."+(placeEn?" Setting: "+placeEn+".":""),
  s.time&&"Set the scene at "+q(s.time)+".",
  ...active.map(id=>imageDirective(s,id)),
  s.lens&&"Use a "+s.lens+" mm focal length as a reference.",
  s.space!==undefined&&(s.space>63?"Keep a broad margin around the subject.":s.space<30?"Keep the margins narrow.":"Leave a moderate margin around the subject."),
  s.gaze&&"Direct the expression and gaze as follows: "+q(s.gaze)+".",
  s.moment&&"Capture this gesture: "+q(s.moment)+".",
  s.action&&"Subject action: "+q(s.action)+".",
  lightEn, colors&&"Use these key colours: "+colors+".",
  s.material&&"Surface treatment: "+q(s.material)+".",
  styleEn,s.mood&&"Aim for this mood: "+q(s.mood)+".",
  s.aspect&&"Frame the image at "+s.aspect+".",
  s.lock&&"Preserve "+q(s.lock)+".",s.change&&"Allow changes to "+q(s.change)+".",
 ];
 const startLabel=start?recipes.names[start][0]:"自由";
 const endLabel=end?recipes.names[end][0]:"開始時の配置";
 const dur=s.duration||5;
 const shot=[
  "0 秒　"+(start?startLabel+"から開始。":"")+(place?place+"で、":"")+subject+"を映す。",
  "途中　被写体："+(s.action|| (active.includes("P-014")?"前方へ走る":"主役の形を保つ"))+"。カメラ："+(label("movement")==="指定なし"?"位置を保つ":label("movement"))+"。"+(s.tempo?"速度："+label("tempo")+"。":""),
  dur+" 秒　"+endLabel+"で終える。"+(s.continuity||"次のカットと光の方向を合わせる。"),
  "固定："+(s.lock||"主役の形と色")+"　／　変更可："+(s.change||(s.movement&&s.movement!=="still"?"カメラ位置と背景の見える範囲":"指定なし")),
 ];
 const videoEn=[
  "Plan one continuous "+dur+"-second shot.",
  s.action?"The subject’s movement follows "+q(s.action)+".":active.includes("P-014")?"Let the runner cross the frame.":"",
  natural.movement[s.movement]||"Hold the camera position.",
  natural.tempo[s.tempo],
  end&&end!==start?"Finish with this composition: "+imageDirective(s,end):"Retain the opening composition through the last frame.",
  s.continuity?"For continuity, follow "+q(s.continuity)+".":"Maintain a consistent light direction across the cut.",
 ];
 const intent=studioJoin([
  s.purpose&&label("purpose")+"のための"+(video?"動画":"静止画")+"。",(place?place+"で、":"")+subject+"を主役にする。",
  ...jpDirectives,
  s.c!=="C-068"&&s.light&&({front:"正面から光を当てる。",side:"左から光を当てる。",reverse:"右から光を当てる。",back:"逆光で輪郭を際立たせる。",flat:"曇天の柔らかい光で影を抑える。",low:"夜の照明で明るい部分を絞る。"})[s.light],
  s.art&&label("art")+"を生かす。",
  studioJoin([...values([...detailKeys,"lens","space","gaze","moment","material","mood","time"]),s.aspect&&"画面比："+s.aspect,colors&&"配色："+colors],"、"),
  video?shot.join("\n"):values(["lock","change"]).join("。")
 ],"\n");
 const preset=recipes.directions?.find(row=>row[0]===label("impression"));
 const adjusted=preset&&preset[2]!==[s.c,s.a,s.p,s.finish].join(" ");
 const direction=studioJoin([s.impression&&label("impression")+(adjusted?"（個別設定）":""),s.mood,s.purpose&&label("purpose")]," ／ ");
 let text;
 switch(mode){
  case "ja":text=intent;break;
  case "stillEn":text=studioJoin(cues);break;
  case "videoEn":text=studioJoin([...cues.filter(v=>!s.action||!String(v).startsWith("Subject action:")),...videoEn]);break;
  case "tokens":text=studioJoin([subject,place,...fields.map(([,v])=>studioJoin(v,", ")),...values([...detailKeys,"space","gaze","moment","action","light","art","material","time","mood","aspect","lens"]),colors],"\n");break;
  case "short":text=studioJoin([subject,place,...fields.map(([,v])=>v[0]),...values(detailKeys),s.art&&label("art"),s.light&&label("light"),s.aspect],", ");break;
  case "story":text=shot.join("\n");break;
  case "brief":text=studioJoin(["方向｜"+(direction||"未指定"),intent,"再確認｜意図した主役が、縮小しても見分けられるか。",s.avoid&&"避ける｜"+s.avoid],"\n\n");break;
  case "changes":
   text=reference?Object.keys(studioLabels).filter(k=>k!=="mode"&&(video||!motionKeys.includes(k))&&(studioIsPerson(s)||!["p","gaze"].includes(k))&&(!custom||k!=="scene")&&s[k]!==reference[k]).map(k=>studioLabels[k]+"："+studioLabel(recipes,k,reference[k])+" → "+label(k)).join("\n"):"";
   if(reference&&["customInk","customPaper","customAccent"].some(k=>s[k]!==reference[k]))text+="\n配色："+(colors||"標準");
   if(!text)text=reference?"比較を固定してからの変更はありません。":"「今を固定」で比較の基準を作ります。";
   break;
  case "negative":text=avoid||"避けたい表現は未指定です。";break;
  case "json":text=JSON.stringify({schema:"fragmenta.direction/1",subject,setting:place,source:active,terms:Object.fromEntries(fields),conditions:Object.fromEntries(Object.entries(s).filter(([k,v])=>v!==""&&k!=="mode"&&(!custom||k!=="scene")&&!(k==="end"&&v&&coverage(v,s)[0]==="X")&&(!["c","a","p","finish"].includes(k)||active.includes(v)))),omitted,warnings:warnings.map(v=>v.text),...(video?{shot}:{})},null,2);break;
  default:text=intent;
 }
 if(mode==="short")omitted.push("短い形式は主題・環境・主要語彙・画風・光・比率に絞ります。");
 if(!s.avoid&&mode!=="negative")omitted.push("明示しない回避語は本文に混ぜません。");
 if(s.avoid&&!["negative","brief","json"].includes(mode))omitted.push("避けたい表現は下の別欄から取得できます。");
 if(!video&&motionKeys.some(k=>choice[k]))omitted.push("ショット設定は動画・ショット設計にのみ反映します。");
 if(source.length)omitted.unshift("図鑑の参照　"+source.join(" ／ "));
 return {text,advice:[custom&&"模式図は元の題材のままです。指示文には入力した主題を使い、元の場所や人物の姿勢は引き継ぎません。",...exclusions,...warnings.map(v=>v.text)].filter(Boolean).join("　"),avoid,warnings,omitted};
}
