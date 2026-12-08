// Original residents and activities for the browser world. No new household identities.
import {cities,distance,location} from "../../world.js";
import {sites} from "../../locations.js";
import {nameHash} from "../tamriel-names.js";
export const wildernessProfessions=Object.freeze({
 hunter:{name:"Охотник",work:"Изучение следов животных",bio:"Знает повадки местных зверей и много времени проводит вдали от поселений.",start:6,end:18,topic:"В каждом владении встречаются свои животные.",item:"hide"},
 explorer:{name:"Исследователь",work:"Исследование местности",bio:"Составляет путевые записи и изучает историю Скайрима.",start:7,end:18,topic:"На старых картах есть ещё немало забытых мест.",item:"book"},
 patrol:{name:"Странствующий дозорный",work:"Обход окрестностей",bio:"Помогает путникам ориентироваться и наблюдает за состоянием дорог и поселений.",start:7,end:19,topic:"Путникам полезно знать, где можно отдохнуть.",item:"bread"}
});
export const wildernessDialogue=Object.freeze({
 hunter:["Чем занимаешься в лесах?","Наблюдаю за животными и узнаю, как меняется природа Скайрима.","Какие места тебе нравятся?","Тихие леса и просторные долины."],
 explorer:["Что исследуешь?","Собираю записи о природных и исторических местах.","Зачем ведёшь записи?","Чтобы сохранить сведения о Скайриме для других путников."],
 patrol:["Как проходит твой обход?","Посещаю окрестности поселений и помогаю путешественникам.","Что посоветуешь путнику?","Учитывай погоду и отдыхай в ближайшей таверне."]
});
const destinations={whiterun:"riverwood",solitude:"dragonbridge",markarth:"karthwasten",morthal:"stonehills",dawnstar:"stonehills",winterhold:"windhelm",windhelm:"kynesgrove",riften:"shorsstone",falkreath:"riverwood"};
const jobs=[["hunter","Наблюдение за дикой природой","Изучить животных разных владений"],["explorer","Путевые исследования","Составить собственный атлас"],["patrol","Обход окрестностей","Помогать путешественникам"],["herbalist","Сбор растений","Собрать сведения о северных растениях"]];
export function wildernessResidents(){
 return cities.flatMap((c,i)=>{
  const to=destinations[c.id],end=location(to);
  const candidates=sites.filter(p=>p.hold===c.id&&["grove","pass","landmark","shrine"].includes(p.type)&&distance(c,p)>1.2&&distance(c,p)+distance(p,end)<distance(c,end)+8).sort((a,b)=>a.id.localeCompare(b.id));
  return jobs.map(([role,purpose,goal],j)=>{
   const id=c.id+"-wilderness-"+role,index=100+i*4+j,pair=j%2,group=c.id+"-camp-"+pair,way=candidates.length?candidates[nameHash(group)%candidates.length].id:null;
   return {id,place:c.id,name:"Странник",role,workplace:"Окрестности "+c.name,wildernessResident:true,sex:(i+j)%2,goal,bio:(wildernessProfessions[role]?.bio||"Путешествует по Скайриму в поисках местных растений."),travel:{route:[c.id,...(way?[way]:[]),to],index,purpose,mode:"wilderness",stayDays:1,meeting:{group,index:100+i*4+pair,side:j<2?-1:1}}};
  });
 });
}
