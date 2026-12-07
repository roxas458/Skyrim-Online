export const spellBook=Object.freeze([
 {id:"healing",name:"Исцеление",school:"restoration",cost:20,amount:25,stat:"health",starter:true,description:"Восстанавливает до 25 единиц здоровья героя.",symbol:"✚"},
 {id:"candlelight",name:"Свет свечи",school:"alteration",cost:20,duration:20000,group:"light",starter:true,description:"Освещает карту на 20 секунд.",symbol:"✧"},
 {id:"fastHealing",name:"Быстрое лечение",school:"restoration",cost:35,amount:50,stat:"health",required:25,description:"Восстанавливает до 50 единиц здоровья. Требует 25 навыка восстановления.",symbol:"✦"},
 {id:"travellerBreath",name:"Дыхание путника",school:"alteration",cost:30,amount:25,stat:"stamina",required:25,description:"Восстанавливает до 25 единиц игровой выносливости. Требует 25 навыка изменения.",symbol:"◇"},

 {id:"flames",name:"Пламя",school:"destruction",cost:15,required:15,tome:true,trial:12,description:"Магическое действие против учебного конструкта.",symbol:"✷"},
 {id:"sparks",name:"Искры",school:"destruction",cost:18,required:15,tome:true,trial:14,description:"Магическое действие против учебного конструкта.",symbol:"ϟ"},
 {id:"frostbite",name:"Обморожение",school:"destruction",cost:20,required:25,tome:true,trial:17,description:"Магическое действие против учебного конструкта.",symbol:"❄"},
 {id:"firebolt",name:"Огненная стрела",school:"destruction",cost:32,required:35,tome:true,trial:28,description:"Усиленное магическое действие против учебного конструкта.",symbol:"✷"},
 {id:"closeWounds",name:"Лечение ран",school:"restoration",cost:55,required:40,tome:true,stat:"health",amount:80,description:"Восстанавливает до 80 единиц игрового здоровья.",symbol:"✚"},
 {id:"lesserWard",name:"Малый оберег",school:"restoration",cost:25,required:20,tome:true,duration:45000,group:"ward",protection:.12,description:"Временно повышает защиту в учебном испытании.",symbol:"◈"},
 {id:"clairvoyance",name:"Ясновидение",school:"illusion",cost:15,required:15,tome:true,duration:60000,group:"guidance",description:"Подсвечивает текущий маршрут на карте.",symbol:"◈"},
 {id:"muffle",name:"Приглушение шагов",school:"illusion",cost:25,required:25,tome:true,duration:60000,group:"illusion",description:"Создаёт приглушённую магическую ауру без изменения сетевой видимости.",symbol:"☾"},
 {id:"courage",name:"Храбрость",school:"illusion",cost:25,required:20,tome:true,stat:"stamina",amount:20,description:"Восстанавливает 20 единиц игровой выносливости.",symbol:"✦"},
 {id:"calm",name:"Успокоение",school:"illusion",cost:30,required:30,tome:true,duration:60000,group:"calm",description:"Приглушает уведомления о встречах; не меняет поведение существ.",symbol:"◌"},
 {id:"familiar",name:"Призыв фамильяра",school:"conjuration",cost:30,required:15,tome:true,duration:90000,group:"summon",summon:"Фамильяр",description:"Призывает магического спутника на 90 секунд.",symbol:"◇"},
 {id:"flameAtronach",name:"Призыв огненного атронаха",school:"conjuration",cost:45,required:25,tome:true,duration:120000,group:"summon",summon:"Огненный атронах",description:"Призывает магического спутника на 120 секунд.",symbol:"✷"},
 {id:"frostAtronach",name:"Призыв ледяного атронаха",school:"conjuration",cost:55,required:40,tome:true,duration:120000,group:"summon",summon:"Ледяной атронах",description:"Призывает магического спутника на 120 секунд.",symbol:"❄"},
 {id:"stormAtronach",name:"Призыв грозового атронаха",school:"conjuration",cost:65,required:50,tome:true,duration:120000,group:"summon",summon:"Грозовой атронах",description:"Призывает магического спутника на 120 секунд.",symbol:"ϟ"},
 {id:"oakflesh",name:"Дубовая плоть",school:"alteration",cost:30,required:20,tome:true,duration:60000,group:"armor",protection:.15,description:"Временно повышает защиту в учебном испытании.",symbol:"◇"},
 {id:"stoneflesh",name:"Каменная плоть",school:"alteration",cost:45,required:35,tome:true,duration:60000,group:"armor",protection:.25,description:"Временно повышает защиту в учебном испытании.",symbol:"◈"}
].map(Object.freeze));
export const tomeId=s=>"tome"+s.id[0].toUpperCase()+s.id.slice(1);
export const spellTomes=Object.freeze(spellBook.filter(s=>s.tome).map(s=>Object.freeze({id:tomeId(s),name:"Том заклинания: "+s.name,category:"books",base:25+s.required*2,weight:1,icon:"gem",art:"book",color:"#536d88",spell:s.id})));
