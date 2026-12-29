(function(A){
'use strict';
const R=A.Art.rect,E=A.Art.ellipse,P=A.Art.poly;
class Cinematics{
 constructor(assets,ctx){this.assets=assets;this.c=ctx;this.back={};}
 background(kind){
  if(this.back[kind])return this.back[kind];
  return this.back[kind]=A.Art.surface(480,288,c=>{
   const colors=kind==='ceremony'?['#17152f','#251c42','#39264e','#56345d','#80506d','#ad7183','#cc9090']:['#17172c','#1d1c34','#27243e','#34304a','#463a52','#584760','#70576c'];
   for(let y=0;y<180;y+=3)R(c,0,y,480,3,colors[Math.min(6,Math.floor(y/26))]);
   for(let b=1;b<7;b++)for(let y=b*26-7;y<b*26+7&&y<180;y+=2){
    const mix=(y-(b*26-7))/14;
    for(let x=0;x<480;x+=2)R(c,x,y,2,2,colors[A.hash(x,y,b)<mix?b:b-1]);
   }
   for(let i=0;i<150;i++){
    const x=Math.floor(A.hash(i,3,21)*480),y=Math.floor(A.hash(i,8,14)*125);
    R(c,x,y,i%9===0?2:1,1,i%3?'#c6a3c5':'#f4d3be');
   }
   if(kind==='farewell'){
    for(let i=0;i<18;i++){
     const x=i*30-15,y=132+Math.floor(A.hash(i,4,3)*20);
     E(c,x,y,25,13,'#39354e');
    }
    R(c,0,151,480,137,'#353047');
    for(let i=0;i<130;i++)R(c,Math.floor(A.hash(i,1,7)*480),155+Math.floor(A.hash(i,2,6)*130),2,1,'#53465e');
    return;
   }
   for(let i=0;i<25;i++){
    const x=i*24-20,y=125+Math.floor(A.hash(i,4,3)*24);
    E(c,x,y,27,15,'#47334e');
   }
   R(c,0,150,480,138,'#66506a');
   P(c,[[211,151],[269,151],[365,288],[115,288]],'#ad8495');
   P(c,[[220,151],[260,151],[337,288],[143,288]],'#d2a4aa');
   for(let y=160;y<288;y+=12)R(c,Math.floor(214-(y-160)*.46),y,Math.floor(52+(y-160)*.92),1,'#bb8d9e');
   // The raised altar and its flower-covered arch.
   P(c,[[151,159],[329,159],[353,176],[127,176]],'#b18b9c');
   R(c,127,176,226,5,'#795b78');R(c,137,170,206,3,'#dfb6bd');
   for(const x of [151,315]){
    R(c,x,77,15,84,'#89677e');R(c,x+3,79,9,79,'#cfabb4');
    R(c,x+5,80,3,77,'#ebc5ca');R(c,x-5,152,25,8,'#b18b9a');R(c,x-4,150,23,3,'#e2b6bf');
    R(c,x-5,76,25,5,'#e2b6bf');
   }
   const arch=[];
   for(let i=0;i<=36;i++){
    const a=Math.PI+i*Math.PI/36;
    arch.push([Math.round(240+82*Math.cos(a)),Math.round(88+54*Math.sin(a))]);
   }
   for(const [x,y] of arch){E(c,x,y,5,5,'#80556f');E(c,x,y-1,4,4,'#ce8aa6');R(c,x-1,y-3,2,2,'#f4bbc7');}
   for(const x of [157,323])for(let y=84;y<147;y+=8){
    E(c,x+((y%3)-1)*3,y,4,4,y%2?'#bd799c':'#d797b0');R(c,x-2,y-2,2,2,'#f4b8c7');
   }
   for(let i=0;i<8;i++){
    const y=178+i*13,spread=82+i*9;
    for(const x of [240-spread,240+spread]){
     R(c,x-1,y,2,7,'#746274');E(c,x,y-1,3,3,'#d992ac');R(c,x-1,y-3,2,2,'#ffd0d3');
    }
   }
  });
 }
 firework(c,t,i){
  const cycle=3.2+(i%3)*.35,age=(t+i*.57)%cycle;
  const x=45+(i*89)%390,y=24+(i*31)%64;
  const cols=['#ffc5df','#ffd798','#c6a6ff','#a6e2ed'];
  if(age<.65){
   const yy=142-(age/.65)*(142-y);
   R(c,x,yy,2,4,cols[i%4]);R(c,x,yy+5,1,4,'#f8adca');return;
  }
  const u=(age-.65)/(cycle-.65);if(u>.91)return;
  const radius=5+Math.sin(Math.min(1,u*1.5)*Math.PI/2)*30;
  c.globalAlpha=Math.max(0,1-u);
  for(let j=0;j<24;j++){
   const a=j*Math.PI/12,dx=Math.cos(a),dy=Math.sin(a);
   for(let k=0;k<3;k++){
    const r=radius-k*3,px=Math.round(x+dx*r),py=Math.round(y+dy*r+u*u*9);
    R(c,px,py,k===0?2:1,k===0?2:1,cols[i%4]);
   }
  }
  c.globalAlpha=1;
 }
 couple(c,t){
  E(c,224,168,19,4,'#654a6188');E(c,259,168,16,4,'#654a6188');
  this.assets.draw(c,'front',195,83,60,84);
  this.assets.draw(c,'groomFront',232,84,60,83);
  // Wedding clothes over the supplied character sprites.
  P(c,[[215,128],[229,128],[234,143],[245,165],[237,168],[207,168],[201,165],[212,142]],'#a487a4');
  P(c,[[215,128],[229,128],[231,141],[242,164],[233,166],[207,165],[213,142]],'#f5dce4');
  P(c,[[217,132],[224,132],[222,149],[214,164],[209,164]],'#fff1ee');
  R(c,215,137,16,2,'#d8a0b8');
  P(c,[[252,128],[265,128],[269,140],[269,165],[261,165],[259,145],[257,165],[249,165],[250,141]],'#37334b');
  P(c,[[253,127],[264,127],[266,140],[259,144],[251,138]],'#4d405a');
  P(c,[[254,127],[263,127],[259,137]],'#eee1e5');R(c,258,129,2,8,'#bd799d');
  R(c,251,164,7,3,'#27243a');R(c,262,164,8,3,'#27243a');
  E(c,244,139,3,3,'#d99879');E(c,248,139,3,3,'#db9b7e');
  // Bouquet
  R(c,235,140,2,7,'#618765');
  for(let i=0;i<5;i++)E(c,232+(i%3)*3,137+Math.floor(i/3)*3,2,2,i%2?'#d47c9e':'#f5b4c7');
 }
 draw(g){
  const c=this.c,w=g.renderer.camera.width,h=g.renderer.camera.height;
  c.fillStyle='#17152f';c.fillRect(0,0,w,h);
  const scale=Math.min(w/480,h/288),ox=(w-480*scale)/2,oy=(h-288*scale)/2;
  c.save();c.translate(ox,oy);c.scale(scale,scale);c.imageSmoothingEnabled=false;
  const kind=g.mode==='ceremony'?'ceremony':'farewell',t=Math.max(0,g.time-(g.sceneStart||0));
  c.drawImage(this.background(kind),0,0);
  if(kind==='ceremony'){
   for(let i=0;i<7;i++)this.firework(c,t,i);
   this.couple(c,t);
   const pulse=Math.floor(t*2)%2;
   E(c,247,112,3+pulse,3+pulse,'#f4a6c6');R(c,245,108,2,2,'#ffe1dc');
   for(let i=0;i<34;i++){
    const x=(i*67+Math.floor(t*12))%480,y=(i*41+Math.floor(t*(9+i%5)))%187;
    R(c,x,y,2,2,['#f7b4d0','#f8d09e','#c1a3ed'][i%3]);
   }
  }else{
   const fade=Math.max(0,1-t/3.5);
   if(fade>0){
    c.globalAlpha=fade;E(c,240,173,20,4,'#52405c');this.assets.draw(c,'groomFront',204,76,72,100);c.globalAlpha=1;
   }
   for(let i=0;i<40;i++){
    const x=205+Math.floor(A.hash(i,3,8)*70),y=80+((Math.floor(A.hash(i,5,4)*100)-Math.floor(t*(4+i%5)))%110+110)%110;
    c.globalAlpha=Math.max(.08,Math.min(1,(4-t/2)/4));R(c,x,y,1,2,'#f3c5da');
   }
   c.globalAlpha=1;
  }
  c.restore();
 }
}
A.Cinematics=Cinematics;
})(window.Adv);
