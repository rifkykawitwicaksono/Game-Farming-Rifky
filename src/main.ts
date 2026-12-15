import Phaser from 'phaser';
import './style.css';
type Tool='hoe'|'seed'|'water'|'fertilizer'|'harvest'|'hand'|'fishing'|'mining';type CropKind='carrot'|'potato'|'strawberry'|'rice'|'corn'|'tomato'|'chili'|'apple';const cropDays:Record<CropKind,number>={carrot:2,potato:3,strawberry:4,rice:3,corn:4,tomato:4,chili:5,apple:6};const cropPrices:Record<CropKind,number>={carrot:18,potato:26,strawberry:34,rice:22,corn:30,tomato:32,chili:42,apple:55};const cropNames:Record<CropKind,string>={carrot:'Wortel',potato:'Kentang',strawberry:'Stroberi',rice:'Padi',corn:'Jagung',tomato:'Tomat',chili:'Cabai',apple:'Pohon Apel'};type Plot={x:number;y:number;tilled:boolean;crop:number;watered:boolean;cropType?:CropKind};type Save={day:number;coins:number;level:number;plots:Plot[];eggs?:number;milk?:number;eggA?:number;eggB?:number;milkDay?:number;seeds?:number;harvests?:number;harvestValue?:number;feed?:number;fertilizer?:number;fedDay?:number;questClaimedDay?:number;harvestedToday?:number;eggsCollectedToday?:number;milkCollectedToday?:number;friendship?:number;sariGiftDay?:number;deliveryClaimedDay?:number;fish?:number;fishValue?:number;fishCaughtToday?:number;copper?:number;iron?:number;gems?:number;minedToday?:number};
let save:Save;try{const rawSave=localStorage.getItem('kebun-ceria-v2');const parsed=rawSave?JSON.parse(rawSave):null;save=parsed&&Array.isArray(parsed.plots)?parsed:{day:1,coins:120,level:1,plots:[]}}catch{save={day:1,coins:120,level:1,plots:[]}};let coins=save.coins,day=save.day,level=save.level,eggs=save.eggs??0,milk=save.milk??0,eggA=save.eggA??0,eggB=save.eggB??0,milkDay=save.milkDay??0,seeds=save.seeds??10,harvests=save.harvests??0,harvestValue=save.harvestValue??0,feed=save.feed??5,fertilizer=save.fertilizer??3,fedDay=save.fedDay??0,questClaimedDay=save.questClaimedDay??0,harvestedToday=save.harvestedToday??0,eggsCollectedToday=save.eggsCollectedToday??0,milkCollectedToday=save.milkCollectedToday??0,friendship=save.friendship??0,sariGiftDay=save.sariGiftDay??0,deliveryClaimedDay=save.deliveryClaimedDay??0,fish=save.fish??0,fishValue=save.fishValue??0,fishCaughtToday=save.fishCaughtToday??0,copper=save.copper??0,iron=save.iron??0,gems=save.gems??0,minedToday=save.minedToday??0,tool:Tool='hoe',selectedCrop:CropKind='carrot';const plots=new Map(save.plots.map(p=>[`${p.x},${p.y}`,p]));const T=32,W=40,H=28;const touch={up:false,down:false,left:false,right:false};
class Farm extends Phaser.Scene{
 clockSeconds=0;expansionDrawn=false;dayOverlay!:Phaser.GameObjects.Rectangle;keys!:Record<string,Phaser.Input.Keyboard.Key>;interactKey!:Phaser.Input.Keyboard.Key;arrows!:Phaser.Types.Input.Keyboard.CursorKeys;farmer!:Phaser.GameObjects.Container;body!:Phaser.GameObjects.Container;tiles!:Phaser.GameObjects.Container;leftLeg!:Phaser.GameObjects.Rectangle;rightLeg!:Phaser.GameObjects.Rectangle;leftArm!:Phaser.GameObjects.Rectangle;rightArm!:Phaser.GameObjects.Rectangle;cropSprites=new Map<string,Phaser.GameObjects.Container>();
 constructor(){super('farm')}
 create(){this.cameras.main.setBackgroundColor('#83b95c');this.tiles=this.add.container();this.makeTiles();this.makeWorld();this.makeButterflies();this.drawPlots();this.body=this.makeFarmer();this.farmer=this.add.container(512,410,[this.add.ellipse(0,10,20,8,0x243a24,.3),this.body]).setDepth(5000);this.arrows=this.input.keyboard!.createCursorKeys();this.keys=this.input.keyboard!.addKeys('W,A,S,D,SHIFT') as Record<string,Phaser.Input.Keyboard.Key>;this.interactKey=this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);document.querySelector('#interact')?.addEventListener('click',()=>this.talkToBudi());document.querySelector('#sari')?.addEventListener('click',()=>this.talkToSari());document.querySelector('#delivery')?.addEventListener('click',()=>this.openDelivery());document.querySelector('#claim-delivery')?.addEventListener('click',()=>this.claimDelivery());document.querySelector('#close-delivery')?.addEventListener('click',()=>document.querySelector<HTMLDialogElement>('#delivery-dialog')?.close());document.querySelector('#shop')?.addEventListener('click',()=>this.openShop());document.querySelector('#feed-animals')?.addEventListener('click',()=>this.feedAnimals());document.querySelector('#inventory')?.addEventListener('click',()=>this.openInventory());document.querySelector('#quest')?.addEventListener('click',()=>this.openQuest());document.querySelector('#claim-quest')?.addEventListener('click',()=>this.claimQuest());document.querySelector('#close-quest')?.addEventListener('click',()=>document.querySelector<HTMLDialogElement>('#quest-dialog')?.close());document.querySelector('#buy-seeds')?.addEventListener('click',()=>this.buySeeds(5,20));document.querySelector('#buy-seeds-large')?.addEventListener('click',()=>this.buySeeds(12,42));document.querySelector('#buy-feed')?.addEventListener('click',()=>this.buyFeed());document.querySelector('#buy-fertilizer')?.addEventListener('click',()=>this.buyFertilizer());document.querySelector('#close-shop')?.addEventListener('click',()=>document.querySelector<HTMLDialogElement>('#shop-dialog')?.close());document.querySelector('#close-inventory')?.addEventListener('click',()=>document.querySelector<HTMLDialogElement>('#inventory-dialog')?.close());this.cameras.main.startFollow(this.farmer,true,.09,.09);this.cameras.main.setBounds(0,0,W*T,H*T);this.cameras.main.setZoom(Math.min(1.02,Math.max(.72,this.scale.width/1120)));this.dayOverlay=this.add.rectangle(this.scale.width/2,this.scale.height/2,this.scale.width,this.scale.height,0x17264a,0).setScrollFactor(0).setDepth(999999).setOrigin(.5);this.scale.on('resize',(size:Phaser.Structs.Size)=>{this.cameras.main.setZoom(Math.min(1.02,Math.max(.72,this.scale.width/1120)));this.dayOverlay.setPosition(size.width/2,size.height/2).setSize(size.width,size.height)});document.querySelector('#next-day')?.addEventListener('click',()=>this.endDay());document.querySelector('#save')?.addEventListener('click',()=>{this.saveGame();const status=document.querySelector('#save-status');if(status)status.textContent='Berhasil disimpan'});document.querySelector<HTMLSelectElement>('#crop-choice')?.addEventListener('change',e=>{selectedCrop=(e.target as HTMLSelectElement).value as CropKind;const el=document.querySelector('#save-status');if(el)el.textContent='Pilihan tanaman: '+cropNames[selectedCrop]});this.input.on('pointerdown',(p:Phaser.Input.Pointer)=>this.clickWorld(p));this.time.addEvent({delay:12000,loop:true,callback:()=>this.saveGame()});this.hud()}
 makeTiles(){const g=this.make.graphics({x:0,y:0});const tile=(k:string,b:number,d:number)=>{g.clear();g.fillStyle(b);g.fillRect(0,0,32,32);g.fillStyle(d);for(let i=0;i<7;i++)g.fillRect((i*13+3)%29,(i*19+5)%29,2,2);g.lineStyle(1,0x315b37,.15);g.strokeRect(0,0,32,32);g.generateTexture(k,32,32)};tile('grass',0x83b95c,0x9bc96c);tile('grass2',0x79ad52,0x8fc263);tile('path',0xc9a66c,0xe0bf82);tile('soil',0x91613f,0x70472f);tile('water',0x4c9bc0,0x79c7d2);tile('tilled',0x9a6743,0xb27d50);g.destroy()}
 tile(x:number,y:number,k:string){this.tiles.add(this.add.image(x*T+16,y*T+16,k).setDepth(y*T))}
 makeWorld(){for(let y=0;y<H;y++)for(let x=0;x<W;x++)this.tile(x,y,(x===0||y===0||x===W-1||y===H-1||(x*7+y*11)%9===0)?'grass2':'grass');for(let x=3;x<38;x++)this.tile(x,10,'path');for(let y=5;y<25;y++)this.tile(15,y,'path');for(let x=5;x<12;x++)this.tile(x,5,'path');for(let y=2;y<6;y++)for(let x=24;x<30;x++)if((x-26.5)**2/11+(y-3.5)**2/5<1.35)this.tile(x,y,'water');for(let x=26;x<29;x++)this.tile(x,6,'path');for(let y=13;y<18;y++)for(let x=4;x<11;x++)this.tile(x,y,'soil');for(let x=31;x<38;x++)this.tile(x,10,'path');for(let y=8;y<10;y++)this.tile(34,y,'path');for(let y=11;y<19;y++)this.tile(34,y,'path');for(let y=18;y<=20;y++)this.tile(35,y,'path');this.tile(36,20,'path');this.tile(33,15,'path');this.house(7,3,'#b65d43','#e9bd75','RUMAH');this.house(21,14,'#8c493c','#d9a65e','KANDANG');this.makeAnimals();this.makeVillager();[[3,3],[4,7],[12,3],[18,4],[29,8],[28,18],[17,18],[2,16],[13,20],[25,20],[31,4],[36,5],[38,15],[37,22],[31,23],[5,24],[10,25],[27,23],[36,25]].forEach(([x,y],i)=>this.tree(x,y,i));[[5,8],[10,8],[19,8],[27,12],[2,12],[14,3],[30,15],[32,8],[37,9],[30,19],[38,20],[8,23]].forEach(([x,y])=>this.flower(x,y));this.fencePerimeter();this.makeExtraDecor();}

 makeExtraDecor(){
  for(let y=19;y<=21;y++)this.tile(35,y,'path');const cave=this.add.container(36*T+16,21*T+16).setDepth(21*T+25);
  cave.add(this.add.ellipse(0,17,112,25,0x30492c,.42));
  cave.add(this.add.triangle(0,-8,-52,31,52,31,0,-47,0x858b82).setStrokeStyle(4,0x42483f));
  cave.add(this.add.triangle(0,-2,-39,28,39,28,0,-34,0xa5a99b).setStrokeStyle(2,0x666d63));
  cave.add(this.add.triangle(0,7,-32,24,32,24,0,-25,0x343d3a).setStrokeStyle(3,0xb3aa91));
  cave.add(this.add.ellipse(0,15,42,10,0x172122,.98));
  cave.add(this.add.rectangle(-34,7,7,37,0x9b754b).setStrokeStyle(2,0x59442e));
  cave.add(this.add.rectangle(34,7,7,37,0x9b754b).setStrokeStyle(2,0x59442e));
  cave.add(this.add.rectangle(0,-22,70,7,0x9b754b).setStrokeStyle(2,0x59442e));
  cave.add(this.add.rectangle(-25,-9,4,22,0x795b3d));
  cave.add(this.add.rectangle(25,-9,4,22,0x795b3d));
  cave.add(this.add.rectangle(0,-9,48,4,0x795b3d));
  cave.add(this.add.circle(-19,25,5,0xb96c48).setStrokeStyle(1,0x674b3d));
  cave.add(this.add.circle(-8,27,4,0x9aa8b7).setStrokeStyle(1,0x626b70));
  cave.add(this.add.circle(17,26,5,0x9c75b9).setStrokeStyle(1,0x62516e));
  cave.add(this.add.text(0,42,'TAMBANG',{fontFamily:'monospace',fontSize:'9px',color:'#fff1cf',stroke:'#28332c',strokeThickness:3}).setOrigin(.5));
  this.tiles.add(cave);[[33,22,0xb96c48],[34,24,0x9aa8b7],[38,23,0x9c75b9]].forEach(([x,y,color])=>{const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+18);c.add(this.add.ellipse(0,6,24,8,0x30492c,.25));c.add(this.add.polygon(0,0,[0,-12,7,-3,4,8,-5,7,-9,-2],color as number).setStrokeStyle(2,0x5c554c));c.add(this.add.polygon(-2,-4,[-1,-8,2,-3,0,2],0xe6d9c0));this.tiles.add(c)});
  const bush=(x:number,y:number)=>{const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+12);c.add(this.add.ellipse(0,10,32,10,0x30492c,.2));c.add(this.add.circle(-8,0,10,0x477f3d));c.add(this.add.circle(4,-3,12,0x568f43));c.add(this.add.circle(13,2,8,0x3e7538));this.tiles.add(c)};
  const rock=(x:number,y:number)=>{const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+10);c.add(this.add.ellipse(0,8,28,9,0x30492c,.2));c.add(this.add.ellipse(0,0,22,15,0x929b8a).setStrokeStyle(2,0x687365));c.add(this.add.ellipse(-4,-4,8,4,0xb9c0ad,.7));this.tiles.add(c)};
  const bench=(x:number,y:number)=>{const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+14);c.add(this.add.rectangle(0,0,29,7,0x9a6840).setStrokeStyle(2,0x62452e));c.add(this.add.rectangle(-9,7,3,8,0x62452e));c.add(this.add.rectangle(9,7,3,8,0x62452e));this.tiles.add(c)};
  const sign=(x:number,y:number)=>{const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+16);c.add(this.add.rectangle(0,5,4,20,0x795133));c.add(this.add.rectangle(0,-5,27,15,0xc99a58).setStrokeStyle(2,0x795133));c.add(this.add.text(0,-5,'DESA',{fontFamily:'monospace',fontSize:'7px',color:'#fff2c9'}).setOrigin(.5));this.tiles.add(c)};
  [[2,8],[13,8],[30,8],[32,18],[38,11],[28,22],[8,22]].forEach(([x,y])=>bush(x,y));
  [[13,5],[19,6],[31,20],[38,24],[2,21]].forEach(([x,y])=>rock(x,y));
  bench(18,9);sign(13,9);
  // Sumur desa: bibir batu tebal, air, tiang penyangga, kerekan, dan ember.
  const well=this.add.container(31*T+16,15*T+16).setDepth(15*T+18);
  well.add(this.add.ellipse(0,15,58,17,0x30492c,.3));
  well.add(this.add.rectangle(0,5,42,27,0x8b8e82).setStrokeStyle(3,0x596052));
  well.add(this.add.rectangle(0,4,29,17,0x397f9b).setStrokeStyle(2,0x315a63));
  well.add(this.add.ellipse(0,-8,46,15,0xc6b28d).setStrokeStyle(3,0x756247));
  well.add(this.add.ellipse(0,-8,32,8,0x4c9fc0,.9));
  for(const wx of [-25,25]){
   well.add(this.add.rectangle(wx,-24,6,38,0x795133).setStrokeStyle(1,0x563b29));
   well.add(this.add.rectangle(wx,-43,9,5,0xb98550));
  }
  well.add(this.add.rectangle(0,-43,58,7,0x9a6740).setStrokeStyle(2,0x62452e));
  well.add(this.add.rectangle(0,-37,4,17,0x69452f));
  well.add(this.add.rectangle(0,-29,3,13,0x4e4032));
  well.add(this.add.rectangle(12,-20,10,11,0xb9874e).setStrokeStyle(2,0x65452f));
  well.add(this.add.rectangle(12,-26,12,3,0x65452f));
  well.add(this.add.text(0,27,'SUMUR DESA',{fontFamily:'monospace',fontSize:'8px',color:'#fff1d0',stroke:'#59402b',strokeThickness:3}).setOrigin(.5));
  this.tiles.add(well);
  // Pasar desa dengan kanopi kain, tiang, meja, keranjang, dan papan nama.
  const stall=this.add.container(34*T+16,7*T+16).setDepth(7*T+25);
  stall.add(this.add.ellipse(0,21,78,17,0x30492c,.28));
  stall.add(this.add.rectangle(0,8,66,25,0x805235).setStrokeStyle(3,0x543927));
  stall.add(this.add.rectangle(0,-5,72,7,0xd0a66d).setStrokeStyle(2,0x68472e));
  for(const sx of [-32,32]){
   stall.add(this.add.rectangle(sx,-12,5,42,0x795133).setStrokeStyle(1,0x563b29));
   stall.add(this.add.rectangle(sx,-28,7,5,0xb98550));
  }
  stall.add(this.add.rectangle(0,-29,78,12,0xc95e4d).setStrokeStyle(2,0x75432f));
  for(let sx=-30;sx<=30;sx+=20)stall.add(this.add.triangle(sx,-22,-8,0,8,0,0,9,0xe9c477));
  stall.add(this.add.rectangle(-18,13,20,14,0xc99a58).setStrokeStyle(2,0x795133));
  stall.add(this.add.rectangle(12,13,20,14,0xc99a58).setStrokeStyle(2,0x795133));
  stall.add(this.add.ellipse(-18,6,16,8,0x9b6843));
  stall.add(this.add.ellipse(12,6,16,8,0x9b6843));
  stall.add(this.add.circle(-23,3,4,0xd86b4f));
  stall.add(this.add.circle(-14,1,4,0xe8c45d));
  stall.add(this.add.circle(8,2,4,0x78a94f));
  stall.add(this.add.circle(17,1,4,0xd86b4f));
  stall.add(this.add.rectangle(0,-42,77,13,0x65452f).setStrokeStyle(1,0xe4c58e));
  stall.add(this.add.text(0,-42,'PASAR DESA',{fontFamily:'monospace',fontSize:'9px',color:'#fff1d0'}).setOrigin(.5));
  this.tiles.add(stall);
 }
 makeButterflies(){
  const butterfly=(x:number,y:number,color:number,delay:number)=>{
   const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+18);
   c.add(this.add.ellipse(-4,0,9,7,color,.9));
   c.add(this.add.ellipse(4,0,9,7,color,.9));
   c.add(this.add.rectangle(0,0,2,8,0x493c35));
   this.tiles.add(c);
   this.tweens.add({targets:c,angle:{from:-12,to:12},duration:420,yoyo:true,repeat:-1,delay,ease:'Sine.easeInOut'});
   this.tweens.add({targets:c,x:c.x+Phaser.Math.Between(18,34),y:c.y-Phaser.Math.Between(8,18),duration:2200+delay,yoyo:true,repeat:-1,delay,ease:'Sine.easeInOut'});
  };
  butterfly(5,8,0xf3d36b,0);
  butterfly(10,8,0xe9a6c5,500);
  butterfly(19,8,0x9bd8e5,1100);
  butterfly(27,12,0xf3d36b,700);
 }
 makeAnimals(){
  const chicken=(x:number,y:number,id:'A'|'B')=>{const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+30);c.add(this.add.ellipse(0,8,24,8,0x30452a,.25));c.add(this.add.ellipse(0,-1,19,16,0xf1ead4).setStrokeStyle(2,0x9e9276));c.add(this.add.circle(8,-8,7,0xf7edda).setStrokeStyle(1,0x9e9276));c.add(this.add.triangle(15,-8,0,-3,7,0,0,3,0xe7a34b));c.add(this.add.circle(10,-10,1.5,0x302c25));c.add(this.add.circle(8,-15,3,0xd65e4e));c.add(this.add.rectangle(-5,7,3,7,0xd69a45));c.add(this.add.rectangle(4,7,3,7,0xd69a45));this.tiles.add(c);c.setSize(28,28).setInteractive();c.on('pointerdown',()=>this.collectAnimal(id));this.tweens.add({targets:c,y:c.y-2,duration:650,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});this.tweens.add({targets:c,x:c.x+(id==='A'?22:-22),duration:id==='A'?1900:2300,yoyo:true,repeat:-1,delay:id==='A'?0:650,ease:'Sine.easeInOut'});this.tweens.add({targets:c,angle:{from:-3,to:3},duration:520,yoyo:true,repeat:-1,delay:id==='A'?300:900,ease:'Sine.easeInOut'});};
  const cow=(x:number,y:number)=>{const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+30);c.add(this.add.ellipse(0,10,34,10,0x30452a,.25));c.add(this.add.ellipse(0,-2,30,20,0xf2eee0).setStrokeStyle(2,0x8f8877));c.add(this.add.circle(11,-9,9,0xf2eee0).setStrokeStyle(2,0x8f8877));c.add(this.add.ellipse(-7,-5,10,8,0x55483d));c.add(this.add.ellipse(6,-1,8,7,0x55483d));c.add(this.add.circle(20,-5,5,0xe8b5a2));c.add(this.add.circle(13,-12,2,0x28251f));c.add(this.add.rectangle(-9,10,4,10,0x514238));c.add(this.add.rectangle(9,10,4,10,0x514238));c.add(this.add.triangle(7,-18,0,5,6,-2,10,5,0xbda889));const tail=this.add.rectangle(-16,-4,12,3,0x8f8877).setOrigin(1,.5).setAngle(-25);c.add(tail);this.tweens.add({targets:tail,angle:{from:-38,to:-8},duration:780,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});this.tiles.add(c);c.setSize(40,30).setInteractive();c.on('pointerdown',()=>this.collectAnimal('cow'));this.tweens.add({targets:c,y:c.y-1,duration:900,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});this.tweens.add({targets:c,x:c.x+4,duration:2800,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});};
  chicken(24,16,'A');chicken(26,17,'B');cow(23,14);
 }
 collectAnimal(kind:'A'|'B'|'cow'){
  let message='';
  if(fedDay!==day){message='Hewan masih lapar. Beri pakan ternak hari ini terlebih dahulu.';this.hud();this.saveGame();const status=document.querySelector('#save-status');if(status)status.textContent=message;return}
  if(kind==='A'||kind==='B'){
   if(kind==='A'?eggA===day:eggB===day){message='Ayam ini sudah memberikan telur hari ini.'}
   else{if(kind==='A')eggA=day;else eggB=day;eggs++;eggsCollectedToday++;message='Kamu mengambil 1 telur segar!'}
  }else{
   if(milkDay===day){message='Sapi sudah diperah hari ini.'}
   else{milkDay=day;milk++;milkCollectedToday++;message='Kamu mendapatkan 1 botol susu!'}
  }
  this.hud();this.refreshInventory();this.saveGame();const el=document.querySelector('#save-status');if(el)el.textContent=message
 }
 makeVillager(){const sari=this.add.container(20*T+16,8*T+16).setDepth(8*T+41);sari.add(this.add.ellipse(0,8,18,7,0x30452a,.25));sari.add(this.add.rectangle(0,0,13,15,0xc66f8d).setStrokeStyle(1,0x74445a));sari.add(this.add.rectangle(0,-12,12,11,0xf0c59d).setStrokeStyle(1,0x8d654b));sari.add(this.add.rectangle(0,-19,16,5,0x694633));sari.add(this.add.rectangle(-2,-12,2,2,0x302a25));sari.add(this.add.rectangle(3,-12,2,2,0x302a25));sari.add(this.add.text(0,-30,'SARI',{fontFamily:'monospace',fontSize:'8px',color:'#fff4d0',stroke:'#59402b',strokeThickness:2}).setOrigin(.5));this.tiles.add(sari);sari.setSize(30,48).setInteractive();sari.on('pointerdown',()=>this.talkToSari());this.tweens.add({targets:sari,x:sari.x+12,duration:3000,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});const c=this.add.container(16*T+16,8*T+16).setDepth(8*T+40);c.add(this.add.ellipse(0,8,18,7,0x30452a,.25));c.add(this.add.rectangle(0,0,13,15,0x557aa1).setStrokeStyle(1,0x314c68));c.add(this.add.rectangle(0,-12,12,11,0xe8b98d).setStrokeStyle(1,0x8d654b));c.add(this.add.rectangle(0,-19,16,5,0x6c4935));c.add(this.add.rectangle(-2,-12,2,2,0x302a25));c.add(this.add.rectangle(3,-12,2,2,0x302a25));c.add(this.add.text(0,-30,'BUDI',{fontFamily:'monospace',fontSize:'8px',color:'#fff4d0',stroke:'#59402b',strokeThickness:2}).setOrigin(.5));this.tiles.add(c);c.setSize(30,48).setInteractive();c.on('pointerdown',()=>this.talkToBudi());this.tweens.add({targets:c,x:c.x+14,duration:2600,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});}
 house(x:number,y:number,w:string,r:string,label:string){
  const c=this.add.container(x*T+48,y*T+65).setDepth((y+3)*T);
  const wall=Phaser.Display.Color.HexStringToColor(w).color;
  const roof=Phaser.Display.Color.HexStringToColor(r).color;
  const barn=label==='KANDANG';
  // Bayangan, pondasi batu, dan badan bangunan.
  c.add(this.add.ellipse(0,49,142,23,0x263e27,.32));
  c.add(this.add.rectangle(0,43,112,9,0x8c7659).setStrokeStyle(2,0x594833));
  c.add(this.add.rectangle(0,16,104,65,wall).setStrokeStyle(4,0x63472e));
  // Atap digambar dengan Graphics pada koordinat lokal yang sama dengan dinding.
  // Ini menghindari pergeseran origin bawaan Polygon GameObject.
  const roofShape=this.add.graphics();
  roofShape.fillStyle(roof,1);
  roofShape.lineStyle(4,0x65402d,1);
  roofShape.beginPath();
  roofShape.moveTo(-88,-13);
  roofShape.lineTo(0,-96);
  roofShape.lineTo(88,-13);
  roofShape.lineTo(88,-4);
  roofShape.lineTo(-88,-4);
  roofShape.closePath();
  roofShape.fillPath();
  roofShape.strokePath();
  c.add(roofShape);
  c.add(this.add.line(0,0,-61,-23,-8,-73,0xefd39b,.8));
  c.add(this.add.line(0,0,7,-73,61,-23,0xefd39b,.8));
  // Papan dinding dan lis sudut.
  for(const px of [-47,47])c.add(this.add.rectangle(px,17,5,61,0x704b35));
  c.add(this.add.rectangle(0,-14,108,7,0x75432f));
  c.add(this.add.rectangle(0,45,108,5,0x75432f));
  // Tekstur papan dinding dan lis sudut agar fasad tidak polos.
  for(const yy of [-5,7,39])c.add(this.add.rectangle(0,yy,98,2,barn?0x6b3e2d:0x9a6246,.55));
  c.add(this.add.rectangle(-53,16,4,62,0xd1a16a));
  c.add(this.add.rectangle(53,16,4,62,0xd1a16a));

  // Lis depan digambar paling akhir pada sambungan sehingga menutup celah.
  c.add(this.add.rectangle(0,-9,184,18,0x65402d).setStrokeStyle(2,0x4e3427));
  c.add(this.add.rectangle(0,-17,174,4,0xd8b477));
  // Cerobong rumah atau ventilasi kandang.
  if(barn){
   c.add(this.add.rectangle(0,-27,19,16,0x75432f).setStrokeStyle(2,0x543727));
   c.add(this.add.rectangle(0,-27,9,8,0x2f382d));
  }else{
   c.add(this.add.rectangle(-39,-49,13,30,0x9b6546).setStrokeStyle(2,0x62432f));
   c.add(this.add.rectangle(-39,-62,18,5,0x68452f));
   c.add(this.add.rectangle(-39,-55,13,3,0xb77b52));
  }
  if(barn){
   // Pintu kandang ganda, palang silang, dan jendela loteng.
   c.add(this.add.circle(0,-28,8,0xead49c).setStrokeStyle(2,0x75432f));
   c.add(this.add.circle(0,-28,4,0x6c9c9b));
   c.add(this.add.rectangle(0,28,52,37,0x70432f).setStrokeStyle(3,0x4b3027));
   c.add(this.add.rectangle(-13,28,23,32,0xb8754b).setStrokeStyle(2,0x5a3829));
   c.add(this.add.rectangle(13,28,23,32,0xb8754b).setStrokeStyle(2,0x5a3829));
   c.add(this.add.rectangle(0,28,3,34,0x4b3027));
   c.add(this.add.line(0,0,-22,14,-4,42,0xefd09a,3));
   c.add(this.add.line(0,0,22,14,4,42,0xefd09a,3));
   c.add(this.add.circle(-7,28,2,0xf1d18a));
   c.add(this.add.circle(7,28,2,0xf1d18a));
   // Engsel pintu dan palung pakan di depan kandang.
   for(const hx of [-23,23])c.add(this.add.rectangle(hx,18,3,7,0xead49c));
   c.add(this.add.rectangle(0,54,66,10,0x8a613e).setStrokeStyle(2,0x543927));c.add(this.add.rectangle(0,49,60,4,0xd0a66d));
   for(let hx=-24;hx<=24;hx+=12)c.add(this.add.line(0,0,hx,47,hx+5,53,0xead49c,1));
   c.add(this.add.rectangle(-31,16,17,20,0x9bd0d1).setStrokeStyle(3,0x69462f));
   c.add(this.add.rectangle(31,16,17,20,0x9bd0d1).setStrokeStyle(3,0x69462f));
  }else{
   // Jendela rumah dengan bingkai, daun jendela, dan palang.
   for(const xw of [-32,32]){
    c.add(this.add.rectangle(xw,15,25,29,0x69462f));
    c.add(this.add.rectangle(xw,15,17,21,0x9bd0d1).setStrokeStyle(1,0xd7e9d9));
    c.add(this.add.rectangle(xw,15,2,21,0x69462f));
    c.add(this.add.rectangle(xw,15,17,2,0x69462f));
    c.add(this.add.rectangle(xw-15,15,5,30,0x9a6843));
    c.add(this.add.rectangle(xw+15,15,5,30,0x9a6843));
   }
   // Pintu berpanel, gagang, dan teras kecil.
   c.add(this.add.rectangle(0,30,27,38,0x4d3429).setStrokeStyle(3,0x69462f));
   c.add(this.add.rectangle(0,30,19,31,0x80543a));
   c.add(this.add.rectangle(0,20,15,2,0xb8895c));
   c.add(this.add.rectangle(0,39,15,2,0xb8895c));
   c.add(this.add.circle(7,31,2,0xf0cf78));
   c.add(this.add.rectangle(0,51,43,6,0xb58b58).setStrokeStyle(2,0x795133));
   c.add(this.add.rectangle(0,55,49,4,0x795133));
   // Kotak bunga di bawah jendela dan lampu teras.
   for(const xw of [-32,32]){
    c.add(this.add.rectangle(xw,34,27,8,0x805133).setStrokeStyle(2,0x563a2a));
    c.add(this.add.circle(xw-7,27,3,0xe56f75));c.add(this.add.circle(xw,25,3,0xf0c85d));c.add(this.add.circle(xw+7,27,3,0xe56f75));
   }
   for(const lx of [-57,57]){c.add(this.add.rectangle(lx,1,4,15,0x60412d));c.add(this.add.rectangle(lx,-8,10,11,0xf2ce70).setStrokeStyle(2,0x68452f));c.add(this.add.rectangle(lx,-15,14,3,0x68452f));}
   // Kotak surat di sisi kanan tangga.
   c.add(this.add.rectangle(65,42,5,24,0x805133));c.add(this.add.rectangle(65,31,18,12,0xb65d43).setStrokeStyle(2,0x68452f));c.add(this.add.rectangle(65,29,11,2,0xe8c98c));
  }
  // Papan nama terpisah di atas bangunan, tidak menutupi atap.
  c.add(this.add.rectangle(0,-72,barn?66:58,15,0x59402d,.85).setStrokeStyle(1,0xe4c58e));
  c.add(this.add.text(0,-72,label,{fontFamily:'monospace',fontSize:'9px',color:'#fff4d0',stroke:'#59402b',strokeThickness:2}).setOrigin(.5));
  this.tiles.add(c)
 }
 tree(x:number,y:number,i:number){const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+20);c.add(this.add.ellipse(0,13,31,12,0x284326,.25));c.add(this.add.rectangle(0,1,9,20,0x805335));c.add(this.add.circle(-7,-9,13,0x3f813e));c.add(this.add.circle(7,-12,14,0x4d9647));c.add(this.add.circle(0,-21,13,i%3===0?0x67a84d:0x5a9b46));this.tiles.add(c)}
 flower(x:number,y:number){const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+5);c.add(this.add.ellipse(0,5,15,6,0x33502b,.2));c.add(this.add.circle(-3,0,3,0xf2c85e));c.add(this.add.circle(3,-2,3,0xf3e6d0));c.add(this.add.circle(0,-5,3,0xf08d91));this.tiles.add(c)}
 fencePerimeter(){
  const horizontal=(x1:number,x2:number,y:number)=>{
   const left=x1*T+16,right=x2*T+16,mid=(left+right)/2,len=right-left+32;
   const c=this.add.container(mid,y*T+16).setDepth(y*T+18);
   c.add(this.add.rectangle(0,-5,len,7,0xd7b57a).setStrokeStyle(1,0x8c613d));
   c.add(this.add.rectangle(0,3,len,7,0xb58b58).setStrokeStyle(1,0x805536));
   for(let x=left-16;x<=right+16;x+=32)c.add(this.add.rectangle(x-mid,-1,6,25,0x8c613d).setStrokeStyle(1,0x65452f));
   this.tiles.add(c);
  };
  const vertical=(x:number,y1:number,y2:number)=>{
   const top=y1*T+16,bottom=y2*T+16,mid=(top+bottom)/2,len=bottom-top+32;
   const c=this.add.container(x*T+16,mid).setDepth(mid+18);
   c.add(this.add.rectangle(-5,0,7,len,0xd7b57a).setStrokeStyle(1,0x8c613d));
   c.add(this.add.rectangle(3,0,7,len,0xb58b58).setStrokeStyle(1,0x805536));
   for(let y=top-16;y<=bottom+16;y+=32)c.add(this.add.rectangle(-1,y-mid,25,6,0x8c613d).setStrokeStyle(1,0x65452f));
   this.tiles.add(c);
  };
  // Pagar dibuat sebagai ruas panjang menyatu, bukan potongan per petak.
  horizontal(3,6,12);
  horizontal(8,12,12);
  horizontal(3,12,18);
  vertical(3,12,18);
  vertical(12,12,18);
  this.gate(7,12);
 }
 fence(x:number,y:number,vertical=false){const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+15);if(vertical){c.add(this.add.rectangle(-5,0,4,64,0xd7b57a));c.add(this.add.rectangle(3,0,4,64,0xb58b58));c.add(this.add.rectangle(-1,-11,19,4,0x8c613d));c.add(this.add.rectangle(-1,11,19,4,0x8c613d));}else{c.add(this.add.rectangle(0,-5,64,4,0xd7b57a));c.add(this.add.rectangle(0,3,64,4,0xb58b58));c.add(this.add.rectangle(-11,-1,4,19,0x8c613d));c.add(this.add.rectangle(11,-1,4,19,0x8c613d));}this.tiles.add(c)}
 gate(x:number,y:number){const c=this.add.container(x*T+16,y*T+16).setDepth(y*T+18);c.add(this.add.rectangle(-18,-1,5,25,0x805334));c.add(this.add.rectangle(18,-1,5,25,0x805334));c.add(this.add.rectangle(0,-7,64,5,0xe0c18a));c.add(this.add.rectangle(0,2,64,5,0xb58b58));c.add(this.add.rectangle(0,-2,48,2,0xefd09a));c.add(this.add.circle(13,-1,2,0xf4d16c));this.tiles.add(c)}
 makeFarmer(){
  const c=this.add.container();
  this.leftLeg=this.add.rectangle(-5,7,6,11,0x51413a).setStrokeStyle(1,0x302b27);
  this.rightLeg=this.add.rectangle(5,7,6,11,0x51413a).setStrokeStyle(1,0x302b27);
  c.add([this.leftLeg,this.rightLeg]);
  c.add(this.add.rectangle(-5,12,8,4,0x3a302b));
  c.add(this.add.rectangle(5,12,8,4,0x3a302b));
  this.leftArm=this.add.rectangle(-11,-2,5,13,0xdca879).setStrokeStyle(1,0x8e6249);
  this.rightArm=this.add.rectangle(11,-2,5,13,0xdca879).setStrokeStyle(1,0x8e6249);
  c.add([this.leftArm,this.rightArm]);
  c.add(this.add.rectangle(0,-1,18,17,0x4b8b57).setStrokeStyle(1,0x2c5738));
  c.add(this.add.rectangle(0,4,18,4,0x386d45));
  c.add(this.add.rectangle(0,-15,15,13,0xf0c18e).setStrokeStyle(1,0x8e6249));
  c.add(this.add.rectangle(-4,-15,2,2,0x3b3028));
  c.add(this.add.rectangle(4,-15,2,2,0x3b3028));
  c.add(this.add.rectangle(0,-10,3,2,0xb66d59));
  c.add(this.add.rectangle(0,-23,20,6,0xd8a54d));
  c.add(this.add.rectangle(0,-27,14,5,0xc98b3c));
  c.add(this.add.rectangle(-7,-24,4,3,0xf0d28b));
  return c
 }
 deliveryOrder(){const orders=[{name:'Pasokan Kebun',item:'hasil panen',need:3,have:harvests,reward:55},{name:'Sarapan Desa',item:'telur',need:2,have:eggs,reward:45},{name:'Susu untuk Kafe',item:'botol susu',need:1,have:milk,reward:50}];return orders[(day-1)%orders.length]}
 openDelivery(){const o=this.deliveryOrder(),done=deliveryClaimedDay===day,content=document.querySelector('#delivery-content');if(content)content.innerHTML='<h3>'+o.name+'</h3><p>Pesanan hari ini: '+o.need+' '+o.item+'.</p><p>Persediaanmu: <b>'+o.have+' / '+o.need+'</b></p><p>Upah: 🪙 '+o.reward+' koin</p><p>'+(done?'Pesanan hari ini sudah dikirim.':'Kumpulkan barang lalu kirim pesanan untuk menerima upah.')+'</p>';const b=document.querySelector<HTMLButtonElement>('#claim-delivery');if(b)b.disabled=done||o.have<o.need;document.querySelector<HTMLDialogElement>('#delivery-dialog')?.showModal()}
 claimDelivery(){const o=this.deliveryOrder();if(deliveryClaimedDay===day||o.have<o.need){this.openDelivery();return}if(o.item==='hasil panen'){const value=Math.floor(harvestValue*o.need/Math.max(1,harvests));harvests-=o.need;harvestValue-=value}else if(o.item==='telur')eggs-=o.need;else milk-=o.need;deliveryClaimedDay=day;coins+=o.reward;level=Math.floor(coins/150)+1;this.hud();this.refreshInventory();this.saveGame();this.openDelivery();const el=document.querySelector('#save-status');if(el)el.textContent='Pesanan terkirim! Kamu menerima '+o.reward+' koin.'}
 talkToSari(){const distance=Phaser.Math.Distance.Between(this.farmer.x,this.farmer.y,20*T+16,8*T+16);if(distance>105){const el=document.querySelector('#save-status');if(el)el.textContent='Dekati Sari di jalan desa untuk berbicara.';return}let message='Sari: Senang melihat kebunmu makin ramai!';if(sariGiftDay!==day){sariGiftDay=day;seeds+=1;friendship=Math.min(10,friendship+1);message='Sari memberimu 1 benih sebagai hadiah. Kedekatan: '+friendship+'/10 hati.'}else{message='Sari: Terima kasih sudah mampir! Besok aku punya hadiah lagi. Kedekatan: '+friendship+'/10 hati.'}this.hud();this.refreshInventory();this.saveGame();const el=document.querySelector('#save-status');if(el)el.textContent=message}
 catchFish(){if(fishCaughtToday>=3){const el=document.querySelector('#save-status');if(el)el.textContent='Jatah memancing hari ini sudah habis. Coba lagi besok!';return}const value=Phaser.Math.Between(12,30);fish++;fishValue+=value;fishCaughtToday++;const el=document.querySelector('#save-status');if(el)el.textContent='Kamu mendapat 1 ikan sungai! Nilai jual '+value+' koin. ('+fishCaughtToday+'/3 hari ini)';this.hud();this.refreshInventory();this.saveGame()}
 talkToBudi(){const distance=Phaser.Math.Distance.Between(this.farmer.x,this.farmer.y,16*T+16,8*T+16);if(distance>92){const el=document.querySelector('#save-status');if(el)el.textContent='Dekati Budi di dekat jalan desa untuk berbicara.';return}let message='Budi: Tanaman yang disiram akan tumbuh saat kamu mengakhiri hari.';if(eggs>0||milk>0||harvests>0||fish>0){const soldEggs=eggs,soldMilk=milk,soldCrops=harvests,soldFish=fish,earned=soldEggs*15+soldMilk*25+harvestValue+fishValue;eggs=0;milk=0;harvests=0;harvestValue=0;fish=0;fishValue=0;coins+=earned;level=Math.floor(coins/150)+1;message='Budi membeli '+soldEggs+' telur, '+soldMilk+' susu, '+soldCrops+' hasil panen, dan '+soldFish+' ikan. Kamu mendapat '+earned+' koin!'}else if(coins<5){message='Budi: Kumpulkan hasil ternak atau panen untuk mendapatkan koin. Benih dijual seharga 5 koin.'}this.hud();this.refreshInventory();this.saveGame();const el=document.querySelector('#save-status');if(el)el.textContent=message} openShop(){document.querySelector<HTMLDialogElement>('#shop-dialog')?.showModal()} feedAnimals(){const distance=Phaser.Math.Distance.Between(this.farmer.x,this.farmer.y,24*T,16*T);if(distance>150){const el=document.querySelector('#save-status');if(el)el.textContent='Dekati kandang untuk memberi pakan ternak.';return}if(fedDay===day){const el=document.querySelector('#save-status');if(el)el.textContent='Hewan sudah diberi pakan hari ini.';return}if(feed<1){const el=document.querySelector('#save-status');if(el)el.textContent='Pakan habis. Beli pakan di toko desa.';return}feed--;fedDay=day;this.hud();this.saveGame();const el=document.querySelector('#save-status');if(el)el.textContent='Ayam dan sapi sudah kenyang!'} questInfo(){if(day%3===1)return {name:'Panen Pemula',goal:2,progress:harvestedToday,unit:'hasil panen'};if(day%3===2)return {name:'Pengumpul Telur',goal:2,progress:eggsCollectedToday,unit:'telur'};return {name:'Susu Segar',goal:1,progress:milkCollectedToday,unit:'botol susu'}} openQuest(){const q=this.questInfo(),el=document.querySelector('#quest-content');if(el)el.innerHTML='<h3>'+q.name+'</h3><p>Kumpulkan '+q.goal+' '+q.unit+'.</p><p>Progres: <b>'+Math.min(q.progress,q.goal)+' / '+q.goal+'</b></p><p>Hadiah: 🪙 35 koin</p><p>'+(questClaimedDay===day?'Misi hari ini sudah diklaim.':'Selesaikan target lalu klaim hadiahmu!')+'</p>';const claim=document.querySelector<HTMLButtonElement>('#claim-quest');if(claim)claim.disabled=questClaimedDay===day||q.progress<q.goal;document.querySelector<HTMLDialogElement>('#quest-dialog')?.showModal()} claimQuest(){const q=this.questInfo();if(questClaimedDay===day||q.progress<q.goal){this.openQuest();return}questClaimedDay=day;coins+=35;level=Math.floor(coins/150)+1;this.hud();this.saveGame();this.openQuest();const el=document.querySelector('#save-status');if(el)el.textContent='Misi selesai! Kamu mendapat 35 koin.'} openInventory(){this.refreshInventory();document.querySelector<HTMLDialogElement>('#inventory-dialog')?.showModal()} refreshInventory(){const el=document.querySelector('#inventory-content');if(el)el.innerHTML='<p>🌱 Benih: <b>'+seeds+'</b></p><p>🧪 Pupuk: <b>'+fertilizer+'</b></p><p>🧺 Hasil panen: <b>'+harvests+' (nilai jual '+harvestValue+' koin)</b></p><p>🐟 Ikan: <b>'+fish+' (nilai jual '+fishValue+' koin)</b></p><p>🟠 Tembaga: <b>'+copper+'</b></p><p>⚙️ Besi: <b>'+iron+'</b></p><p>💎 Permata: <b>'+gems+'</b></p><p>⛏️ Tambang hari ini: <b>'+minedToday+'/3</b></p><p>🌾 Pakan ternak: <b>'+feed+'</b></p><p>🥚 Telur: <b>'+eggs+'</b></p><p>🥛 Susu: <b>'+milk+'</b></p><p>🪙 Uang: <b>'+coins+' koin</b></p>'} buyFertilizer(){if(coins<18){const el=document.querySelector('#shop-status');if(el)el.textContent='Koin belum cukup untuk membeli pupuk.';return}coins-=18;fertilizer+=3;this.hud();this.saveGame();this.refreshInventory();const el=document.querySelector('#shop-status');if(el)el.textContent='Berhasil membeli 3 pupuk! Gunakan alat Pupuk pada tanaman untuk mempercepat pertumbuhan.'} buyFeed(){if(coins<15){const el=document.querySelector('#shop-status');if(el)el.textContent='Koin belum cukup untuk membeli pakan.';return}coins-=15;feed+=5;this.hud();this.saveGame();this.refreshInventory();const el=document.querySelector('#shop-status');if(el)el.textContent='Berhasil membeli 5 pakan ternak!'} buySeeds(amount:number,cost:number){if(coins<cost){const el=document.querySelector('#shop-status');if(el)el.textContent='Koin belum cukup untuk membeli benih.';return}coins-=cost;seeds+=amount;this.hud();this.saveGame();this.refreshInventory();const el=document.querySelector('#shop-status');if(el)el.textContent='Berhasil membeli '+amount+' benih!'} blockedAt(x:number,y:number){const boxes=[new Phaser.Geom.Rectangle(206,65,132,165),new Phaser.Geom.Rectangle(654,425,148,145),new Phaser.Geom.Rectangle(24*T,1*T,6*T,5*T),new Phaser.Geom.Rectangle(24*T+2,16*T-5,28,28),new Phaser.Geom.Rectangle(26*T+2,17*T-5,28,28),new Phaser.Geom.Rectangle(23*T-5,14*T-10,42,36),new Phaser.Geom.Rectangle(16*T+2,8*T-10,28,34),...[[3,3],[4,7],[12,3],[18,4],[29,8],[28,18],[17,18],[2,16],[13,20],[25,20]].map(([tx,ty])=>new Phaser.Geom.Rectangle(tx*T-17,ty*T-20,34,40)),...Array.from({length:9},(_,i)=>new Phaser.Geom.Rectangle((3+i)*T,12*T-7,32,14)).filter((_,i)=>i!==4),...Array.from({length:9},(_,i)=>new Phaser.Geom.Rectangle((3+i)*T,18*T-7,32,14)),...Array.from({length:7},(_,i)=>new Phaser.Geom.Rectangle(3*T-7,(12+i)*T-7,14,14)),...Array.from({length:7},(_,i)=>new Phaser.Geom.Rectangle(12*T-7,(12+i)*T-7,14,14))];return boxes.some(b=>b.contains(x,y))} drawPlots(){plots.forEach(p=>this.drawPlot(p))}
 drawPlot(p:Plot){const k=`${p.x},${p.y}`;this.cropSprites.get(k)?.destroy();const c=this.add.container(p.x*T+16,p.y*T+16).setDepth(p.y*T+8);c.add(this.add.image(0,0,p.tilled?'tilled':'soil'));if(p.crop){const kind=p.cropType??'carrot',ripe=p.crop>=cropDays[kind]+1;const leaf=kind==='rice'?0x9aa94a:0x4c9142;const fruit=kind==='carrot'?0xe58b35:kind==='potato'?0xc69a55:kind==='strawberry'?0xd94d62:kind==='rice'?0xd9bd55:kind==='corn'?0xf0c84b:kind==='tomato'?0xe24e3e:kind==='chili'?0xc93c32:0xd84a3f;if(kind==='apple'){c.add(this.add.rectangle(0,1,5,18,0x805335));c.add(this.add.circle(-2,-11,11,0x4b8b42));c.add(this.add.circle(7,-14,10,0x5b9d48));if(ripe){c.add(this.add.circle(-7,-12,4,0xd94b42));c.add(this.add.circle(8,-19,4,0xd94b42))}}else if(kind==='rice'){c.add(this.add.rectangle(-5,-3,3,17,leaf));c.add(this.add.rectangle(1,-7,3,22,leaf));c.add(this.add.rectangle(7,-3,3,17,leaf));for(let i=0;i<4;i++)c.add(this.add.circle(-6+i*4,ripe?-15:-12,2,fruit))}else{c.add(this.add.rectangle(-4,-4,3,8,0x3e7d3a));c.add(this.add.rectangle(3,-7,3,11,leaf));c.add(this.add.circle(-6,-9,4,ripe?fruit:0x8cc45b));c.add(this.add.circle(7,-13,5,ripe?fruit:0x8cc45b));if(kind==='strawberry')c.add(this.add.circle(1,-17,2,0xffd76d));if(kind==='corn')c.add(this.add.ellipse(1,-13,7,13,fruit))}}if(p.watered)c.add(this.add.ellipse(0,12,24,6,0x6db5d2,.6));this.tiles.add(c);this.cropSprites.set(k,c)}
 clickWorld(pointer:Phaser.Input.Pointer){const p=this.cameras.main.getWorldPoint(pointer.x,pointer.y),x=Math.floor(p.x/T),y=Math.floor(p.y/T);if(tool==='fishing'&&x>=24&&x<=29&&y>=2&&y<=5){this.catchFish();return}if(tool==='mining'&&x>=33&&x<=38&&y>=19&&y<=25){this.mineOre();return}const mainField=x>=4&&x<=10&&y>=13&&y<=17,newField=x>=17&&x<=22&&y>=20&&y<=24;if(!mainField&&!newField)return;if(newField&&level<3){const el=document.querySelector('#save-status');if(el)el.textContent='Lahan perluasan terbuka saat mencapai Level 3. Kumpulkan koin dan naikkan level!';return}const k=`${x},${y}`;let plot=plots.get(k);if(!plot){plot={x,y,tilled:false,crop:0,watered:false};plots.set(k,plot)}if(tool==='hoe')plot.tilled=true;else if(tool==='seed'&&plot.tilled&&!plot.crop&&seeds>0){plot.crop=1;plot.cropType=selectedCrop;seeds--}else if(tool==='water'&&plot.crop){plot.watered=true}else if(tool==='fertilizer'&&plot.crop&&fertilizer>0&&plot.crop<cropDays[plot.cropType??'carrot']+1){plot.crop=Math.min(cropDays[plot.cropType??'carrot']+1,plot.crop+1);fertilizer--}else if(tool==='harvest'&&plot.crop>=cropDays[plot.cropType??'carrot']+1){const kind=plot.cropType??'carrot';plot.crop=0;plot.cropType=undefined;plot.watered=false;harvests++;harvestedToday++;harvestValue+=cropPrices[kind]}else if(tool==='hand'&&!plot.crop)plot.tilled=false;this.drawPlot(plot);this.hud();this.refreshInventory();this.saveGame()}
 weather(){return day%4===0?'Hujan':day%3===0?'Mendung':'Cerah'}
 updateExpansion(){if(level>=3&&!this.expansionDrawn){this.expansionDrawn=true;for(let y=20;y<=24;y++)for(let x=17;x<=22;x++)this.tile(x,y,'soil');for(let y=20;y<=24;y++)this.tile(16,y,'path');plots.forEach(p=>{if(p.x>=17&&p.x<=22&&p.y>=20&&p.y<=24)this.drawPlot(p)});const sign=this.add.container(19*T+16,19*T+16).setDepth(19*T+25);sign.add(this.add.rectangle(0,0,52,17,0xc99a58).setStrokeStyle(2,0x795133));sign.add(this.add.text(0,0,'KEBUN BARU',{fontFamily:'monospace',fontSize:'7px',color:'#fff4d0'}).setOrigin(.5));this.tiles.add(sign);const el=document.querySelector('#save-status');if(el)el.textContent='Level 3 tercapai! Lahan kebun baru di selatan sekarang terbuka.'}}
 mineOre(){if(minedToday>=3){const el=document.querySelector('#save-status');if(el)el.textContent='Tambang sudah dikeruk 3 kali hari ini. Kembali besok!';return}minedToday++;const roll=Math.random();let message='';if(roll<.52){copper++;message='Kamu menemukan 1 bijih tembaga!'}else if(roll<.88){iron++;message='Kamu menemukan 1 bijih besi!'}else{gems++;message='Langka! Kamu menemukan 1 batu permata!'}this.hud();this.refreshInventory();this.saveGame();const el=document.querySelector('#save-status');if(el)el.textContent=message+' ('+minedToday+'/3 hari ini)'}
 hud(){this.updateExpansion();const ore=document.querySelector('#ore');if(ore)ore.textContent=String(copper+iron+gems);document.querySelector('#coins')!.textContent=String(coins);document.querySelector('#day')!.textContent=String(day);document.querySelector('#level')!.textContent=String(level);const e=document.querySelector('#eggs');if(e)e.textContent=String(eggs);const m=document.querySelector('#milk');if(m)m.textContent=String(milk);const fi=document.querySelector('#fish');if(fi)fi.textContent=String(fish);const fc=document.querySelector('#fishing-count');if(fc)fc.textContent=fishCaughtToday+' / 3';const fr=document.querySelector('#friendship');if(fr)fr.textContent=String(friendship);const sd=document.querySelector('#seeds');if(sd)sd.textContent=String(seeds);const loc=document.querySelector('.location-tag');if(loc)loc.textContent='🏡 Peternakan · Musim Semi · '+(this.weather()==='Hujan'?'🌧️ Hujan':'☀️ Cerah')}
 endDay(){const rainy=this.weather()==='Hujan';this.clockSeconds=0;plots.forEach(p=>{if(p.crop&&(p.watered||rainy))p.crop=Math.min(cropDays[p.cropType??'carrot']+1,p.crop+1);p.watered=false;this.drawPlot(p)});day++;harvestedToday=0;eggsCollectedToday=0;milkCollectedToday=0;fishCaughtToday=0;minedToday=0;this.hud();this.saveGame();const status=document.querySelector('#save-status');if(status)status.textContent=rainy?'Hari berakhir. Hujan menyirami tanaman secara otomatis.':'Hari berakhir. Ingat siram tanaman agar tumbuh.'}
 saveGame(){localStorage.setItem('kebun-ceria-v2',JSON.stringify({day,coins,level,eggs,milk,eggA,eggB,milkDay,seeds,harvests,harvestValue,feed,fertilizer,fedDay,questClaimedDay,harvestedToday,eggsCollectedToday,milkCollectedToday,friendship,sariGiftDay,deliveryClaimedDay,fish,fishValue,fishCaughtToday,copper,iron,gems,minedToday,plots:[...plots.values()]}));const s=document.querySelector('#save-status');if(s)s.textContent='Progres tersimpan otomatis'}
 update(_t:number,dt:number){this.clockSeconds=(this.clockSeconds+dt/1000)%180;const hour=6+Math.floor(this.clockSeconds/180*16);const night=hour>=19?Math.min(.34,(hour-18)*.085):hour<8?Math.max(0,(8-hour)*.07):0;const weatherShade=this.weather()==='Hujan'?.16:this.weather()==='Mendung'?.11:0;this.dayOverlay.setFillStyle(hour>=19?0x17264a:this.weather()==='Hujan'?0x426f9b:this.weather()==='Mendung'?0x7e8a83:0xf0a85a).setAlpha(Math.max(night,weatherShade));const tag=document.querySelector('.location-tag');if(tag)tag.textContent='🏡 Peternakan · '+(this.weather()==='Hujan'?'🌧️ Hujan':this.weather()==='Mendung'?'☁️ Mendung':'☀️ Cerah')+' · '+String(hour).padStart(2,'0')+':00';if(Phaser.Input.Keyboard.JustDown(this.interactKey))this.talkToBudi();const k=this.keys,a=this.arrows;let x=Number(a.right.isDown||k.D.isDown||touch.right)-Number(a.left.isDown||k.A.isDown||touch.left),y=Number(a.down.isDown||k.S.isDown||touch.down)-Number(a.up.isDown||k.W.isDown||touch.up),l=Math.hypot(x,y)||1;x/=l;y/=l;const v=145*dt/1000*(k.SHIFT.isDown?1.4:1);const nx=Phaser.Math.Clamp(this.farmer.x+x*v,35,W*T-35),ny=Phaser.Math.Clamp(this.farmer.y+y*v,35,H*T-35);if(!this.blockedAt(nx,this.farmer.y))this.farmer.x=nx;if(!this.blockedAt(this.farmer.x,ny))this.farmer.y=ny;const walking=!!(x||y);this.body.y=walking?Math.sin(this.time.now/75)*1.8:0;this.body.angle=walking?Math.sin(this.time.now/95)*3:0;const stride=walking?Math.sin(this.time.now/65)*24:0;this.leftLeg.angle=stride;this.rightLeg.angle=-stride;this.leftArm.angle=-stride*.65;this.rightArm.angle=stride*.65;if(x<0)this.body.setScale(-1,1);else if(x>0)this.body.setScale(1,1);this.farmer.setDepth(this.farmer.y+50)}
}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:960,height:620,backgroundColor:'#83b95c',pixelArt:true,roundPixels:true,antialias:false,scale:{mode:Phaser.Scale.RESIZE,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[Farm]});
const dpad=[...document.querySelectorAll<HTMLButtonElement>('[data-direction]')];dpad.forEach(b=>{const dir=b.dataset.direction as keyof typeof touch;const release=()=>{touch[dir]=false;b.classList.remove('pressed')};b.addEventListener('pointerdown',e=>{e.preventDefault();touch[dir]=true;b.classList.add('pressed');b.setPointerCapture(e.pointerId)});b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)});window.addEventListener('blur',()=>{touch.up=touch.down=touch.left=touch.right=false;dpad.forEach(b=>b.classList.remove('pressed'))});const buttons=[...document.querySelectorAll<HTMLButtonElement>('.tool')];buttons.forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.tool as Tool;buttons.forEach(x=>x.classList.toggle('active',x===b));const panel=document.querySelector('#fishing-panel');if(panel)panel.classList.toggle('ready',tool==='fishing');const msg=document.querySelector('#fishing-message');if(msg)msg.textContent=tool==='fishing'?'Klik bagian air kolam di kanan atas. Maksimal 3 ikan setiap hari.':'Pilih alat Pancing, lalu klik air kolam di kanan atas.'}));const dialog=document.querySelector<HTMLDialogElement>('#help-dialog');document.querySelector('#help')?.addEventListener('click',()=>dialog?.showModal());document.querySelector('#close-help')?.addEventListener('click',()=>dialog?.close());window.addEventListener('beforeunload',()=>localStorage.setItem('kebun-ceria-v2',JSON.stringify({day,coins,level,eggs,milk,eggA,eggB,milkDay,seeds,harvests,harvestValue,feed,fertilizer,fedDay,questClaimedDay,harvestedToday,eggsCollectedToday,milkCollectedToday,friendship,sariGiftDay,deliveryClaimedDay,fish,fishValue,fishCaughtToday,copper,iron,gems,minedToday,plots:[...plots.values()]})));
