import {craftPlan,planStatus,atStation,gearState} from "../../public/crafting.js";
import {equipment} from "../../public/settlements.js";
import {reservedGear} from "../../public/data/crafting.js";
import {improveSkill} from "../../public/character.js";
import {perkBonus} from "../../public/data/perks.js";
import {check,log} from "./core.js";
export function craftingAction(h,a,now){
 if(a.type==="craft-reset"){
  check(atStation(h,"enchanting",now),"Подойди к пентаграмме душ.",409);
  check(typeof a.item==="string"&&Object.hasOwn(equipment,a.item)&&reservedGear(h,a.item),"Нет улучшенного предмета.",409);
  delete h.gearCraft[a.item];log(h,now,"Личные улучшения сняты.");return h;
 }
 if(a.type!=="craft-station")return null;
 check(typeof a.station==="string"&&typeof a.item==="string","Выбери рецепт.",409);
 const quantity=a.quantity===undefined?1:a.quantity;
 const plan=craftPlan(h,a.station,a.item,a.option,quantity),status=planStatus(h,plan,now);
 check(status.ok,status.reason,409);
 for(const [id,n] of Object.entries(plan.requires))h.inventory[id]-=n;
 if(plan.operation==="create")h.inventory[plan.item]=(h.inventory[plan.item]||0)+plan.output;
 else{
  const state=gearState(h,plan.item);
  h.gearCraft||={};
  h.gearCraft[plan.item]={rank:plan.rank??state.rank,enchantment:plan.enchantment??state.enchantment};
 }
 h.crafted=(h.crafted||0)+quantity;
 h.xp+=quantity*(4+Math.round(4*perkBonus(h,"craftXP",plan.skill)));
 improveSkill(h,plan.skill,quantity);
 log(h,now,"Ремесло: "+plan.name+(plan.operation==="create"?" × "+plan.output:""));return h;
}
