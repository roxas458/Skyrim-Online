import {currentLocation,location,city} from "../world.js";
import {availableCount,itemName,shops} from "../settlements.js";
import {skillValue} from "../character.js";
import {shopHours} from "../economy.js";
import {projectsFor,projectProgress,prosperityName,furnishingPlans,merchantCapacity,INVEST_COST,INVEST_LIMIT,INVEST_SKILL} from "../development.js";
const row=(label,value,esc)=>'<div class="row"><span>'+esc(label)+'</span><b>'+esc(value)+'</b></div>';
export function developmentMarkup(data,hero,time,esc,btn){
 const {place,state:s}=data,local=hero&&currentLocation(hero)?.id===place;
 const status=prosperityName(s.prosperity),projects=projectsFor(place);
 return '<div class="development-intro"><div class="kicker">'+(city(place)?"Вести от управителя":"Вести от местных хозяйств")+'</div><h3>'+esc(location(place).name)+'</h3><p>«Нашим жителям нужны припасы и помощь с повседневными заботами. Если найдётся время, будем благодарны за поддержку».</p>'+row("Благополучие",status,esc)+'<div class="development-progress"><i style="width:'+s.prosperity+'%"></i></div></div><h3>Дела поселения</h3>'+projects.map(p=>{
 const n=projectProgress(s,p),done=n>=p.quantity,qty=Math.min(3,p.quantity-n),funds=n+qty<p.quantity||s.treasury>=p.cost;
 const action=done?'<span class="development-done">◆ Работы завершены</span>':local&&availableCount(hero,p.item)>=qty&&funds?btn("Передать "+itemName(p.item)+" × "+qty,"development-project:"+p.id,"btn"):local?'<p class="subtle">'+(!funds?"Ожидаются средства казны.":"Нужны материалы: "+itemName(p.item)+" × "+qty)+'</p>':"";
 return '<article class="development-card"><h4>'+esc(p.name)+'</h4><p>'+esc(p.description)+'</p>'+row(itemName(p.item),n+" / "+p.quantity,esc)+'<div class="development-progress"><i style="width:'+n/p.quantity*100+'%"></i></div>'+row("Расход казны при завершении",p.cost+" септ.",esc)+action+'</article>';
 }).join("")+'<details class="development-ledger"><summary>Записи хозяйства и казны</summary>'+row("Средства поселения",s.treasury+" септ.",esc)+row("Последний суточный доход",s.income+" септ.",esc)+row("Последние суточные расходы",s.expenses+" септ.",esc)+(local&&hero.gold>=50&&s.treasury<=49950?btn("Помочь казне · 50 септимов","development-donate"):"")+'</details><p class="subtle">Строительные работы пока представлены постоянными хозяйственными улучшениями, а не физическими зданиями. В малых поселениях общие запасы пищи и материалов рассчитываются ежедневно; они не являются ассортиментом торговца.</p><div class="dlg-actions">'+btn("Обновить","development:"+place)+btn("Жизнь поселения","settlement:"+place)+'</div>';
}
export function investorPanel(hero,merchant,place,market,time,esc,btn){
 const s=market?.place===place?market.development:null;if(!s)return "";
 const invested=!!hero.merchantInvestments?.[place+":"+merchant.id],count=s.investments[merchant.id]||0,can=shopHours(merchant,time).available&&skillValue(hero,"speech")>=INVEST_SKILL&&hero.gold>=INVEST_COST&&!invested&&count<INVEST_LIMIT;
 return '<details class="development-ledger"><summary>Септимы торговца: '+s.merchantCash[merchant.id]+' / '+merchantCapacity(s,merchant.id)+'</summary><p>«Если поддержишь мою лавку, смогу покупать больше товаров».</p>'+row("Вложения в лавку",count+" / "+INVEST_LIMIT,esc)+(invested?'<p>Ты уже поддержал эту лавку.</p>':count>=INVEST_LIMIT?'<p>Лавка полностью развита.</p>':can?btn("Вложить 500 септимов","merchant-invest:"+merchant.id,"btn"):'<p class="subtle">Требуются красноречие 70, 500 септимов и открытая лавка.</p>')+'<p class="subtle">Вложение постоянно увеличивает запас денег торговца на 500. Общий капитал восстанавливается на следующий игровой день.</p></details>';
}
export function furnishingsPanel(hero,prop,esc,btn){
 return '<h3>Обустройство дома</h3>'+furnishingPlans.map(p=>{
 const done=prop.furnishings?.includes(p.id),can=!done&&hero.gold>=p.gold&&Object.entries(p.requires).every(([id,n])=>availableCount(hero,id)>=n);
 return '<div class="development-card"><h4>'+esc(p.name)+'</h4>'+row("Стоимость",p.gold+" септ.",esc)+'<p class="subtle">'+Object.entries(p.requires).map(([id,n])=>esc(itemName(id))+" "+availableCount(hero,id)+"/"+n).join(" · ")+'</p>'+(done?'<span class="development-done">◆ Обустроено</span>':can?btn("Обустроить","house-furnish:"+p.id):'<button disabled>Не хватает припасов</button>')+'</div>';
 }).join("");
}
