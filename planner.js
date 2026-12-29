"use strict";

// Stock length is the horizontal span. All geometry uses integer tenths of a mm.
// Linear boards use a unit height so both modes share accounting and cut records.
const Planner = (() => {
const rect=(x,y,w,h)=>({x,y,w,h}), area=r=>r.w*r.h, letter=i=>String.fromCharCode(65+i);
function lower(a,b){for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]<b[i]}return false}

// Each cut crosses the current rectangle and consumes its full kerf.
function split(r,w,h,k,first){
 const cuts=[],off=[];
 let a=r;
 for(const v of [first,!first]){
  const len=v?w:h, span=v?a.w:a.h;
  if(span===len)continue;
  if(span-len<k)return null;
  cuts.push({r:a,v,d:len});
  if(span-len>k)off.push(v?rect(a.x+len+k,a.y,span-len-k,a.h):rect(a.x,a.y+len+k,a.w,span-len-k));
  a=v?rect(a.x,a.y,len,a.h):rect(a.x,a.y,a.w,len);
 }
 return {cuts,off,fit:a};
}
function sheets(j){
 const root=rect(j.t,j.t,j.l-2*j.t,j.w-2*j.t);
 let best;
 // Also try locking every part, even when rotations are allowed.
 for(const variant of (j.parts.some(p=>p.rot)?[true,false]:[false])){
 const items=j.parts.map((p,i)=>({...p,i,rot:variant&&p.rot}));
 const orders=[area,r=>Math.max(r.w,r.h),r=>r.w,r=>r.h,r=>Math.min(r.w,r.h),r=>r.rot?0:area(r)];
 const seen=new Set();
 for(const rank of orders){
  const order=[...items].sort((a,b)=>rank(b)-rank(a)||area(b)-area(a));
  const key=order.map(x=>x.i).join(',');
  if(seen.has(key))continue;seen.add(key);
  for(let rule=0;rule<6;rule++){
   const ss=[];let failed=false;
   nextRow:for(const p of order)for(let n=1;n<=p.q;n++){
    let pick;
    nextSheet:for(let s=0;s<=ss.length;s++){
     if(s===ss.length&&pick)break;
     const vacant=ss[s]?.off||[root];
     for(let i=0;i<vacant.length;i++){
      const r=vacant[i];
      for(const turned of [false,true]){
       if(turned&&(p.w===p.h||!p.rot))continue;
       const w=turned?p.h:p.w,h=turned?p.w:p.h,dx=r.w-w,dy=r.h-h;
       if((dx!==0&&dx<j.k)||(dy!==0&&dy<j.k))continue;
       const gap=Math.min(dx,dy);
       const score=rule===4?[gap,area(r),0]:[area(r),rule<2?+turned:rule===5?+!turned:gap,rule<2||rule===5?gap:0];
       if(!pick||lower(score,pick.score))pick={score,s,i,r,turned,w,h};
       if(dx===0&&dy===0)break nextSheet;
      }
     }
    }
    if(!pick||best&&pick.s>=best.ss.length){failed=true;break nextRow}
    const {s,i,r,turned,w,h}=pick;
    const right=(r.w-w-j.k)*r.h,below=(r.h-h-j.k)*r.w;
    const last=p===order[order.length-1]&&n===p.q;
    const first=last&&r.h+w!==r.w+h?r.h+w<r.w+h:rule===0?true:rule===1?false:rule===3?right<below:right>=below;
    const a=split(r,w,h,j.k,first);
    if(!ss[s])ss.push({off:[root],cuts:[],placed:[]});
    const sheet=ss[s];sheet.off.splice(i,1);sheet.off.push(...a.off);sheet.cuts.push(...a.cuts);
    sheet.placed.push({...p,n,r:a.fit,turned,id:letter(p.i)+n});
   }
   if(failed)continue;
   let count=0,travel=0,largest=0;
   for(const s of ss){count+=s.cuts.length;for(const c of s.cuts)travel+=c.v?c.r.h:c.r.w;for(const r of s.off)largest=Math.max(largest,area(r))}
   // Prefer fewer sheets, then fewer cuts, shorter travel and a larger remnant.
   const score=[ss.length,count,travel,-largest];
   if(!best||lower(score,best.score))best={ss,score};
  }
 }
 }
 return best?.ss||null;
}

