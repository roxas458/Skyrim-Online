import {goods} from "./world.js";
import {equipment,slots} from "./settlements.js";

const items=new Set(goods.map(g=>g.id));
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return (h^(h>>>16))>>>0;};
const pick=(xs,key)=>xs[hash(key)%xs.length];
const natural=Object.freeze({
 dwemer:["iron","ingot","dwarvenIngot","dwemerScrap","dwemerCup"],spriggan:["herb","lavender","blueFlower"],
 troll:["hide","herb"],frosttroll:["hide","salt"],spider:["herb","salt","chitinPlate"],giant:["hide","cheese","mammothTusk"],wolf:["hide","wolfPelt"],skeleton:["iron","linen"],bear:["hide","bearPelt"],sabercat:["hide","wolfPelt"],icewraith:["salt","lichen"]
});
const magic=new Set(["mage","necromancer","vampire"]);
export const equipmentTypes=Object.freeze(["bandit","outlaw","mage","necromancer","draugr","falmer","vampire","forsworn",...Object.keys(natural)]);
const armorSuffix={body:"Armor",head:"Helmet",feet:"Boots",hands:"Bracers",shield:"Shield"};
export function enemyEquipment(member){
 const {id,type,level}=member||{};
 if(typeof id!=="string"||!Number.isInteger(level)||level<1||!equipmentTypes.includes(type))return null;
 const key=id+"|gear-v1",tier=level<6?0:level<12?1:level<18?2:3;
 const equipped={},possessions={};
 const add=(slot,item)=>{if(items.has(item)&&equipment[item]?.slot===slot)equipped[slot]=item;};
 const carry=(item,n=1)=>{if(items.has(item))possessions[item]=(possessions[item]||0)+n;};
 let style="natural",label="Природные материалы";
 if(natural[type]){
  const pool=natural[type].filter(id=>items.has(id));carry(pick(pool.length?pool:["hide"],key+":material"));
 }else if(magic.has(type)){
  style="magic";label="Магическое облачение";
  add("body",type==="necromancer"&&tier<2?"blackRobes":["noviceRobes","mageRobes","adeptRobes","masterRobes"][tier]);
  add("feet","clothShoes");add("head","hood");
  if(tier>0)add("weapon",tier>1?"steelDagger":"ironDagger");
  if(tier>1)add("ring","silverRing");
  carry(tier>1?"magickaPotion":"magickaMinor");carry(pick(["herb","linen","salt"],key+":supply"));
 }else{
  const variants=type==="draugr"?["guardian","warrior","archer"]:type==="falmer"?["scout","archer","warrior"]:["scout","warrior","guardian","archer"];
  style=pick(variants,key+":style");label={scout:"Лёгкое снаряжение",warrior:"Снаряжение воина",guardian:"Комплект стража",archer:"Снаряжение лучника"}[style];
  const light=style==="scout"||style==="archer";
  const metal=type==="draugr"?["iron","iron","steel","steel"][tier]:type==="falmer"?["iron","iron","steel","dwarven"][tier]:["iron","steel","dwarven","orcish"][tier];
  const armor=type==="falmer"?"falmer":type==="bandit"||type==="outlaw"||type==="forsworn"?light?["fur","hide","scaled","elven"][tier]:["iron","steel","steelPlate","orcish"][tier]:light?["hide","leather","leather","elven"][tier]:metal;
  const weapon=style==="archer"?(tier<2?pick(["huntingBow","longBow"],key+":bow"):metal==="iron"||metal==="steel"?"nordHeroBow":metal+"Bow"):type==="draugr"&&tier<2?"ancientNordSword":metal+pick(style==="scout"?["Sword","Dagger"]:["Sword","Axe","Mace"],key+":weapon");
  add("weapon",type==="falmer"?(style==="archer"?"falmerBow":pick(["falmerSword","falmerAxe"],key+":local")):type==="draugr"?(style==="archer"?(tier<2?"ancientNordBow":"nordHeroBow"):tier<2?pick(["ancientNordSword","ancientNordAxe"],key+":local"):pick(["nordHeroSword","nordHeroAxe"],key+":local")):weapon);
  for(const slot of ["body","feet","hands","head"])add(slot,armor+armorSuffix[slot]);
  if(style==="guardian")add("shield",equipment[armor+"Shield"]?armor+"Shield":metal+"Shield");
  if(type==="draugr")carry(pick(["linen","iron","salt"],key+":supply"));
  else if(type==="falmer")carry(pick(["hide","herb","iron"],key+":supply"));
  else {carry(pick(["bread","linen","apple"],key+":supply"));if(tier>0)carry(tier>2?"healthGreater":"healthMinor");}
 }
 return {version:2,tier,style,label,equipped,possessions};
}
export function equipmentSummary(loadout){
 if(!loadout?.equipped)return [];
 return Object.entries(loadout.equipped).filter(([slot,id])=>equipment[id]?.slot===slot).map(([slot,id])=>({slot:slots[slot],id,name:goods.find(g=>g.id===id)?.name||id}));
}
