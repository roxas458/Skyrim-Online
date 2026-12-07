import {localMarketAccess,localMarketQuote} from "../../public/local-market.js";
import {economyDay} from "../../public/economy.js";
import {improveSkill} from "../../public/character.js";
import {addStat} from "./statistics.js";
import {check,log} from "./core.js";
export function localTradeAction(h,a,now){
 if(a.type!=="site-trade")return null;
 const {place,item,mode}=a,q=a.quantity??1;
 check(typeof place==="string"&&typeof item==="string"&&["buy","sell"].includes(mode),"Неверная сделка.");
 check(localMarketAccess(h,place,now),"Подойди к прилавку в часы работы (08:00–18:00).",409);
 const offer=localMarketQuote(h,place,item,now);
 check(offer&&Number.isSafeInteger(q)&&q>=1&&q<=6,"Товар или количество недоступны.");
 const cost=offer[mode]*q,count=h.inventory[item]||0;
 if(mode==="buy"){check(q<=offer.stock,"Местный запас исчерпан.",409);check(h.gold>=cost,"Недостаточно септимов.",409);}
 else {check(q<=offer.demand,"Торговец больше не принимает этот товар сегодня.",409);check(q<=offer.owned,"Недостаточно свободных предметов.",409);}
 const day=economyDay(now);if(h.localTrades?.day!==day)h.localTrades={day,places:{}};
 const ledger=(h.localTrades.places[place]||={}),row=(ledger[item]||={buy:0,sell:0});row[mode]+=q;
 h.gold+=mode==="buy"?-cost:cost;h.inventory[item]=count+(mode==="buy"?q:-q);
 if(h.inventory[item]===0)h.favorites=(h.favorites||[]).filter(id=>id!==item);
 addStat(h,mode==="buy"?"bought":"sold",q);improveSkill(h,"speech");
 log(h,now,(mode==="buy"?"Куплено: ":"Продано: ")+offer.g.name+" × "+q);return h;
}
