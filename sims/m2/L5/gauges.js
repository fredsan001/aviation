// Gauge drawing library (2D canvas). Shared by the 3D videos and the simulations.
// Every draw fn: (ctx, S, st) where S = canvas size in px, st = state object.
(function(root){
const D2R=Math.PI/180;
const COL={teal:'#14b8a6',violet:'#a78bfa',vac:'#64748b',ok:'#22c55e',yel:'#facc15',red:'#ef4444',org:'#f97316',sky:'#2f7fd1',gnd:'#8a5a2b'};
function face(c,S,label){
  const r=S/2;c.save();c.clearRect(0,0,S,S);c.translate(r,r);
  const g=c.createRadialGradient(0,-r*.2,r*.1,0,0,r);g.addColorStop(0,'#2a2f38');g.addColorStop(1,'#0d0f13');
  c.beginPath();c.arc(0,0,r*.98,0,7);c.fillStyle='#050608';c.fill();
  c.beginPath();c.arc(0,0,r*.92,0,7);c.fillStyle=g;c.fill();
  if(label){c.fillStyle='#cfd5df';c.font=`600 ${S*.045}px Inter,Arial`;c.textAlign='center';label.split('\n').forEach((l,i)=>c.fillText(l,0,r*.30+i*S*.055));}
  return r;
}
function glass(c,S){const r=S/2;const g=c.createLinearGradient(-r,-r,r*.3,r*.3);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(.5,'rgba(255,255,255,0)');c.beginPath();c.arc(0,0,r*.92,0,7);c.fillStyle=g;c.fill();
  c.beginPath();c.arc(0,0,r*.95,0,7);c.lineWidth=S*.03;c.strokeStyle='#1b1e24';c.stroke();c.restore();}
function needle(c,ang,len,w,col,tail){c.save();c.rotate(ang);c.beginPath();c.moveTo(-w,(tail||0.15)*len);c.lineTo(-w*.5,-len*.92);c.lineTo(0,-len);c.lineTo(w*.5,-len*.92);c.lineTo(w,(tail||0.15)*len);c.closePath();c.fillStyle=col||'#f4f4f4';c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=6;c.fill();c.restore();}
function hub(c,r){c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#222';c.fill();c.lineWidth=2;c.strokeStyle='#555';c.stroke();}
function arc(c,r,a0,a1,w,col){c.beginPath();c.arc(0,0,r,a0-Math.PI/2,a1-Math.PI/2);c.lineWidth=w;c.strokeStyle=col;c.stroke();}
function ticks(c,r,a0,a1,n,len,w,col){for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;c.save();c.rotate(a);c.fillStyle=col||'#eee';c.fillRect(-w/2,-r,w,len);c.restore();}}
function txt(c,s,x,y,sz,col,wt){c.fillStyle=col||'#f2f2f2';c.font=`${wt||700} ${sz}px Inter,Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);}

// ---------- Airspeed (C172S arcs, knots) ----------
const asiAng=v=>{v=Math.max(0,Math.min(200,v));return (v<40? -160+ (v/40)*20 : -140 + (v-40)/160*290)*D2R;};
function asi(c,S,st){const r=face(c,S,'AIRSPEED\nKNOTS');
  const A=st.arcs||{w0:40,w1:85,g0:48,g1:129,y1:163};
  arc(c,r*.84,asiAng(A.g0),asiAng(A.g1),r*.07,COL.ok);
  arc(c,r*.84,asiAng(A.g1),asiAng(A.y1),r*.07,COL.yel);
  arc(c,r*.75,asiAng(A.w0),asiAng(A.w1),r*.06,'#f5f5f5');
  c.save();c.rotate(asiAng(A.y1));c.fillStyle=COL.red;c.fillRect(-r*.025,-r*.9,r*.05,r*.16);c.restore();
  for(let v=40;v<=200;v+=10){c.save();c.rotate(asiAng(v));c.fillStyle='#eee';const L=v%20?r*.07:r*.12;c.fillRect(-r*.012,-r*.9,r*.024,L);c.restore();}
  for(let v=40;v<=200;v+=20){const a=asiAng(v);txt(c,v,Math.sin(a)*r*.6,-Math.cos(a)*r*.6,r*.13);}
  if(st.hl){const a0=asiAng(st.hl[0]),a1=asiAng(st.hl[1]);c.beginPath();c.arc(0,0,r*.84,a0-Math.PI/2,a1-Math.PI/2);c.lineWidth=r*.16;c.strokeStyle='rgba(255,255,255,'+(0.25+0.25*Math.sin((st.t||0)*6))+')';c.stroke();}
  if(st.x){xmark(c,r);}
  needle(c,asiAng(st.v||0),r*.82,r*.045);hub(c,r*.08);glass(c,S);}
// ---------- Altimeter (3 hands + Kollsman) ----------
function alt(c,S,st){const r=face(c,S,'');txt(c,'ALT',0,-r*.32,r*.08,'#ccc',600);
  for(let i=0;i<50;i++){c.save();c.rotate(i/50*2*Math.PI);c.fillStyle='#eee';const L=i%5?r*.07:r*.13;c.fillRect(-r*.012,-r*.9,r*.024,L);c.restore();}
  for(let i=0;i<10;i++){const a=i/10*2*Math.PI;txt(c,i,Math.sin(a)*r*.64,-Math.cos(a)*r*.64,r*.17);}
  // kollsman window
  c.fillStyle='#000';c.fillRect(r*.36,-r*.09,r*.42,r*.18);c.strokeStyle='#666';c.lineWidth=2;c.strokeRect(r*.36,-r*.09,r*.42,r*.18);
  txt(c,(st.k||29.92).toFixed(2),r*.57,0,r*.12,st.khl?COL.yel:'#fff',700);
  txt(c,'100 FEET',0,r*.36,r*.07,'#bbb',600);
  const h=st.h||0;
  needle(c,(h/100000)*2*Math.PI,r*.86,r*.012,'#ddd',0.05); // 10,000 hand (thin w/ triangle)
  c.save();c.rotate((h/100000)*2*Math.PI);c.beginPath();c.moveTo(0,-r*.86);c.lineTo(-r*.05,-r*.76);c.lineTo(r*.05,-r*.76);c.fillStyle='#fff';c.fill();c.restore();
  needle(c,(h/10000)*2*Math.PI,r*.5,r*.06,'#f2f2f2');
  needle(c,(h/1000)*2*Math.PI,r*.82,r*.035,'#fff');
  if(st.x)xmark(c,r);
  hub(c,r*.07);glass(c,S);}
// ---------- VSI ----------
const vsiAng=v=>(-90+Math.max(-2000,Math.min(2000,v))/2000*170)*D2R;
function vsi(c,S,st){const r=face(c,S,'');
  for(let v=-2000;v<=2000;v+=100){c.save();c.rotate(vsiAng(v));c.fillStyle='#eee';const L=v%500?r*.07:r*.14;c.fillRect(-r*.012,-r*.9,r*.024,L);c.restore();}
  [0,5,10,15,20].forEach(n=>{[1,-1].forEach(s=>{if(n===0&&s<0)return;const a=vsiAng(s*n*100);txt(c,n,Math.sin(a)*r*.62,-Math.cos(a)*r*.62,r*.15);});});
  txt(c,'UP',-r*.22,-r*.32,r*.09,'#ccc',600);txt(c,'DOWN',-r*.22,r*.32,r*.09,'#ccc',600);
  txt(c,'VERTICAL SPEED',r*.18,-r*.08,r*.055,'#ccc',600);txt(c,'100 FEET PER MIN',r*.18,r*.06,r*.05,'#aaa',600);
  if(st.x)xmark(c,r);
  needle(c,vsiAng(st.v||0),r*.84,r*.045);hub(c,r*.08);glass(c,S);}
// ---------- Attitude indicator ----------
function ai(c,S,st){const r=S/2;c.save();c.clearRect(0,0,S,S);c.translate(r,r);
  c.beginPath();c.arc(0,0,r*.98,0,7);c.fillStyle='#050608';c.fill();
  c.save();c.beginPath();c.arc(0,0,r*.9,0,7);c.clip();
  const roll=(st.roll||0)*D2R,pp=(st.pitch||0)*r*.035;
  c.rotate(-roll);
  c.fillStyle=COL.sky;c.fillRect(-r*2,-r*2+pp,r*4,r*2);c.fillStyle=COL.gnd;c.fillRect(-r*2,pp,r*4,r*2);
  c.fillStyle='#fff';c.fillRect(-r*2,pp-1.5,r*4,3);
  for(let p=-20;p<=20;p+=5){if(!p)continue;const y=pp-p*r*.035,w=p%10?r*.12:r*.24;c.fillRect(-w,y-1,w*2,2.4);if(!(p%10)){txt(c,Math.abs(p),w+r*.09,y,r*.07,'#fff');}}
  // bank pointer on gyro card
  c.beginPath();c.moveTo(0,-r*.7);c.lineTo(-r*.06,-r*.6);c.lineTo(r*.06,-r*.6);c.fillStyle='#fff';c.fill();
  c.restore();
  // fixed bank scale
  [-60,-30,-20,-10,0,10,20,30,60].forEach(b=>{c.save();c.rotate(b*D2R);c.fillStyle='#fff';if(b===0){c.beginPath();c.moveTo(0,-r*.72);c.lineTo(-r*.06,-r*.86);c.lineTo(r*.06,-r*.86);c.fill();}else c.fillRect(-r*.015,-r*.9,r*.03,Math.abs(b)%30?r*.08:r*.15);c.restore();});
  if(st.hlBank){c.save();c.beginPath();c.arc(0,0,r*.84,-Math.PI/2-60*D2R,-Math.PI/2+60*D2R);c.lineWidth=r*.14;c.strokeStyle='rgba(250,204,21,.35)';c.stroke();c.restore();}
  // miniature airplane
  c.fillStyle=COL.org;c.fillRect(-r*.5,-r*.02,r*.32,r*.05);c.fillRect(r*.18,-r*.02,r*.32,r*.05);c.beginPath();c.arc(0,0,r*.04,0,7);c.fill();
  c.fillRect(-r*.18,-r*.02,r*.05,r*.1);c.fillRect(r*.13,-r*.02,r*.05,r*.1);
  if(st.x)xmark(c,r);
  glass(c,S);}
// ---------- Heading indicator ----------
function hi(c,S,st){const r=face(c,S,'');const h=(st.h||0)*D2R;
  c.save();c.rotate(-h);
  for(let d=0;d<360;d+=5){c.save();c.rotate(d*D2R);c.fillStyle='#eee';const L=d%10?r*.06:r*.11;c.fillRect(-r*.01,-r*.88,r*.02,L);c.restore();}
  for(let d=0;d<360;d+=30){const l={0:'N',90:'E',180:'S',270:'W'}[d]||String(d/10);c.save();c.rotate(d*D2R);txt(c,l,0,-r*.63,r*(l.length>1?.13:.16),d%90?'#fff':COL.yel);c.restore();}
  c.restore();
  // fixed aircraft + lubber
  c.fillStyle=COL.org;c.beginPath();c.moveTo(0,-r*.3);c.lineTo(r*.05,-r*.1);c.lineTo(r*.32,0);c.lineTo(r*.32,r*.05);c.lineTo(r*.05,r*.03);c.lineTo(r*.04,r*.22);c.lineTo(r*.12,r*.28);c.lineTo(-r*.12,r*.28);c.lineTo(-r*.04,r*.22);c.lineTo(-r*.05,r*.03);c.lineTo(-r*.32,r*.05);c.lineTo(-r*.32,0);c.lineTo(-r*.05,-r*.1);c.closePath();c.fill();
  c.fillStyle=COL.org;c.fillRect(-r*.015,-r*.96,r*.03,r*.18);
  if(st.compass!=null){txt(c,'Brújula '+String(Math.round(st.compass)).padStart(3,'0')+'°',0,r*.5,r*.08,'#9fe');}
  if(st.x)xmark(c,r);
  glass(c,S);}
// ---------- Turn coordinator ----------
function tc(c,S,st){const r=face(c,S,'');
  txt(c,'TURN COORDINATOR',0,-r*.62,r*.065,'#ccc',600);
  txt(c,'L',-r*.72,r*.12,r*.11);txt(c,'R',r*.72,r*.12,r*.11);txt(c,'2 MIN',0,r*.36,r*.07,'#ccc',600);
  txt(c,'NO PITCH',0,r*.74,r*.055,'#aaa',600);txt(c,'INFORMATION',0,r*.82,r*.055,'#aaa',600);
  // marks: level and standard rate
  [[-90,0],[90,0],[-90+20,1],[90+20,1]].forEach(([a,k])=>{});
  c.fillStyle='#fff';[0,1].forEach(k=>{[-1,1].forEach(s=>{c.save();c.rotate(s*(90+k*20)*D2R);c.fillRect(-r*.02,-r*.82,r*.04,r*.16);c.restore();});});
  // ball tube
  c.save();c.translate(0,r*.08);c.beginPath();c.arc(0,-r*.55,r*.95,Math.PI/2-0.33,Math.PI/2+0.33);c.lineWidth=r*.16;c.strokeStyle='#d8d0a8';c.stroke();
  c.fillStyle='#111';c.fillRect(-r*.1,r*.3,r*.02,r*.15);c.fillRect(r*.08,r*.3,r*.02,r*.15);
  const b=Math.max(-1,Math.min(1,st.ball||0))*0.28;c.beginPath();c.arc(Math.sin(b)*r*.95,-r*.55+Math.cos(b)*r*.95,r*.065,0,7);c.fillStyle='#111';c.fill();c.restore();
  // airplane
  const rate=(st.rate||0); c.save();c.rotate(rate/3*20*D2R);
  c.fillStyle='#fff';c.fillRect(-r*.66,-r*.025,r*1.32,r*.05);c.beginPath();c.arc(0,0,r*.08,0,7);c.fill();c.fillRect(-r*.02,-r*.2,r*.04,r*.16);c.fillRect(-r*.14,r*.06,r*.28,r*.04);c.restore();
  if(st.x)xmark(c,r);
  hub(c,r*.0001);glass(c,S);}
// ---------- Turn & slip (needle) ----------
function ts(c,S,st){const r=face(c,S,'');txt(c,'TURN & SLIP',0,-r*.6,r*.07,'#ccc',600);
  [-1,1].forEach(s=>{c.save();c.rotate(s*20*D2R);c.fillStyle='#fff';c.fillRect(-r*.04,-r*.85,r*.08,r*.12);c.restore();});c.fillStyle='#fff';c.fillRect(-r*.02,-r*.88,r*.04,r*.14);
  c.save();c.translate(0,r*.08);c.beginPath();c.arc(0,-r*.55,r*.95,Math.PI/2-0.33,Math.PI/2+0.33);c.lineWidth=r*.16;c.strokeStyle='#d8d0a8';c.stroke();
  const b=Math.max(-1,Math.min(1,st.ball||0))*0.28;c.beginPath();c.arc(Math.sin(b)*r*.95,-r*.55+Math.cos(b)*r*.95,r*.065,0,7);c.fillStyle='#111';c.fill();c.restore();
  c.save();c.translate(0,r*.25);needle(c,(st.rate||0)/3*20*D2R,r*1.05,r*.03);c.restore();glass(c,S);}
// ---------- Suction ----------
const sucAng=v=>(-120+Math.max(0,Math.min(10,v))/10*240)*D2R;
function suc(c,S,st){const r=face(c,S,'SUCTION\nIN HG');
  arc(c,r*.82,sucAng(4.5),sucAng(5.5),r*.1,COL.ok);
  for(let v=0;v<=10;v++){c.save();c.rotate(sucAng(v));c.fillStyle='#eee';c.fillRect(-r*.015,-r*.9,r*.03,v%2?r*.08:r*.14);c.restore();}
  for(let v=0;v<=10;v+=2){const a=sucAng(v);txt(c,v,Math.sin(a)*r*.62,-Math.cos(a)*r*.62,r*.15);}
  needle(c,sucAng(st.v||0),r*.82,r*.045);hub(c,r*.08);glass(c,S);}
// ---------- Wet compass (card window), w x h canvas ----------
function compass(c,W,H,st){c.save();c.clearRect(0,0,W,H);
  c.fillStyle='#08090b';c.fillRect(0,0,W,H);
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#111');g.addColorStop(.5,'#2b2b2b');g.addColorStop(1,'#111');
  c.fillStyle=g;c.fillRect(W*.05,H*.15,W*.9,H*.7);
  const h=((st.h||0)%360+360)%360, ppd=W*.9/70; // 70 deg visible
  c.save();c.beginPath();c.rect(W*.05,H*.15,W*.9,H*.7);c.clip();
  for(let d=Math.floor(h-40);d<=h+40;d++){const x=W/2-(d-h)*ppd;const dd=((d%360)+360)%360;
    if(dd%5===0){c.fillStyle='#eee';c.fillRect(x-1.5,H*.18,3,dd%10?H*.1:H*.17);}
    if(dd%30===0){const l={0:'N',90:'E',180:'S',270:'W'}[dd]||String(dd/10);txt(c,l,x,H*.58,H*.24,dd%90?'#fff':'#ffd84d');}}
  c.restore();
  c.fillStyle=COL.org;c.fillRect(W/2-2,H*.08,4,H*.84);
  c.restore();}
function xmark(c,r){c.save();c.strokeStyle=COL.red;c.lineWidth=r*.09;c.lineCap='round';c.beginPath();c.moveTo(-r*.6,-r*.6);c.lineTo(r*.6,r*.6);c.moveTo(r*.6,-r*.6);c.lineTo(-r*.6,r*.6);c.stroke();c.restore();}

// ---------- G1000 PFD (W x H) ----------
function pfd(c,W,H,st){c.save();c.clearRect(0,0,W,H);
  const roll=(st.roll||0)*D2R,pitch=st.pitch||0,cx=W/2,cy=H*.42,pp=H*.012;
  c.fillStyle='#000';c.fillRect(0,0,W,H);
  c.save();c.beginPath();c.rect(0,H*.06,W,H*.94);c.clip();c.translate(cx,cy);c.rotate(-roll);
  const sg=c.createLinearGradient(0,-H,0,0);sg.addColorStop(0,'#1e5bb8');sg.addColorStop(1,'#5aa0f0');c.fillStyle=sg;c.fillRect(-W*2,-H*2+pitch*pp,W*4,H*2);
  const gg=c.createLinearGradient(0,0,0,H);gg.addColorStop(0,'#8a5a2b');gg.addColorStop(1,'#4a2f14');c.fillStyle=gg;c.fillRect(-W*2,pitch*pp,W*4,H*2);
  c.fillStyle='#fff';c.fillRect(-W*2,pitch*pp-1,W*4,2);
  for(let p=-20;p<=20;p+=5){if(!p)continue;const y=pitch*pp-p*pp,w=p%10?W*.03:W*.07;c.fillRect(-w,y-1,w*2,2);if(!(p%10)){txt(c,Math.abs(p),w+W*.025,y,H*.028,'#fff');}}
  c.restore();
  // aircraft symbol
  c.fillStyle='#ffd400';c.beginPath();c.moveTo(cx,cy);c.lineTo(cx-W*.1,cy+H*.05);c.lineTo(cx-W*.06,cy+H*.05);c.closePath();c.fill();c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+W*.1,cy+H*.05);c.lineTo(cx+W*.06,cy+H*.05);c.closePath();c.fill();
  // speed tape
  const tape=(x,w,val,step,px,fmt,hl)=>{c.fillStyle='rgba(40,40,50,.7)';c.fillRect(x,H*.14,w,H*.56);c.save();c.beginPath();c.rect(x,H*.14,w,H*.56);c.clip();
    for(let v=Math.floor((val-6*step)/step)*step;v<=val+6*step;v+=step){const y=cy-(v-val)/step*px;c.fillStyle='#fff';c.fillRect(x+w-12,y-1,12,2);if(fmt(v)!=null)txt(c,fmt(v),x+w*.45,y,H*.03,'#fff',600);}c.restore();
    c.fillStyle='#000';c.fillRect(x+4,cy-H*.035,w-8,H*.07);c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(x+4,cy-H*.035,w-8,H*.07);txt(c,Math.round(val),x+w/2,cy,H*.045,'#fff',700);
    if(hl){c.strokeStyle='#ffd84d';c.lineWidth=4;c.strokeRect(x,H*.14,w,H*.56);} };
  if(st.xs){c.fillStyle='#000';c.fillRect(W*.06,H*.14,W*.12,H*.56);c.save();c.translate(W*.12,cy);xmark(c,W*.08);c.restore();}
  else tape(W*.06,W*.12,st.ias||0,10,H*.07,v=>v%20?null:v,st.hlS);
  if(st.xa){c.fillStyle='#000';c.fillRect(W*.76,H*.14,W*.14,H*.56);c.save();c.translate(W*.83,cy);xmark(c,W*.08);c.restore();}
  else tape(W*.76,W*.14,st.alt||0,100,H*.07,v=>v%200?null:v,st.hlA);
  // vsi strip
  c.fillStyle='rgba(40,40,50,.7)';c.fillRect(W*.91,H*.2,W*.05,H*.44);const vy=cy-Math.max(-2000,Math.min(2000,st.vs||0))/2000*H*.2;c.fillStyle='#fff';c.fillRect(W*.91,vy-2,W*.05,4);if(st.hlV){c.strokeStyle='#ffd84d';c.lineWidth=4;c.strokeRect(W*.91,H*.2,W*.05,H*.44);}
  // HSI
  const hr=H*.2,hx=cx,hy=H*.86; c.save();c.translate(hx,hy);c.beginPath();c.arc(0,0,hr,0,7);c.fillStyle='rgba(30,30,40,.9)';c.fill();c.rotate(-(st.hdg||0)*D2R);
  for(let d=0;d<360;d+=10){c.save();c.rotate(d*D2R);c.fillStyle='#fff';c.fillRect(-1,-hr,2,d%30?hr*.08:hr*.15);if(d%30===0){const l={0:'N',90:'E',180:'S',270:'W'}[d]||String(d/10);txt(c,l,0,-hr*.75,H*.03,'#fff');}c.restore();}
  c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(hx,hy-hr*.4);c.lineTo(hx-8,hy-hr*.2);c.lineTo(hx+8,hy-hr*.2);c.fill();
  c.fillStyle='#000';c.fillRect(hx-W*.04,hy-hr-H*.05,W*.08,H*.045);txt(c,String(Math.round(((st.hdg||0)%360+360)%360)).padStart(3,'0')+'°',hx,hy-hr-H*.028,H*.032,'#fff');
  if(st.hlH){c.beginPath();c.arc(hx,hy,hr+4,0,7);c.strokeStyle='#ffd84d';c.lineWidth=4;c.stroke();}
  if(st.xai){c.save();c.translate(cx,cy);xmark(c,H*.2);c.restore();}
  c.fillStyle='#111';c.fillRect(0,0,W,H*.06);txt(c,'PFD',W*.05,H*.03,H*.03,'#9fe');
  c.restore();}
function mfd(c,W,H,st){c.save();c.fillStyle='#000';c.fillRect(0,0,W,H);
  if(st.rev){pfd(c,W,H,st);c.fillStyle='rgba(0,0,0,.85)';c.fillRect(0,H*.06,W*.2,H*.94);txt(c,'MOTOR',W*.1,H*.12,H*.03,'#9fe');
    ['RPM 2300','OIL P','OIL T','EGT','FUEL'].forEach((l,i)=>{txt(c,l,W*.1,H*(.2+i*.12),H*.026,'#fff',600);c.fillStyle='#22c55e';c.fillRect(W*.03,H*(.23+i*.12),W*.14*(0.55+0.07*i),H*.02);});c.restore();return;}
  // map
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1b3b20');g.addColorStop(1,'#2a4a2a');c.fillStyle=g;c.fillRect(W*.2,H*.06,W*.8,H*.94);
  c.strokeStyle='#4aa3ff';c.lineWidth=3;c.beginPath();c.moveTo(W*.3,H*.9);c.bezierCurveTo(W*.5,H*.6,W*.6,H*.5,W*.9,H*.2);c.stroke();
  c.strokeStyle='#e040fb';c.lineWidth=4;c.beginPath();c.moveTo(W*.6,H*.85);c.lineTo(W*.6,H*.2);c.stroke();
  c.fillStyle='#fff';c.beginPath();c.moveTo(W*.6,H*.55);c.lineTo(W*.585,H*.6);c.lineTo(W*.615,H*.6);c.fill();
  c.fillStyle='#111';c.fillRect(0,H*.06,W*.2,H*.94);txt(c,'MOTOR',W*.1,H*.12,H*.03,'#9fe');
  ['RPM 2300','OIL P','OIL T','EGT','FUEL'].forEach((l,i)=>{txt(c,l,W*.1,H*(.2+i*.12),H*.026,'#fff',600);c.fillStyle='#22c55e';c.fillRect(W*.03,H*(.23+i*.12),W*.14*(0.55+0.07*i),H*.02);});
  c.fillStyle='#111';c.fillRect(0,0,W,H*.06);txt(c,'MFD',W*.05,H*.03,H*.03,'#9fe');c.restore();}

root.G={asi,alt,vsi,ai,hi,tc,ts,suc,compass,pfd,mfd,COL,asiAng,vsiAng};
})(typeof window!=='undefined'?window:globalThis);
