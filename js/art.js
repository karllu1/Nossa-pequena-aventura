(function(A){
'use strict';
const P=A.Art={};
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
function ellipse(c,x,y,rx,ry,col){
  c.fillStyle=col;
  for(let j=-ry;j<=ry;j++){let w=Math.floor(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));c.fillRect(Math.round(x-w),Math.round(y+j),w*2+1,1);}
}
function poly(c,pts,col){
  const ys=pts.map(p=>p[1]);c.fillStyle=col;
  for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++){
    const xs=[];for(let i=0,j=pts.length-1;i<pts.length;j=i++){
      const [x1,y1]=pts[j],[x2,y2]=pts[i];
      if((y1<=y&&y2>y)||(y2<=y&&y1>y))xs.push(x1+(y-y1)*(x2-x1)/(y2-y1));
    }
    xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)c.fillRect(Math.ceil(xs[i]),y,Math.floor(xs[i+1])-Math.ceil(xs[i])+1,1);
  }
}
function rng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function surface(w,h,fn){const a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'));return a;}
const palettes={
 village:{grass:['#62775c','#687d60','#718466','#586e57','#879273'],path:['#bc9a83','#c7a58d','#ad8d79','#d6b69b'],water:['#496f76','#60898b','#7ba09a','#a4b3a2']},
 forest:{grass:['#455f55','#4b665a','#526e5c','#3c584f','#6e8066'],path:['#917969','#9c8270','#806c5f','#ae927b'],water:['#365d69','#477483','#63929a','#93a7a4']},
 garden:{grass:['#71627a','#786980','#817389','#655b74','#9b8295'],path:['#c79d9c','#d6afaa','#b68d91','#e3c1b8'],water:['#58647f','#6b7693','#8891a9','#b4a9c0']}
};
const tileCache={};
P.tile=function(kind,theme,variant){
 const key=theme+kind+variant;if(tileCache[key])return tileCache[key];
 const p=palettes[theme],r=rng(1009+variant*179+kind.length*61);
 return tileCache[key]=surface(16,16,c=>{
  const a=kind==='water'?p.water:kind==='path'?p.path:p.grass;
  R(c,0,0,16,16,a[0]);
  for(let i=0;i<30;i++){let x=Math.floor(r()*16),y=Math.floor(r()*16);R(c,x,y,1+Math.floor(r()*3),1,a[1+Math.floor(r()*(a.length-1))]);}
  if(kind==='grass'){
   for(let i=0;i<3;i++){let x=2+Math.floor(r()*12),y=3+Math.floor(r()*12);R(c,x,y,1,2,a[3]);R(c,x-1,y-1,1,2,a[2]);R(c,x+1,y-2,1,3,a[4]);}
  } else if(kind==='water'){
   for(let i=0;i<3;i++){let x=Math.floor(r()*12),y=Math.floor(r()*15);R(c,x,y,4,1,a[2]);R(c,x+2,y+1,2,1,a[1]);}
  } else {for(let i=0;i<3;i++)R(c,Math.floor(r()*14),Math.floor(r()*15),2,1,a[2]);}
 });
};
const props={};
function tree(c,r,variant){
 const dark=variant===1?'#253c3a':variant===2?'#493952':'#30463a';
 const shade=variant===1?'#34514a':variant===2?'#654968':'#40583e';
 const mid=variant===1?'#45665a':variant===2?'#895d81':'#536b48';
 const light=variant===1?'#5b7965':variant===2?'#b07798':'#708151';
 const hi=variant===1?'#789177':variant===2?'#d398b0':'#89955d';
 ellipse(c,23,53,20,5,'#29382e88');
 poly(c,[[18,53],[20,34],[16,26],[26,27],[27,44],[31,54],[26,53],[23,50],[18,55]],'#573f36');
 R(c,22,35,3,17,'#775441');R(c,19,50,4,2,'#94684a');
 const cl=[[23,16,16,14],[13,24,12,12],[33,24,12,13],[23,31,17,11],[23,10,11,9]];
 for(const [x,y,rx,ry] of cl)ellipse(c,x,y,rx,ry,dark);
 for(const [x,y,rx,ry] of cl)ellipse(c,x,y-2,rx-2,ry-2,shade);
 for(const [x,y,rx,ry] of cl)ellipse(c,x-1,y-4,rx-4,ry-4,mid);
 for(let i=0;i<65;i++){
  const x=5+Math.floor(r()*37),y=3+Math.floor(r()*34);
  if(((x-23)/20)**2+((y-19)/17)**2<.92){
   R(c,x,y,2+Math.floor(r()*4),2,r()>.45?light:shade);
   if(r()>.58)R(c,x,y-1,2,1,hi);
  }
 }
}
function house(c,r,v){
 const roof=v===1?'#89576e':'#785675',roofHi=v===1?'#b97b88':'#a27591';
 ellipse(c,39,70,37,6,'#29302c88');
 R(c,9,32,61,35,'#493642');R(c,11,34,57,30,'#d0a58b');
 R(c,11,58,57,6,'#8c7169');R(c,11,38,57,3,'#b88c78');
 for(let y=43;y<58;y+=5){R(c,12,y,55,1,'#bf947e');for(let x=14+(y%3)*4;x<65;x+=12)R(c,x,y,1,4,'#bd937d');}
 R(c,53,4,8,18,'#59424d');R(c,55,5,5,13,'#987377');R(c,52,3,11,3,'#b68a87');
 poly(c,[[2,37],[16,17],[32,4],[48,4],[65,17],[77,37]],'#463447');
 poly(c,[[5,34],[18,17],[33,6],[47,6],[63,18],[73,34]],roof);
 for(let y=10;y<34;y+=4){let inset=Math.max(0,Math.floor((34-y)*.65));R(c,6+inset,y,66-inset*2,1,roofHi);for(let x=9+inset+(y%3)*2;x<70-inset;x+=8)R(c,x,y+1,1,3,'#60485e');}
 R(c,3,35,73,3,'#563b4c');R(c,7,35,66,1,roofHi);
 R(c,31,43,17,22,'#68474a');R(c,33,44,13,20,'#82594e');R(c,35,45,2,18,'#9c6c57');R(c,42,53,2,2,'#edc486');R(c,30,64,20,3,'#806665');R(c,27,67,26,2,'#a58a7c');
 for(const x of [16,53]){R(c,x,43,11,13,'#68464b');R(c,x+2,45,7,8,'#e3b77c');R(c,x+5,44,1,10,'#886458');R(c,x+1,49,9,1,'#886458');R(c,x-1,55,13,2,'#9b6c67');}
}
function flower(c,r,v){const col=v===1?'#f3a5bb':v===2?'#c3a0ee':'#f3ca8e';for(let i=0;i<7;i++){let x=3+Math.floor(r()*16),y=5+Math.floor(r()*13);R(c,x,y,1,4,'#3f5841');R(c,x-2,y+2,2,1,'#81905b');R(c,x-1,y-2,3,3,col);R(c,x,y-1,1,1,'#ffe2a6');}}
function lantern(c){ellipse(c,8,24,7,2,'#29302c88');R(c,7,8,2,15,'#4a3940');R(c,5,23,7,2,'#5d4947');R(c,4,3,9,8,'#553b49');R(c,6,4,5,5,'#f4cb87');R(c,7,5,2,3,'#ffe6ab');R(c,3,2,11,2,'#815b60');R(c,7,0,3,2,'#a37670');}
function chest(c,opened){ellipse(c,10,16,10,3,'#29302c88');R(c,2,7,17,9,'#5d3d43');R(c,3,9,15,6,'#a36b4e');R(c,3,5,15,4,opened?'#694747':'#c58a59');R(c,5,5,2,11,'#d8aa6c');R(c,14,5,2,11,'#d8aa6c');R(c,9,9,3,4,'#efd18a');}
function portal(c,v){ellipse(c,15,25,14,4,'#42344b99');R(c,3,8,5,17,'#766073');R(c,23,8,5,17,'#766073');poly(c,[[3,9],[8,3],[15,0],[23,3],[28,9],[23,12],[20,7],[15,5],[9,9],[8,12]],'#a4879b');R(c,8,22,16,2,'#bf91ac');for(let i=0;i<5;i++)R(c,11+i*3,10+(i%3)*4,2,2,'#e6a1d0');}
function fountain(c){
 ellipse(c,25,38,24,6,'#383b3988');ellipse(c,25,34,23,7,'#695b65');
 ellipse(c,25,32,22,6,'#ab8b8d');ellipse(c,25,31,19,5,'#536c7b');
 ellipse(c,25,30,17,3,'#81a8ac');R(c,13,30,5,1,'#b8c9b6');R(c,31,32,6,1,'#a2c1b7');
 R(c,21,19,8,12,'#776875');R(c,22,19,5,11,'#a69095');ellipse(c,25,19,10,3,'#8e7884');
 ellipse(c,25,16,8,3,'#b49a9f');R(c,24,8,3,8,'#c4a7a9');
 poly(c,[[25,12],[19,6],[20,3],[23,2],[25,5],[28,2],[31,3],[32,6]],'#e6a5bc');
 R(c,21,4,2,2,'#ffd1d6');R(c,17,21,1,5,'#91b2b1');R(c,32,21,1,5,'#91b2b1');
}
function bench(c){ellipse(c,14,13,13,3,'#29302c88');R(c,3,7,3,7,'#57424a');R(c,22,7,3,7,'#57424a');R(c,2,4,24,3,'#a6725e');R(c,2,8,24,3,'#c48b70');R(c,3,4,21,1,'#d59d7a');}
function altar(c){
 ellipse(c,28,57,26,4,'#49354b88');
 R(c,5,53,46,4,'#9b7995');R(c,8,50,40,3,'#ddbac6');
 R(c,8,20,6,30,'#c69fac');R(c,42,20,6,30,'#c69fac');
 R(c,10,23,2,26,'#f3c9cf');R(c,44,23,2,26,'#f3c9cf');
 poly(c,[[7,23],[9,14],[18,5],[28,1],[39,5],[47,14],[49,23],[43,24],[38,15],[28,9],[18,15],[13,24]],'#d8aebc');
 for(let i=0;i<19;i++){
  const a=Math.PI+i*Math.PI/18,x=28+20*Math.cos(a),y=24+20*Math.sin(a);
  ellipse(c,Math.round(x),Math.round(y),3,3,i%2?'#d5789c':'#a876a2');
  R(c,Math.round(x),Math.round(y)-2,2,2,'#ffd0da');
 }
 R(c,25,4,6,4,'#f6d395');
}
function actor(c,type){const isEnemy=type==='mote'||type==='thorn'||type==='keeper';let col=isEnemy?(type==='thorn'?'#a86a82':type==='keeper'?'#a580bd':'#8792cb'):(type==='sage'?'#aa8bb5':type==='gardener'?'#81a58a':'#c58491');
 ellipse(c,12,27,10,3,'#29302c88');
 if(isEnemy){ellipse(c,12,16,9,10,'#493b60');ellipse(c,12,14,8,8,col);R(c,5,5,3,5,col);R(c,17,5,3,5,col);R(c,8,13,3,3,'#332b49');R(c,15,13,3,3,'#332b49');R(c,9,13,1,1,'#fff0bb');R(c,16,13,1,1,'#fff0bb');return;}
 R(c,7,21,4,6,'#544251');R(c,14,21,4,6,'#544251');poly(c,[[7,12],[17,12],[20,23],[5,23]],col);
 R(c,5,15,3,6,'#bc896e');R(c,18,15,3,6,'#bc896e');ellipse(c,12,8,7,7,'#543d49');ellipse(c,12,9,5,5,'#d6a084');R(c,6,3,12,3,'#684a55');R(c,9,8,2,2,'#493544');R(c,15,8,2,2,'#493544');R(c,9,15,7,2,'#e1c8b5');
}
P.prop=function(type,v=0){
 const key=type+v;if(props[key])return props[key];
 let w=24,h=30,fn;
 if(type==='tree'){w=48;h=60;fn=c=>tree(c,rng(54+v*93),v);}
 else if(type==='house'){w=80;h=74;fn=c=>house(c,rng(22+v),v);}
 else if(type==='flowers'){w=24;h=22;fn=c=>flower(c,rng(18+v*23),v);}
 else if(type==='lamp'){w=17;h=27;fn=lantern;}
 else if(type==='fountain'){w=50;h=44;fn=fountain;}
 else if(type==='altar'){w=56;h=62;fn=altar;}
 else if(type==='bench'){w=28;h=16;fn=bench;}
 else if(type==='chest'){w=22;h=20;fn=c=>chest(c,!!v);}
 else if(type==='portal'){w=32;h=28;fn=portal;}
 else {fn=c=>actor(c,type);}
 return props[key]=surface(w,h,fn);
};
P.ellipse=ellipse;P.rect=R;P.poly=poly;P.surface=surface;
})(window.Adv);
