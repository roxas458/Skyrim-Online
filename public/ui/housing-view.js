import {homes,availableCount} from "../settlements.js";
import {city,goods,currentLocation} from "../world.js";
import {homeProperty,homeStyle,houseStyles,houseCollections,homeCollection,collectionLoad,collectionAllows,homeCollectionReady,homeStation} from "../housing.js";
export function housingDirectory(h,esc,btn){
 return '<section class="housing-panel"><h3>Недвижимость Скайрима</h3><p>Девять домов. Каждый хранит собственные вещи и оформление.</p>'+Object.entries(homes).map(([id,d])=>'<article class="housing-card"><div><b>'+esc(d.name)+'</b><small>'+esc(city(id).name)+' · '+(homeProperty(h,id)?"В собственности":d.price+" септимов · титул тана")+'</small></div>'+btn("На карте","locate:"+id)+(currentLocation(h)?.id===id?btn("Сведения","housing"):"")+'</article>').join("")+'</section>';
}
export function homeDecorPanel(h,place,now,esc,btn){
 const prop=homeProperty(h,place);if(!prop)return "";
 const near=homeStation(h,"work",now)===place;
 return '<section class="housing-panel"><h3>Оформление жилища</h3><p>Текущий стиль: '+esc(houseStyles[homeStyle(h,place)])+'</p>'+(near?Object.entries(houseStyles).map(([id,n])=>btn(n,"house-style:"+id,id===homeStyle(h,place)?"btn":"outline")).join(""):'<p class="subtle">Подойди к месту обустройства внутри дома, чтобы изменить стиль.</p>')+'<h3>Коллекции</h3>'+Object.entries(houseCollections).map(([id,c])=>'<div class="housing-card"><div><b>'+esc(c.name)+'</b><small>'+(prop.furnishings?.includes(id)?collectionLoad(h,place,id)+"/"+c.capacity:"Сначала обустрой")+'</small></div>'+btn("Открыть","house-collection:"+id)+'</div>').join("")+btn("Все дома","housing-directory")+'</section>';
}
export function homeCollectionMarkup(h,kind,now,esc,btn){
 const def=houseCollections[kind],place=currentLocation(h)?.id,prop=homeProperty(h,place);
 if(!def||!prop)return "<p>Нужен собственный дом.</p>";
 if(!prop.furnishings?.includes(kind))return '<p>Сначала построй '+esc(def.name)+'.</p>'+btn("Обустройство","housing");
 const ready=!!homeCollectionReady(h,kind,now),items=homeCollection(h,place,kind),load=collectionLoad(h,place,kind);
 return '<section class="housing-panel"><h3>'+esc(def.name)+'</h3><p>'+load+' / '+def.capacity+' предметов</p><p>'+(!ready?"Подойди к соответствующему предмету внутри дома.":"Вещи хранятся отдельно от сундука.")+'</p>'+goods.filter(g=>items[g.id]||ready&&collectionAllows(kind,g.id)&&availableCount(h,g.id)>0).map(g=>'<div class="housing-card"><div><b>'+esc(g.name)+'</b><small>Коллекция '+(items[g.id]||0)+' · Сумка '+availableCount(h,g.id)+'</small></div>'+(ready&&load<def.capacity&&availableCount(h,g.id)>0?btn("Добавить","house-store:"+kind+":"+g.id):"")+(ready&&items[g.id]?btn("Забрать","house-retrieve:"+kind+":"+g.id):"")+'</div>').join("")+btn("Обустройство","housing")+'</section>';
}
