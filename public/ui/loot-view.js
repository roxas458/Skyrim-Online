import {goods,formatTravel} from "../world.js";
import {lootRarity} from "../data/enemy-loot.js";
export function lootMarkup(reward,esc){if(!reward)return "";return '<div class="encounter-loot"><small>'+esc(lootRarity[reward.rarity]||"Награда")+'</small><b>'+reward.gold+' септимов</b>'+Object.entries(reward.items||{}).map(([id,n])=>'<span>'+esc(goods.find(g=>g.id===id)?.name||id)+' × '+n+'</span>').join("")+'</div>';}
export function recoveryMarkup(at,now,esc){return at>now?'<small class="enemy-recovery">Восстановление: '+esc(formatTravel((at-now)/1000))+'</small>':"";}
