(function(A){
'use strict';
class Input{
 constructor(){
  this.held=new Set();this.edges=new Set();this.axis=[0,0];this.keys=JSON.parse(JSON.stringify(A.Settings.keys));
  try{const k=JSON.parse(localStorage.getItem('bia-keys'));if(k)for(const a of Object.keys(this.keys))if(Array.isArray(k[a])&&k[a].length)this.keys[a]=k[a];}catch(e){}
  window.addEventListener('keydown',e=>{
   if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&!['INPUT','BUTTON','SELECT'].includes(e.target.tagName))e.preventDefault();
   if(!this.held.has(e.code))this.edges.add(e.code);this.held.add(e.code);
  });
  window.addEventListener('keyup',e=>this.held.delete(e.code));
  window.addEventListener('blur',()=>{this.held.clear();this.edges.clear();this.axis=[0,0];});
 }
 down(...keys){return keys.some(k=>this.held.has(k));}
 take(action){const keys=this.keys[action]||[action];let yes=false;for(const k of keys)if(this.edges.delete(k))yes=true;return yes;}
 inject(action){this.edges.add((this.keys[action]||[action])[0]);}
 clear(){this.edges.clear();}
 bindTouch(){
  const stick=document.getElementById('stick'),knob=document.getElementById('knob');let pointer=null;
  const move=e=>{const b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,mag=Math.hypot(dx,dy),r=b.width*.34,k=mag>r?r/mag:1;
   this.axis=[dx*k/r,dy*k/r];knob.style.transform='translate('+dx*k+'px,'+dy*k+'px)';};
  stick.addEventListener('pointerdown',e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);move(e);});
  stick.addEventListener('pointermove',e=>{if(e.pointerId===pointer)move(e);});
  const stop=e=>{if(e.pointerId===pointer){pointer=null;this.axis=[0,0];knob.style.transform='';}};
  stick.addEventListener('pointerup',stop);stick.addEventListener('pointercancel',stop);stick.addEventListener('lostpointercapture',stop);
  document.getElementById('touch-action').addEventListener('pointerdown',e=>{e.preventDefault();this.inject('action');});
  document.getElementById('touch-jump').addEventListener('pointerdown',e=>{e.preventDefault();this.inject('jump');});
  document.getElementById('touch-interact').addEventListener('pointerdown',e=>{e.preventDefault();this.inject('interact');});
 }
}
A.Input=Input;
})(window.Adv);
