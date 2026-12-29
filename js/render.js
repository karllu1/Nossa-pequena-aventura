(function(A){
'use strict';
class Assets{
 constructor(){this.images={};}
 load(){
  return Promise.all(A.Sprites.files.map(name=>new Promise(resolve=>{
   const im=new Image();im.onload=()=>{this.images[name]=im;resolve();};im.onerror=()=>{console.warn('Sprite indisponível:',name);resolve();};
   im.src=A.Sprites.base+name+'.png';
  })));
 }
 draw(c,name,x,y,w,h){
  const clip=A.SpriteClips[name],im=clip&&this.images[clip.file];if(!im)return false;
  const frame=Math.floor(this.frame||0)%clip.count;
  c.save();c.translate(Math.round(x)+(clip.flip?w:0),Math.round(y));if(clip.flip)c.scale(-1,1);
  c.drawImage(im,clip.x+frame*clip.w,clip.y,clip.w,clip.h,0,0,w,h);c.restore();return true;
 }
}
class Camera{
 constructor(){this.x=0;this.y=0;this.width=480;this.height=288;}
 follow(p,map,dt,instant=false){
  const w=this.width,h=this.height;
  const x=Math.max(0,Math.min(map.w*16-w,p.x-w/2)),y=Math.max(0,Math.min(map.h*16-h,p.y-h/2));
  const k=instant?1:1-Math.exp(-dt*9);this.x+=(x-this.x)*k;this.y+=(y-this.y)*k;
 }
}
class AnimationSystem{
 select(g){
  const action=g.combat.swing>0?'attack':g.jump>0?'jump':g.combat.inv>0?'hurt':g.celebrate>0?'celebrate':g.interactTime>0?'interact':g.moving?(g.running?'run':'walk'):'idle';
  const fps=A.Sprites.animation[action]||5,dir=g.state.player.dir||'down',frames=A.Sprites.directions[dir];
  let name=frames[Math.floor(g.time*fps)%frames.length];
  if(action==='celebrate')name='happy';
  else if(action==='attack')name=dir==='left'?'attackLeft':'attack';
  else if(action==='jump')name='jump';
  return {action,fps,name};
 }
}
class Renderer{
 constructor(canvas,assets){
  this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.c.imageSmoothingEnabled=false;this.assets=assets;this.maps={};this.camera=new Camera();
  this.animation=new AnimationSystem();this.cinematics=new A.Cinematics(assets,this.c);this.resize();window.addEventListener('resize',()=>this.resize());
 }
 resize(){
  const small=window.matchMedia('(max-width: 720px)').matches;
  this.canvas.width=this.camera.width=small?320:480;this.canvas.height=this.camera.height=small?240:288;
  this.c.imageSmoothingEnabled=false;
 }
 ground(map){
  if(this.maps[map.id])return this.maps[map.id];
  return this.maps[map.id]=A.Art.surface(map.w*16,map.h*16,c=>{
   for(let y=0;y<map.h;y++)for(let x=0;x<map.w;x++){
    const k=map.kind(x,y),v=Math.floor(A.hash(x,y,6)*6);
    c.drawImage(A.Art.tile(k,map.theme,v),x*16,y*16);
    // Broken shoreline and trail edges keep the tile grid subtle.
    if(k==='grass'){
     const p=map.theme==='garden'?'#b08e9b':map.theme==='forest'?'#77816a':'#95957a';
     if(map.kind(x,y-1)==='path')for(let i=0;i<4;i++)A.Art.rect(c,x*16+i*4,y*16,3,1,p);
     if(map.kind(x-1,y)==='path')for(let i=0;i<4;i++)A.Art.rect(c,x*16,y*16+i*4,1,3,p);
    }
    if(k==='path'){
     const grass=A.Art.tile('grass',map.theme,v),ox=x*16,oy=y*16;
     for(let i=0;i<8;i++){
      const n=1+Math.floor(A.hash(x*8+i,y,9)*3);
      if(map.kind(x,y-1)==='grass')c.drawImage(grass,i*2,0,2,n,ox+i*2,oy,2,n);
      if(map.kind(x,y+1)==='grass')c.drawImage(grass,i*2,16-n,2,n,ox+i*2,oy+16-n,2,n);
      if(map.kind(x-1,y)==='grass')c.drawImage(grass,0,i*2,n,2,ox,oy+i*2,n,2);
      if(map.kind(x+1,y)==='grass')c.drawImage(grass,16-n,i*2,n,2,ox+16-n,oy+i*2,n,2);
     }
    }
   }
  });
 }
 player(g,x,y){
  const c=this.c,p=g.state.player,t=g.time,dir=p.dir||'down',moving=g.moving;
  const {action,fps,name}=this.animation.select(g);
  this.assets.frame=t*fps;
  const bob=moving?Math.round(Math.abs(Math.sin(t*fps*Math.PI))*1.6):Math.round(Math.sin(t*2)*.7);
  const leap=g.jump>0?Math.sin((1-g.jump/.55)*Math.PI)*13:0;
  A.Art.ellipse(c,x,y-1,9,3,'#30283988');
  if(g.combat.inv>0&&Math.floor(t*12)%2===0)c.globalAlpha=.55;
  if(!this.assets.draw(c,name,x-16,y-42-bob-leap,32,43)){
   const spr=A.Art.prop('sage');c.drawImage(spr,x-12,y-28);
  }
  c.globalAlpha=1;
  if(g.combat.swing>0){
   c.strokeStyle='#f3b1f0';c.lineWidth=2;c.beginPath();
   const a={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[dir];
   c.arc(x,y-12,23,a-.8,a+.8);c.stroke();
  }
 }
 draw(g){
  if(g.mode==='ceremony'||g.mode==='farewell'){this.cinematics.draw(g);return;}
  const c=this.c,cam=this.camera,x=Math.round(cam.x),y=Math.round(cam.y),map=g.map;
  const w=cam.width,h=cam.height;
  c.fillStyle='#21172b';c.fillRect(0,0,w,h);c.save();c.translate(-x,-y);
  c.drawImage(this.ground(map),0,0);
  let list=map.objects.filter(o=>o.x>x-90&&o.x<x+w+90&&o.y>y-15&&o.y<y+h+77&&!o.enemy).map(o=>({y:o.y,o}));
  for(const e of g.combat.enemies)if(e.x>x-30&&e.x<x+w+30&&e.y>y&&e.y<y+h+42)list.push({y:e.y,e});
  const p=g.state.player;list.push({y:p.y,player:true});list.sort((a,b)=>a.y-b.y);
  for(const z of list){
   if(z.player){this.player(g,Math.round(p.x),Math.round(p.y));continue;}
   if(z.e){
    const e=z.e,im=A.Art.prop(e.o.type),bob=Math.round(Math.sin(g.time*4+e.x)*2),scale=e.o.type==='keeper'?1.5:1;
    if(e.windup>0){c.strokeStyle='#f4a0b5';c.lineWidth=2;c.beginPath();c.ellipse(e.x,e.y-2,30,12,0,0,Math.PI*2);c.stroke();}
    c.drawImage(im,Math.round(e.x-12*scale),Math.round(e.y-30*scale+bob),Math.round(24*scale),Math.round(30*scale));
    if(e.hp<e.max||e.o.type==='keeper'){c.fillStyle='#39283d';c.fillRect(e.x-12,e.y-34*scale,24,3);c.fillStyle='#f08fb4';c.fillRect(e.x-11,e.y-34*scale+1,22*e.hp/e.max,1);}
    continue;
   }
   const o=z.o;let v=o.v;
   if(o.type==='groom'){
    if(g.state.flags.decision==='no')continue;
    A.Art.ellipse(c,o.x,o.y-1,9,3,'#30283988');
    this.assets.draw(c,'groomFront',o.x-16,o.y-42,32,43);
    if(!g.state.flags.decision){A.Art.rect(c,o.x-1,o.y-48,3,6,'#f8d3a1');A.Art.rect(c,o.x-3,o.y-46,7,2,'#f8d3a1');}
    continue;
   }
   if(o.type==='chest')v=g.state.flags['chest:'+g.state.map+':'+o.x]?1:0;
   const im=A.Art.prop(o.type,v);
   c.drawImage(im,Math.round(o.x-im.width/2),Math.round(o.y-im.height+3));
   if((o.key&&o.key.startsWith('echo')&&!g.state.flags[o.key])||(o.npc&&o.type==='sage'&&!g.state.flags.stage)||o.type==='portal'){
    const by=o.y-im.height-4+Math.round(Math.sin(g.time*3+o.x)*2);
    A.Art.rect(c,o.x-1,by-3,3,7,'#f8d3a1');A.Art.rect(c,o.x-3,by-1,7,3,'#f8d3a1');
   }
  }
  // Fireflies are deterministic and bounded to the visible region.
  for(let i=0;i<26;i++){
   const px=x+((i*83+Math.sin(g.time*.6+i)*14+600)%w),py=y+((i*47+Math.cos(g.time*.8+i)*9+360)%h);
   if(Math.sin(g.time*2+i*4)>.15){c.fillStyle=map.id==='garden'?'#f2b6e8':'#f5d298';c.fillRect(Math.round(px),Math.round(py),2,2);}
  }
  for(const a of g.fx){c.globalAlpha=Math.max(0,a.life/.65);c.fillStyle=a.color;c.fillRect(Math.round(a.x),Math.round(a.y),2,2);}c.globalAlpha=1;
  if(g.mode==='play'){
   const o=g.near();if(o){const key=g.input.keys.interact[0],text=window.matchMedia('(pointer: coarse)').matches?'INTERAGIR':key==='Space'?'ESPAÇO':key.replace('Key','').toUpperCase();c.font='bold 8px monospace';const w=c.measureText(text).width+8;const bx=Math.round(o.x-w/2),by=Math.round(o.y-(o.type==='portal'?34:35));c.fillStyle='#30213a';c.fillRect(bx,by,w,12);c.fillStyle='#f3c7e2';c.fillText(text,bx+4,by+9);}
  }
  c.restore();
 }
 portrait(canvas){
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.fillStyle='#62415b';c.fillRect(0,0,64,64);
  if(this.assets.images.portrait)c.drawImage(this.assets.images.portrait,13,0,87,98,0,0,64,72);
 }
}
A.Assets=Assets;A.Camera=Camera;A.AnimationSystem=AnimationSystem;A.Renderer=Renderer;
})(window.Adv);