function boards({l,k,parts}){
 const items=parts.flatMap((p,i)=>Array.from({length:p.q},(_,index)=>({...p,i,n:index+1,id:letter(i)+(index+1)}))).sort((a,b)=>b.w-a.w);
 const fits=(space,w)=>space===w||space>=w+k;
 const left=(space,w)=>space===w?0:space-w-k;
 const bins=[];
 for(const p of items){
   let target;
   for(const b of bins)if(fits(b.space,p.w)&&(!target||target.space>b.space))target=b;
   if(!target){target={space:l,items:[]};bins.push(target)}
   target.items.push(p);
   target.space=left(target.space,p.w);
 }
 let best=bins;
 // Improve small orders with bounded search. Equal tails are interchangeable.
 const minimum=Math.ceil(items.reduce((sum,p)=>sum+p.w+k,0)/(l+k));
 const attempt=[];
 let budget=20000;
 function search(index){
   if(--budget<0||attempt.length>=best.length||best.length===minimum)return;
   if(index===items.length){best=attempt.map(b=>({items:b.items.slice()}));return}
   const p=items[index], seen=new Set();
   for(const b of attempt){
     const before=b.space;
     if(seen.has(before)||!fits(before,p.w))continue;
     seen.add(before);
     b.space=left(before,p.w);b.items.push(p);search(index+1);b.items.pop();b.space=before;
   }
   attempt.push({space:left(l,p.w),items:[p]});search(index+1);attempt.pop();
 }
 if(items.length<=30)search(0);
 return best.map(bin=>{
   const s={off:[],cuts:[],placed:[]};
   let source=rect(0,0,l,1);
   for(const p of bin.items){
     const result=split(source,p.w,1,k,true);
     s.cuts.push(...result.cuts);s.placed.push({...p,r:result.fit,turned:false});
     source=result.off[0];
   }
   if(source)s.off.push(source);
   return s;
 });
}

function plan(data,sheet){
 function fail(field,message){throw Object.assign(new Error(message),{field})}
 function read(field,value,label,min=1,max=10000,scale=10){
   const str=String(value).trim();
   const rule=scale===1?/^\d+$/:scale===10?/^(?:\d+(?:\.\d?)?|\.\d)$/:/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/;
   if(str.length>12||!rule.test(str)||Number(str)<min||Number(str)>max)
     fail(field,label+' must be '+min+' to '+max+(scale===1?' in whole pieces.':scale===10?' mm, with at most one decimal place.':' USD, with at most two decimal places.'));
   return Math.round(Number(str)*scale)
 }
 if(!data.parts.length||data.parts.length>20)fail('parts','Enter 1 to 20 part types.');
 const l=read('length',data.length,'Stock length'),w=sheet?read('width',data.width,'Stock width'):1,
 k=read('kerf',data.kerf,'Kerf',0,20), t=sheet?read('trim',data.trim,'Edge trim',0,100):0,
 price=String(data.price).trim()===''?null:read('price',data.price,'Price',0,99999,100);
 if(sheet&&2*t>=Math.min(l,w))fail('trim','Reduce edge trim to leave material on both axes.');
 const root=rect(t,t,l-2*t,w-2*t);
 let qty=0;
 const parts=data.parts.map((row,i)=>{
   const label='Part '+letter(i), key=i+'-';
   const p={name:row.name.trim()||label,w:read(key+'length',row.length,label+' length'),h:sheet?read(key+'width',row.width,label+' width'):1,q:read(key+'quantity',row.quantity,label+' quantity',1,100,1),rot:sheet&&row.rotate};
   qty+=p.q;if(qty>100)fail(key+'quantity','Use up to 100 finished pieces in total.');
   const fits=split(root,p.w,p.h,k,true), turned=sheet&&split(root,p.h,p.w,k,true);
   if(!fits&&!(p.rot&&turned))fail(key+'length',label+' cannot be cut from this stock. '+(turned?'Enable rotation if the grain allows it.':'Check '+(sheet?'usable dimensions':'the board length')+' and kerf. Any positive gap must fit a full blade width.'));
   return p;
 });
 const job={l,w,k,t,price,parts,qty,sheet};
 const stock=sheet?sheets(job):boards(job);
 if(!stock)fail('parts','No complete layout found. Check stock size and part orientation.');
 const used=parts.reduce((sum,p)=>sum+area(p)*p.q,0);
 const gross=l*w*stock.length;
 const trimLoss=(l*w-area(root))*stock.length;
 const offcuts=stock.flatMap(s=>s.off).reduce((sum,r)=>sum+area(r),0);
 const cuts=stock.flatMap(s=>s.cuts);
 const kerfLoss=cuts.reduce((sum,c)=>sum+k*(c.v?c.r.h:c.r.w),0);
 if(used+trimLoss+offcuts+kerfLoss!==gross)throw new Error('Layout did not balance.');
 return {...job,stock,used,gross,trimLoss,offcuts,kerfLoss,cutCount:cuts.length,total:price===null?null:price*stock.length};
}
return {plan,area,letter};
})();
