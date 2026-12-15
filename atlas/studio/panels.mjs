// Keep controls mounted. Switching tools must not reset a field or a saved draft.
export function setupPanels(root, recipes) {
 const tools=[...root.querySelectorAll("[data-jump]")];
 const stage=root.querySelector(".press-stage");
 const panel=button=>root.querySelector("#"+button.dataset.jump);
 function open(active, reveal=true) {
  for(const button of tools){
   button.setAttribute("aria-pressed",String(button===active));
   panel(button).hidden=button!==active;
  }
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
 open(tools[0],false);

 // Fixed examples, independent of personal text and current settings.
 if(recipes)for(const button of root.querySelectorAll("[data-direction]")){
  const [c,a,p,finish]=recipes.directions[Number(button.dataset.direction)][2].split(" ");
  const sample=button.querySelector("canvas");
  paintStudio(sample,{...STUDIO_DEFAULT,c,a,p,finish},{fast:true});
 }
}
