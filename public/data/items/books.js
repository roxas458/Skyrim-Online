import {newLoreGoods} from "../lore-texts.js";
import {spellTomes} from "../spell-catalog.js";
export const books = [
  ...spellTomes,
  ...newLoreGoods,
  {"id":"bookNord","name":"История нордов","category":"books","base":20,"weight":1,"icon":"gem","art":"book","color":"#806451"},
  {"id":"bookDwemer","name":"Тайны двемеров","category":"books","base":20,"weight":1,"icon":"gem","art":"book","color":"#806451"},
  {"id":"bookTamriel","name":"Атлас Тамриэля","category":"books","base":20,"weight":1,"icon":"gem","art":"book","color":"#806451"},
  {"id":"bookHerbs","name":"Травы Скайрима","category":"books","base":20,"weight":1,"icon":"gem","art":"book","color":"#806451"},
  {"id":"bookMagic","name":"Школы магии","category":"books","base":20,"weight":1,"icon":"gem","art":"book","color":"#806451"},
  {"id":"bookTrade","name":"Путеводитель торговца","category":"books","base":20,"weight":1,"icon":"gem","art":"book","color":"#806451"},
  {"id":"bookHolds","name":"Девять владений","category":"books","base":20,"weight":1,"icon":"gem","art":"book","color":"#806451"},
  {"id":"bookTales","name":"Северные сказания","category":"books","base":20,"weight":1,"icon":"gem","art":"book","color":"#806451"}
];
