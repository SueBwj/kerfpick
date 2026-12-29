"use strict";
const palette=['#a8d6c1','#f3cf8b','#b6d2e8','#edb6a0','#c9c0e5','#d4dc99','#aacfd1','#e5bbc9'];
const esc=str=>String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mm=t=>String(t/10);
const sizeOf=(r,sheet)=>mm(r.w)+(sheet?' × '+mm(r.h):'');

function diagram(job,index,width,scope,step=-1){
 const {sheet,l,w}=job,stock=job.stock[index],small=width<520;
 const left=sheet?(small?34:54):20, right=small?12:26, top=small?37:49;
 const scale=Math.min((width-left-right)/l,sheet?Math.min(width*1.1,680)/w:Infinity);
 const W=l*scale,H=sheet?w*scale:small?82:115;
 const ox=left+(width-left-right-W)/2;
 const font=small?12:14;
 const height=Math.max(H,50)+top+(small?17:26);
 const box=r=>'x="'+r.x*scale+'" y="'+r.y*H/w+'" width="'+r.w*scale+'" height="'+r.h*H/w+'"';
 const text=(x,y,value,f=font,weight=550,color='#153e34')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" font-size="'+f+'" font-weight="'+weight+'" fill="'+color+'">'+esc(value)+'</text>';
 const hatch=scope+'-hatch',grain=scope+'-grain';
 let svg='<svg class="drawing" role="img" aria-label="'+(sheet?'Sheet ':'Board ')+(index+1)+', '+stock.placed.length+' pieces. See Parts and Offcuts for exact sizes." viewBox="0 0 '+width+' '+height+'"><defs>'+
 '<pattern id="'+hatch+'" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#f1f1e9"/><path d="M-1 1l2 -2M0 6l6 -6M5 7l2 -2" fill="none" stroke="#abb6aa" stroke-width="0.9"/></pattern>'+
 '<pattern id="'+grain+'" width="210" height="32" patternUnits="userSpaceOnUse"><path d="M0 4q25 0 52 1t53 0T158 4T210 4M0 13c38 0 45 2 72 2s45-4 89-3 34 1 49 1M0 23q20 0 35 1t32 0c48-4 72-1 88 0s40-1 55-1M20 28q23 1 56-1M101 8h45" fill="none" stroke="#624719" opacity=".085" stroke-width=".85"/></pattern></defs><g transform="translate('+ox+' '+(top+Math.max(0,(50-H)/2))+')">';
 function dimension(span,label){
   const d=small?20:27, gap=label.length*font*.31+7;
   if(span<gap*2+10)return '';

   return '<g><path d="M0 -4V-'+(d+10)+'M'+span+' -4V-'+(d+10)+' M0 -'+d+'h'+(span/2-gap)+'M'+(span/2+gap)+' -'+d+'H'+span+' M-4 -'+(d-5)+'l8 -10M'+(span-4)+' -'+(d-5)+'l8 -10" fill="none" stroke="#587168" stroke-width="1.15"/></g>';
 }
 // Rotate the same dimension assembly for the left edge.
 function measure(span,label){
   const d=small?20:27;
   if(span<label.length*font*.62+25)return '';
   return dimension(span,label)+text(span/2,-d,label,font,600);
 }
 svg+=measure(W,mm(l)+' mm');
 if(sheet)svg+='<g transform="translate(0 '+H+') rotate(-90)">'+measure(H,mm(w)+' mm')+'</g>';
 svg+='<rect width="'+W+'" height="'+H+'" fill="#fffef8"/>';
 for(const r of stock.off){
   const x=(r.x+r.w/2)*scale,y=(r.y+r.h/2)*H/w,bw=r.w*scale,bh=r.h*H/w;
   const label=sizeOf(r,sheet)+(sheet?'':' mm');
   svg+='<g><title>Offcut · '+label+(sheet?' mm':'')+'</title><rect '+box(r)+' fill="url(#'+hatch+')" stroke="#86978c" stroke-width=".7"/>';
   if(bw>label.length*font*.57+14&&bh>font*2){
     const tall=bh>font*3.6,tw=Math.max(tall?55:0,label.length*font*.55)+10;
     svg+='<rect x="'+(x-tw/2)+'" y="'+(y-(tall?21:11))+'" width="'+tw+'" height="'+(tall?42:22)+'" fill="#f3f3eb" rx="4"/>';
     if(tall)svg+=text(x,y-10,'Offcut',font-1,600,'#495e54');
     svg+=text(x,y+(tall?9:0),label,font-1,500,'#495e54');
   }
   svg+='</g>';
 }
 for(const p of stock.placed){
   const {r,id,turned,name}=p,x=(r.x+r.w/2)*scale,y=(r.y+r.h/2)*H/w,bw=r.w*scale,bh=r.h*H/w;
   const dims=sizeOf(r,sheet)+(sheet?'':' mm'), tag=id+(turned?' ↻':'');
   svg+='<g><title>'+esc(id+' · '+name+' · '+sizeOf(r,sheet)+' mm'+(turned?' · rotated 90°':''))+'</title><rect '+box(r)+' fill="'+palette[p.i%palette.length]+'"/><rect '+box(r)+' fill="url(#'+grain+')" stroke="#31594d" stroke-width="1.1"/>';
   const vertical=bh>bw*1.8&&bw<112, length=vertical?bh:bw,depth=vertical?bw:bh;
   const detail=depth>=font*2.6&&length>=dims.length*font*.55+9;
   const title=tag+' · '+name;
   const f=small?12:length>165?16:14;
   const fitsTitle=length>title.length*f*.59+10;
   const showName=fitsTitle&&!/[^\x20-\x7e]/.test(name);
   svg+='<g transform="translate('+x+' '+y+')'+(vertical?' rotate(-90)':'')+'">';
   if(length>tag.length*font*.66+6&&depth>font+4){
     svg+=text(0,detail?-font*.72:0,showName?title:tag,f,660);
     if(detail)svg+=text(0,font*.82,dims,font,500);
   }
   svg+='</g></g>';
 }
 svg+='<rect width="'+W+'" height="'+H+'" fill="none" stroke="#254c42" stroke-width="1.5"/>';
 const cut=stock.cuts[step];
 if(cut){
   const {r,v,d}=cut,x=r.x*scale,y=r.y*H/w;
   const path=v?'M'+(x+d*scale)+' '+y+'v'+r.h*H/w:'M'+x+' '+(y+d*scale)+'h'+r.w*scale;
   svg+='<rect '+box(r)+' fill="none" stroke="#993412" stroke-width="2" stroke-dasharray="5 3"/><path d="'+path+'" stroke="white" stroke-width="6"/><path d="'+path+'" stroke="#bc3911" stroke-width="3.5"/>';
 }
 return svg+'</g></svg>';
}
