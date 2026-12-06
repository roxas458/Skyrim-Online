import {listWindow} from "./list-tools.js";
const cache=new Map();
const keyFor=(scope,id)=>scope+"|"+id;
function stateFor(key){
 if(!cache.has(key)){if(cache.size>=100)cache.delete(cache.keys().next().value);cache.set(key,{query:"",page:0});}
 return cache.get(key);
}
export function clearWindowTools(){cache.clear();}
const element=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
function control(label,fn){const b=element("button","ui-list-button",label);b.type="button";b.addEventListener("click",fn);return b;}
function mountList(parent,selector,key,{external=null,counter=null,headings=false,size=8,reset=false,native=false}={}){
 if(!parent)return;
 const rows=[...parent.querySelectorAll(selector)];
 if(!rows.length){if(counter)counter.textContent="0";return;}
 // Each enhanced root is freshly rendered; the original row nodes remain intact.
 const old=[...parent.children].filter(n=>n.dataset.uiListControl===key);for(const n of old)n.remove();
 const state=stateFor(key);if(reset)state.page=0;
 if(external){if(native){if(state.query!==external.value)state.page=0;state.query=external.value;}else if(reset)state.query=external.value;else external.value=state.query;}
 const toolbar=element("div","ui-list-tools"),footer=element("div","ui-list-pages");
 toolbar.dataset.uiListControl=footer.dataset.uiListControl=key;
 const count=element("span","ui-list-count");count.setAttribute("role","status");count.setAttribute("aria-live","polite");
 const search=external||element("input","ui-list-search");
 if(!external){search.type="search";search.placeholder="Поиск по списку";search.setAttribute("aria-label","Поиск по списку");search.autocomplete="off";search.value=state.query;search.dataset.uiSearch=key;toolbar.append(search);}
 const pagers=[];
 function makePager(root,top=false){
  const prev=control("←",()=>{state.page--;paint();}),next=control("→",()=>{state.page++;paint();});
  prev.setAttribute("aria-label","Предыдущая страница");next.setAttribute("aria-label","Следующая страница");
  const page=element("select","ui-page-select");page.setAttribute("aria-label","Страница списка");
  const focusKey=key+"|"+(top?"top":"bottom");prev.dataset.uiFocus=focusKey+"|prev";next.dataset.uiFocus=focusKey+"|next";page.dataset.uiFocus=focusKey+"|select";
  page.addEventListener("change",()=>{state.page=Number(page.value);paint();});
  root.append(prev,page,next);if(!top)root.append(control("В начало",()=>{parent.closest("dialog")?.scrollTo({top:0});}));
  root.dataset.uiPaged="";pagers.push({root,prev,next,page});
 }
 const topPager=element("div","ui-list-pages ui-list-pages-top");toolbar.append(count,topPager);makePager(topPager,true);makePager(footer);
 const groups=headings?[...parent.querySelectorAll(":scope > .market-category-heading")].map(h=>{const children=[];for(let n=h.nextElementSibling;n&&n.matches(".market-entry");n=n.nextElementSibling)children.push(n);return [h,children];}):[];
 function paint(){
  const result=listWindow(rows,native?"":state.query,state.page,size,row=>row.textContent);state.page=result.page;
  const visible=new Set(result.visible);
  for(const row of rows){row.dataset.uiPaged="";row.hidden=!visible.has(row);}
  for(const [h,children] of groups){h.dataset.uiPaged="";h.hidden=!children.some(n=>visible.has(n));}
  count.textContent=result.matched.length?"Показано "+(result.page*size+1)+"–"+(result.page*size+result.visible.length)+" из "+result.matched.length:"Ничего не найдено";
  if(counter)counter.textContent=String(result.matched.length);
  for(const {root,prev,next,page} of pagers){prev.disabled=result.page===0;next.disabled=result.page>=result.pages-1;page.replaceChildren();
   for(let i=0;i<result.pages;i++){const o=element("option","",String(i+1)+" / "+result.pages);o.value=String(i);page.append(o);}page.value=String(result.page);root.hidden=result.pages<=1;}
 }
 // External input events are handled by the app so rerenders never duplicate listeners.
 if(!external)search.addEventListener("input",()=>{state.query=search.value;state.page=0;paint();});
 const anchor=groups.length?groups[0][0]:rows[0];anchor.before(toolbar);rows.at(-1).after(footer);
 paint();
 return {update(query){state.query=query;state.page=0;paint();}};
}
let communityController=null;
export function updateCommunityFilter(query){communityController?.update(query);}
export function enhanceAtlas(root,scope,reset=false){mountList(root,":scope > .directory-row",keyFor(scope,"atlas"),{external:document.querySelector("#directory-search"),reset,size:10,native:true});}
export function enhanceMarket(root,scope,reset=false){mountList(root,":scope > .market-entry",keyFor(scope,"market"),{external:document.querySelector("#market-search"),headings:true,reset,size:8,native:true});}
export function captureWindow(modal,key){
 if(!modal.open||modal.dataset.uiWindow!==key)return null;
 const active=document.activeElement,focus=modal.contains(active)?{id:active.id||null,search:active.dataset.uiSearch||null,control:active.dataset.uiFocus||null,action:active.dataset.do||null,start:active.selectionStart,end:active.selectionEnd}:null;
 return {top:modal.scrollTop,focus,details:[...modal.querySelectorAll("details")].map(n=>n.open)};
}
export function restoreWindow(modal,snapshot){
 if(!snapshot)return;
 const details=[...modal.querySelectorAll("details")];details.forEach((n,i)=>{if(snapshot.details[i]!==undefined)n.open=snapshot.details[i];});
 const f=snapshot.focus;let target=null;
 if(f){target=[...modal.querySelectorAll("input,select,button")].find(n=>f.id&&n.id===f.id||f.search&&n.dataset.uiSearch===f.search||f.control&&n.dataset.uiFocus===f.control||f.action&&n.dataset.do===f.action);if(target&&!target.closest("[hidden]")&&!target.disabled){target.focus({preventScroll:true});if(f.start!==null&&f.start!==undefined&&target.setSelectionRange)try{target.setSelectionRange(f.start,f.end);}catch{}}}
 modal.scrollTop=snapshot.top;
}
export function enhanceWindow(modal,content,key,normal){
 modal.dataset.uiWindow=key;modal.classList.toggle("ui-comfort-window",normal);
 communityController=null;if(!normal)return;
 const lists=[
 [".story-panel",":scope > .story-entry","stories"],
 [".lore-library",":scope > article","books"],
 [".community-directory",":scope > article","communities"],
 [".local-catalog",":scope > .local-row","locations"],
 [".dungeon-directory",":scope > article","dungeons"],
 [".enemy-panel",":scope > article.enemy-row","enemy-members"],
 [".coop-friends",":scope > .coop-row","friends"],
 [".coop-people",":scope > .coop-row","people"]
 ];
 for(const [root,rows,id] of lists){const parent=content.querySelector(root);if(!parent)continue;if(id==="communities")communityController=mountList(parent,rows,keyFor(key,id),{external:content.querySelector("#community-search"),counter:content.querySelector("#community-result-count"),size:8});else mountList(parent,rows,keyFor(key,id));}
 enhanceAtlas(content.querySelector("#directory-results"),key);
 enhanceMarket(content.querySelector("#market-results"),key);
 const headings=[...content.querySelectorAll("h3")].filter(h=>!h.closest("header,article,.row,.story-entry,.market-category-heading,.npc-row,.ui-list-tools,.settlement-metrics")&&!h.closest("[hidden]"));
 if(headings.length>=3){
  const title=content.querySelector(":scope > .dlg-title"),nav=element("select","ui-section-jump");nav.setAttribute("aria-label","Перейти к разделу");
  const intro=element("option","","Разделы окна · в начало");intro.value="";nav.append(intro);
  headings.forEach((h,i)=>{const option=element("option","",h.textContent.trim());option.value=String(i);nav.append(option);h.classList.add("ui-jump-target");});
  nav.addEventListener("change",()=>{if(nav.value==="")modal.scrollTo({top:0});else headings[Number(nav.value)]?.scrollIntoView({block:"start"});});title?.append(nav);
 }
}
