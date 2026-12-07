// Original trade network. Waypoints use the existing approximate atlas coordinates.
// Cargo originates in simulated wholesale production, not player-accessible shops.
const routes=[
 ["tundra","Золотая тундра",["whiterun","labyrinthian","morthal"],{wheat:16,cabbage:12,milk:8}],
 ["silver","Серебряный путь",["markarth","rorikstead","fortgreymoor","whiterun"],{silverIngot:14,dwarvenIngot:10,corundum:12}],
 ["harbor","Северная гавань",["solitude","dragonbridge","morthal"],{salt:16,salmonSteak:12,steelIngot:8}],
 ["marsh","Болотные травы",["morthal","labyrinthian","whiterun"],{swampPod:18,blueFlower:16,thistle:12}],
 ["mine","Северные рудники",["dawnstar","stonehills","morthal","solitude"],{steelIngot:18,silverIngot:10,corundum:12}],
 ["college","Путь Коллегии",["winterhold","saarthal","windhelm"],{pettySoulGem:12,commonSoulGem:8,magickaGreater:10}],
 ["east","Истмаркский тракт",["windhelm","kynesgrove","shorsstone","riften"],{steelIngot:14,leatherStrips:18,moonstone:8}],
 ["rift","Рифтские припасы",["riften","ivarstead","riverwood","whiterun"],{salmonSteak:16,eidarCheese:12,honey:14}],
 ["forest","Лесной обоз",["falkreath","riverwood","whiterun"],{leatherStrips:16,roastRabbit:10,thistle:12}],
 ["farm","Фермерский обоз",["rorikstead","fortgreymoor","whiterun"],{wheat:20,potato:18,carrot:12}],
 ["quarry","Камень и металл",["karthwasten","markarth"],{silverIngot:14,goldIngot:8,corundum:12}],
 ["southern","Южный тракт",["whiterun","riverwood","falkreath"],{greenApple:16,cabbage:12,goatCheeseWheel:10}]
];
export const caravans=Object.freeze(routes.map(([id,name,route,cargo],index)=>Object.freeze({id,name,route:Object.freeze(route),cargo:Object.freeze(cargo),index,from:route[0],to:route.at(-1),shop:"market"})));
