// Small rural stalls: personal daily limits, separate from the shared city warehouse.
import {localProfile} from "./location-development.js";
import {goods} from "./world.js";
import {availableCount} from "./settlements.js";
import {interiorRoom,objectsFor,objectNear} from "./interiors.js";
import {shopHours,economyDay} from "./economy.js";
const lists={
 farm:["wheat","bread","apple","cheese","herb"],
 mill:["linen","linenRoll","woodenBowl","travelBlanket","leatherStrips"],
 mine:["iron","ingot","steelIngot","bread","leatherStrips"]
};
const specials={"sanuarach-mine":"silverIngot","fenns-gulch-mine":"silverIngot","goldenrock-mine":"corundum","rockwallow-mine":"iron","steamscorch-mine":"malachite","dushnikh-mine":"orichalcum"};
export const LOCAL_LIMIT=6;
export function localMarketItems(place){
 const p=localProfile(place);if(!p?.localMarket)return [];
 return [...new Set([...(lists[p.place.type]||[]),...(specials[place]?[specials[place]]:[]),...(p.place.resource?[p.place.resource]:[])])].map(id=>goods.find(g=>g.id===id)).filter(Boolean);
}
export function localMarketAccess(hero,place,now){
 const b=interiorRoom(hero),counter=b&&objectsFor(b).find(o=>o.action==="site-market");
 return !!hero&&!hero.journey&&b?.place===place&&!!localProfile(place)?.localMarket&&!!counter&&objectNear(hero,counter,now)&&shopHours({id:"local"},now).available;
}
export function localMarketQuote(hero,place,item,now){
 const g=localMarketItems(place).find(g=>g.id===item);if(!g)return null;
 const history=hero?.localTrades?.day===economyDay(now)?hero.localTrades.places?.[place]?.[item]:null;
 const buy=Math.max(2,Math.ceil(g.base*1.25)),sell=Math.max(1,Math.floor(g.base*.6));
 const remaining=mode=>Math.max(0,LOCAL_LIMIT-(history?.[mode]||0));
 return {g,buy,sell,stock:remaining("buy"),demand:remaining("sell"),owned:hero?availableCount(hero,item):0};
}
