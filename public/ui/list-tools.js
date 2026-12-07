// UI-only filtering and paging. Source rows and server actions are never removed.
export const normalizeSearch=value=>String(value??"").toLocaleLowerCase("ru").replaceAll("ё","е").trim().replace(/\s+/g," ");
export const matchesSearch=(text,query)=>normalizeSearch(query).split(" ").every(word=>normalizeSearch(text).includes(word));
export function listWindow(rows,query="",page=0,size=8,text=x=>String(x)){
 const matched=rows.filter(row=>matchesSearch(text(row),query)),pages=Math.max(1,Math.ceil(matched.length/size)),index=Math.max(0,Math.min(pages-1,Number.isFinite(page)?Math.floor(page):0));
 return {matched,visible:matched.slice(index*size,(index+1)*size),page:index,pages,total:rows.length};
}
export const inventorySorts=[["name","По названию"],["quantity","По количеству"],["weight","По весу"],["value","По стоимости"]];
export function filterItems(items,inventory,query="",sort="name",weight=()=>0){
 const found=items.filter(item=>matchesSearch(item.name,query));
 const value=item=>sort==="quantity"?(inventory[item.id]||0):sort==="weight"?weight(item.id):sort==="value"?item.base:0;
 return found.sort((a,b)=>value(b)-value(a)||a.name.localeCompare(b.name,"ru")||a.id.localeCompare(b.id));
}
export function filterQuests(entries,{query="",status="all",category="all"}={}){
 return entries.filter(q=>(category==="all"||q.category===category)&&(status==="all"||(status==="open"?["active","note"].includes(q.status):status==="closed"?["done","expired"].includes(q.status):q.status===status))&&matchesSearch([q.title,q.description,...(q.objectives||[]).map(o=>o.text)].join(" "),query));
}
