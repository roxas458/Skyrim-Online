import {stations,stationById,recipes,enchantments,enchantmentById,gearState,upgradeNames} from "./data/crafting.js";
import {goods} from "./world.js";
import {materialFamily} from "./data/advanced-crafting.js";
import {equipment,availableCount} from "./settlements.js";
import {skillValue} from "./character.js";
import {interiorRoom,objectsFor,objectNear} from "./interiors.js";
export {stations,stationById,recipes,enchantments,enchantmentById,gearState,upgradeNames};
export function atStation(h,id,now){const b=interiorRoom(h);return !!b&&objectsFor(b).some(o=>o.action==="crafting:"+id&&objectNear(h,o,now));}
export function materialsReady(h,requires){return Object.entries(requires).every(([id,n])=>availableCount(h,id)>=n);}
export const MAX_CRAFT_BATCH=10;
export function craftPlan(h,station,item,option,quantity=1){
 if(!Number.isSafeInteger(quantity)||quantity<1||quantity>MAX_CRAFT_BATCH)return null;
 const s=stationById(station),g=goods.find(g=>g.id===item),eq=equipment[item];
 if(!s||!g)return null;
 if(station==="forge"||station==="alchemy"){
  const r=recipes.find(r=>r.station===station&&r.item===item);
  return r?{...r,name:g.name,skill:s.skill,operation:"create",quantity,output:r.output*quantity,requires:Object.fromEntries(Object.entries(r.requires).map(([id,n])=>[id,n*quantity]))}:null;
 }
 if(quantity!==1||!eq||!h.inventory?.[item])return null;
 const state=gearState(h,item);
 if(station==="workbench"||station==="grindstone"){
  if(station==="workbench"?!eq.armor:!eq.damage)return null;
  if(state.rank>=3)return null;
  const family=materialFamily(item),material=family?.[1]||"ingot";
  return {name:g.name,item,station,skill:s.skill,required:Math.max(15+state.rank*20,family?.[2]||15),requires:{[material]:state.rank+1},operation:"upgrade",rank:state.rank+1};
 }
 if(station==="enchanting"){
  const e=enchantmentById(option);
  if(!e||state.enchantment)return null;
  return {name:g.name,item,station,skill:s.skill,required:e.required,requires:{[e.gem]:1},operation:"enchant",enchantment:e.id};
 }
 return null;
}
export function planStatus(h,plan,now){
 if(!plan)return {ok:false,reason:"Рецепт недоступен"};
 if(!atStation(h,plan.station,now))return {ok:false,reason:"Подойди к станции"};
 if(skillValue(h,plan.skill)<plan.required)return {ok:false,reason:"Требуется навык "+plan.required};
 if(!materialsReady(h,plan.requires))return {ok:false,reason:"Не хватает материалов"};
 return {ok:true,reason:"Доступно"};
}
