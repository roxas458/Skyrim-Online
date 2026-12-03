import {normalizeAppearance,colors} from "../appearance.js";
// Original, layered illustrated bust; no imported game meshes.
const hairPaths=[
 "M99 130Q89 55 180 53Q270 53 261 130L247 101Q178 70 111 108Z",
 "M93 133Q72 44 180 44Q289 44 267 137L274 265 238 249 241 110Q180 80 119 110L120 251 85 266Z",
 "M91 141Q72 42 180 39Q288 42 270 141L285 336 241 306 237 112Q180 82 123 112L118 306 75 336Z",
 "M100 129Q94 59 180 59Q266 59 260 129L243 96Q180 67 117 96Z M151 59Q132 20 180 17Q228 20 209 59Z",
 "M91 131Q81 42 180 46Q279 42 269 131L245 100Q180 78 115 100Z M101 108Q72 209 106 301L121 297 124 110Z M259 108Q288 209 254 301L239 297 236 110Z",
 "M100 132Q76 69 140 52Q217 24 263 78L258 130 236 95Q198 60 113 99Z",
 "",
 "M103 131Q86 61 180 55Q265 61 257 131L239 99Q180 70 121 99Z M185 55Q259 5 296 75Q311 144 274 198L255 147Q291 76 211 65Z",
 "M97 133Q83 48 180 48Q270 49 261 133L242 103Q214 81 179 78Q151 110 112 112Z",
 "M96 143Q68 102 90 76Q96 43 139 48Q172 27 202 47Q248 31 270 70Q292 111 266 147L251 119Q229 88 196 89Q162 65 114 111Z"
];
const beardPaths=["","M126 198Q180 244 234 198L223 242Q180 274 137 242Z","M123 195Q146 217 180 212Q213 217 237 195L228 244Q180 275 132 244Z","M120 189Q142 218 180 209Q218 218 240 189L233 260Q180 313 127 260Z","M161 220Q180 207 199 220L201 265 180 282 159 265Z","M121 190Q180 220 239 190L230 256 199 270 196 318 180 338 164 318 161 270 130 256Z"];
const animalSkin={8:["#c4a27c","#9f805f","#806750","#64534b","#d7cfba","#b9a59a"],9:["#79917a","#647c6b","#8f9470","#547a7c","#957d66","#657368"]};
const raceSkin={4:["#e4c78c","#cfaf70","#b9a065","#a68c54","#927b4d","#f0d7a1"],5:["#a8a9b5","#8b91a6","#777e95","#656d81","#525b73","#bdc0c7"],7:["#a1a578","#84926b","#78835d","#687751","#566649","#b3bb8c"]};
export function avatarSvg(race=0,raw={},prefix="avatar"){
 const a=normalizeAppearance(raw,race),safe=String(prefix).replace(/[^a-zA-Z0-9_-]/g,"")||"avatar",id=n=>safe+"-"+n;
 const skin=(animalSkin[race]||raceSkin[race]||colors.skin)[a.skin],hair=colors.hairColor[a.hairColor],eye=colors.eyes[a.eyes],cloth=colors.outfit[a.outfit];
 const elf=[4,5,6,7].includes(race),cat=race===8,lizard=race===9,animal=cat||lizard;
 const w=[56,63,69][a.build],jaw=[37,45,34,48,39,35][a.face],chin=[244,249,241,247,239,254][a.face],brow=[0,-4,1,3][a.brows],s=a.sex===1?4:0;
 const ears=cat?'<path d="M111 108 98 37 151 75M249 108 262 37 209 75" fill="'+skin+'" stroke="#302a29" stroke-width="3"/><path d="m109 56 10 39 22-18m110-21-10 39-22-18" fill="#ad8c85"/>':lizard?'<path d="M109 120 78 87 108 91 91 62 130 87M251 120 282 87 252 91 269 62 230 87" fill="'+skin+'" stroke="#323f35" stroke-width="3"/>':elf?'<path d="M119 143 70 109 96 186 121 184M241 143 290 109 264 186 239 184" fill="'+skin+'" stroke="#524239" stroke-width="2"/>':'<ellipse cx="113" cy="164" rx="13" ry="25" fill="'+skin+'" stroke="#55463d"/><ellipse cx="247" cy="164" rx="13" ry="25" fill="'+skin+'" stroke="#55463d"/>';
 const frontHair=hairPaths[a.hair]?'<path d="'+hairPaths[a.hair]+'" fill="url(#'+id("hair")+')" stroke="#211b18" stroke-width="2" opacity=".97"/>':"";
 const markings=["","M129 181 152 188 137 202","M160 114 180 104 200 114 180 124Z","M121 178 148 173 148 181 124 188Z M239 178 212 173 212 181 236 188Z","M134 125Q157 137 147 153 M226 125Q203 137 213 153","M180 104V132M170 112 180 104 190 112"][a.marks];
 const scar=["","M145 133 152 152","M219 190 207 209","M168 178 189 172"][a.scars];
 const crests=["M153 78 180 24 207 78","M130 91 139 30 180 68 221 30 230 91","M148 80 166 32 180 65 194 32 212 80","M126 88 113 41 156 72 180 30 204 72 247 41 234 88","M145 80 145 38 180 66 215 38 215 80","M151 79 180 49 209 79","","M126 87 180 18 234 87","M129 91 155 50 180 74 205 50 231 91","M130 92 143 49 165 73 180 33 195 73 217 49 230 92"];
 const crest=crests[a.hair]?'<path d="'+crests[a.hair]+'" fill="'+hair+'" stroke="#303c34" stroke-width="2"/>':"";
 return '<svg class="hero-avatar" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 430" role="img" aria-label="Иллюстрация игрового персонажа"><defs><linearGradient id="'+id("skin")+'" x1="0" x2="1" y1=".1" y2=".9"><stop stop-color="'+skin+'"/><stop offset="1" stop-color="'+skin+'" stop-opacity=".85"/></linearGradient><linearGradient id="'+id("hair")+'" x1="0" x2="1"><stop stop-color="'+hair+'"/><stop offset=".45" stop-color="'+hair+'"/><stop offset="1" stop-color="#29231f"/></linearGradient><linearGradient id="'+id("cloth")+'" x2=".8" y2="1"><stop stop-color="'+cloth+'"/><stop offset="1" stop-color="#272b29"/></linearGradient><radialGradient id="'+id("halo")+'"><stop stop-color="#c5c6ac" stop-opacity=".3"/><stop offset="1" stop-color="#17212a" stop-opacity="0"/></radialGradient></defs><ellipse cx="180" cy="212" rx="175" ry="205" fill="url(#'+id("halo")+')"/>'+
 (!animal&&[1,2,4,7,9].includes(a.hair)?frontHair:"")+
 '<path d="M150 225 145 278 180 312 215 278 210 225Z" fill="'+skin+'" stroke="#6e5347" stroke-width="2"/><path d="M145 267Q'+(180-w)+' 278 '+(124-w)+' 324L36 430H324L'+(236+w)+' 324Q'+(180+w)+' 278 215 267L180 309Z" fill="url(#'+id("cloth")+')" stroke="#1b2226" stroke-width="3"/><path d="M145 267 180 309 215 267 237 283 180 348 123 283Z" fill="#9c8b73" stroke="#413c36" stroke-width="2"/><path d="M78 326 135 359 148 430M282 326 225 359 212 430" fill="none" stroke="#b8aa8a" stroke-opacity=".6" stroke-width="3"/>'+
 (a.outfit===2?'<path d="M180 348V430M130 370H230" stroke="#beaa75" stroke-width="5"/>':a.outfit===3?'<path d="M104 285 68 417H127L153 292M256 285 292 417H233L207 292" fill="#43574b" stroke="#889b79" stroke-width="2"/>':a.outfit===1?'<path d="M89 300Q132 286 148 293M271 300Q228 286 212 293" stroke="#c4b79b" stroke-width="13" stroke-linecap="round"/>':'<path d="M123 344 237 344" stroke="#bbaa89" stroke-width="4"/>')+
 ears+'<path d="M112 137Q103 70 180 68Q257 70 248 137L242 195Q'+(180+jaw)+' 233 180 '+chin+'Q'+(180-jaw)+' 233 118 195Z" fill="url(#'+id("skin")+')" stroke="#58453c" stroke-width="2"/>'+
 '<path d="M121 165Q139 148 164 159M239 165Q221 148 196 159" fill="none" stroke="#604b42" stroke-opacity=".55" stroke-width="5"/><path d="M126 156Q145 '+(141+brow)+' 165 155M234 156Q215 '+(141+brow)+' 195 155" fill="none" stroke="'+hair+'" stroke-width="'+(a.brows===2?7:a.brows===3?2:4)+'" stroke-linecap="round"/>'+
 '<path d="M129 166Q147 '+(156-s)+' 165 166Q146 176 129 166M195 166Q213 '+(156-s)+' 231 166Q212 176 195 166" fill="#e6d9cd" stroke="#53483e" stroke-width="1.5"/><g fill="'+eye+'" stroke="#333b35" stroke-width=".8"><circle cx="148" cy="166" r="6"/><circle cx="212" cy="166" r="6"/></g><g fill="#222625"><ellipse cx="148" cy="166" rx="'+(animal?2:3)+'" ry="4"/><ellipse cx="212" cy="166" rx="'+(animal?2:3)+'" ry="4"/></g><g fill="#fff" opacity=".7"><circle cx="146" cy="164" r="1.6"/><circle cx="210" cy="164" r="1.6"/></g>'+
 (cat?'<ellipse cx="180" cy="198" rx="36" ry="24" fill="#d0b49a" opacity=".65"/><path d="m167 184 26 0-13 12Z" fill="#503b38"/><path d="M180 196V205M165 208Q180 200 195 208M151 199 104 192M151 206 106 213M209 199 256 192M209 206 254 213" stroke="#665244" fill="none" stroke-width="2"/>':lizard?'<path d="M144 183Q180 170 216 183L228 205Q180 229 132 205Z" fill="'+skin+'" stroke="#455c4c" stroke-width="2"/><path d="M157 191H165M195 191H203M151 207Q180 213 209 207" stroke="#354d40" stroke-width="3"/><path d="m132 117 12-10 12 10-12 10Zm36-13 12-10 12 10-12 10Zm36 13 12-10 12 10-12 10Z" fill="none" stroke="#556b55" stroke-width="2"/>':'<path d="M180 162 169 190 180 195 191 190" fill="none" stroke="#8c6957" stroke-width="2"/><path d="M160 214Q180 '+(207-s)+' 200 214Q180 223 160 214Z" fill="#94665b" stroke="#755349" stroke-width="1"/><path d="M171 229Q180 233 189 229" fill="none" stroke="#8b6b59"/>')+
 (!lizard&&beardPaths[a.beard]?'<path d="'+beardPaths[a.beard]+'" fill="'+hair+'" opacity="'+(a.beard===1?".35":".92")+'" stroke="#45352b" stroke-width="1"/>':"")+
 (a.age===2?'<path d="M143 178 158 181M217 178 202 181M149 124Q180 119 211 124" stroke="#795e51" opacity=".55" fill="none" stroke-width="1.4"/>':"")+
 (markings?'<path d="'+markings+'" fill="none" stroke="#465b69" stroke-width="5" stroke-linejoin="round" opacity=".82"/>':"")+
 (scar?'<path d="'+scar+'" fill="none" stroke="#a47c6d" stroke-width="2.5" stroke-linecap="round"/>':"")+
 (lizard?crest:cat?(a.hair!==6?'<path d="M133 89Q180 46 227 89L207 78 180 96 153 78Z" fill="'+hair+'" opacity=".8"/>':""):frontHair)+
 (race===7?'<path d="M152 221 148 201 163 217M208 221 212 201 197 217" fill="#e2d9bf" stroke="#776e53"/>':"")+'</svg>';
}
