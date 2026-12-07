import test from "node:test";
import assert from "node:assert/strict";
import {goods} from "../public/world.js";
import {shops,equipment} from "../public/settlements.js";
import {itemRarity,localSpecialty,chestBonus} from "../public/item-distribution.js";
import {stockBase,stockKey,economyDay} from "../public/economy.js";
import {seedWarehouse,warehouseDeltas} from "../public/warehouse.js";
import {dungeons,dungeonById} from "../public/dungeons.js";
import {npcById,npcs} from "../public/npcs.js";
import {residentEquipment,residentEquipmentMarkup} from "../public/npc-equipment.js";
import {expandedLootProfiles,lootProfiles} from "../public/data/enemy-loot.js";
import {enemyEquipment} from "../public/enemy-equipment.js";
import {encounterLoot} from "../src/game/enemy-loot.js";
import {createHero,act} from "../src/game.js";
import {objectApproach,entryPoint} from "../public/interiors.js";
const t=720000,byId=id=>goods.find(g=>g.id===id);
test("regional targets preserve availability and saved quantities",()=>{
 const g=byId("falmerSword"),m=shops("markarth")[0],w=shops("whiterun")[0];
 assert.equal(itemRarity(g),"uncommon");assert.ok(localSpecialty(g,"markarth"));assert.ok(stockBase("markarth",m,g,t)>stockBase("whiterun",w,g,t));
 assert.equal(itemRarity(byId("harmonyGreater")),"rare");assert.ok(stockBase("winterhold",shops("winterhold")[0],byId("harmonyGreater"),t)>stockBase("whiterun",w,byId("harmonyGreater"),t));
 const day=economyDay(t),state=seedWarehouse("whiterun",day),k=stockKey(w.id,g.id);state.counts[k]=29;assert.equal(stockBase("whiterun",w,g,t)+warehouseDeltas("whiterun",state,day)[k],29);
});
test("all thirty existing chests have one extra thematic item and retain legacy rewards",()=>{
 for(const d of dungeons)for(const r of d.floors){
  assert.equal(Object.keys(r.reward.items).length,2);assert.equal(r.reward.items[r.floor===2?d.treasure:"goldIngot"],1);
  assert.equal(r.reward.items[chestBonus(d.theme,d.id,r.floor)],1);assert.ok(byId(chestBonus(d.theme,d.id,r.floor)));
 }
 const r=dungeonById("bleakfalls").floors[0],h=createHero("Путник",0),id=chestBonus(r.theme,r.dungeon,0);
 h.position={...r.door};h.interior={building:r.id,position:objectApproach(r,r.objects.find(o=>o.id==="chest"),entryPoint()),move:null};
 h.dungeonProgress={[r.id]:{read:true,solved:true,step:3,claimed:false}};
 act(h,{type:"dungeon-chest",object:"chest"},t);assert.equal(h.inventory[id],1);
 const copy=JSON.parse(JSON.stringify(h));assert.throws(()=>act(copy,{type:"dungeon-chest",object:"chest"},t));assert.equal(copy.inventory[id],1);
});
test("resident profiles are stable, valid and respect faction identity",()=>{
 for(const n of npcs){const a=residentEquipment(n);assert.deepEqual(a,residentEquipment(n));for(const [slot,id] of Object.entries(a.equipped))assert.equal(equipment[id].slot,slot);assert.ok(a.possessions.every(byId));}
 const n=npcById("solitude-tullius");assert.equal(residentEquipment(n,"stormcloaks").equipped.body,"imperialArmor");
 const g={id:"test-guard",role:"guard"};assert.equal(residentEquipment(g,"stormcloaks").equipped.body,"stormcloakArmor");assert.equal(residentEquipment(g,"neutral").equipped.body,"guardArmor");assert.ok(residentEquipmentMarkup(n,"neutral",String).includes("Личные вещи"));
});
test("new encounter profiles preserve v1 claims and one-item shares",()=>{
 for(const [type,p] of Object.entries(expandedLootProfiles))for(const k of ["common","uncommon","rare"]){assert.ok(p[k].length>lootProfiles[type][k].length);assert.ok(p[k].every(byId));}
 let newFound=false;
 for(let i=0;i<200;i++){
  const m={id:"test:falmer:"+i,type:"falmer",level:10},a=enemyEquipment(m),legacy={...m,loadout:{version:1,equipped:{}}};
  assert.equal(a.version,2);assert.equal(a.equipped.body,"falmerArmor");
  const old=encounterLoot(m,[1,2],2);assert.deepEqual(encounterLoot(legacy,[1,2],2),old);
  const loaded={...m,loadout:a},rs=[1,2].map(n=>encounterLoot(loaded,[1,2],n));assert.equal(rs.reduce((n,r)=>n+r.gold,0),42);assert.ok(rs.every(r=>Object.values(r.items).reduce((a,b)=>a+b,0)===1));assert.deepEqual(rs[1],encounterLoot(loaded,[1,2],2));
  if(Object.keys(rs[1].items).some(id=>!lootProfiles.falmer[rs[1].rarity].includes(id)))newFound=true;
 }
 assert.ok(newFound);
});
