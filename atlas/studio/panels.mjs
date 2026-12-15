// Keep controls mounted. Switching tools must not reset a field or a saved draft.
export function setupPanels(root, recipes, currentScene) {
 const tools=[...root.querySelectorAll("[data-jump]")];
 const stage=root.querySelector(".press-stage");
 const panel=button=>root.querySelector("#"+button.dataset.jump);
 function open(active, reveal=true) {
  for(const button of tools){
   button.setAttribute("aria-pressed",String(button===active));
   panel(button).hidden=button!==active;
  }
  if(active.dataset.jump==="pressCompose")refreshSamples();
  if(!reveal)return;
  const section=panel(active);
  section.focus({preventScroll:true});
  const top=stage.getBoundingClientRect().top;
  const mobile=getComputedStyle(stage).position==="sticky";
  if(mobile || section.getBoundingClientRect().top<0)
   window.scrollBy({top:mobile?top:section.getBoundingClientRect().top-12,behavior:"instant"});
 }
 for(const button of tools){
  button.setAttribute("aria-controls",button.dataset.jump);
  button.onclick=()=>open(button);
 }
 // Reuse the six canvases. Changes made on other panels cost nothing
 // until the impression panel becomes visible again.
 let rendered;
 function refreshSamples(){
  const scene=currentScene() || STUDIO_DEFAULT.scene;
  if(!recipes || rendered===scene || panel(tools[0]).hidden)return;
  for(const button of root.querySelectorAll("[data-direction]")){
   const [c,a,p,finish]=recipes.directions[Number(button.dataset.direction)][2].split(" ");
   paintStudio(button.querySelector("canvas"),{...STUDIO_DEFAULT,scene,c,a,p,finish},{fast:true});
  }
  rendered=scene;
 }
 open(tools[0],false);
 return refreshSamples;
}
