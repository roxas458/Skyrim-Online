import {goods} from "./world.js";
import {equipment,slots} from "./settlements.js";
const index=new Map(goods.map(g=>[g.id,g]));
const hash=s=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
const tools={smith:["steelIngot","leatherStrips","ingot"],tailor:["linenRoll","linen","leatherStrips"],scribe:["quill","inkBottle","parchment"],herbalist:["herb","blueFlower","hangingMoss"],baker:["bread","honeyCake","sweetRoll"],carpenter:["linen","hide"],fisher:["salt","water"],courier:["parchment","travelBlanket"],farmer:["wheat","carrot","cabbage"],inn:["woodenBowl","ceramicJug","bread"],merchant:["parchment","linenRoll","silverGoblet"],mage:["lesserSoulGem","glowMushroom","focusMinor"]};
export function residentEquipment(npc,control="neutral"){
 if(!npc?.id)return {equipped:{},possessions:[]};
 const equipped={},possessions=[],pick=xs=>xs[hash(npc.id)%xs.length],add=(slot,id)=>{if(equipment[id]?.slot===slot)equipped[slot]=id;};
 if(npc.role==="guard"||npc.commander){
  const side=npc.warSide||control,prefix=side==="legion"?"imperial":side==="stormcloaks"?"stormcloak":"guard";
  for(const [slot,suffix] of [["body","Armor"],["head","Helmet"],["feet","Boots"],["hands","Bracers"],["shield","Shield"]])add(slot,prefix+suffix);
  add("weapon",side==="legion"?"imperialSword":side==="stormcloaks"?"steelAxe":"steelSword");
 }else if(npc.role==="mage"){add("body","adeptRobes");add("head","hood");add("feet","clothShoes");}
 else if(["jarl","steward","thane"].includes(npc.role)){add("body","fineClothes");add("feet","fineBoots");add("ring",pick(["silverRing","goldRing","amethystRing"]));}
 else {add("body",npc.travel?"furClothes":npc.role==="merchant"?"merchantClothes":"cloth");add("feet",npc.travel?"leatherBoots":"clothShoes");}
 const pool=tools[npc.role]||["bread","water","woodenBowl"];possessions.push(pick(pool));if(npc.travel||npc.migration)possessions.push("travelBlanket");
 return {equipped,possessions:[...new Set(possessions.filter(id=>index.has(id)))]};
}
export function residentEquipmentMarkup(npc,control,esc){
 const data=residentEquipment(npc,control);
 return '<details class="npc-quick"><summary>Одежда, снаряжение и личные вещи</summary>'+Object.entries(data.equipped).map(([slot,id])=>'<div class="row"><span>'+esc(slots[slot])+'</span><b>'+esc(index.get(id).name)+'</b></div>').join("")+'<p class="subtle">Личные вещи: '+data.possessions.map(id=>esc(index.get(id).name)).join(" · ")+'</p><p class="subtle">Справочное описание; вещи жителей не являются доступной добычей.</p></details>';
}
