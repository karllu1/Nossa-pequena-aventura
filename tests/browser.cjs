const {spawn}=require('node:child_process');
const fs=require('node:fs');const os=require('node:os');const path=require('node:path');const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'bia-test-'));
const exe=process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const browser=spawn(exe,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws,id=0;const pending=new Map(),errors=[];
function send(method,params={}){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});}
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text+' '+(r.exceptionDetails.exception?.description||''));return r.result.value;}
function check(v,msg){if(!v)throw Error(msg);console.log('OK',msg);}
async function key(code,down){await send('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,key:code==='Space'?' ':code.startsWith('Key')?code.slice(3).toLowerCase():code});}
async function press(code){await key(code,true);await sleep(45);await key(code,false);await sleep(55);}
async function screenshot(name){const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(root,'tests',name+'.png'),Buffer.from(r.data,'base64'));}
(async()=>{
 try{
  let port;for(let i=0;i<100;i++){try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];break;}catch{}await sleep(100);}
  if(!port)throw Error('Edge não iniciou');
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p.reject(Error(m.error.message));else p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);else if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errors.push(m.params.entry);};
  await send('Runtime.enable');await send('Page.enable');await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1365,height:900,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:pathToFileURL(path.join(root,'index.html')).href});
  for(let i=0;i<100;i++){if(await evaluate('!!(window.game && game.assets.images.portrait && game.last)'))break;await sleep(100);}
  check(await evaluate('!!(window.game && game.assets.images.portrait && game.last)'),'inicialização e sprites');
  check(await evaluate("Object.keys(Adv.Sprites.files).every(i=>!!game.assets.images[Adv.Sprites.files[i]])"),'todos os recursos carregados');
  const reach=()=>{
   const targets={village:['sage','gardener','chest','portal'],forest:['echo1','echo2','echo3','keeper','portal'],garden:['portal'],reunion:['groom','altar']};
   for(const [id,labels] of Object.entries(targets)){
    const m=game.world.get(id),sp=m.spawn,step=8,queue=[[(sp[0]+.5)*16,(sp[1]+.5)*16]],seen=new Set(),points=[];
    for(let i=0;i<queue.length;i++){
     const [x,y]=queue[i],k=x+','+y;if(seen.has(k)||game.world.blocked(m,x,y))continue;
     seen.add(k);points.push([x,y]);for(const [dx,dy] of [[step,0],[-step,0],[0,step],[0,-step]])queue.push([x+dx,y+dy]);
    }
    for(const label of labels){
     const o=m.objects.find(o=>o.key===label||o.type===label&&o.key!=='return');
     if(!o||!points.some(([x,y])=>Math.hypot(x-o.x,y-o.y)<23))return id+':'+label;
    }
   }
   return true;
  };
  const reachable=await evaluate('('+reach.toString()+')()');check(reachable===true,'caminhos acessíveis '+reachable);
  await screenshot('menu');
  await evaluate("document.getElementById('new').click()");
  check(await evaluate("game.mode==='dialog'"),'introdução');
  await evaluate("Array.from(document.querySelectorAll('#dialog button')).find(b=>b.textContent==='Pular introdução').click()");
  check(await evaluate("game.mode==='play'"),'início jogável');
  for(const [code,axis,sign] of [['KeyD','x',1],['KeyA','x',-1],['KeyW','y',-1],['KeyS','y',1]]){
   const before=await evaluate('game.state.player.'+axis);await key(code,true);await sleep(220);await key(code,false);
   const after=await evaluate('game.state.player.'+axis);check((after-before)*sign>2,'movimento '+code);
  }
  check(await evaluate("game.world.blocked(game.map,8,8)"),'colisão com água');
  await evaluate("game.state.player.x=24.5*16;game.state.player.y=17.5*16;game.interact()");
  check(await evaluate("game.mode==='dialog'"),'interação NPC');
  await evaluate("document.querySelector('#dialog button').click()");
  check(await evaluate("game.state.flags.stage===1"),'missão principal aceita');
  await evaluate("(()=>{const o=game.map.objects.find(o=>o.type==='chest');game.state.player.x=o.x-14;game.state.player.y=o.y;game.interact();})()");
  check(await evaluate("game.state.items.gift===1"),'baú e coleta');
  await evaluate("(()=>{const o=game.map.objects.find(o=>o.type==='gardener');game.state.player.x=o.x-14;game.state.player.y=o.y;game.interact();document.querySelector('#dialog button').click();})()");
  check(await evaluate("game.state.flags.sideDone && game.inventory.use('ribbon') && game.state.player.equipped==='ribbon'"),'missão secundária e equipamento');
  await evaluate("game.state.player.x=46.5*16;game.state.player.y=18.5*16;game.interact()");
  check(await evaluate("game.state.map==='forest'"),'transição para floresta');
  await evaluate("document.querySelector('#dialog button').click()");
  await evaluate("(()=>{const e=game.combat.enemies[0],p=game.state.player;p.x=e.x;p.y=e.y;p.hp=1;game.combat.inv=0;e.cd=0;game.combat.update(.02);})()");
  check(await evaluate("game.mode==='defeat'"),'dano e derrota');
  await evaluate("document.querySelector('#panel button').click()");
  check(await evaluate("game.mode==='play' && game.state.player.hp===game.state.player.maxHp"),'reaparecimento');
  for(const k of ['echo1','echo2','echo3']){
   await evaluate("game.close()");
   await evaluate("(()=>{const o=game.map.objects.find(o=>o.key==='"+k+"');game.state.player.x=o.x;game.state.player.y=o.y;game.interact();})()");
  }
  check(await evaluate("game.quests.count===3 && game.state.flags.stage===2"),'coleta e avanço de capítulo');
  await evaluate("game.close();const e=game.combat.enemies.find(e=>e.o.type==='keeper');game.state.player.x=e.x-12;game.state.player.y=e.y;game.state.player.dir='right';for(let i=0;i<20;i++){game.combat.cool=0;game.state.player.energy=60;game.combat.attack();}");
  check(await evaluate("game.state.flags['dead:forest:keeper']"),'combate e recompensa do guardião');
  await evaluate("game.state.player.x=52.5*16;game.state.player.y=18.5*16;game.interact()");
  check(await evaluate("game.state.map==='garden' && game.state.flags.stage===3"),'transição para jardim');
  await evaluate("document.querySelector('#dialog button').click()");
  await evaluate("game.state.player.x=35.5*16;game.state.player.y=15.5*16;game.interact()");
  check(await evaluate("game.state.flags.stage===4 && game.mode==='dialog'"),'final da história');
  await evaluate("document.querySelector('#dialog button').click()");
  check(await evaluate("game.state.map==='reunion'"),'clareira do reencontro');
  await evaluate("(()=>{const o=game.map.objects.find(o=>o.type==='groom');game.state.player.x=o.x-15;game.state.player.y=o.y;game.interact();document.querySelector('#dialog button').click();})()");
  check(await evaluate("game.mode==='dialog' && document.querySelectorAll('#dialog button').length===2"),'pedido de casamento');
  await evaluate("window.checkpoint=JSON.parse(JSON.stringify(game.state));document.querySelectorAll('#dialog button')[1].click()");
  check(await evaluate("game.mode==='farewell' && game.state.flags.decision==='no'"),'desfecho de recusa');
  await sleep(3500);await screenshot('farewell');
  await evaluate("game.menuMode();game.restore()");
  check(await evaluate("game.mode==='farewell' && game.state.flags.decision==='no'"),'restauração da despedida');
  await evaluate("Array.from(document.querySelectorAll('#cinematic button')).find(b=>b.textContent==='Explorar a clareira').click()");
  check(await evaluate("game.mode==='play' && !game.near()"),'clareira após despedida');
  await evaluate("game.state=checkpoint;game.map=game.world.get('reunion');game.combat.load();game.close();game.interact();document.querySelector('#dialog button').click();document.querySelectorAll('#dialog button')[0].click()");
  check(await evaluate("game.mode==='ceremony' && game.state.flags.decision==='yes'"),'casamento');
  await sleep(900);await screenshot('ceremony');
  await evaluate("Array.from(document.querySelectorAll('#cinematic button')).find(b=>b.textContent==='Ler os votos').click()");
  check(await evaluate("document.querySelector('#cinematic .scene-text').textContent.includes(Adv.Personal.memories[0])"),'votos personalizados');
  await evaluate("game.close();game.state.player.hp=30;game.inventory.use('potion');game.save(false)");
  check(await evaluate("game.state.player.hp===70"),'uso de poção');
  await send('Page.reload');await sleep(700);
  await evaluate("document.getElementById('continue').click()");
  check(await evaluate("game.state.map==='reunion' && game.state.flags.stage===5 && game.state.flags.decision==='yes' && game.state.player.hp===70 && game.mode==='ceremony'"),'restauração LocalStorage');
  await evaluate("game.close();game.panel('inventory')");check(await evaluate("!document.getElementById('panel').classList.contains('hidden')"),'inventário');
  await evaluate("game.close();game.panel('map')");check(await evaluate("!!document.getElementById('minimap')"),'mapa');
  await evaluate("game.close();game.resetState();game.close()");
  await sleep(150);await screenshot('game');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});await sleep(200);
  const rect=await evaluate("(()=>{const r=document.getElementById('stick').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width}})()");
  const x=await evaluate('game.state.player.x');
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+rect.w*.3,y:rect.y}]});await sleep(250);
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(80);
  check((await evaluate('game.state.player.x'))>x+2,'joystick de toque');
  await screenshot('mobile');
  check(errors.length===0,'console sem erros '+JSON.stringify(errors));
 }finally{if(ws)ws.close();browser.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
