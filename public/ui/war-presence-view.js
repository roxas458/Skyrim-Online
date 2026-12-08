import {warPlace,regionalPresence,warBulletin,headquartersFor,factionNames} from "../war-presence.js";
export function presencePanel(state,id,esc,btn){
 const p=warPlace(state,id);if(!p)return "";
 const news=warBulletin(state,p.hold),hq=headquartersFor(p.side);
 return '<section class="war-world-panel '+esc(p.side)+'"><small>ГРАЖДАНСКАЯ КАМПАНИЯ</small><h3>'+esc(p.title)+'</h3><div class="war-banner-row"><span class="war-banner '+esc(p.side)+'" aria-hidden="true">◆</span><div><b>'+esc(p.label)+'</b><p>'+esc(news.title)+' · '+esc(news.text)+'</p></div></div>'+(p.kind==="camp"?'<p class="subtle">Авторский привал на существующей карте. Здесь сохраняются прежние возможности исследования и отдыха.</p>':"")+'<div class="dlg-actions">'+btn("Кампания","civil-war:"+p.hold)+(hq?btn("Штаб-квартира","guild-info:"+p.side):"")+'</div></section>';
}
export function regionalPresenceMarkup(state,hold,esc,btn){
 const entries=regionalPresence(state,hold);if(!entries.length)return "";
 return '<details class="war-world-panel"><summary>Присутствие фракций · '+entries.length+'</summary>'+entries.map(p=>'<div class="war-presence-row"><span class="war-banner '+esc(p.side)+'" aria-hidden="true">◆</span><div><b>'+esc(p.name)+'</b><small>'+esc(p.title)+'</small></div>'+btn("На карте","locate:"+p.id)+'</div>').join("")+'</details>';
}
export function roomBannerMarkup(side,esc){
 return side?'<div class="war-room-banner '+esc(side)+'" aria-label="'+esc(factionNames[side])+'"><span class="war-banner '+esc(side)+'" aria-hidden="true">◆</span><small>'+esc(factionNames[side])+'</small></div>':"";
}
