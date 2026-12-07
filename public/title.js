export const GAME_VERSION="0.43.0";
export const GAME_STAGE="RPG Alpha II";
export const DEFAULT_SETTINGS=Object.freeze({fog:true,labels:true,holdBorders:true,routes:false,npcMarkers:true,caravanMarkers:true,subtitles:true,npcVoices:false,interactionRadius:true,brightness:100});
export function normalizeSettings(raw={}){
 raw=raw&&typeof raw==="object"?raw:{};
 return {fog:typeof raw.fog==="boolean"?raw.fog:true,labels:typeof raw.labels==="boolean"?raw.labels:true,holdBorders:typeof raw.holdBorders==="boolean"?raw.holdBorders:true,routes:typeof raw.routes==="boolean"?raw.routes:false,npcMarkers:typeof raw.npcMarkers==="boolean"?raw.npcMarkers:true,caravanMarkers:typeof raw.caravanMarkers==="boolean"?raw.caravanMarkers:true,subtitles:typeof raw.subtitles==="boolean"?raw.subtitles:true,npcVoices:typeof raw.npcVoices==="boolean"?raw.npcVoices:false,interactionRadius:typeof raw.interactionRadius==="boolean"?raw.interactionRadius:true,brightness:typeof raw.brightness==="number"&&Number.isFinite(raw.brightness)?Math.max(70,Math.min(130,Math.round(raw.brightness))):100};
}
export function loadSettings(storage){
 try{return normalizeSettings(JSON.parse(storage.getItem("skyrim-online.settings")||"{}"));}catch{return {...DEFAULT_SETTINGS};}
}
export function saveSettings(storage,settings){
 const clean=normalizeSettings(settings);
 try{storage.setItem("skyrim-online.settings",JSON.stringify(clean));}catch{}
 return clean;
}

export function titleMenuIndex(count,current,key){
 if(!Number.isInteger(count)||count<=0)return -1;
 if(key==="Home")return 0;if(key==="End")return count-1;
 const i=Number.isInteger(current)&&current>=0&&current<count?current:-1;
 if(key==="ArrowDown")return i<0?0:(i+1)%count;
 if(key==="ArrowUp")return i<0?count-1:(i+count-1)%count;
 return i<0?0:i;
}
export function titleConnectionText(ready,connected,failed,hero){
 return {connection:connected?"Мир доступен":failed?"Нет связи с миром":"Подключение…",
 session:hero&&ready?"Сохранённый герой: "+hero.name+" · Ур. "+hero.level:!ready?(failed?"Сервер пока недоступен. Повтори подключение.":"Проверка сохранённого героя…"):"Создай героя или войди в существующий аккаунт.",
 retry:!connected&&failed,canContinue:!!hero&&ready};
}
