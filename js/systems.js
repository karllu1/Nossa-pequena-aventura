(function(A){
'use strict';
class SaveSystem{
 constructor(){this.key='bia-aventura-v1';}
 read(){try{const s=JSON.parse(localStorage.getItem(this.key));return s&&s.version===1&&A.MapDefs[s.map]&&s.player&&s.flags&&s.items?s:null;}catch(e){return null;}}
 write(s){try{localStorage.setItem(this.key,JSON.stringify(s));return true;}catch(e){return false;}}
}
class AudioManager{
 constructor(){this.ctx=null;this.enabled=false;this.volume=.35;this.next=0;this.step=0;}
 unlock(){try{if(!this.ctx)this.ctx=new (window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});}catch(e){}}
 tone(freq,duration=.12,type='sine',gain=.1,delay=0){
  if(!this.enabled||!this.ctx||this.ctx.state!=='running')return;
  const t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();
  o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,gain*this.volume),t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g);g.connect(this.ctx.destination);o.start(t);o.stop(t+duration+.02);o.onended=()=>{o.disconnect();g.disconnect();};
 }
 effect(name){
  const notes={ui:[440],talk:[523,659],pickup:[659,880,1047],hit:[196,147],attack:[330,220],step:[130],level:[523,659,784,1047]};
  (notes[name]||notes.ui).forEach((n,i)=>this.tone(n,name==='step'?.045:.14,name==='hit'?'triangle':'sine',name==='step'?.035:.13,i*.075));
 }
 update(active){
  if(!active||!this.enabled||!this.ctx)return;
  const t=this.ctx.currentTime;if(t<this.next)return;
  const chords=[[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]];
  const ch=chords[Math.floor(this.step/4)%4],n=ch[this.step%4%3];
  this.tone(n,.8,'sine',.055);if(this.step%4===0)this.tone(ch[0]/2,1.5,'triangle',.045);
  this.step++;this.next=t+.55;
 }
}
class InventorySystem{
 constructor(game){this.g=game;}
 add(id,n=1){const s=this.g.state;if(!A.Items[id])return;s.items[id]=(s.items[id]||0)+n;this.g.audio.effect('pickup');}
 use(id){
  const s=this.g.state,p=s.player,item=A.Items[id];if(!item||!s.items[id])return false;
  if(item.effect==='equip'){p.equipped=id;this.g.toast('Laço equipado.');return true;}
  if(item.effect==='heal'&&p.hp<p.maxHp){p.hp=Math.min(p.maxHp,p.hp+40);}
  else if(item.effect==='energy'&&p.energy<p.maxEnergy){p.energy=Math.min(p.maxEnergy,p.energy+40);}
  else {this.g.toast('Este item não pode ser usado agora.');return false;}
  s.items[id]--;this.g.audio.effect('pickup');return true;
 }
}
class LevelSystem{
 constructor(g){this.g=g;}
 reward(xp,coins){
  const p=this.g.state.player;p.xp+=xp;p.coins+=coins;
  while(p.xp>=p.level*60){p.xp-=p.level*60;p.level++;p.maxHp+=12;p.maxEnergy+=5;p.attack+=2;p.hp=p.maxHp;p.energy=p.maxEnergy;this.g.audio.effect('level');this.g.toast('Novo nível: '+p.level+'!');}
 }
}
class QuestSystem{
 constructor(g){this.g=g;}
 get f(){return this.g.state.flags;}
 get count(){return ['echo1','echo2','echo3'].filter(k=>this.f[k]).length;}
 get chapter(){return ['Prólogo · A vila desperta','Capítulo I · Vozes da floresta','Capítulo II · O guardião','Capítulo III · A promessa','Capítulo IV · O reencontro','Epílogo · Nossa aventura'][this.f.stage||0];}
 get objective(){
  switch(this.f.stage||0){
   case 0:return 'Converse com Dona Íris na praça da vila.';
   case 1:return 'Encontre as três pétalas de eco na floresta. '+this.count+' / 3';
   case 2:return 'Enfrente o guardião de espinhos e atravesse o portal ao leste.';
   case 3:return 'Atravesse o jardim e toque o arco da promessa.';
   case 4:return 'Siga pela clareira e encontre a pessoa que espera por Bia.';
   case 5:return 'A história chegou ao seu desfecho.';
   default:return 'A aventura de vocês continua. ❤️';
  }
 }
 interact(o){
  const g=this.g,s=g.state,f=this.f;
  if(o.type==='sage'){
   if(!f.stage)g.say('Dona Íris','Você acordou bem na hora, menina. A floresta guardou a última pista de quem você procura. Leve esta chave de coragem e siga até o arco a leste.',[
    ['Vou procurar essa pessoa.',()=>{f.stage=1;g.inventory.add('potion');g.level.reward(15,8);g.toast('Missão iniciada · Vozes da floresta');g.save();}],
    ['Por que eu?',()=>g.say('Dona Íris','Porque há caminhos que só reconhecem os passos de quem ama. Quando estiver pronta, volte até mim.')]
   ]);
   else g.say('Dona Íris','O caminho a leste está aberto para você. Vá com calma, Bia. Até as estrelas precisam de tempo para aparecer.');
   return true;
  }
  if(o.type==='gardener'){
   if(f.sideDone)g.say('Lume','Aquele pingente já está pendurado na minha janela. Ficou lindo ali!');
   else if(s.items.gift){g.say('Lume','Esse é o pingente que perdi! Você pode me devolver? Fiz para lembrar do primeiro jardim que cuidei.',[
    ['Devolver o pingente',()=>{s.items.gift--;f.sideDone=true;g.level.reward(25,12);g.inventory.add('ribbon');g.toast('Recompensa · Laço de aurora');g.save();}],
    ['Ainda vou guardar',()=>{}]
   ]);}
   else g.say('Lume','Meu pingente de papel sumiu perto da praça. Acho que ficou num dos baús. Se encontrar, traga para mim?',[['Vou procurar',()=>{f.side=true;g.save();}],['Talvez depois',()=>{}]]);
   return true;
  }
  if(o.type==='guide'){g.say('Nina','As flores daqui repetem vozes antigas. Procure três clareiras e toque nas flores brilhantes. O guardião do arco só descansa quando ouvir todas as notas.');return true;}
  if(o.type==='groom'){
   if(!f.decision)g.proposal();
   return true;
  }
  if(o.key&&o.key.startsWith('echo')){
   if(f[o.key])g.toast('Esta flor já foi recolhida.');
   else if(!f.stage)g.toast('Converse primeiro com Dona Íris.');
   else {f[o.key]=true;g.inventory.add('petal');g.level.reward(10,4);
    if(this.count===3&&f.stage<2){f.stage=2;g.say('As três notas',A.Echoes[o.key]+' As pétalas cantam juntas. O guardião abre os olhos junto ao arco.');}
    else g.say('Pétala de eco · '+this.count+'/3',A.Echoes[o.key]);
    g.save();}
   return true;
  }
  if(o.type==='chest'){
   const key='chest:'+s.map+':'+o.x;
   if(f[key])g.toast('O baú está vazio.');
   else {f[key]=true;if(s.map==='village')g.inventory.add('gift');else {g.inventory.add('ribbon');g.inventory.add('tonic');}g.level.reward(5,7);g.toast('Baú aberto · itens e moedas');g.save();}
   return true;
  }
  if(o.type==='portal'){
   if(s.map==='village'){
    if(!f.stage)g.say('Arco da vila','O arco está adormecido. Dona Íris talvez saiba como despertá-lo.');
    else g.changeMap('forest',[5,19]);
   }else if(s.map==='forest'){
    if(o.key==='return')g.changeMap('village',[44,19]);
    else if(this.count<3||!f['dead:forest:keeper'])g.say('Arco dos sussurros','O arco espera pelas três pétalas e pelo silêncio do guardião. Reúna as notas da floresta e vença o guardião junto ao portal.');
    else {f.stage=Math.max(f.stage||0,3);g.changeMap('garden',[5,16]);}
   }else if(s.map==='reunion')g.changeMap('garden',[33,16]);
   else if(o.key==='return')g.changeMap('forest',[50,19]);
   else if(f.stage>=3)g.promise();
   return true;
  }
  return false;
 }
}
class CombatSystem{
 constructor(g){this.g=g;this.enemies=[];this.cool=0;this.swing=0;this.inv=0;}
 load(){
  const g=this.g;this.enemies=g.map.objects.filter(o=>o.enemy&&!g.state.flags[this.key(o)]).map(o=>({o,x:o.x,y:o.y,hp:this.max(o),max:this.max(o),cd:0,windup:0,homeX:o.x,homeY:o.y}));
 }
 key(o){return 'dead:'+this.g.state.map+':'+o.type;}
 max(o){return o.type==='keeper'?110:o.type==='thorn'?42:30;}
 attack(){
  const g=this.g,p=g.state.player;if(this.cool>0||p.energy<8)return;
  p.energy-=8;this.cool=.38;this.swing=.22;g.audio.effect('attack');g.pulse='attack';
  const dir=g.dirVector();
  for(const e of this.enemies){
   if(e.o.type==='keeper'&&g.quests.count<3)continue;
   const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);
   if(e.hp>0&&d<34&&(d<12||(dx*dir[0]+dy*dir[1])/d>-.25)){
    e.hp-=p.attack+(p.equipped==='ribbon'?4:0);g.particles(e.x,e.y-12,'#f3a6d2');
    if(e.hp<=0){g.state.flags[this.key(e.o)]=true;g.level.reward(e.o.type==='keeper'?50:15,e.o.type==='keeper'?25:5);g.toast(e.o.type==='keeper'?'Guardião vencido!':'Criatura acalmada.');g.save();}
   }
  }
  this.enemies=this.enemies.filter(e=>e.hp>0);
 }
 update(dt){
  this.cool=Math.max(0,this.cool-dt);this.swing=Math.max(0,this.swing-dt);this.inv=Math.max(0,this.inv-dt);
  const g=this.g,p=g.state.player;
  for(const e of this.enemies){
   if(e.o.type==='keeper'&&g.quests.count<3)continue;
   e.cd=Math.max(0,e.cd-dt);
   let dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);
   if(e.o.type==='keeper'){
    if(e.windup>0){
     e.windup-=dt;
     if(e.windup<=0){
      e.cd=1.5;
      if(d<32&&this.inv<=0&&g.jump<=0){
       p.hp=Math.max(0,p.hp-14);this.inv=1.1;g.audio.effect('hit');g.particles(p.x,p.y-10,'#ff8faa');
       if(!p.hp){g.defeat();break;}
      }
     }
     continue;
    }
    if(d<30&&e.cd<=0){e.windup=.65;continue;}
   }
   const aggro=e.o.type==='mote'?48:e.o.type==='thorn'?66:78;
   if(d<aggro&&d>12){
    const speed=e.o.type==='mote'?25:e.o.type==='thorn'?(d<38?58:30):29;
    let nx=e.x+dx/d*speed*dt,ny=e.y+dy/d*speed*dt;
    if(!g.world.blocked(g.map,nx,e.y))e.x=nx;
    if(!g.world.blocked(g.map,e.x,ny))e.y=ny;
   }else if(d>aggro+10){
    dx=e.homeX-e.x;dy=e.homeY-e.y;d=Math.hypot(dx,dy);
    if(d>1){e.x+=dx/d*15*dt;e.y+=dy/d*15*dt;}
   }
   if(e.o.type!=='keeper'&&Math.hypot(p.x-e.x,p.y-e.y)<17&&e.cd<=0&&this.inv<=0&&g.jump<=0){
    p.hp=Math.max(0,p.hp-(e.o.type==='keeper'?14:8));this.inv=1.1;e.cd=1.2;g.audio.effect('hit');g.particles(p.x,p.y-10,'#ff8faa');
    if(!p.hp){g.defeat();break;}
   }
  }
 }
}
A.SaveSystem=SaveSystem;A.AudioManager=AudioManager;A.InventorySystem=InventorySystem;A.LevelSystem=LevelSystem;A.QuestSystem=QuestSystem;A.CombatSystem=CombatSystem;
})(window.Adv);
