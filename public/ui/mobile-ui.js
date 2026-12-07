// Mobile presentation only. Both panes remain in the DOM; no gameplay content is removed.
export const MOBILE_QUERY="(max-width:740px), (max-height:500px) and (pointer:coarse)";
const panels={
 inventory:{root:".tes-inventory-main",labels:["Предметы","Подробнее"]},
 journal:{root:".journal-columns",labels:["Записи","Подробнее"]},
 magic:{root:".magic-columns",labels:["Заклинания","Подробнее"]}
};
export const mobileLayout=()=>typeof matchMedia==="function"&&matchMedia(MOBILE_QUERY).matches;
export const defaultMobilePanes=()=>({inventory:"list",journal:"list",magic:"list"});
export function mobilePaneFor(page,action,current="list"){
 if(!Object.hasOwn(panels,page))return "list";
 if(action==="list"||action==="detail")return action;
 if(page==="inventory"&&action==="item")return "detail";
 if(page==="journal"&&action==="select")return "detail";
 if(page==="magic"&&(action==="spell"||["effects","powers","shouts"].includes(action)))return "detail";
 if(action==="category"||action==="tab")return "list";
 return current==="detail"?"detail":"list";
}
export function updateMobilePane(root,mode){
 root.dataset.mobilePane=mode==="detail"?"detail":"list";
 for(const b of root.querySelectorAll("[data-mobile-pane-choice]"))b.setAttribute("aria-pressed",String(b.dataset.mobilePaneChoice===root.dataset.mobilePane));
}
export function mountMobilePane(root,page,mode){
 const cfg=panels[page],target=cfg&&root.querySelector(cfg.root);
 if(!target){delete root.dataset.mobilePane;return;}
 const bar=document.createElement("div");bar.className="mobile-pane-switch";bar.setAttribute("role","group");bar.setAttribute("aria-label","Отображение раздела");
 for(const [i,pane] of ["list","detail"].entries()){const b=document.createElement("button");b.type="button";b.dataset.mobilePaneChoice=pane;b.textContent=cfg.labels[i];bar.append(b);}
 target.prepend(bar);updateMobilePane(root,mode);
}
