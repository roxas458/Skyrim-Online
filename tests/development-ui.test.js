import test from "node:test";import assert from "node:assert/strict";
import {developmentMarkup,investorPanel,furnishingsPanel} from "../public/ui/development-view.js";
import {createHero} from "../src/game.js";
import {developmentState,projectsFor} from "../public/development.js";
import {shops} from "../public/settlements.js";
const btn=(label,key)=>label+":"+key,t=720000;
test("development and investment UI exposes local valid actions only",()=>{const h=createHero("Путник",0),data={place:"whiterun",state:developmentState("whiterun")};h.gold=1000;h.inventory[projectsFor("whiterun")[0].item]=3;assert.ok(developmentMarkup(data,h,t,String,btn).includes("development-project:workshop"));assert.ok(!developmentMarkup({...data,place:"riverwood",state:developmentState("riverwood")},h,t,String,btn).includes("development-project:"));const market={place:"whiterun",development:data.state};h.skills.speech=70;assert.ok(investorPanel(h,shops("whiterun")[1],"whiterun",market,t,String,btn).includes("merchant-invest:local"));h.inventory.linen=3;h.inventory.hide=2;assert.ok(furnishingsPanel(h,{chest:{}},String,btn).includes("house-furnish:bedroom"));});
