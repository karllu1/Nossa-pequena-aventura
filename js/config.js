window.Adv={};
(function(A){
A.Settings={tile:16,width:480,height:288,maxFPS:60,walk:65,run:104,keys:{interact:['Space'],action:['KeyJ'],jump:['KeyK'],inventory:['KeyI'],quests:['KeyQ'],map:['KeyM'],pause:['Escape']}};
A.Sprites={base:'assets/characters/',files:['front','front2','right','rightRun','back','back2','left','happy','portrait','attack','jump','groomFront','groomRight','groomBack','groomLeft','groomWalk','groomPortrait'],
 // Source rectangles use the verified 48 × 64 exported frames. Additional frames can be added here.
 frameWidth:48,frameHeight:64,originX:0,originY:0,
 directions:{down:['front','front2'],up:['back','back2'],left:['left','leftRun'],right:['right','rightRun']},
 animation:{idle:2,walk:9,run:13,attack:12,hurt:8,celebrate:3,interact:5}};
// Optional sprite sheets use pixel coordinates and a horizontal frame count.
// Add the sheet name to files, then reference its clip name in directions.
A.SpriteClips={
 front:{file:'front',x:0,y:0,w:48,h:64,count:1},
 front2:{file:'front2',x:0,y:0,w:48,h:64,count:1},
 right:{file:'right',x:0,y:0,w:48,h:64,count:1},
 rightRun:{file:'rightRun',x:0,y:0,w:48,h:64,count:1},
 back:{file:'back',x:0,y:0,w:48,h:64,count:1},
 back2:{file:'back2',x:0,y:0,w:48,h:64,count:1},
 left:{file:'left',x:0,y:0,w:48,h:64,count:1},
 leftRun:{file:'rightRun',x:0,y:0,w:48,h:64,count:1,flip:true},
 happy:{file:'happy',x:0,y:0,w:48,h:64,count:1},
 attack:{file:'attack',x:0,y:0,w:48,h:64,count:1},
 attackLeft:{file:'attack',x:0,y:0,w:48,h:64,count:1,flip:true},
 jump:{file:'jump',x:0,y:0,w:48,h:64,count:1},
 groomFront:{file:'groomFront',x:0,y:0,w:48,h:64,count:1}
};
A.Items={
 potion:{name:'Néctar rosado',icon:'♥',category:'Poção',description:'Recupera 40 de vida.',effect:'heal'},
 tonic:{name:'Orvalho lunar',icon:'✦',category:'Poção',description:'Recupera 40 de energia.',effect:'energy'},
 ribbon:{name:'Laço de aurora',icon:'✧',category:'Equipamento',description:'Aumenta o dano em 4.',effect:'equip'},
 gift:{name:'Pingente de papel',icon:'🎁',category:'Presente',description:'Um presente guardado num baú da vila.',effect:'gift'},
 petal:{name:'Pétala de eco',icon:'❀',category:'Flor',description:'Guarda uma das três notas da floresta.',effect:'quest'}
};
A.Characters={
 sage:{name:'Dona Íris',title:'Guardiã da vila'},
 gardener:{name:'Lume',title:'Jardineiro aprendiz'},
 guide:{name:'Nina',title:'Viajante das trilhas'}
};
A.Echoes={
 echo1:'A flor sussurra: “Quando tudo parece estranho, lembre-se da alegria de ter alguém com quem dividir o caminho.”',
 echo2:'Uma nota se desprende das pétalas: “Há silêncios que viram abrigo quando duas pessoas se escutam.”',
 echo3:'A última nota brilha: “Mesmo longe, a promessa de voltar a se encontrar permanece acesa.”'
};
})(window.Adv);
