"use strict";
const $=id=>document.getElementById(id);
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const noun=()=>mode==='sheet'?'Sheet':'Board';
const usd=c=>c===null?'Unpriced':'$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function amount(value){
 if(!job.sheet)return mm(value)+' mm';
 return value===0?'0 m²':value<50000?value/100+' mm²':(value/1e8).toFixed(3)+' m²';
}
function example(sheet){
 const part=(name,length,width,quantity,rotate=false)=>({name,length,width,quantity,rotate});
 return sheet?{length:2440,width:1220,kerf:3,trim:5,price:'64.00',parts:[
 part('Side',1500,300,2),part('Shelf',720,280,4),part('Panels',720,300,2),part('Divider',280,450,2,true)
 ]}:{length:2400,kerf:3,price:'12.00',parts:[part('Rail',900,null,2)]};
}
const inputs={sheet:example(true),board:example(false)};
let mode='sheet',job,index=0,step=-1,tab='cuts';
function badge(i,label=Planner.letter(i)){
 return '<b class="badge" style="background:'+palette[i%palette.length]+'">'+label+'</b>';
}
function field(key,label,value,placeholder=''){
 const name=key.endsWith('-name'),qty=key.endsWith('-quantity');
 return '<input type="text" autocomplete="off" inputmode="'+(name?'text':qty?'numeric':'decimal')+'" maxlength="'+(name?40:24)+'" aria-label="'+label+'" id="'+key+'" value="'+esc(value)+'" placeholder="'+placeholder+'">';
}
function editor(){
 const sheet=mode==='sheet',data=inputs[mode];
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 const stock=(key,label)=>'<label class="'+key+'">'+label+field(key,label,data[key],key==='price'?'Optional':'')+'</label>';
 $('material').className=mode;
 $('material').innerHTML=stock('length',noun()+' length')+(sheet?stock('width','Sheet width'):'')+stock('kerf','Saw kerf')+(sheet?stock('trim','Trim per edge'):'')+stock('price',noun()+' price ($)');
 $('parts').className=mode;
 $('parts').innerHTML='<div class="part labels"><span>Part name</span><span>Length</span>'+(sheet?'<span>Width</span>':'')+'<span>Qty</span>'+(sheet?'<span>Rotate</span>':'')+'</div>'+
 data.parts.map((p,i)=>{
   const l=Planner.letter(i),input=(k,label)=>field(i+'-'+k,l+' '+label,p[k],k==='name'?'Part '+l:'');
   return '<div class="part">'+(sheet?['Length','Width','Qty','Rotate'].map(label=>'<span class="mobileLabel">'+label+'</span>').join(''):'')+'<div class="name">'+badge(i)+input('name','part name')+'</div>'+input('length','length')+(sheet?input('width','width'):'')+input('quantity','quantity')+
   (sheet?'<label class="check" title="Allow a 90° turn"><input type="checkbox" id="'+i+'-rotate" aria-label="'+l+' allow rotation" '+(p.rotate?'checked':'')+'></label>':'')+
   '<button class="remove" title="Remove part '+l+'" aria-label="Remove part '+l+'" data-remove="'+i+'" '+(data.parts.length===1?'disabled':'')+'>'+icon('close')+'</button></div>';
 }).join('');
 $('add').disabled=data.parts.length>=20;
 $('tip').innerHTML=sheet?icon('grain')+'<span>Grain runs along the sheet length. Check Rotate to allow a 90° turn.</span>':'An exact fit skips the last cut. Any remaining gap must fit the full kerf.';
 calculate();
}
function calculate(){
 job=null;index=0;step=-1;
 $('paper').replaceChildren();
 $('editor').querySelectorAll('[aria-invalid]').forEach(e=>e.removeAttribute('aria-invalid'));
 $('warning').hidden=true;$('count').textContent='';
 $('print').disabled=true;$('viewBottom').disabled=$('view').disabled=true;
 try{job=Planner.plan(inputs[mode],mode==='sheet')}
 catch(e){
   if(!e.field)console.error(e);
   const message=e.field?e.message:'Unable to calculate. Review the measurements and try again.';
   if(e.field)$(e.field)?.setAttribute('aria-invalid','true');
   $('results').innerHTML='<section class="card error"><h2>Check the cut list</h2><p>'+esc(message)+'</p></section>';
   $('warning').textContent=message;$('warning').hidden=false;
   $('status').textContent='No valid plan.';return;
 }
 $('print').disabled=false;$('viewBottom').disabled=$('view').disabled=false;
 $('count').textContent=job.qty+(job.qty===1?' piece':' pieces');
 $('status').textContent=job.stock.length+' '+mode+(job.stock.length===1?'':'s')+', '+job.cutCount+' cuts, '+usd(job.total);
 results();
}
function stats(){
 const rate=job.used/job.gross*100;
 const metric=(name,value,cls='')=>'<div class="metric '+cls+'"><span>'+name+'</span><strong>'+value+'</strong></div>';
 return '<section class="card stats" aria-label="Job totals">'+metric(noun()+'s needed',job.stock.length)+metric('Total cuts',job.cutCount)+metric('Utilization','<i style="--rate:'+rate+'%"></i>'+rate.toFixed(1)+'%')+metric('Material cost',usd(job.total),job.total===null||job.total>=1000000?'compact':'')+'</section>';
}
function results(){
 const multi=job.stock.length>1;
 const title=multi?'<select aria-label="Choose '+mode+'" id="stockNo">'+job.stock.map((_,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+noun()+' '+(i+1)+' of '+job.stock.length+'</option>').join('')+'</select>':'<h2>'+noun()+' 1 of 1</h2>';
 $('results').innerHTML=stats()+'<section class="card plot"><div class="row plotHead"><div class="plotTitle">'+title+'<span>'+sizeOf({w:job.l,h:job.w},job.sheet)+' mm</span></div><button id="expandPlot" title="Enlarge drawing" aria-label="Enlarge drawing">'+icon('expand')+'</button></div>'+
 '<div id="canvas"></div><div class="legend">'+(job.sheet?'<span>'+icon('grain')+'Grain direction</span>':'')+
 (job.stock[index].placed.some(p=>p.turned)?'<span><b>↻</b> Rotated 90°</span>':'')+
 '<span><i class="hatch"></i> Offcut</span><span class="kerf"><i></i>Kerf '+mm(job.k)+' mm</span></div><div id="active" hidden></div></section>'+
 '<section class="card details"><div class="tabs">'+['cuts','placed','off'].map((key,i)=>'<button data-tab="'+key+'">'+['Cut steps','Parts','Offcuts'][i]+' <span>'+job.stock[index][key].length+'</span></button>').join('')+'</div><div id="detail"></div></section>'+
 '<p class="limits">Straight cuts only. Layouts are estimates and may not be optimal.</p>';
 if(multi)$('stockNo').onchange=e=>{index=Number(e.target.value);step=-1;results();$('stockNo').focus({preventScroll:true})};
 $('expandPlot').onclick=()=>{
   $('zoomTitle').textContent=noun()+' '+(index+1)+' of '+job.stock.length+' · mm';
   $('zoom').showModal();draw();
 };
 draw();details();
}
function draw(){
 if(!job||!$('canvas'))return;
 const width=$('canvas').clientWidth;
 if(width)$('canvas').innerHTML=diagram(job,index,width,'screen',step);
 const c=job.stock[index].cuts[step];
 $('active').hidden=!c;
 $('active').innerHTML=c?'<span>Cut '+(step+1)+' · '+instruction(c)+'</span><button data-clear>Clear</button>':'';
 if($('zoom').open)$('large').innerHTML=diagram(job,index,Math.max(840,$('large').clientWidth),'large',step);
}
function instruction(c){return '<strong>'+mm(c.d)+' mm</strong> from '+(c.v?'left':'top')}
function origin(r){return mm(r.x)+(job.sheet?', '+mm(r.y):'')}
function table(headers,rows){
 return '<table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(cells=>'<tr>'+cells.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
function info(s,key,print=false){
 const pos=job.sheet?'X, Y':'Start';
 const note=str=>'<p class="note">'+str+'</p>';
 if(key==='placed')return note('As placed, in mm. Positions start at the '+(job.sheet?'top left of the original sheet.':'left end of the board.'))+
 table(['Part','Size',pos],s.placed.map(p=>[badge(p.i,p.id)+' '+esc(p.name)+(p.turned?' (90°)':''),sizeOf(p.r,job.sheet),origin(p.r)]));
 if(key==='off'){
   const sum=s.off.reduce((n,r)=>n+Planner.area(r),0);
   return note('Offcuts on this '+mode+' · '+amount(sum)+'. Dimensions and positions in mm.')+
   (s.off.length?table(['Offcut','Size',pos],s.off.map((r,i)=>[i+1,sizeOf(r,job.sheet),origin(r)])):'')+
   note('Whole plan · Offcuts '+amount(job.offcuts)+' · Kerf loss '+amount(job.kerfLoss)+(job.sheet?' · Trim loss '+amount(job.trimLoss):''));
 }
 const trim=job.t?'First trim '+mm(job.t)+' mm per edge, including blade loss. ':'';
 if(!s.cuts.length)return note(trim+'No further cuts needed.');
 const how='Measure from the indicated edge of the current '+(job.sheet?'rectangle. X, Y starts at the original sheet’s top left.':'piece. Start is measured from the original left end.')+' All values in mm. The kerf falls '+(job.sheet?'right of or below':'right of')+' the cut.';
 return note(trim+how+(print?'':' Select a step to highlight it.'))+
 '<div class="cutlist"><div class="cut labels"><span>Step</span><span>Source</span><span>'+pos+'</span><span>Measure</span></div>'+
 s.cuts.map((c,i)=>{
  const tag=print?'div':'button';
  return '<'+tag+' class="cut" data-step="'+i+'" aria-pressed="'+(i===step&&!print)+'"><span>'+(i+1)+'</span><span>'+sizeOf(c.r,job.sheet)+'</span><span>'+origin(c.r)+'</span><span>'+instruction(c)+'</span></'+tag+'>';
 }).join('')+'</div>';
}
function details(){
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
 $('detail').innerHTML=info(job.stock[index],tab);
}
function paper(){
 if(!job){$('paper').textContent='No valid plan to print.';return}
 $('paper').innerHTML='<h1>KerfPick · '+noun()+' cuts</h1>'+stats()+ '<p>All dimensions in mm · Kerf '+mm(job.k)+(job.sheet?' · Trim per edge '+mm(job.t)+' · Horizontal grain · ↻ Rotated 90°':'')+' · '+usd(job.price)+' per '+mode+'</p>'+
 table(['Part','Requested size','Qty',...(job.sheet?['Allow rotation']:[])],job.parts.map((p,i)=>[badge(i)+' '+esc(p.name),sizeOf(p,job.sheet),p.q,...(job.sheet?[p.rot?'Yes':'No']:[])]))+
 '<p>Estimates only. Verify stock, grain, blade and dimensions before cutting. Layouts may not be optimal.</p>'+
 job.stock.map((s,i)=>'<section><div class="figure"><h2>'+noun()+' '+(i+1)+' of '+job.stock.length+' · '+sizeOf({w:job.l,h:job.w},job.sheet)+' mm</h2>'+diagram(job,i,740,'print'+i)+'</div>'+
 ['cuts','placed','off'].map((key,n)=>'<h3>'+['Cut steps','Parts','Offcuts'][n]+'</h3>'+info(s,key,true)).join('')+'</section>').join('');
}
$('editor').addEventListener('input',e=>{
 const el=e.target,[key,prop]=el.id.split('-');
 if(prop)inputs[mode].parts[key][prop]=prop==='rotate'?el.checked:el.value;
 else inputs[mode][key]=el.value;
 calculate();
});
$('editor').addEventListener('click',e=>{
 const b=e.target.closest('[data-remove]');
 if(b&&inputs[mode].parts.length>1){inputs[mode].parts.splice(Number(b.dataset.remove),1);editor()}
});
$('add').onclick=()=>{
 const parts=inputs[mode].parts;
 if(parts.length>=20)return;
 parts.push({name:'',length:'',width:'',quantity:1,rotate:false});
 editor();$(parts.length-1+'-name').focus();
};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(mode!==b.dataset.mode){mode=b.dataset.mode;tab='cuts';editor()}});
$('results').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab){tab=b.dataset.tab;step=-1;draw();details()}
 if(b.hasAttribute('data-step')||b.hasAttribute('data-clear')){
   const n=Number(b.dataset.step);step=Number.isFinite(n)&&n!==step?n:-1;
   draw();
   document.querySelectorAll('#detail [data-step]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.step===step));
   if(step>=0&&$('canvas').getBoundingClientRect().top<0)$('canvas').scrollIntoView({block:'start'});
 }
});
$('getMac').onclick=()=>$('mac').showModal();
$('help').onclick=()=>$('guide').showModal();
$('reset').onclick=()=>$('confirm').showModal();
$('replace').onclick=()=>{inputs[mode]=example(mode==='sheet');tab='cuts';$('confirm').close();editor()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('viewBottom').onclick=$('view').onclick=()=>{$('layout').focus({preventScroll:true});$('layout').scrollIntoView()};
$('edit').onclick=()=>{$('view').focus({preventScroll:true});$('editor').scrollIntoView()};
$('print').onclick=()=>{if(job)window.print()};
window.addEventListener('beforeprint',paper);
window.addEventListener('afterprint',()=>$('paper').replaceChildren());
let previousWidth;
new ResizeObserver(([entry])=>{if(entry.contentRect.width!==previousWidth){previousWidth=entry.contentRect.width;draw()}}).observe($('layout'));
editor();
