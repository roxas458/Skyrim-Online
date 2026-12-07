import {city} from "../world.js";
import {holdLaws,jailId} from "./justice.js";
export function jailRoom(id){const hold=Object.keys(holdLaws).find(k=>jailId(k)===id);if(!hold)return null;const c=city(hold);
 return {id,kind:"jail",place:hold,name:"Камера · "+c.name,door:{x:c.x,y:c.y},objects:[
 {id:"exit",name:"Выход после срока",type:"door",x:50,y:95,w:12,h:5,action:"justice-release"},
 {id:"bench",name:"Скамья",type:"bench",x:18,y:35,w:16,h:10,action:"sit"},
 {id:"bed",name:"Койка",type:"bed",x:80,y:35,w:14,h:22,action:"inspect"}
 ]};
}
