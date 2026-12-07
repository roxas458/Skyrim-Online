import {currentLocation,location} from "../../public/world.js";
import {availableCount,shops} from "../../public/settlements.js";
import {skillValue} from "../../public/character.js";
import {shopHours} from "../../public/economy.js";
import {developmentState,projectsFor,projectProgress,INVEST_COST,INVEST_SKILL,INVEST_LIMIT,merchantCapacity,settlementIds} from "../../public/development.js";
import {check,log} from "./core.js";
export const developmentTypes=["settlement-donate","settlement-project","merchant-invest"];
export function developmentAction(h,a,now,context){
 if(!developmentTypes.includes(a.type))return null;
 const place=currentLocation(h)?.id;
 check(settlementIds.includes(place),"Сначала прибудь в поселение.",409);
 check(context.development?.place===place,"Состояние поселения недоступно.",409);
 const {day,revision}=context.development,state=developmentState(place,context.development.state);
 if(a.type==="settlement-donate"){
  const amount=50;check(h.gold>=amount,"Недостаточно септимов.",409);check(state.treasury+amount<=50000,"Казна уже полна.",409);
  h.gold-=amount;state.treasury+=amount;log(h,now,"Помощь поселению: "+location(place).name);
 }else if(a.type==="settlement-project"){
  const p=projectsFor(place).find(p=>p.id===a.project);check(p,"Нет такого проекта.");
  const progress=projectProgress(state,p),qty=Math.min(3,p.quantity-progress);
  check(qty>0,"Работы уже завершены.",409);
  check(availableCount(h,p.item)>=qty,"Недостаточно свободных материалов.",409);
  if(progress+qty===p.quantity){check(state.treasury>=p.cost,"В казне пока не хватает средств для завершения работ.",409);state.treasury-=p.cost;state.prosperity=Math.min(100,state.prosperity+5);}
  h.inventory[p.item]-=qty;state.projects[p.id]=progress+qty;h.xp+=qty;
  log(h,now,(progress+qty===p.quantity?"Завершены работы: ":"Переданы материалы: ")+p.name);
 }else{
  const shop=shops(place).find(s=>s.id===a.shop);check(shop,"Торговец не найден.");
  check(shopHours(shop,now).available,"Лавка закрыта.",409);
  check(skillValue(h,"speech")>=INVEST_SKILL,"Требуется красноречие 70.",409);
  const key=place+":"+shop.id;check(!h.merchantInvestments?.[key],"Ты уже вложил средства в эту лавку.",409);
  check((state.investments[shop.id]||0)<INVEST_LIMIT,"Лавка уже полностью развита.",409);
  check(h.gold>=INVEST_COST,"Недостаточно септимов.",409);
  h.gold-=INVEST_COST;h.merchantInvestments={...h.merchantInvestments,[key]:true};
  state.investments[shop.id]=(state.investments[shop.id]||0)+1;
  state.merchantCash[shop.id]=Math.min(merchantCapacity(state,shop.id),(state.merchantCash[shop.id]||0)+INVEST_COST);
  log(h,now,"Вложение в лавку: "+shop.name);
 }
 context.developmentWrite={place,day,revision,state};return h;
}
