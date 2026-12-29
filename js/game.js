(function(A){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
class Game{
 constructor(){
  this.world=new A.World();this.assets=new A.Assets();this.renderer=new A.Renderer($('world'),this.assets);
  this.input=new A.Input();this.audio=new A.AudioManager();this.storage=new A.SaveSystem();
  this.inventory=new A.InventorySystem(this);this.level=new A.LevelSystem(this);this.quests=new A.QuestSystem(this);this.combat=new A.CombatSystem(this);
  this.mode='menu';this.time=0;this.jump=0;this.celebrate=0;this.fx=[];this.moving=false;this.running=false;this.saveClock=0;this.uiClock=0;this.stepClock=0;this.last=0;this.acc=0;
  this.resetState();this.bind();
 }
 resetState(){
  this.state={version:1,map:'village',player:{x:22.5*16,y:19.5*16,dir:'down',hp:100,maxHp:100,energy:60,maxEnergy:60,level:1,xp:0,coins:0,attack:12,equipped:null},items:{potion:2,tonic:1},flags:{}};
  this.map=this.world.get('village');this.combat.load();this.combat.inv=0;this.combat.cool=0;this.fx=[];this.renderer.camera.follow(this.state.player,this.map,0,true);
 }
 async start(){
  await this.assets.load();this.renderer.portrait($('portrait'));this.refresh();this.updateMenu();requestAnimationFrame(t=>this.frame(t));
 }
 bind(){
  $('new').onclick=()=>{
   if(this.storage.read())this.say('Nova aventura','Começar de novo substituirá o progresso salvo.',[['Começar',()=>this.newGame()],['Cancelar',()=>this.menuMode()]]);
   else this.newGame();
  };
  $('continue').onclick=()=>this.restore();
  $('sound').onclick=()=>{this.audio.unlock();this.audio.enabled=!this.audio.enabled;this.audio.next=0;this.soundLabel();this.savePrefs();this.audio.effect('ui');};
  for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>{if(this.mode==='play')this.panel(b.dataset.panel);};
  this.input.bindTouch();
  window.addEventListener('beforeunload',()=>{if(this.mode!=='menu')this.save(false);});
  document.addEventListener('visibilitychange',()=>{this.last=0;if(document.hidden&&this.mode!=='menu')this.save(false);});
  try{const prefs=JSON.parse(localStorage.getItem('bia-prefs'));if(prefs){this.audio.enabled=!!prefs.enabled;this.audio.volume=Math.max(0,Math.min(1,Number(prefs.volume)||0));}}catch(e){}
  this.soundLabel();
 }
 soundLabel(){$('sound').innerHTML=this.audio.enabled?'♫ <span>Áudio ligado</span>':'♪ <span>Áudio desligado</span>';$('sound').setAttribute('aria-pressed',String(this.audio.enabled));}
 savePrefs(){try{localStorage.setItem('bia-prefs',JSON.stringify({enabled:this.audio.enabled,volume:this.audio.volume}));}catch(e){}}
 updateMenu(){ $('continue').disabled=!this.storage.read(); }
 menuMode(){this.mode='menu';$('menu').classList.remove('hidden');$('dialog').classList.add('hidden');$('panel').classList.add('hidden');$('cinematic').classList.add('hidden');this.refresh();this.updateMenu();}
 newGame(){
  this.audio.unlock();this.resetState();this.close();this.save(false);
  this.intro(0);
 }
 intro(i){
  const lines=[
   ['Prólogo · O despertar','Bia abre os olhos sob um céu cor de ameixa. A vila respira devagar, como se esperasse por ela.'],
   ['Uma ausência','Ao procurar a mão que sempre quis segurar, encontra apenas uma pequena fita. Alguém muito especial desapareceu neste mundo.'],
   ['O primeiro passo','Uma voz vem da praça: “Dona Íris sabe ouvir os caminhos.” É hora de descobrir para onde a história leva.']
  ];
  if(i>=lines.length){this.close();this.save(false);return;}
  this.say(lines[i][0],lines[i][1],[[i===2?'Explorar a vila':'Avançar',()=>this.intro(i+1)],['Pular introdução',()=>{this.close();this.save(false);}]]);
 }
 restore(){
  const s=this.storage.read();if(!s){this.toast('Nenhum jogo salvo.');return;}
  this.audio.unlock();this.resetState();
  const base=this.state.player,p=s.player;
  this.state={version:1,map:s.map,player:{...base,...p},items:{...s.items},flags:{...s.flags}};
  this.map=this.world.get(s.map);
  const q=this.state.player;
  if(!Number.isFinite(q.x)||!Number.isFinite(q.y)||this.world.blocked(this.map,q.x,q.y)){const sp=A.MapDefs[s.map].spawn;q.x=(sp[0]+.5)*16;q.y=(sp[1]+.5)*16;}
  this.combat.load();this.renderer.camera.follow(q,this.map,0,true);this.close();this.toast('Aventura restaurada.');
  if(this.state.flags.decision&&this.state.map==='reunion')this.showEnding();
 }
 save(notify=true){
  const ok=this.storage.write(this.state);if(notify)this.toast(ok?'Progresso salvo.':'Não foi possível salvar neste navegador.');return ok;
 }
 changeMap(id,entry){
  this.state.map=id;this.map=this.world.get(id);const p=this.state.player;p.x=(entry[0]+.5)*16;p.y=(entry[1]+.5)*16;p.dir='right';
  this.combat.load();this.combat.inv=1;this.renderer.camera.follow(p,this.map,0,true);this.fx=[];this.close();this.save(false);this.toast(this.map.name);
  if(id==='forest'&&!this.state.flags.forestIntro){this.state.flags.forestIntro=true;this.say('A floresta desperta','Entre os galhos, três luzes pulsam como pequenas lanternas. Bia ouve uma voz familiar em cada uma delas.');}
  if(id==='garden'&&!this.state.flags.gardenIntro){this.state.flags.gardenIntro=true;this.say('Jardim das Promessas','O ar fica mais quente. Ao longe, um arco de flores guarda a última página desta história.');}
 }
 showLayer(id,title,body,actions){
  const el=$(id);el.innerHTML='<div class="dialog-box"><div class="eyebrow">NOSSA PEQUENA AVENTURA</div><h2>'+esc(title)+'</h2>'+body+'<div class="dialog-actions"></div></div>';
  const row=el.querySelector('.dialog-actions');
  for(const [label,fn] of actions){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{this.audio.effect('ui');this.close();if(fn)fn();this.refresh();};row.appendChild(b);}
  $('menu').classList.add('hidden');el.classList.remove('hidden');$(id==='dialog'?'panel':'dialog').classList.add('hidden');
  const first=row.querySelector('button');if(first)first.focus({preventScroll:true});
 }
 say(title,text,choices=[['Continuar',()=>{}]]){
  const portrait=title===A.Personal.partnerName?'<img class="speaker-portrait" src="assets/characters/groomPortrait.png" alt="">':'';
  this.mode='dialog';this.showLayer('dialog',title,portrait+'<p>'+esc(text)+'</p>',choices);
 }
 close(){
  this.mode='play';$('dialog').classList.add('hidden');$('panel').classList.add('hidden');$('menu').classList.add('hidden');$('cinematic').classList.add('hidden');this.input.clear();this.refresh();
 }
 panel(kind){
  if(this.mode!=='play'&&this.mode!=='panel')return;
  this.mode='panel';let title='',body='',actions=[['Voltar',()=>{}]];
  if(kind==='inventory'){
   title='Bolsa de Bia';
   body=Object.entries(this.state.items).filter(([id,n])=>n>0&&A.Items[id]).map(([id,n])=>{
    const it=A.Items[id],usable=['heal','energy','equip'].includes(it.effect);
    return '<div class="item-row"><span class="item-icon">'+esc(it.icon)+'</span><div><b>'+esc(it.name)+' × '+n+'</b><small>'+esc(it.category)+' · '+esc(it.description)+'</small></div>'+(usable?'<button class="use-item" data-id="'+id+'">'+(it.effect==='equip'?(this.state.player.equipped===id?'Equipado':'Equipar'):'Usar')+'</button>':'')+'</div>';
   }).join('')||'<p>A bolsa está vazia.</p>';
  }else if(kind==='quests'){
   title='Diário de missões';body='<p><b>'+esc(this.quests.chapter)+'</b><br>'+esc(this.quests.objective)+'</p><p><b>O pingente de Lume</b><br>'+(this.state.flags.sideDone?'Concluída · Recompensa recebida.':this.state.flags.side?'Procure o pingente perto da praça.':'Converse com Lume na praça para saber mais.')+'</p>';
  }else if(kind==='map'){
   title=this.map.name;body='<canvas id="minimap" width="360" height="220" style="width:100%;image-rendering:pixelated;border-radius:8px"></canvas><p>● Bia &nbsp; ◆ Portal</p>';
  }else if(kind==='settings'){
   title='Configurações';body='<p>Volume <input id="volume" type="range" min="0" max="100" value="'+Math.round(this.audio.volume*100)+'"></p><p>Teclas de ação</p>'+Object.keys(this.input.keys).map(k=>'<div class="item-row"><div>'+esc(({interact:'Interagir',action:'Ataque',jump:'Pular',inventory:'Bolsa',quests:'Missões',map:'Mapa',pause:'Pausa'})[k])+'</div><button class="remap" data-key="'+k+'">'+esc(this.input.keys[k][0])+'</button></div>').join('');
   actions=[['Pausa',()=>this.panel('pause')]];
  }else{
   title='Jogo pausado';body='<p>Respire um instante. Sua aventura está segura.</p>';
   actions=[['Retomar',()=>{}],['Salvar',()=>{this.save();this.panel('pause');}],['Configurações',()=>this.panel('settings')],['Menu inicial',()=>{this.save(false);this.menuMode();}]];
  }
  this.showLayer('panel',title,body,actions);
  if(kind==='map')this.drawMap();
  for(const b of $('panel').querySelectorAll('.use-item'))b.onclick=()=>{this.inventory.use(b.dataset.id);this.save(false);this.panel('inventory');this.refresh();};
  const volume=$('volume');if(volume)volume.oninput=()=>{this.audio.volume=Number(volume.value)/100;this.savePrefs();};
  for(const b of $('panel').querySelectorAll('.remap'))b.onclick=()=>{
   b.textContent='Pressione uma tecla';
   const capture=e=>{e.preventDefault();e.stopImmediatePropagation();this.input.keys[b.dataset.key]=[e.code];try{localStorage.setItem('bia-keys',JSON.stringify(this.input.keys));}catch(err){}this.input.clear();this.panel('settings');};
   window.addEventListener('keydown',capture,{capture:true,once:true});
  };
 }
 drawMap(){
  const c=$('minimap').getContext('2d'),m=this.map,sx=360/m.w,sy=220/m.h;
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){c.fillStyle=({grass:'#62775c',path:'#c7a58d',water:'#496f76'})[m.kind(x,y)];c.fillRect(x*sx,y*sy,Math.ceil(sx),Math.ceil(sy));}
  for(const o of m.objects.filter(o=>o.type==='portal'||o.npc)){c.fillStyle=o.type==='portal'?'#f4abdf':'#f7d391';c.fillRect(o.x/16*sx-2,o.y/16*sy-2,4,4);}
  const p=this.state.player;c.fillStyle='#fff';c.beginPath();c.arc(p.x/16*sx,p.y/16*sy,4,0,Math.PI*2);c.fill();
 }
 promise(){
  const f=this.state.flags;
  if(f.decision){this.showEnding();return;}
  f.stage=4;this.save(false);
  this.say('A promessa','O arco se abre em luz. Uma voz sussurra: “Mesmo depois de tantos caminhos, ainda há uma conversa esperando por você.”',[['Seguir para a clareira',()=>this.changeMap('reunion',[5,15])]]);
 }
 proposal(){
  this.say(A.Personal.partnerName,'“'+A.Personal.apology+'”',[['Continuar',()=>{
   this.say(A.Personal.partnerName,'“'+A.Personal.proposal+'”',[
    ['Sim, eu aceito.',()=>this.decide('yes')],
    ['Não.',()=>this.decide('no')]
   ]);
  }]]);
 }
 decide(answer){
  if(this.state.flags.decision)return;
  this.state.flags.decision=answer;this.state.flags.stage=5;this.save(false);this.showEnding();
 }
 showEnding(){
  this.close();const yes=this.state.flags.decision==='yes';
  this.mode=yes?'ceremony':'farewell';this.sceneStart=this.time;
  const box=$('cinematic');
  box.innerHTML='<div class="cinematic-caption"><div class="eyebrow">'+(yes?'CASAMENTO':'DESPEDIDA')+'</div><h2>'+esc(yes?A.Personal.weddingTitle:'A luz se despede')+'</h2><p class="scene-text">'+esc(yes?A.Personal.dedication:'Bia responde com sinceridade. A luz que mantinha seu amor neste mundo se apaga, e ele morre. A clareira fica em silêncio.')+'</p><div class="dialog-actions"></div></div>';
  const row=box.querySelector('.dialog-actions');
  if(yes){
   const b=document.createElement('button');b.textContent='Ler os votos';let showing=false;
   b.onclick=()=>{showing=!showing;box.querySelector('.scene-text').textContent=showing?[...A.Personal.memories,...A.Personal.importantDates].join(' '):A.Personal.dedication;b.textContent=showing?'Ocultar votos':'Ler os votos';};row.appendChild(b);
  }
  for(const [label,fn] of [['Menu inicial',()=>this.menuMode()],['Explorar a clareira',()=>{this.close();if(!yes){const p=this.state.player;p.x=5.5*16;p.y=15.5*16;this.renderer.camera.follow(p,this.map,0,true);}}]]){
   const b=document.createElement('button');b.textContent=label;b.onclick=fn;row.appendChild(b);
  }
  box.classList.remove('hidden');this.refresh();
 }
 defeat(){
  this.mode='defeat';this.showLayer('panel','Um novo começo','<p>Até as histórias mais bonitas precisam de uma pausa. Bia desperta no início desta região.</p>',[['Recomeçar aqui',()=>{
   const p=this.state.player,sp=A.MapDefs[this.state.map].spawn;p.x=(sp[0]+.5)*16;p.y=(sp[1]+.5)*16;p.hp=p.maxHp;p.energy=p.maxEnergy;this.combat.inv=2;this.renderer.camera.follow(p,this.map,0,true);this.close();this.save(false);
  }]]);
 }
 dirVector(){return ({up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]})[this.state.player.dir]||[0,1];}
 near(){
  const p=this.state.player;let best=null,d=26;
  for(const o of this.map.objects){
   if(o.type==='groom'&&this.state.flags.decision)continue;
   if(!(o.npc||o.type==='portal'||o.type==='chest'||o.key.startsWith('echo')))continue;
   const n=Math.hypot(o.x-p.x,o.y-p.y);if(n<d){best=o;d=n;}
  }
  return best;
 }
 interact(){
  const o=this.near();if(o){this.interactTime=.4;this.audio.effect('talk');this.quests.interact(o);}else this.toast('Nenhum objeto próximo.');
 }
 particles(x,y,color){for(let i=0;i<12;i++)this.fx.push({x,y,vx:(Math.random()-.5)*55,vy:-Math.random()*42,life:.65,color});}
 toast(text){const el=$('toast');el.textContent=text;el.classList.add('show');clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>el.classList.remove('show'),2300);}
 refresh(){
  const p=this.state.player;
  $('location').textContent=this.map.name;$('level').textContent='Nível '+p.level;$('hp-text').textContent=Math.ceil(p.hp)+' / '+p.maxHp;
  $('energy-text').textContent=Math.ceil(p.energy)+' / '+p.maxEnergy;$('hp-bar').style.width=(p.hp/p.maxHp*100)+'%';$('energy-bar').style.width=(p.energy/p.maxEnergy*100)+'%';
  $('coins').textContent=p.coins;$('xp').textContent=p.xp+' / '+p.level*60;
  $('chapter').textContent=this.mode==='menu'?'Prólogo':this.quests.chapter;
  $('objective').textContent=this.mode==='menu'?'Inicie a aventura para descobrir seu primeiro objetivo.':this.quests.objective;
  $('status').textContent=this.mode==='menu'?'Tela inicial':this.mode==='play'?'Em jornada':this.mode==='ceremony'?'Casamento':this.mode==='farewell'?'Despedida':'Pausado';
  $('stage').classList.toggle('cinema-active',this.mode==='ceremony'||this.mode==='farewell');
  $('touch').classList.toggle('hidden',this.mode!=='play');
  document.querySelectorAll('[data-panel]').forEach(b=>b.disabled=this.mode!=='play');
 }
 update(dt){
  this.time+=dt;
  if(this.mode!=='play'){if(this.mode==='ceremony'||this.mode==='farewell')this.audio.update(true);this.input.clear();return;}
  if(this.input.take('pause')){this.panel('pause');return;}
  for(const k of ['inventory','quests','map'])if(this.input.take(k)){this.panel(k);return;}
  if(this.input.take('interact')){this.interact();if(this.mode!=='play')return;}
  if(this.input.take('action'))this.combat.attack();
  if(this.input.take('jump')&&this.jump<=0&&this.state.player.energy>=5){this.jump=.55;this.state.player.energy-=5;}
  this.input.clear();
  const p=this.state.player,k=this.input;
  let dx=(k.down('KeyD','ArrowRight')?1:0)-(k.down('KeyA','ArrowLeft')?1:0)+k.axis[0];
  let dy=(k.down('KeyS','ArrowDown')?1:0)-(k.down('KeyW','ArrowUp')?1:0)+k.axis[1];
  const mag=Math.hypot(dx,dy);this.moving=mag>.08;this.running=k.down('ShiftLeft','ShiftRight')&&p.energy>1;
  if(this.moving){
   if(mag>1){dx/=mag;dy/=mag;}
   p.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
   const speed=this.running?A.Settings.run:A.Settings.walk;
   const nx=p.x+dx*speed*dt,ny=p.y+dy*speed*dt;
   if(!this.world.blocked(this.map,nx,p.y))p.x=nx;
   if(!this.world.blocked(this.map,p.x,ny))p.y=ny;
   this.stepClock+=dt;if(this.stepClock>.36){this.stepClock=0;this.audio.effect('step');}
  }
  p.energy=Math.max(0,Math.min(p.maxEnergy,p.energy+(this.moving&&this.running?-12:7)*dt));
  this.jump=Math.max(0,this.jump-dt);this.celebrate=Math.max(0,this.celebrate-dt);
  this.interactTime=Math.max(0,(this.interactTime||0)-dt);
  this.combat.update(dt);
  this.renderer.camera.follow(p,this.map,dt);
  for(const f of this.fx){f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=35*dt;}this.fx=this.fx.filter(f=>f.life>0);
  this.audio.update(true);
  this.saveClock+=dt;if(this.saveClock>12){this.saveClock=0;this.save(false);}
  this.uiClock+=dt;if(this.uiClock>.15){this.uiClock=0;this.refresh();}
 }
 frame(t){
  if(!this.last)this.last=t;
  const elapsed=Math.min(.05,Math.max(0,(t-this.last)/1000));
  if(elapsed>=1/A.Settings.maxFPS-.001||t-this.last>40){
   this.last=t;this.update(elapsed);this.renderer.draw(this);
  }
  requestAnimationFrame(n=>this.frame(n));
 }
}
A.Game=Game;
window.addEventListener('DOMContentLoaded',()=>{window.game=new Game();window.game.start().catch(e=>{console.error(e);document.getElementById('status').textContent='Falha ao iniciar o jogo.';});});
})(window.Adv);
