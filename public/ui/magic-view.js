import {magicCategories,spellBook,magicState,spellAvailability,magicEffects,spellById} from "../spells.js";
import {raceProfiles,skillValue,vitalsAt} from "../character.js";
export const defaultMagicState=()=>({category:"all",selected:null});
export function magicSelection(hero,state){const items=spellBook.filter(s=>state.category==="all"||s.school===state.category);return {items,selected:items.find(s=>s.id===state.selected)||items[0]||null};}
export function magicMarkup(hero,time,state,esc){
 const magic=magicState(hero),v=vitalsAt(hero,time),{items,selected:s}=magicSelection(hero,state);
 const action=(label,key,disabled=false)=>'<button type="button" data-do="'+esc(key)+'" '+(disabled?"disabled":"")+'>'+esc(label)+'</button>';
 const handLabel=hand=>spellById(magic[hand])?.name||"Свободна";
 let detail="",list="";
 if(state.category==="effects"){
  const effects=magicEffects(hero,time);detail='<h2>Активные эффекты</h2>'+(effects.length?effects.map(e=>'<p><b>'+esc(e.name)+'</b> · '+'<span data-magic-effect-time>'+e.remaining+' сек.</span> — '+esc(e.description)+'</p>').join(""):"<p>Нет действующих заклинаний.</p>");list='<p>Текущие эффекты</p>';
 }else if(state.category==="powers"){
  const p=raceProfiles[hero.race];list='<p>'+esc(p.power)+'</p>';detail='<h2>'+esc(p.power)+'</h2><p>'+esc(p.powerDesc)+'</p><p class="magic-muted">Расовая сила описана для справки. Активное применение пока не реализовано.</p>';
 }else if(state.category==="shouts"){list='<p>Крики не изучены</p>';detail='<h2>Крики</h2><p>Ту’умы появятся в отдельном обновлении.</p>';}
 else{
  list=items.map(x=>{const a=spellAvailability(hero,x,time);return '<button type="button" data-do="magic-select:'+x.id+'" class="magic-item '+(s?.id===x.id?"chosen ":"")+(a.status==="known"?"":"locked")+'" aria-pressed="'+(s?.id===x.id)+'"><i>'+(magic.left===x.id?"Л":magic.right===x.id?"П":"◇")+'</i><span>'+esc(x.name)+'</span><small>'+esc(a.status==="known"?"Изучено":a.status==="future"?"В разработке":a.reason)+'</small></button>';}).join("");
  if(s){const a=spellAvailability(hero,s,time),learn=a.status==="learn";detail='<div class="magic-symbol" aria-hidden="true">'+s.symbol+'</div><h2>'+esc(s.name)+'</h2><div class="magic-meta"><span>'+esc(magicCategories.find(([id])=>id===s.school)?.[1])+'</span><span>Навык '+skillValue(hero,s.school)+'</span>'+(s.cost?'<span>Магия '+s.cost+'</span>':"")+'</div><p>'+esc(s.description)+'</p><p class="magic-muted">'+esc(a.reason)+'</p><div class="magic-actions">'+(learn?action("Изучить","magic-learn:"+s.id):a.status==="known"?["left","right"].map(hand=>action(magic[hand]===s.id?"Снять · "+(hand==="left"?"левая":"правая"):"Назначить · "+(hand==="left"?"левая":"правая"),"magic-equip:"+hand+":"+(magic[hand]===s.id?"none":s.id))).join(""):"")+'</div>';}
 }
 return '<div class="tes-magic"><header><button type="button" data-do="cross-toggle">‹ Меню</button><span>МАГИЯ</span><button type="button" data-nav="atlas">К миру</button></header><div class="magic-columns"><aside class="magic-categories">'+magicCategories.map(([id,n])=>'<button type="button" class="'+(state.category===id?"chosen":"")+'" aria-pressed="'+(state.category===id)+'" data-do="magic-category:'+id+'">'+esc(n)+'</button>').join("")+'</aside><div class="magic-list">'+(list||"<p>Нет заклинаний</p>")+'</div><article class="magic-detail">'+detail+'</article></div><footer><div class="magic-hand"><small>ЛЕВАЯ РУКА</small><b>'+esc(handLabel("left"))+'</b>'+action("Применить","magic-cast:left",!magic.left||!spellAvailability(hero,spellById(magic.left),time).canCast)+'</div><div class="magic-pool"><small>МАГИЯ</small><b>'+Math.floor(v.magicka)+' / '+v.maxMagicka+'</b><div><i style="width:'+(v.magicka/v.maxMagicka*100)+'%"></i></div></div><div class="magic-hand"><small>ПРАВАЯ РУКА</small><b>'+esc(handLabel("right"))+'</b>'+action("Применить","magic-cast:right",!magic.right||!spellAvailability(hero,spellById(magic.right),time).canCast)+'</div></footer></div>';
}
