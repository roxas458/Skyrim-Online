import {city} from "./world.js";
import {communityPlaces,communityProfile,communityState} from "./community-economy.js";
import {shops} from "./settlements.js";
export const settlementIds=communityPlaces;
export const INVEST_COST=500,INVEST_SKILL=70,INVEST_LIMIT=3;
export const merchantBase={market:1500,local:1000,inn:500};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function projectsFor(place){
 const category=communityProfile(place)?.[1];if(!category)return [];
 const workshop=category==="food"?{name:"Улучшение хозяйственных амбаров",item:"wheat"}:category==="ingredients"?{name:"Склад для травников",item:"herb"}:category==="potions"?{name:"Обновление алхимической мастерской",item:"herb"}:{name:"Ремонт местной мастерской",item:"iron"};
 return [{id:"workshop",...workshop,quantity:12,cost:120,category,description:"Расширяет местное производство и доход хозяйств."},{id:"stores",name:"Обновление общих запасов",item:"bread",quantity:15,cost:90,category:"food",description:"Улучшает снабжение поселения."},{id:"commons",name:"Благоустройство общего двора",item:"linen",quantity:10,cost:100,category:null,description:"Повышает благополучие жителей и доход поселения."}];
}
export const furnishingPlans=[
 {id:"bedroom",name:"Спальня",gold:250,requires:{linen:3,hide:2}},
 {id:"kitchen",name:"Кухонный уголок",gold:200,requires:{iron:3,linen:2}},
 {id:"study",name:"Кабинет",gold:300,requires:{linen:2,ingot:2}},
 {id:"library",name:"Личная библиотека",gold:180,requires:{linen:2,iron:2}},
 {id:"display",name:"Коллекционная витрина",gold:220,requires:{iron:3,hide:1}},
 {id:"hearth",name:"Уютный очаг",gold:150,requires:{iron:2,linen:2}}
];
export function seedDevelopment(place){
 return {treasury:city(place)?900:300,prosperity:50,projects:{},investments:{},merchantCash:Object.fromEntries(shops(place).map(s=>[s.id,merchantBase[s.id]])),income:0,expenses:0,civic:{supplies:0,completed:0,shelter:0,archive:0},...(!city(place)?{community:communityState()}: {})};
}
export function developmentState(place,raw){
 const seed=seedDevelopment(place);return raw?{...seed,...raw,projects:{...raw.projects},investments:{...raw.investments},merchantCash:{...seed.merchantCash,...raw.merchantCash},...(!city(place)?{community:communityState(raw.community)}:{})}:seed;
}
export function projectProgress(state,p){return Math.min(p.quantity,state.projects[p.id]||0);}
export function productionBonus(place,state,category){return 1+projectsFor(place).filter(p=>p.category===category&&projectProgress(state,p)===p.quantity).length*.15;}
export function merchantCapacity(state,shop){return (merchantBase[shop]||0)+INVEST_COST*(state.investments[shop]||0);}
export function advanceDevelopment(place,raw,population,flow){
 const state=developmentState(place,raw),done=projectsFor(place).filter(p=>projectProgress(state,p)===p.quantity).length;
 const income=Math.max(0,Math.floor(population*1.6)+Math.floor((flow.produced+flow.processed+flow.delivered)/18)+done*8);
 const expenses=Math.ceil(population*.8)+Math.min(20,Math.floor(flow.shortages/5))+done*2;
 state.income=income;state.expenses=Math.min(state.treasury+income,expenses);
 state.treasury=clamp(state.treasury+income-state.expenses,0,50000);
 const target=clamp(42+done*12+Math.floor(state.treasury/180)-Math.min(22,Math.floor(flow.shortages/5)),10,100);
 state.prosperity=clamp(state.prosperity+Math.sign(target-state.prosperity)*Math.min(3,Math.abs(target-state.prosperity)),0,100);
 for(const shop of shops(place))state.merchantCash[shop.id]=merchantCapacity(state,shop.id);
 return state;
}
export function prosperityName(value){return value>=80?"Процветает":value>=60?"Благополучное":value>=35?"Устойчивое":"Нуждается в помощи";}
