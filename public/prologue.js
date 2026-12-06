export const MAIN_STORY=Object.freeze(["forgotten-letter","forgotten-archives","forgotten-accord","forgotten-witness","forgotten-sanctum","forgotten-legacy"]);
export const backgrounds=Object.freeze({
 traveler:{name:"Странник",description:"Ты искал место, где можно начать новую жизнь.",extra:{bread:2,apple:1}},
 scholar:{name:"Ученик писца",description:"Ты путешествовал в поисках старых записей.",extra:{magickaPotion:1,linen:1}},
 artisan:{name:"Подмастерье",description:"Ты надеялся найти работу в одном из городов.",extra:{iron:2,linen:1}}
});
export const promises=Object.freeze({truth:"Выяснить, почему исчезли записи",people:"Помочь людям, которых затронула эта история"});
export const initialPrologue=()=>({step:0,background:null,promise:null});
export function advancePrologue(s,answer){
 if(s.step===0&&answer==="continue")return {...s,step:1};
 if(s.step===1&&Object.hasOwn(backgrounds,answer))return {...s,step:2,background:answer};
 if(s.step===2&&Object.hasOwn(promises,answer))return {...s,step:3,promise:answer};
 if(s.step===3&&answer==="continue")return {...s,step:4};
 return null;
}
export function validPrologue(p){return !!p&&typeof p==="object"&&!Array.isArray(p)&&Object.hasOwn(backgrounds,p.background)&&Object.hasOwn(promises,p.promise)&&p.step===4;}
export const starterKit=background=>({...{cloth:1,leatherBoots:1,ironDagger:1,bread:2,apple:1,healingPotion:1},...Object.fromEntries(Object.entries(backgrounds[background]?.extra||{}).map(([id,n])=>[id,n+({bread:2,apple:1}[id]||0)]))});
export function initializePrologue(hero,p,now){
 if(!validPrologue(p)||hero.prologue)return false;
 hero.prologue={version:1,background:p.background,promise:p.promise,completed:now,starterIssued:true};
 hero.inventory={...starterKit(p.background)};
 hero.equipped={body:"cloth",feet:"leatherBoots",weapon:"ironDagger"};
 hero.storyProgress={...hero.storyProgress,[MAIN_STORY[0]]:{status:"active",stage:0,route:null,started:now,history:[]}};
 hero.history=[{time:now,text:"Освобождён. Получены дорожные припасы и письмо с неизвестной печатью."},...(hero.history||[])].slice(0,40);
 return true;
}
