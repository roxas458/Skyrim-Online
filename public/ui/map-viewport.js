// Viewport culling only affects rendered markers, never world simulation or server proximity.
export function viewportTest(bounds,width,height,padding=100){
 if(!bounds||bounds.width<=0||bounds.height<=0||width<=0||height<=0)return ()=>true;
 const left=(-padding-bounds.left)/bounds.width*100,right=(width+padding-bounds.left)/bounds.width*100;
 const top=(-padding-bounds.top)/bounds.height*100,bottom=(height+padding-bounds.top)/bounds.height*100;
 return (p,margin=0)=>p.x+margin>=left&&p.x-margin<=right&&p.y+margin>=top&&p.y-margin<=bottom;
}
export function layerViewport(layer){return viewportTest(layer.getBoundingClientRect(),document.documentElement.clientWidth,document.documentElement.clientHeight);}
export function setMarkerPosition(node,p){const left=p.x+"%",top=p.y+"%";if(node.style.left!==left)node.style.left=left;if(node.style.top!==top)node.style.top=top;}
export function setText(node,value){if(node.textContent!==value)node.textContent=value;}
export function setAttr(node,key,value){if(node.getAttribute(key)!==value)node.setAttribute(key,value);}
