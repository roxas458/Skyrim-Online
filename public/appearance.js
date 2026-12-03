// Cosmetic character options. No effect on attributes, equipment or progression.
export const options=Object.freeze({
 sex:["Мужчина","Женщина"],
 build:["Тип I","Тип II","Тип III"],
 face:["Равнинный","Северный","Овальный","Угловатый","Мягкий","Вытянутый"],
 hair:["Короткие","До плеч","Длинные","Собранные","Косы","Зачёс назад","Без волос","Высокий хвост","Пробор","Волнистые"],
 hairColor:["Чёрный","Каштановый","Тёмно-русый","Русый","Золотистый","Медный","Пепельный","Серебристый"],
 eyes:["Серые","Голубые","Зелёные","Карие","Янтарные","Фиолетовые","Красные","Светлые"],
 skin:["Оттенок I","Оттенок II","Оттенок III","Оттенок IV","Оттенок V","Оттенок VI"],
 beard:["Без бороды","Щетина","Короткая","Полная","Козлиная","Заплетённая"],
 brows:["Прямые","Дугообразные","Густые","Тонкие"],
 marks:["Нет","Полоса на щеке","Орнамент лба","Две полосы","Лесной узор","Северная руна"],
 scars:["Нет","На брови","На щеке","На переносице"],
 age:["Молодой взрослый","Взрослый","Зрелый взрослый"],
 outfit:["Дорожная одежда","Северная туника","Одеяние мага","Лесной плащ","Городской костюм"]
});
export const colors={hairColor:["#231d1b","#4b2d22","#65483b","#94704b","#c9a66c","#a24f35","#888179","#c9c9c4"],eyes:["#84979e","#6c9fb8","#6b9165","#79503c","#c5a15b","#8d75b6","#ae5751","#d7dedb"],skin:["#e0b294","#c9916f","#b47754","#945d42","#754835","#e4c4a4"],outfit:["#82715a","#536b77","#57516b","#566b4c","#76505a"]};
export const defaultAppearance=Object.freeze({sex:0,build:1,face:0,hair:1,hairColor:3,eyes:0,skin:0,beard:0,brows:0,marks:0,scars:0,age:1,outfit:0});
export function normalizeAppearance(raw,race=0){
 const source=raw&&typeof raw==="object"&&!Array.isArray(raw)?raw:{};
 const a=Object.fromEntries(Object.entries(options).map(([k,v])=>[k,Number.isInteger(source[k])&&source[k]>=0&&source[k]<v.length?source[k]:defaultAppearance[k]]));
 if(race===9)a.beard=0;
 return a;
}
export function randomAppearance(race,random=Math.random){
 return normalizeAppearance(Object.fromEntries(Object.entries(options).map(([k,v])=>[k,Math.min(v.length-1,Math.floor(random()*v.length))])),race);
}
