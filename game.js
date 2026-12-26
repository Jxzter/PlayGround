const c=document.getElementById('game'),ctx=c.getContext('2d');
const W=c.width,H=c.height;
const keys={},touch={};
let state='playing',won=false,shake=0,slash=0,elapsed=0;
const player={x:500,y:650,r:18,dir:'up',hp:5,maxHp:5,inv:0,attacking:0,keys:0};
const key={x:500,y:390,taken:false,r:13};
const boss={x:500,y:200,r:38,hp:8,maxHp:8,dir:1,phase:0,flash:0,alive:true};
const enemies=[{x:220,y:330,r:16,hp:2,flash:0,alive:true},{x:780,y:330,r:16,hp:2,flash:0,alive:true},{x:250,y:550,r:16,hp:2,flash:0,alive:true},{x:750,y:550,r:16,hp:2,flash:0,alive:true}];
const projectiles=[];
const obstacles=[{x:300,y:350,w:130,h:38},{x:570,y:350,w:130,h:38},{x:300,y:500,w:130,h:38},{x:570,y:500,w:130,h:38}];
function rect(x,y,w,h){ctx.fillRect(x,y,w,h)}
function circ(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
addEventListener('keydown',e=>{const keyName=e.key.toLowerCase();keys[keyName]=true;if(['arrowup','arrowdown','arrowleft','arrowright',' ','z','x'].includes(keyName))e.preventDefault();if((keyName==='r'||keyName==='enter')&&(state==='lost'||state==='won'))location.reload();else if(['z','x',' '].includes(keyName))attack()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

function attack(){if(state==='playing'&&player.attacking<=0){player.attacking=.22;slash=.18}}
function drawHeart(x,y,empty=false){ctx.fillStyle=empty?'#4a3b39':'#f36d66';ctx.beginPath();ctx.moveTo(x,y+7);ctx.bezierCurveTo(x-16,y-5,x-14,y-17,x-7,y-17);ctx.bezierCurveTo(x-2,y-17,x,y-12,x,y-7);ctx.bezierCurveTo(x+2,y-12,x+7,y-17,x+12,y-17);ctx.bezierCurveTo(x+19,y-17,x+21,y-5,x,y+7);ctx.fill()}
function collideCircle(o){if(o.x-o.r<120||o.x+o.r>880||o.y-o.r<75||o.y+o.r>725)return true;for(const q of obstacles)if(o.x+o.r>q.x&&o.x-o.r<q.x+q.w&&o.y+o.r>q.y&&o.y-o.r<q.y+q.h)return true;return false}
function update(dt){if(state==='playing'){elapsed+=dt;let dx=0,dy=0;if(keys.arrowleft||keys.a||touch.left)dx--;if(keys.arrowright||keys.d||touch.right)dx++;if(keys.arrowup||keys.w||touch.up)dy--;if(keys.arrowdown||keys.s||touch.down)dy++;if(dx||dy){let d=Math.hypot(dx,dy);dx/=d;dy/=d;player.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');let px=player.x,py=player.y;player.x+=dx*180*dt;if(collideCircle(player))player.x=px;player.y+=dy*180*dt;if(collideCircle(player))player.y=py}
 player.inv=Math.max(0,player.inv-dt);player.attacking=Math.max(0,player.attacking-dt);slash=Math.max(0,slash-dt);
 if(!key.taken&&dist(player,key)<34){key.taken=true;player.keys++;shake=.18}
 if(boss.alive){boss.flash=Math.max(0,boss.flash-dt);if(player.keys){boss.phase+=dt*1.5;boss.x+=boss.dir*34*dt;if(boss.x<205||boss.x>795)boss.dir*=-1;if(Math.floor(elapsed*1.7)!==Math.floor((elapsed-dt)*1.7)){let d=dist(player,boss)||1;projectiles.push({x:boss.x,y:boss.y,vx:(player.x-boss.x)/d*145,vy:(player.y-boss.y)/d*145,r:8,life:5})}}}
 for(const e of enemies)if(e.alive){let d=dist(player,e);if(d>0){e.x+=(player.x-e.x)/d*38*dt;e.y+=(player.y-e.y)/d*38*dt}e.flash=Math.max(0,e.flash-dt)}
 if(player.attacking>0){const v={up:[0,-55],down:[0,55],left:[-55,0],right:[55,0]}[player.dir];let sx=player.x+v[0],sy=player.y+v[1];if(boss.alive&&player.keys&&dist({x:sx,y:sy},boss)<boss.r+34&&slash>.12&&boss.flash<=0){boss.hp--;boss.flash=.18;shake=.12;if(boss.hp<=0){boss.alive=false;won=true;projectiles.length=0}}for(const e of enemies)if(e.alive&&dist({x:sx,y:sy},e)<e.r+34&&e.flash<=0){e.hp--;e.flash=.18;if(e.hp<=0)e.alive=false}}
 for(const e of enemies)if(e.alive&&dist(player,e)<player.r+e.r&&player.inv<=0)hurt();if(boss.alive&&player.keys&&dist(player,boss)<player.r+boss.r&&player.inv<=0)hurt();
 for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0||p.x<120||p.x>880||p.y<75||p.y>725){projectiles.splice(i,1);continue}if(dist(player,p)<player.r+p.r&&player.inv<=0){projectiles.splice(i,1);hurt()}}
 if(player.keys&&!boss.alive&&player.y>690&&player.x>460&&player.x<540)state='won';
 shake=Math.max(0,shake-dt)}
}
function hurt(){player.hp--;player.inv=1.2;shake=.25;if(player.hp<=0)state='lost'}
function draw(){ctx.save();if(shake>0)ctx.translate((Math.random()-.5)*9,(Math.random()-.5)*9);
 ctx.fillStyle='#2a3a35';rect(0,0,W,H);
 // room floor
 ctx.fillStyle='#c29a55';rect(120,75,760,650);
 ctx.fillStyle='#b88f46';for(let y=90;y<720;y+=54)for(let x=135;x<880;x+=54){ctx.globalAlpha=.12;rect(x+(Math.floor(y/54)%2)*27,y,28,28);ctx.globalAlpha=1}
 // stone border
 ctx.fillStyle='#18201e';rect(95,50,810,26);rect(95,724,810,26);rect(95,50,25,700);rect(880,50,25,700);
 ctx.fillStyle='#58645d';for(let x=120;x<880;x+=50){rect(x,50,38,20);rect(x,730,38,20)}for(let y=75;y<725;y+=50){rect(100,y,20,38);rect(886,y,20,38)}
 // exits/door
 ctx.fillStyle='#101313';rect(445,725,110,75);ctx.fillStyle='#d0aa62';rect(478,746,44,54);
 const exitOpen=player.keys&&!boss.alive;if(exitOpen){ctx.fillStyle='#090d0c';rect(470,725,60,75);ctx.fillStyle='#e6c978';rect(466,722,7,78);rect(527,722,7,78);ctx.fillStyle='#d7bc72';rect(482,744,36,4)}else{ctx.fillStyle='#6f4328';rect(477,744,46,56);ctx.fillStyle='#c89d50';rect(487,753,26,47);circ(508,777,3);ctx.fillStyle='#101313';circ(508,777,1.5)}
 // pillars
 ctx.fillStyle='#77705a';for(const q of obstacles){rect(q.x,q.y,q.w,q.h);ctx.fillStyle='#aba174';rect(q.x+7,q.y+7,q.w-14,8);ctx.fillStyle='#77705a'}
 // decor torches
 drawTorch(170,125);drawTorch(830,125);drawTorch(170,665);drawTorch(830,665);
 // key
 if(!key.taken){ctx.fillStyle='#ffe17a';ctx.beginPath();ctx.arc(key.x,key.y,10,0,Math.PI*2);ctx.fill();ctx.fillRect(key.x-3,key.y+8,6,25);ctx.fillRect(key.x+3,key.y+24,10,5);ctx.fillStyle='#fff5b0';ctx.beginPath();ctx.arc(key.x,key.y,4,0,Math.PI*2);ctx.fill()}
 // enemies
 for(const e of enemies)if(e.alive)drawSlime(e);
 if(boss.alive)drawBoss();
 for(const p of projectiles){ctx.fillStyle='#f47e54';circ(p.x,p.y,p.r);ctx.fillStyle='#ffd08a';circ(p.x,p.y,p.r*.45)}
 drawPlayer();drawHUD();drawObjective();ctx.restore();
 if(state==='lost'||state==='won')drawOverlay();
}
function drawTorch(x,y){ctx.fillStyle='#6a3421';rect(x-5,y+10,10,25);ctx.fillStyle='#f59d35';ctx.beginPath();ctx.moveTo(x,y-12);ctx.quadraticCurveTo(x+17,y+5,x,y+17);ctx.quadraticCurveTo(x-17,y+5,x,y-12);ctx.fill();ctx.fillStyle='#ffe184';ctx.beginPath();ctx.moveTo(x,y-4);ctx.quadraticCurveTo(x+7,y+7,x,y+11);ctx.quadraticCurveTo(x-7,y+7,x,y-4);ctx.fill()}
function drawPlayer(){ctx.save();ctx.translate(player.x,player.y);if(player.inv>0&&Math.floor(player.inv*12)%2)ctx.globalAlpha=.35;
 ctx.fillStyle='#263e66';ctx.beginPath();ctx.ellipse(0,12,18,12,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d9a276';circ(0,-5,13);ctx.fillStyle='#d8b85b';ctx.beginPath();ctx.moveTo(-16,-7);ctx.lineTo(-11,-23);ctx.lineTo(12,-23);ctx.lineTo(17,-7);ctx.closePath();ctx.fill();ctx.fillStyle='#3a6b78';rect(-10,7,20,18);ctx.fillStyle='#7b3f2c';ctx.fillRect(-16,23,10,7);ctx.fillRect(6,23,10,7);
 ctx.fillStyle='#55352b';if(player.dir==='up')rect(-11,-14,22,5);ctx.restore();
 if(slash>0){ctx.save();ctx.strokeStyle='#fff5aa';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();let a={up:-Math.PI,down:0,left:-Math.PI/2,right:Math.PI/2}[player.dir];ctx.arc(player.x,player.y,42,a-.9,a+.9);ctx.stroke();ctx.restore()}}
function drawSlime(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle=e.flash>0?'#fff':'#62a96a';ctx.beginPath();ctx.moveTo(-18,12);ctx.quadraticCurveTo(-20,-18,0,-20);ctx.quadraticCurveTo(20,-18,18,12);ctx.quadraticCurveTo(8,22,-8,20);ctx.closePath();ctx.fill();ctx.fillStyle='#e9e4c8';circ(-7,-5,4);circ(7,-5,4);ctx.fillStyle='#202526';circ(-7,-5,2);circ(7,-5,2);ctx.restore()}
function drawBoss(){ctx.save();ctx.translate(boss.x,boss.y);ctx.fillStyle=boss.flash>0?'#fff':'#1e2b26';ctx.beginPath();ctx.moveTo(-42,20);ctx.quadraticCurveTo(-38,-38,0,-44);ctx.quadraticCurveTo(38,-38,42,20);ctx.quadraticCurveTo(28,42,0,38);ctx.quadraticCurveTo(-28,42,-42,20);ctx.fill();ctx.fillStyle='#8e2d31';ctx.beginPath();ctx.moveTo(-28,-22);ctx.lineTo(-18,-50);ctx.lineTo(-5,-29);ctx.lineTo(8,-50);ctx.lineTo(22,-24);ctx.fill();ctx.fillStyle='#d4be7a';circ(-18,-10,7);circ(18,-10,7);ctx.fillStyle='#ef6a57';circ(-18,-10,3);circ(18,-10,3);ctx.fillStyle='#fff0c2';rect(-15,18,30,7);ctx.restore()}
function drawHUD(){ctx.fillStyle='#17201e';rect(0,0,W,58);ctx.fillStyle='#cbbd91';ctx.font='bold 24px Georgia';ctx.fillText('DUNGEON',24,39);ctx.fillStyle=player.keys?'#ffe17a':'#55605a';ctx.beginPath();ctx.arc(895,29,12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e5d7a7';ctx.font='20px Georgia';ctx.fillText('KEY',914,37);for(let i=0;i<player.maxHp;i++)drawHeart(280+i*42,29,i>=player.hp);if(player.keys&&boss.alive){ctx.fillStyle='#1d2422';rect(355,9,290,14);ctx.fillStyle='#7e3033';rect(359,13,282*(boss.hp/boss.maxHp),6)}}
function drawObjective(){ctx.textAlign='center';ctx.fillStyle='rgba(20,26,24,.86)';ctx.fillRect(330,61,340,38);ctx.fillStyle='#eadb9d';ctx.font='bold 16px Georgia';let text=!player.keys?'Find the golden key':boss.alive?'Defeat the dungeon guardian':'Escape through the south door';ctx.fillText(text,500,86);ctx.textAlign='left'}
function drawOverlay(){ctx.fillStyle='rgba(10,14,13,.82)';rect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#f3dfa2';ctx.font='bold 68px Georgia';ctx.fillText(state==='won'?'CHAMPION':'GAME OVER',500,360);ctx.font='24px Georgia';ctx.fillStyle='#d9c997';ctx.fillText(state==='won'?'The dungeon is yours':'The dungeon remembers',500,405);ctx.fillStyle='#e4cf89';rect(410,450,180,54);ctx.fillStyle='#242924';ctx.font='bold 20px Georgia';ctx.fillText('PLAY AGAIN',500,483);ctx.textAlign='left'}


c.addEventListener('pointerdown',e=>{if(state==='lost'||state==='won'){const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;if(x>410&&x<590&&y>450&&y<504)location.reload();return}attack()});
for(const button of document.querySelectorAll('[data-dir]')){const dir=button.dataset.dir;button.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();touch[dir]=true;button.setPointerCapture(e.pointerId)});for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>touch[dir]=false)}
document.getElementById('attack-button').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attack()});
let last=performance.now();function loop(now){let dt=Math.min(.033,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
