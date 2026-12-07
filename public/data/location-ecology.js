import {sites} from "../locations.js";
// Fan-project ecology, inspired by regional Skyrim biomes rather than extracted spawn tables.
const biomes={
 whiterun:{name:"Тундра",animals:["hare","goat","fox","deer","elk"],predators:["wolf","sabercat"]},
 solitude:{name:"Северные холмы",animals:["elk","goat","fox","hawk","hare"],predators:["wolf","bear"]},
 markarth:{name:"Скалистый Предел",animals:["goat","hare","hawk","fox"],predators:["sabercat","wolf","troll"]},
 morthal:{name:"Болота Хьялмарка",animals:["elk","mudcrab","fox","hare"],predators:["wolf","spider"]},
 dawnstar:{name:"Северная тундра",animals:["snowfox","elk","goat","hare"],predators:["wolf","frosttroll","icewraith"]},
 winterhold:{name:"Ледяные горы",animals:["snowfox","goat","hawk"],predators:["frosttroll","icewraith","wolf"]},
 windhelm:{name:"Долина Истмарка",animals:["elk","deer","snowfox","goat"],predators:["wolf","bear"]},
 riften:{name:"Берёзовые леса",animals:["deer","fox","hare","elk"],predators:["bear","wolf","spider"]},
 falkreath:{name:"Сосновая чаща",animals:["deer","fox","hare","hawk"],predators:["wolf","bear","spriggan"]}
};
export const regionalEcology=Object.freeze(biomes);
const giants=new Set(["sleeping-tree-camp","secundas-kiss","red-road-pass","steamcrag-camp","cradlecrush-rock","blizzard-rest","bleakwind-basin","broken-limb-camp","tumble-arch-pass","talking-stone-camp","stonehill-bluff","bonestrewn"]);
export const giantSites=giants;
const hash=s=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
const peaceful=new Set(["village","farm","mill","stronghold","mine","dock"]);
export function ecologyFor(p){
 const b=biomes[p.hold]||biomes.whiterun,seed=hash(p.id),pick=a=>a[seed%a.length];
 let kind="wild",members=[pick(b.animals),b.animals[(seed+1)%b.animals.length]],detail="В окрестностях встречаются местные животные; их активность зависит от времени суток.";
 if(giants.has(p.id)){kind="herd";members=["giant","mammoth","mammoth"];detail="Стоянка великанов и стадо мамонтов.";}
 else if(p.type==="farm"||p.type==="village"||p.type==="mill"||p.type==="stronghold"){kind="farm";members=["chicken","dog",p.type==="farm"?"cow":"goat"];detail="Домашние животные держатся рядом с хозяйством.";}
 else if(p.type==="dock"){kind="shore";members=["salmon","salmon","mudcrab"];detail="У воды встречаются рыба и прибрежные животные.";}
 else if(p.type==="cave"){members=["skeever",seed%2?"frostspider":pick(b.animals)];detail="В окрестностях входа встречаются мелкие пещерные обитатели.";}
 else if(p.type==="grove"){members=[pick(b.animals),"hare","fox"];detail="Лесные животные появляются среди деревьев и на опушках.";}
 else if(p.type==="pass"){members=["goat",pick(b.animals)];detail="На горных склонах можно встретить коз и других местных животных.";}
 else if(p.type==="ruin"||p.type==="fort"||p.type==="tower"){members=["skeever",pick(b.animals)];detail="У старых стен обитают мелкие животные.";}
 return Object.freeze({site:p.id,region:p.hold,biome:b.name,kind,members:Object.freeze(members),detail,peaceful:peaceful.has(p.type)});
}
export const locationEcology=Object.freeze(sites.map(ecologyFor));
const index=new Map(locationEcology.map(p=>[p.site,p]));
export const siteEcology=id=>index.get(id)||null;
export const siteHabitats=Object.freeze(sites.map(p=>{const e=siteEcology(p.id);return Object.freeze({id:"site-habitat-"+p.id,site:p.id,region:p.hold,name:p.name+" · окрестности",x:p.x,y:p.y,kind:e.kind,members:e.members});}));
