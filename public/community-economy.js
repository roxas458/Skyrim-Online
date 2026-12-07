// Abstract, persistent village household economy. Units are game supply points, not tradable items.
import {economyProfiles} from "./data/settlement-economy.js";
import {inhabitedLocations,localProfile} from "./location-development.js";
import {city,location} from "./world.js";
import {seasonalEconomy} from "./regional-weather.js";
import {eventEconomy,eventAt} from "./world-events.js";
import {WORLD_DAY} from "./world-calendar.js";
export const communityPlaces=Object.freeze([...new Set([...Object.keys(economyProfiles),...inhabitedLocations.map(p=>p.id)])]);
export function communityProfile(place){
 const p=location(place),local=localProfile(place);
 return economyProfiles[place]||(p&&local?.roles?[local.industry,["farm","dock","village"].includes(p.type)?"food":p.type==="stronghold"||p.type==="mill"||p.type==="mine"?"materials":"ingredients","food"]:null);
}
const bounded=(n,min,max,fallback)=>Number.isFinite(n)?Math.max(min,Math.min(max,Math.floor(n))):fallback;
export function communityState(raw){
 return {food:bounded(raw?.food,0,500,40),materials:bounded(raw?.materials,0,500,25),wellbeing:bounded(raw?.wellbeing,0,100,50),lastDay:Number.isSafeInteger(raw?.lastDay)?raw.lastDay:null,history:Array.isArray(raw?.history)?raw.history.filter(x=>x&&Number.isSafeInteger(x.day)).slice(-7):[]};
}
export function advanceCommunity(place,raw,day,population,development,publicMeals=0){
 const state=communityState(raw);
 if(!communityProfile(place)||city(place)||state.lastDay!==null&&state.lastDay>=day)return state;
 const t=day*WORLD_DAY-1,profile=communityProfile(place),season=seasonalEconomy(place,t),event=eventEconomy(place,t);
 const residents=Math.max(0,Math.floor(population)),foodDemand=Math.ceil(residents*.7)+season.extraFoodDemand+(event.demand.food||0)+bounded(publicMeals,0,3,0);
 const materialDemand=Math.ceil(residents*.25)+(event.demand.materials||0);
 const improved=development.projects?.workshop>=12,stores=development.projects?.stores>=15;
 const foodProduced=Math.round((2+residents*(profile[1]==="food"?.95:.48))*season.food*(event.supply.food??1)*(improved&&profile[1]==="food"?1.15:1));
 const materialsProduced=Math.round((1+residents*(profile[1]==="materials"?.48:.20))*season.materials*(event.supply.materials??1)*(improved&&profile[1]==="materials"?1.15:1));
 const foodSupply=Math.min(500,state.food+foodProduced+(stores?2:0)),materialSupply=Math.min(500,state.materials+materialsProduced);
 const foodUsed=Math.min(foodSupply,foodDemand),materialUsed=Math.min(materialSupply,materialDemand);
 const shortage=foodDemand-foodUsed+materialDemand-materialUsed;
 const target=Math.max(10,Math.min(100,45+Math.floor(development.prosperity/3)+(stores?8:0)-shortage*4));
 const wellbeing=state.wellbeing+Math.sign(target-state.wellbeing)*Math.min(3,Math.abs(target-state.wellbeing));
 const entry={day,residents,foodProduced,materialsProduced,foodUsed,materialUsed,shortage,food:foodSupply-foodUsed,materials:materialSupply-materialUsed,wellbeing,event:eventAt(place,t)?.title||null};
 return {...state,food:entry.food,materials:entry.materials,wellbeing,lastDay:day,history:[...state.history,entry].slice(-7)};
}
