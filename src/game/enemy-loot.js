import {goods} from "../../public/world.js";
import {lootProfiles,expandedLootProfiles} from "../../public/data/enemy-loot.js";
import {log} from "./core.js";
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h^=h>>>16;h=Math.imul(h,0x7feb352d);return (h^(h>>>15))>>>0;};
const items=new Set(goods.map(g=>g.id));
export function encounterLoot(member,contributors,me){
 const p=(member.loadout?.version===2?expandedLootProfiles:lootProfiles)[member.type],i=contributors.indexOf(me);
 if(!p||i<0||!contributors.length)return null;
 const seed=member.id+"|"+me,roll=hash(seed+":rarity")%100,rarity=roll<5?"rare":roll<30?"uncommon":"common";
 const gear=Object.values([1,2].includes(member.loadout?.version)?member.loadout.equipped||{}:{}).filter(id=>items.has(id));
 // At most one equipped item per encounter. Preserve the existing one-item reward budget.
 const pool=i===0&&rarity!=="common"&&gear.length?gear:p[rarity].filter(id=>items.has(id)),item=pool[hash(seed+":item")%pool.length];
 const budget=12+member.level*3,gold=Math.floor(budget/contributors.length)+(i<budget%contributors.length?1:0);
 return {gold,rarity,items:item?{[item]:1}:{}};
}
export function grantEncounterLoot(h,member,contributors,me,now){
 const reward=encounterLoot(member,contributors,me);if(!reward)return null;
 h.gold+=reward.gold;for(const [id,n] of Object.entries(reward.items))h.inventory[id]=(h.inventory[id]||0)+n;
 h.lastEncounterLoot={id:member.id,name:member.name,at:now,...reward};
 log(h,now,"Награда за общую встречу: "+reward.gold+" септимов"+Object.entries(reward.items).map(([id,n])=>" · "+goods.find(g=>g.id===id).name+" × "+n).join(""));
 return reward;
}
