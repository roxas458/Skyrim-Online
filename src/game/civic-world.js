import {economyDay,stockKey} from "../../public/economy.js";
import {civicState,civicGuilds,guildService} from "../../public/civic-world.js";
import {developmentState} from "../../public/development.js";
import {ensureWarehouse} from "./market-store.js";
import {check} from "./core.js";
// Donations enter regional capital stock even if the group never finishes.
export async function prepareCivicDelivery(db,h,e,now,complete){
 const day=economyDay(now),row=await ensureWarehouse(db,e.region,day),state=JSON.parse(row.state),key=stockKey("market",e.item);
 check(Number.isFinite(state.counts[key]),"Региональный склад недоступен.",409);
 state.counts[key]+=e.quantity;
 const d=developmentState(e.region,state.development),c=civicState(d.civic);
 c.supplies+=e.quantity;c[e.type]+=e.quantity;
 if(complete){c.completed++;d.prosperity=Math.min(100,d.prosperity+1);}
 d.civic=c;state.development=d;
 for(const g of civicGuilds(h,e)){h.guildCivic||={};h.guildCivic[g.id]=guildService(h,g.id)+1;}
 return {place:e.region,day:row.day,revision:row.revision,state};
}
