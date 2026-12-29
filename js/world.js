(function(A){
'use strict';
const T=16;
const defs={
 village:{name:'Vila das Estrelas',theme:'village',w:52,h:34,spawn:[22,19],port:[46,19],target:'forest',entry:[5,19]},
 forest:{name:'Floresta dos Sussurros',theme:'forest',w:58,h:38,spawn:[5,19],port:[52,19],target:'garden',entry:[5,16]},
 garden:{name:'Jardim das Promessas',theme:'garden',w:48,h:32,spawn:[5,16],port:null},
 reunion:{name:'Clareira do Reencontro',theme:'garden',w:44,h:30,spawn:[5,15],port:null}
};
const fixed={
 village:[
 ['house',16,14,0],['house',34,14,1],['house',8,13,1],
 ['sage',24,16],['gardener',29,22],['chest',19,23],['lamp',23,22],['fountain',27,16],['bench',31,22],
 ['portal',46,19],['flowers',21,23,1],['flowers',31,18,2]],
 forest:[
 ['guide',12,18],['flowers',18,16,1,'echo1'],['flowers',30,23,2,'echo2'],['flowers',41,15,1,'echo3'],
 ['mote',20,20],['thorn',34,18],['keeper',47,19],['portal',52,19],['portal',3,19,0,'return'],['chest',26,14]],
 garden:[
 ['portal',35,16],['portal',3,16,0,'return'],['flowers',18,13,1],['flowers',22,20,2],['lamp',31,14],['lamp',31,19],['chest',13,19]],
 reunion:[['portal',3,15,0,'return'],['groom',33,15],['altar',38,13],['lamp',29,12],['lamp',29,18],['flowers',31,11,1],['flowers',34,19,2],['bench',22,12],['bench',22,19]]
};
function hash(x,y,s){let n=Math.imul(x+17,374761393)^Math.imul(y+31,668265263)^Math.imul(s+7,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function kind(id,x,y){
 const d=defs[id];if(x<2||y<2||x>=d.w-2||y>=d.h-2)return 'water';
 const cy=id==='garden'?16:id==='reunion'?15:19;
 const pond=id==='village'?((x-10)/4.8)**2+((y-26)/3.1)**2:id==='forest'?((x-26)/6.5)**2+((y-8)/3.5)**2:id==='reunion'?99:((x-20)/7)**2+((y-26)/2.5)**2;
 if(pond<1)return 'water';
 if(Math.abs(y-cy)<=1 || (id==='village'&&x>=25&&x<=27&&y>=12&&y<=26) ||
 (id==='village'&&y>=14&&y<=19&&((x>=15&&x<=17)||(x>=33&&x<=35))) ||
 (id==='forest'&&((Math.abs(x-18)<=1&&y>=15&&y<=19)||(Math.abs(x-30)<=1&&y>=19&&y<=24)||(Math.abs(x-41)<=1&&y>=15&&y<=19))) ||
 (id==='garden'&&x>=30&&x<=37&&Math.abs(y-cy)<=3) ||
 (id==='reunion'&&x>=27&&x<=40&&Math.abs(y-cy)<=3))return 'path';
 return 'grass';
}
function object(type,x,y,v=0,key=''){
 const enemy=['mote','thorn','keeper'].includes(type);
 const npc=['sage','gardener','guide','groom'].includes(type);
 return {type,x:(x+.5)*T,y:(y+.5)*T,v,key,enemy,npc,
  solid:type==='tree'||type==='house'||npc||type==='chest'||type==='fountain'||type==='bench'||type==='altar',
  cw:type==='house'?55:type==='altar'?42:type==='fountain'?36:type==='bench'?23:type==='tree'?17:npc?12:type==='chest'?16:0,
  ch:type==='house'?19:type==='altar'?16:type==='fountain'?15:type==='bench'?8:type==='tree'?10:npc?9:type==='chest'?9:0};
}
class World{
 constructor(){this.maps={};}
 get(id){
  if(this.maps[id])return this.maps[id];
  const d=defs[id],objects=fixed[id].map(([t,x,y,v,k])=>object(t,x,y,v,k));
  for(let y=3;y<d.h-3;y++)for(let x=3;x<d.w-3;x++){
   if(kind(id,x,y)!=='grass')continue;
   const h=hash(x,y,d.w);
   if(h<.07){
    const px=(x+.5)*T,py=(y+.5)*T;
    if(objects.some(o=>Math.abs(o.x-px)<(o.type==='house'?52:28)&&Math.abs(o.y-py)<(o.type==='house'?63:26)))continue;
    // Keep the main path and its sightline clear.
    if(Math.abs(y-(id==='garden'?16:id==='reunion'?15:19))<4)continue;
    objects.push(object('tree',x,y,d.theme==='garden'?2:Math.floor(hash(y,x,3)*2)));
   }else if(h<.24){
    if(!objects.some(o=>Math.abs(o.x-(x+.5)*T)<19&&Math.abs(o.y-(y+.5)*T)<17))
      objects.push(object('flowers',x,y,Math.floor(hash(y,x,2)*3)));
   }
  }
  return this.maps[id]={...d,id,objects,kind:(x,y)=>kind(id,x,y)};
 }
 blocked(map,x,y,ignore){
  const r=5;
  for(const [dx,dy] of [[-r,-3],[r,-3],[-r,2],[r,2]]){
   if(map.kind(Math.floor((x+dx)/T),Math.floor((y+dy)/T))==='water')return true;
  }
  return map.objects.some(o=>o!==ignore&&o.solid&&Math.abs(o.x-x)<o.cw/2+r&&y>o.y-o.ch&&y<o.y+3);
 }
}
A.World=World;A.MapDefs=defs;A.hash=hash;
})(window.Adv);
