// Each constellation has one root and two branches. Effects are browser-RPG adaptations.
const rows=[
 ["oneHanded","Мастер клинка","Уверенность","Опыт воина","trialPower",.10],
 ["twoHanded","Мощь воина","Стойкость","Опыт великана","trialPower",.10],
 ["archery","Меткость","Сосредоточение","Опыт лучника","trialPower",.10],
 ["block","Защитник","Стойкая защита","Опыт стража","guard",.10],
 ["smithing","Кузнец","Ремесленник","Опыт мастера","craftXP",.25],
 ["heavyArmor","Стальная стойкость","Закалка","Опыт рыцаря","armor",.10],
 ["alchemy","Алхимик","Сильные зелья","Опыт алхимика","potion",.10],
 ["lightArmor","Лёгкая защита","Ловкость","Опыт разведчика","armor",.10],
 ["lockpicking","Знаток механизмов","Ученик мастера","Опыт исследователя","study",.10],
 ["pickpocket","Ловкие руки","Ученик наставника","Опыт ученика","study",.10],
 ["sneak","Тихий странник","Наблюдатель","Опыт следопыта","observe",.10],
 ["speech","Красноречивый","Переговорщик","Опыт купца","trade",.05],
 ["alteration","Новичок изменения","Долгий эффект","Опыт мага","magicCost",.10],
 ["conjuration","Новичок колдовства","Долгий призыв","Опыт призывателя","magicCost",.10],
 ["destruction","Новичок разрушения","Сосредоточение","Опыт чародея","magicCost",.10],
 ["illusion","Новичок иллюзии","Долгий мираж","Опыт иллюзиониста","magicCost",.10],
 ["restoration","Новичок восстановления","Сильное восстановление","Опыт целителя","magicCost",.10],
 ["enchanting","Знаток рун","Ученик зачарователя","Опыт мудреца","study",.10]
];
const labels={trialPower:"Сила действия в учебном испытании",guard:"Эффективность защиты в испытании",craftXP:"Опыт за ремесло",armor:"Эффективность соответствующей брони",potion:"Эффект зелий",study:"Скидка на обучение этому навыку",observe:"Радиус игровых наблюдений",trade:"Скидка при покупке",magicCost:"Снижение расхода магии"};
export const perks=Object.freeze(rows.flatMap(([skill,a,b,c,effect,n],i)=>{
 const root=skill+"-root",branch=skill+"-branch",study=skill+"-study";
 const magic=effect==="magicCost",branchEffect=magic?(skill==="restoration"?"restore":skill==="destruction"?"trialMagic":"duration"):effect;
 const branchLabel=branchEffect==="restore"?"Сила восстановления":branchEffect==="trialMagic"?"Прогресс магического испытания":branchEffect==="duration"?"Длительность эффектов":labels[effect];
 const p=(id,name,required,requires,kind,value,description,x,y)=>Object.freeze({id,skill,name,required,requires:Object.freeze(requires),kind,value,description,x,y});
 return [p(root,a,15,[],effect,n,labels[effect]+": "+Math.round(n*100)+"%",50,82),
 p(branch,b,35,[root],branchEffect,magic?.20:n,branchLabel+": "+Math.round((magic?.20:n)*100)+"%",i%2?70:30,38),
 p(study,c,60,[root,branch],"study",.15,"Скидка на обучение этому навыку: 15%",i%2?28:72,14)];
}));
export const perkById=id=>perks.find(p=>p.id===id);
export const skillPerks=skill=>perks.filter(p=>p.skill===skill);
export function learnedPerks(h){const saved=Array.isArray(h?.perks)?new Set(h.perks):new Set();return perks.filter(p=>saved.has(p.id)).map(p=>p.id);}
export function perkBonus(h,kind,skill){const known=new Set(learnedPerks(h));return perks.reduce((n,p)=>n+(known.has(p.id)&&p.kind===kind&&(!skill||p.skill===skill)?p.value:0),0);}
