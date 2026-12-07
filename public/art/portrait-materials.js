// Original vector materials. All colors originate in the validated appearance palette.
export function shade(hex,amount){
 const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16));
 return "#"+rgb.map(v=>Math.max(0,Math.min(255,Math.round(v+(amount>=0?255-v:v)*amount))).toString(16).padStart(2,"0")).join("");
}
export const urlPaint=id=>"url(#"+id+")";
export function portraitMaterials(id,{skin,hair,eye,cloth,face,body,hairPath,animal}){
 const ref=n=>urlPaint(id(n));
 return '<radialGradient id="'+id("skin")+'" cx="36%" cy="28%" r="80%"><stop stop-color="'+shade(skin,.22)+'"/><stop offset=".48" stop-color="'+skin+'"/><stop offset=".82" stop-color="'+shade(skin,-.19)+'"/><stop offset="1" stop-color="'+shade(skin,-.38)+'"/></radialGradient>'+
 '<linearGradient id="'+id("hair")+'" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="'+shade(hair,-.36)+'"/><stop offset=".28" stop-color="'+shade(hair,.24)+'"/><stop offset=".55" stop-color="'+hair+'"/><stop offset="1" stop-color="'+shade(hair,-.46)+'"/></linearGradient>'+
 '<linearGradient id="'+id("cloth")+'" x1="18%" y1="0%" x2="92%" y2="100%"><stop stop-color="'+shade(cloth,.25)+'"/><stop offset=".38" stop-color="'+cloth+'"/><stop offset="1" stop-color="'+shade(cloth,-.6)+'"/></linearGradient>'+
 '<linearGradient id="'+id("neck")+'" x1="5%" y1="0%" x2="80%" y2="100%"><stop stop-color="'+shade(skin,-.42)+'"/><stop offset=".55" stop-color="'+skin+'"/><stop offset="1" stop-color="'+shade(skin,-.2)+'"/></linearGradient>'+
 '<radialGradient id="'+id("iris")+'"><stop stop-color="'+shade(eye,-.35)+'"/><stop offset=".5" stop-color="'+shade(eye,.25)+'"/><stop offset=".85" stop-color="'+eye+'"/><stop offset="1" stop-color="'+shade(eye,-.65)+'"/></radialGradient>'+
 '<radialGradient id="'+id("cheek")+'"><stop stop-color="'+shade(skin,.27)+'" stop-opacity=".5"/><stop offset="1" stop-color="'+skin+'" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="'+id("halo")+'"><stop stop-color="#e0e0c4" stop-opacity=".27"/><stop offset="1" stop-color="#17212a" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="'+id("metal")+'" x2="1" y2="1"><stop stop-color="#696d67"/><stop offset=".36" stop-color="#e2d6ac"/><stop offset=".68" stop-color="#9b8961"/><stop offset="1" stop-color="#454a48"/></linearGradient>'+
 '<pattern id="'+id("weave")+'" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1H5M1 0V5" stroke="#f4e3be" opacity=".14" stroke-width=".7"/><path d="M0 3H5M3 0V5" stroke="#171b1c" opacity=".2" stroke-width=".6"/></pattern>'+
 '<pattern id="'+id("fur")+'" width="7" height="9" patternUnits="userSpaceOnUse"><path d="M1 0Q4 4 2 9M6 1 4 6" fill="none" stroke="'+shade(skin,-.38)+'" stroke-width=".65" opacity=".46"/></pattern>'+
 '<pattern id="'+id("scales")+'" width="12" height="10" patternUnits="userSpaceOnUse"><path d="M0 0Q6 10 12 0M-6 5Q0 15 6 5M6 5Q12 15 18 5" fill="none" stroke="'+shade(skin,-.38)+'" stroke-width=".8" opacity=".5"/></pattern>'+
 '<clipPath id="'+id("face-clip")+'"><path d="'+face+'"/></clipPath><clipPath id="'+id("body-clip")+'"><path d="'+body+'"/></clipPath>'+
 (hairPath?'<clipPath id="'+id("hair-clip")+'"><path d="'+hairPath+'"/></clipPath>':"");
}
export function garmentDetail(id,body,outfit){
 const stitch=Array.from({length:13},(_,i)=>'<path d="M'+(130+i*8)+' '+(290+Math.abs(6-i)*4)+'l3 5"/>').join("");
 const clasp=outfit===2||outfit===3?'<circle cx="180" cy="324" r="13" fill="'+urlPaint(id("metal"))+'" stroke="#454741"/><path d="m180 315 7 9-7 9-7-9Z" fill="#455952" stroke="#d4c7a2"/>':'<g stroke="#c3b38f" stroke-width="2">'+Array.from({length:6},(_,i)=>'<path d="M172 '+(352+i*10)+'l16 7m0-7-16 7"/>').join("")+'</g>';
 return '<g clip-path="'+urlPaint(id("body-clip"))+'"><path d="'+body+'" fill="'+urlPaint(id("weave"))+'"/><g fill="none" stroke="#151b1e" opacity=".27" stroke-width="5"><path d="M67 360Q96 346 107 430M293 360Q264 346 253 430M145 356Q152 392 155 430M216 356Q208 392 205 430"/></g><g stroke="#d7c6a5" stroke-width="1.5" opacity=".8">'+stitch+'</g>'+clasp+'</g>';
}
export function facialDetail(id,animal){
 const texture=animal==='cat'?'fur':animal==='lizard'?'scales':null;
 return '<g clip-path="'+urlPaint(id("face-clip"))+'"><ellipse cx="145" cy="187" rx="32" ry="25" fill="'+urlPaint(id("cheek"))+'"/><ellipse cx="215" cy="187" rx="32" ry="25" fill="'+urlPaint(id("cheek"))+'"/><path d="M114 138Q120 117 137 108M244 139Q238 115 224 105M135 210Q145 223 160 229M225 210Q215 223 200 229" fill="none" stroke="#fff1d2" stroke-width="1.6" opacity=".18"/>'+(texture?'<rect x="95" y="65" width="170" height="200" fill="'+urlPaint(id(texture))+'"/>':"")+'</g>';
}
export function hairDetail(id,hair,path,style){
 if(!path)return "";
 const strokes=Array.from({length:19},(_,i)=>{const x=83+i*11;return '<path d="M'+(180+(x-180)*.35)+' 37Q'+(x-12)+' 67 '+x+' 135T'+(x+((i%3)-1)*6)+' 350" stroke="'+shade(hair,i%3===0?.37:-.28)+'" opacity="'+(i%3===0?.55:.45)+'"/>';}).join("");
 const braid=style===4?'<g stroke="'+shade(hair,.34)+'" fill="none" stroke-width="2">'+Array.from({length:12},(_,i)=>'<path d="M96 '+(155+i*11)+'l19 11-19 9M264 '+(155+i*11)+'l-19 11 19 9"/>').join("")+'</g>':"";
 return '<g clip-path="'+urlPaint(id("hair-clip"))+'" fill="none" stroke-width="1.4" stroke-linecap="round">'+strokes+braid+'</g>';
}
