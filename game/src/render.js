// The Lighthouse Keeper's Cat — painterly scene renderer (revision 1)
// Canvas 2D, 1280x720. Exports drawScene(ctx, state, t).
// No flat fills: every surface is layered gradients + stipple + brush strokes.

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const R = mulberry32(20261206);
function rr(a,b){return a+R()*(b-a);}
// Deterministic texture specks, generated once so the painting never flickers.
const SPECKS=[]; for(let i=0;i<900;i++) SPECKS.push([rr(0,1280),rr(0,720),rr(0.6,2.4),rr(0.04,0.16),R()<0.5?0:1]);
const BRICKS=[]; for(let y=0;y<9;y++){const off=(y%2)*46; for(let x=-1;x<15;x++) BRICKS.push([x*92+off,y*62,rr(-14,14),rr(0,1)]);}
const PLANKS=[]; for(let i=0;i<7;i++) PLANKS.push([rr(0,1),rr(0,1)]);
const RAIN=[]; for(let i=0;i<130;i++) RAIN.push([rr(0,1280),rr(0,720),rr(14,30),rr(0.5,1)]);
const MOTES=[]; for(let i=0;i<46;i++) MOTES.push([rr(0,1280),rr(0,720),rr(1,3.2),rr(0.2,0.9)]);
const WAVES=[]; for(let i=0;i<26;i++) WAVES.push([rr(0,300),rr(0,1),rr(18,60),rr(0.5,1.6)]);

function lg(ctx,x0,y0,x1,y1,stops){const g=ctx.createLinearGradient(x0,y0,x1,y1);for(const[o,c]of stops)g.addColorStop(o,c);return g;}
function rg(ctx,x,y,r0,r1,stops){const g=ctx.createRadialGradient(x,y,r0,x,y,r1);for(const[o,c]of stops)g.addColorStop(o,c);return g;}
function brush(ctx,x,y,w,h,angle,col,alpha){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=alpha;ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,w/2,h/2,0,0,Math.PI*2);ctx.fill();ctx.restore();}
function speckle(ctx,region,alphaMul){
  ctx.save();
  for(const s of SPECKS){ if(region && (s[0]<region[0]||s[0]>region[2]||s[1]<region[1]||s[1]>region[3])) continue;
    ctx.globalAlpha=s[3]*alphaMul; ctx.fillStyle=s[4]?'#ffe9c4':'#1a1208';
    ctx.beginPath(); ctx.arc(s[0],s[1],s[2],0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
function plaque(ctx,x,y,text,active){
  ctx.save(); ctx.font='600 15px Georgia, "Times New Roman", serif';
  const w=ctx.measureText(text).width+26, h=26, px=x-w/2, py=y;
  ctx.shadowColor='rgba(0,0,0,0.55)'; ctx.shadowBlur=8; ctx.shadowOffsetY=3;
  ctx.fillStyle='rgba(24,16,8,0.82)';
  ctx.beginPath(); ctx.roundRect(px,py,w,h,13); ctx.fill();
  ctx.shadowColor='transparent';
  ctx.strokeStyle= active?'#ffd97a':'rgba(212,175,105,0.85)'; ctx.lineWidth= active?2:1.2;
  ctx.beginPath(); ctx.roundRect(px+1.5,py+1.5,w-3,h-3,11.5); ctx.stroke();
  ctx.fillStyle= active?'#ffe9a8':'#e8c87e'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(text, x, py+h/2+0.5); ctx.restore();
}
function glow(ctx,x,y,r,alpha,col){
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const g=rg(ctx,x,y,0,r,[[0,col.replace('A',String(alpha))],[0.55,col.replace('A',String(alpha*0.45))],[1,col.replace('A','0')]]);
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); ctx.restore();
}
function hotspot(ctx,x,y,label,hot){
  const pulse=0.5+0.5*Math.sin(hot.t/420);
  const a= hot.hovered ? 0.95 : 0.42+0.28*pulse;
  glow(ctx,x,y, hot.hovered?64:46, a, 'rgba(255,190,90,A)');
  ctx.save(); ctx.fillStyle='rgba(255,214,130,0.95)';
  ctx.beginPath(); ctx.arc(x,y, hot.hovered?5:3.5,0,Math.PI*2); ctx.fill(); ctx.restore();
  plaque(ctx,x,y+16,label,hot.hovered);
}

export function drawScene(ctx, state, t){
  const s=state||{};
  const inv=s.inventory||[];
  const hasKey=inv.includes('key'), hasOil=inv.includes('oil');
  const lit=!!s.lampLit, won=!!s.won;
  const hotId=s.hovered||null;
  const hot=(id)=>({t, hovered: hotId===id || (typeof s.focused==='number' && false)});
  const W=1280,H=720;
  ctx.save(); ctx.clearRect(0,0,W,H);

  // ---- 1. STONE / BRICK WALL (warm plaster over old brick, brushy) ----
  ctx.fillStyle=lg(ctx,0,0,0,H,[[0,'#4a3423'],[0.45,'#5d4128'],[0.8,'#3c2a1a'],[1,'#2c1e12']]);
  ctx.fillRect(0,0,W,H);
  for(const b of BRICKS){
    const bx=b[0], by=b[1], v=b[2];
    ctx.fillStyle=`rgb(${96+v},${66+v*0.7|0},${40+v*0.5|0})`;
    ctx.globalAlpha=0.34; ctx.fillRect(bx+3,by+3,86,54); ctx.globalAlpha=1;
    ctx.fillStyle='rgba(255,220,170,0.08)'; ctx.fillRect(bx+3,by+3,86,5);
    ctx.fillStyle='rgba(0,0,0,0.14)'; ctx.fillRect(bx+3,by+52,86,5);
  }
  for(let i=0;i<60;i++) brush(ctx,rr(0,1280),rr(0,560),rr(60,190),rr(8,22),rr(-0.4,0.4), i%2?'#7a5230':'#2e1f13', rr(0.05,0.12));
  speckle(ctx,[0,0,1280,560],0.9);
  // soft cool moon-wash from the window side when unlit
  if(!lit){ ctx.fillStyle=rg(ctx,220,200,40,560,[[0,'rgba(120,150,220,0.20)'],[1,'rgba(120,150,220,0)']]); ctx.fillRect(0,0,W,H); }

  // ---- 2. STORM WINDOW (70,80,300,260) : painted sky, sea, ship ----
  const wx=70, wy=80, ww=300, wh=260;
  ctx.save(); ctx.beginPath(); ctx.rect(wx,wy,ww,wh); ctx.clip();
  ctx.fillStyle=lg(ctx,wx,wy,wx,wy+wh,[[0,'#1b2340'],[0.42,'#3a3f6e'],[0.62,'#6b5a8a'],[0.78,'#2c3a5e'],[1,'#101a33']]);
  ctx.fillRect(wx,wy,ww,wh);
  // moon + halo
  ctx.fillStyle=rg(ctx,wx+228,wy+52,4,90,[[0,'rgba(244,236,200,0.95)'],[0.25,'rgba(240,228,180,0.35)'],[1,'rgba(240,228,180,0)']]);
  ctx.fillRect(wx,wy,ww,wh);
  ctx.fillStyle='#f6efcf'; ctx.beginPath(); ctx.arc(wx+228,wy+52,17,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(190,175,130,0.5)'; ctx.beginPath(); ctx.arc(wx+222,wy+47,4,0,Math.PI*2); ctx.arc(wx+233,wy+58,3,0,Math.PI*2); ctx.fill();
  // clouds, painterly blobs drifting slowly with t
  const drift=(t*0.008)%80;
  for(let i=0;i<9;i++){
    const cx=wx+((i*97+drift)%340)-20, cy=wy+26+i*22;
    brush(ctx,cx,cy,150,26,rr(-0.1,0.1),'#2a2f52',0.75);
    brush(ctx,cx+22,cy+8,120,20,0,'#565a8f',0.5);
    brush(ctx,cx-14,cy-6,90,16,0,'#8f86b8',0.35);
  }
  // sea
  const seaY=wy+196;
  ctx.fillStyle=lg(ctx,wx,seaY,wx,wy+wh,[[0,'#2e4a6e'],[0.5,'#1d3352'],[1,'#0c1830']]);
  ctx.fillRect(wx,seaY,ww,wh-(seaY-wy));
  for(const wv of WAVES){
    const ph=(t*0.0011+wv[1]*6)%1;
    ctx.strokeStyle=`rgba(190,215,245,${0.25+0.3*(1-ph)})`; ctx.lineWidth=wv[3];
    ctx.beginPath();
    for(let x=0;x<=wv[2];x+=6){ const yy=seaY+12+wv[1]*42+Math.sin((x+ph*90)/14)*4; x===0?ctx.moveTo(wx+wv[0]+x,yy):ctx.lineTo(wx+wv[0]+x,yy); }
    ctx.stroke();
  }
  // little ship waiting, bobbing
  const shipX=wx+118, shipY=seaY+26+Math.sin(t*0.0012)*3.5;
  ctx.fillStyle='#0a0f1e';
  ctx.beginPath(); ctx.moveTo(shipX-34,shipY); ctx.lineTo(shipX+34,shipY); ctx.lineTo(shipX+22,shipY+13); ctx.lineTo(shipX-22,shipY+13); ctx.closePath(); ctx.fill();
  ctx.fillRect(shipX-2,shipY-34,3,34);
  ctx.beginPath(); ctx.moveTo(shipX+1,shipY-34); ctx.lineTo(shipX+24,shipY-6); ctx.lineTo(shipX+1,shipY-6); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,210,110,0.9)'; ctx.beginPath(); ctx.arc(shipX,shipY-8,2.6,0,Math.PI*2); ctx.fill();
  // rain streaks through the glass
  ctx.strokeStyle='rgba(200,220,255,0.4)'; ctx.lineWidth=1;
  for(const rn of RAIN){
    const rx=wx+((rn[0]+t*0.22)%ww), ry=wy+((rn[1]+t*0.55)%wh);
    ctx.beginPath(); ctx.moveTo(rx,ry); ctx.lineTo(rx-4,ry+rn[2]); ctx.stroke();
  }
  // lightning flash, rare
  const flashCycle=(t%9000);
  if(flashCycle<140){ ctx.fillStyle=`rgba(220,230,255,${0.10*(1-flashCycle/140)})`; ctx.fillRect(wx,wy,ww,wh); }
  ctx.restore();
  // window frame: dark wood + mullions + sill, with brass latch
  ctx.fillStyle='#3a2412'; ctx.fillRect(wx-10,wy-10,ww+20,14); ctx.fillRect(wx-10,wy+wh-4,ww+20,16);
  ctx.fillStyle='#4a2f16'; ctx.fillRect(wx-10,wy-10,14,wh+20); ctx.fillRect(wx+ww-4,wy-10,14,wh+20);
  ctx.fillStyle='rgba(255,220,170,0.16)'; ctx.fillRect(wx-10,wy-10,ww+20,3);
  ctx.fillStyle='#2e1c0d'; ctx.fillRect(wx+ww/2-4,wy,8,wh); ctx.fillRect(wx,wy+wh/2-4,ww,8);
  ctx.fillStyle='#8a6a2f'; ctx.beginPath(); ctx.arc(wx+ww-22,wy+wh/2,6,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(255,235,180,0.5)'; ctx.beginPath(); ctx.arc(wx+ww-24,wy+wh/2-2,2,0,Math.PI*2); ctx.fill();
  // rain on sill + cold puddle light
  ctx.fillStyle=rg(ctx,wx+150,wy+wh+8,4,120,[[0,'rgba(150,180,240,0.28)'],[1,'rgba(150,180,240,0)']]);
  ctx.fillRect(wx-20,wy+wh,ww+40,26);

  // ---- 3. WOODEN FLOOR (y 545..720) ----
  const fy=545;
  ctx.fillStyle=lg(ctx,0,fy,0,H,[[0,'#6b4423'],[0.4,'#7d4f28'],[1,'#3a2412']]);
  ctx.fillRect(0,fy,W,H-fy);
  for(let p=0;p<6;p++){
    const py=fy+p*30;
    ctx.fillStyle=`rgba(0,0,0,0.35)`; ctx.fillRect(0,py,W,3);
    ctx.fillStyle='rgba(255,210,150,0.13)'; ctx.fillRect(0,py+3,W,2);
    for(let k=0;k<9;k++){
      ctx.strokeStyle=`rgba(60,32,10,${0.25+PLANKS[p][0]*0.25})`; ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.moveTo(40+k*140+PLANKS[p][1]*30,py+8);
      ctx.bezierCurveTo(140+k*140,py+12,220+k*140,py+20,300+k*140,py+16); ctx.stroke();
    }
    ctx.fillStyle='rgba(255,190,110,0.05)'; ctx.fillRect(0,py, W, 10);
  }
  // warm reflection pool under the lamp when lit, cool moon pool otherwise
  ctx.fillStyle= lit? rg(ctx,1010,640,10,330,[[0,'rgba(255,180,80,0.20)'],[1,'rgba(255,180,80,0)']])
                    : rg(ctx,220,640,10,260,[[0,'rgba(140,170,230,0.14)'],[1,'rgba(140,170,230,0)']]);
  ctx.fillRect(0,fy,W,H-fy);
  speckle(ctx,[0,fy,1280,720],0.7);

  // ---- 4. RED OVAL RUG + CAT (660,470,220,110) ----
  ctx.save(); ctx.translate(770,622); ctx.scale(1,0.42);
  ctx.fillStyle=rg(ctx,0,0,10,230,[[0,'#8e2f26'],[0.7,'#6e2019'],[1,'#4a130e']]);
  ctx.beginPath(); ctx.arc(0,0,230,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#c98a3a'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(0,0,206,0,Math.PI*2); ctx.stroke();
  ctx.strokeStyle='rgba(230,170,90,0.55)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,0,176,0,Math.PI*2); ctx.stroke();
  ctx.restore();
  for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; brush(ctx,770+Math.cos(a)*150,622+Math.sin(a)*62,26,10,a,'#c98a3a',0.5); }
  // Marlow: sleeping ginger tabby, curled, painted fur strokes
  const cx=770, cy=600;
  ctx.save();
  ctx.fillStyle=lg(ctx,cx-95,cy-40,cx+95,cy+30,[[0,'#e8973f'],[0.55,'#d07a28'],[1,'#9a5518']]);
  ctx.beginPath(); ctx.ellipse(cx,cy,96,34,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#e8973f'; ctx.beginPath(); ctx.arc(cx-78,cy-18,26,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx-96,cy-38); ctx.lineTo(cx-90,cy-56); ctx.lineTo(cx-80,cy-40); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx-66,cy-40); ctx.lineTo(cx-62,cy-58); ctx.lineTo(cx-52,cy-40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(120,60,10,0.55)'; ctx.lineWidth=3;
  for(let i=0;i<6;i++){ ctx.beginPath(); ctx.moveTo(cx-60+i*26,cy-26); ctx.lineTo(cx-56+i*26,cy+8); ctx.stroke(); }
  ctx.strokeStyle='#7a3c08'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(cx+88,cy+6,26,Math.PI*0.15,Math.PI*0.9); ctx.stroke();
  ctx.strokeStyle='#3a1c05'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(cx-84,cy-16,2.4,0,Math.PI*2); ctx.stroke();
  ctx.strokeStyle='rgba(60,30,8,0.8)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(cx-82,cy-12,5,Math.PI*1.1,Math.PI*1.9); ctx.stroke();
  ctx.strokeStyle='rgba(255,240,210,0.7)'; ctx.lineWidth=1.2;
  for(const wy of [-20,-14]){ ctx.beginPath(); ctx.moveTo(cx-100,cy+wy); ctx.lineTo(cx-122,cy+wy-4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx-100,cy+wy+4); ctx.lineTo(cx-122,cy+wy+8); ctx.stroke(); }
  ctx.fillStyle='rgba(255,220,170,0.75)'; ctx.beginPath(); ctx.ellipse(cx-40,cy+22,34,9,0,0,Math.PI*2); ctx.fill();
  ctx.restore();
  // slow breathing
  const br=1+Math.sin(t*0.0011)*0.02;
  ctx.save(); ctx.translate(cx,cy); ctx.scale(br,br); ctx.translate(-cx,-cy);
  ctx.fillStyle='rgba(255,210,140,0.18)'; ctx.beginPath(); ctx.ellipse(cx,cy,96,34,0,0,Math.PI*2); ctx.fill(); ctx.restore();

  // ---- 5. CUPBOARD (430,330,200,210) : carved oak, locked or open ----
  const cbx=430, cby=330, cbw=200, cbh=210;
  ctx.fillStyle='rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(cbx+cbw/2,cby+cbh+6,120,12,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=lg(ctx,cbx,cby,cbx+cbw,cby+cbh,[[0,'#7a4a22'],[0.5,'#5d3517'],[1,'#3c2110']]);
  ctx.beginPath(); ctx.roundRect(cbx,cby,cbw,cbh,8); ctx.fill();
  ctx.strokeStyle='rgba(255,210,150,0.25)'; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(cbx+3,cby+3,cbw-6,cbh-6,6); ctx.stroke();
  // carved panels + wood grain
  for(const px of [cbx+14, cbx+108]){
    ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.roundRect(px,cby+16,78,cbh-32,5); ctx.fill();
    ctx.strokeStyle='rgba(255,205,140,0.35)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.roundRect(px+5,cby+21,68,cbh-42,4); ctx.stroke();
    brush(ctx,px+39,cby+cbh/2,60,90,0,'#8a5526',0.25);
  }
  ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.fillRect(cbx+96,cby+10,8,cbh-20);
  // grain strokes
  for(let i=0;i<14;i++){ ctx.strokeStyle=`rgba(40,20,6,${0.18+((i*37)%10)/40})`; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(cbx+8+i*14,cby+8); ctx.bezierCurveTo(cbx+20+i*14,cby+90,cbx-4+i*14,cby+140,cbx+10+i*14,cby+cbh-8); ctx.stroke(); }
  if(s.cupboardUnlocked){
    // open doors swung out, dark interior with the new wick glowing faintly inside
    ctx.fillStyle='#140a04'; ctx.fillRect(cbx+16,cby+16,cbw-32,cbh-32);
    ctx.fillStyle=rg(ctx,cbx+100,cby+110,4,80,[[0,'rgba(255,220,150,0.35)'],[1,'rgba(255,220,150,0)']]); ctx.fillRect(cbx+16,cby+16,cbw-32,cbh-32);
    ctx.fillStyle='#6e4423'; ctx.fillRect(cbx+16,cby+108,cbw-32,8);
    ctx.fillStyle='#e8d9b0'; ctx.beginPath(); ctx.roundRect(cbx+78,cby+58,44,52,6); ctx.fill();
    ctx.strokeStyle='#8a6a3a'; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(cbx+78,cby+58,44,52,6); ctx.stroke();
    ctx.fillStyle='#8a6a3a'; ctx.font='italic 13px Georgia, serif'; ctx.textAlign='center'; ctx.fillText('wick',cbx+100,cby+88);
    ctx.fillStyle=lg(ctx,cbx-40,cby+6,cbx+2,cby+cbh,[[0,'#6e4423'],[1,'#3c2110']]);
    ctx.beginPath(); ctx.roundRect(cbx-40,cby+6,42,cbh-12,5); ctx.fill();
    ctx.strokeStyle='rgba(255,205,140,0.3)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.roundRect(cbx-34,cby+14,30,cbh-28,4); ctx.stroke();
    ctx.fillStyle=lg(ctx,cbx+cbw-2,cby+6,cbx+cbw+40,cby+cbh,[[0,'#6e4423'],[1,'#3c2110']]);
    ctx.beginPath(); ctx.roundRect(cbx+cbw-2,cby+6,42,cbh-12,5); ctx.fill();
    ctx.strokeStyle='rgba(255,205,140,0.3)'; ctx.beginPath(); ctx.roundRect(cbx+cbw+4,cby+14,30,cbh-28,4); ctx.stroke();
  } else {
    // brass padlock + keyhole, painterly metal
    ctx.fillStyle=rg(ctx,cbx+100,cby+120,2,34,[[0,'#ffe9a0'],[0.5,'#c9962e'],[1,'#6e4a08']]);
    ctx.beginPath(); ctx.roundRect(cbx+82,cby+104,36,34,6); ctx.fill();
    ctx.strokeStyle='#5a3c06'; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(cbx+82,cby+104,36,34,6); ctx.stroke();
    ctx.strokeStyle='#c9962e'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(cbx+100,cby+102,13,Math.PI,0); ctx.stroke();
    ctx.fillStyle='#2a1a06'; ctx.beginPath(); ctx.arc(cbx+100,cby+118,4.5,0,Math.PI*2); ctx.fill();
    ctx.fillRect(cbx+97,cby+118,6,9);
    ctx.fillStyle='rgba(255,255,255,0.5)'; ctx.fillRect(cbx+86,cby+108,4,10);
  }
  // brass knob
  ctx.fillStyle=rg(ctx,cbx+92,cby+150,1,10,[[0,'#ffe9a0'],[1,'#7a5208']]); ctx.beginPath(); ctx.arc(cbx+92,cby+150,7,0,Math.PI*2); ctx.fill();

  // ---- 6. BRASS KEY HOOK (430,120,130,120) ----
  const kx=430, ky=120;
  ctx.fillStyle='#2e1c0d'; ctx.beginPath(); ctx.roundRect(kx+8,ky+8,114,104,8); ctx.fill();
  ctx.fillStyle=lg(ctx,kx+8,ky+8,kx+122,ky+112,[[0,'#6e4423'],[1,'#3c2110']]); ctx.beginPath(); ctx.roundRect(kx+12,ky+12,106,96,6); ctx.fill();
  ctx.fillStyle='#8a6a2f'; ctx.beginPath(); ctx.arc(kx+65,ky+44,10,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#5a3c06'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(kx+65,ky+44,10,0,Math.PI*2); ctx.stroke();
  if(!hasKey){
    const flick=0.9+0.1*Math.sin(t*0.003);
    ctx.save(); ctx.translate(kx+65,ky+78); ctx.rotate(0.5);
    ctx.fillStyle=rg(ctx,0,0,2,26,[[0,'#ffe9a0'],[0.6,'#d9a83a'],[1,'#8a5e08']]);
    ctx.globalAlpha=flick;
    ctx.beginPath(); ctx.arc(-8,-14,9,0,Math.PI*2); ctx.fill();
    ctx.fillRect(-11,-6,6,26); ctx.fillRect(-5,8,10,4); ctx.fillRect(-5,16,10,4);
    ctx.restore();
    glow(ctx,kx+65,ky+78,30,0.35,'rgba(255,200,90,A)');
  } else {
    ctx.fillStyle='rgba(220,190,120,0.5)'; ctx.font='italic 13px Georgia, serif'; ctx.textAlign='center';
    ctx.fillText('empty hook',kx+65,ky+88);
  }

  // ---- 7. SHELF + OIL CAN (1080,380,130,130) ----
  const ox=1080, oy=380;
  ctx.fillStyle='#4a2c12'; ctx.fillRect(1040,oy+118,220,12);
  ctx.fillStyle='rgba(255,210,150,0.2)'; ctx.fillRect(1040,oy+118,220,3);
  // bottles on the shelf, painted glass
  const bottles=[['#3a6e4a',1052],['#6e3a4a',1096],['#3a4a6e',1180]];
  for(const [col,bx] of bottles){
    ctx.fillStyle=lg(ctx,bx,oy+38,bx+22,oy+118,[[0,col],[1,'#14100a']]);
    ctx.beginPath(); ctx.roundRect(bx,oy+62,22,56,6); ctx.fill();
    ctx.fillRect(bx+7,oy+42,8,22);
    ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.fillRect(bx+4,oy+66,4,44);
    ctx.fillStyle='#c9a86a'; ctx.fillRect(bx+8,oy+42,6,5);
  }
  if(!hasOil){
    ctx.save(); ctx.translate(ox+65,oy+66);
    ctx.fillStyle=lg(ctx,-26,-34,26,34,[[0,'#5a6e7a'],[0.5,'#2e4048'],[1,'#16242c']]);
    ctx.beginPath(); ctx.roundRect(-26,-30,52,64,8); ctx.fill();
    ctx.fillStyle='#d9a83a'; ctx.fillRect(-6,-44,12,16);
    ctx.beginPath(); ctx.moveTo(20,-28); ctx.quadraticCurveTo(44,-30,40,-6); ctx.lineTo(28,-4); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.4)'; ctx.fillRect(-20,-24,6,50);
    ctx.fillStyle='#e8d9b0'; ctx.fillRect(-16,-6,32,18); ctx.fillStyle='#5a3c06'; ctx.font='bold 11px Georgia, serif'; ctx.textAlign='center'; ctx.fillText('OIL',0,7);
    ctx.restore();
    glow(ctx,ox+65,oy+66,34,0.32,'rgba(255,200,90,A)');
  }

  // ---- 8. WREN (centre, ~660-720, 250-470) : painted figure, green dress ----
  const wx2=690, wy2=470;
  ctx.save();
  // soft shadow
  ctx.fillStyle='rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(wx2,wy2+4,52,10,0,0,Math.PI*2); ctx.fill();
  // dress: long green gown, layered folds
  ctx.fillStyle=lg(ctx,wx2-40,wy2-210,wx2+40,wy2,[[0,'#3f6e3a'],[0.5,'#2c5230'],[1,'#1a3320']]);
  ctx.beginPath(); ctx.moveTo(wx2-14,wy2-196); ctx.quadraticCurveTo(wx2-46,wy2-110,wx2-40,wy2-2);
  ctx.quadraticCurveTo(wx2,wy2+8,wx2+40,wy2-2); ctx.quadraticCurveTo(wx2+46,wy2-110,wx2+14,wy2-196); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(20,50,22,0.6)'; ctx.lineWidth=2;
  for(const fx of [-22,-8,8,22]){ ctx.beginPath(); ctx.moveTo(wx2+fx*0.4,wy2-170); ctx.quadraticCurveTo(wx2+fx,wy2-90,wx2+fx*1.4,wy2-8); ctx.stroke(); }
  ctx.fillStyle='rgba(255,235,180,0.18)'; ctx.beginPath(); ctx.ellipse(wx2-18,wy2-120,10,60,0.2,0,Math.PI*2); ctx.fill();
  // apron + belt
  ctx.fillStyle='#e8dcc0'; ctx.beginPath(); ctx.moveTo(wx2-20,wy2-140); ctx.quadraticCurveTo(wx2,wy2-128,wx2+20,wy2-140); ctx.lineTo(wx2+16,wy2-60); ctx.quadraticCurveTo(wx2,wy2-52,wx2-16,wy2-60); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#8a6a2f'; ctx.fillRect(wx2-22,wy2-146,44,8);
  // arms
  ctx.strokeStyle='#e8b98a'; ctx.lineWidth=11; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(wx2-12,wy2-186); ctx.quadraticCurveTo(wx2-34,wy2-150,wx2-26,wy2-118); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx2+12,wy2-186); ctx.quadraticCurveTo(wx2+34,wy2-150,wx2+26,wy2-118); ctx.stroke();
  // head: warm face visible, brown hair as cap + side locks + bun
  ctx.fillStyle='#e8b98a'; ctx.beginPath(); ctx.arc(wx2,wy2-208,16,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#5a3a1a'; ctx.beginPath(); ctx.arc(wx2,wy2-211,16,Math.PI*1.02,Math.PI*1.98); ctx.fill();
  ctx.beginPath(); ctx.arc(wx2,wy2-224,8,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(wx2-15,wy2-198,5,18,0.3,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(wx2+15,wy2-198,5,18,-0.3,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#3a2410'; ctx.beginPath(); ctx.arc(wx2-6,wy2-210,1.8,0,Math.PI*2); ctx.arc(wx2+6,wy2-210,1.8,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='rgba(120,70,30,0.7)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(wx2,wy2-202,5,0.25,Math.PI-0.25); ctx.stroke();
  ctx.fillStyle='#f6d9a0'; ctx.beginPath(); ctx.arc(wx2,wy2-206,3,0,Math.PI*2); ctx.fill();
  // lantern in her hand when the lamp is unlit — a small warm hope
  if(!lit){
    glow(ctx,wx2+34,wy2-104,26,0.5+0.15*Math.sin(t*0.004),'rgba(255,190,90,A)');
    ctx.fillStyle='#2e2010'; ctx.fillRect(wx2+26,wy2-118,16,22);
    ctx.fillStyle='#ffd97a'; ctx.fillRect(wx2+29,wy2-114,10,14);
  }
  ctx.restore();

  // ---- 9. THE LAMP (880,90,260,260) : big brass lighthouse lamp ----
  const lx=880, ly=90, lw=260, lh=260;
  const lcx=lx+lw/2, lcy=ly+lh/2+10;
  // hanging chain
  ctx.strokeStyle='#3a2a12'; ctx.lineWidth=5;
  for(let i=0;i<4;i++){ ctx.beginPath(); ctx.arc(lcx,ly+4+i*12,6,0,Math.PI*2); ctx.stroke(); }
  // brass dome + cage
  const brass = lit ? lg(ctx,lcx-90,lcy-80,lcx+90,lcy+80,[[0,'#ffe9a0'],[0.4,'#d9a83a'],[0.7,'#8a5e08'],[1,'#5a3c06']])
                    : lg(ctx,lcx-90,lcy-80,lcx+90,lcy+80,[[0,'#9a8a5a'],[0.5,'#6e5e30'],[1,'#3a2e12']]);
  ctx.fillStyle=brass; ctx.beginPath(); ctx.arc(lcx,lcy-58,62,Math.PI,0); ctx.fill();
  ctx.fillStyle=brass; ctx.beginPath(); ctx.roundRect(lcx-72,lcy-58,144,118,10); ctx.fill();
  ctx.fillStyle='rgba(255,240,190,0.55)'; ctx.fillRect(lcx-64,lcy-50,10,100);
  // glass panes
  const glassCol = lit ? 'rgba(255,214,120,0.95)' : (s.wickFitted||s.lampOiled ? 'rgba(200,190,140,0.5)' : 'rgba(40,52,70,0.55)');
  ctx.fillStyle=glassCol; ctx.beginPath(); ctx.roundRect(lcx-58,lcy-44,116,92,6); ctx.fill();
  // wick / flame
  if(s.wickFitted && !lit){ ctx.strokeStyle='#e8dcc0'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(lcx,lcy+18); ctx.lineTo(lcx,lcy-6); ctx.stroke(); }
  if(lit){
    const fl=1+0.12*Math.sin(t*0.011)+0.06*Math.sin(t*0.023);
    ctx.save(); ctx.translate(lcx,lcy-6); ctx.scale(fl,fl);
    ctx.fillStyle=rg(ctx,0,0,2,44,[[0,'#fff6c8'],[0.45,'#ffcf5e'],[0.8,'#e87a1e'],[1,'rgba(232,122,30,0)']]);
    ctx.beginPath(); ctx.ellipse(0,0,22,34,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#fff6c8'; ctx.beginPath(); ctx.ellipse(0,4,9,16,0,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
  // cage bars + base
  ctx.strokeStyle='#3a2a08'; ctx.lineWidth=4;
  for(const bx of [-58,-19,19,58]){ ctx.beginPath(); ctx.moveTo(lcx+bx,lcy-44); ctx.lineTo(lcx+bx,lcy+48); ctx.stroke(); }
  ctx.fillStyle=brass; ctx.beginPath(); ctx.roundRect(lcx-66,lcy+48,132,16,6); ctx.fill();
  ctx.beginPath(); ctx.arc(lcx,lcy+70,14,0,Math.PI*2); ctx.fill();
  if(lit) glow(ctx,lcx,lcy,150,0.55+0.1*Math.sin(t*0.005),'rgba(255,190,80,A)');
  else if(s.lampOiled) glow(ctx,lcx,lcy,60,0.22,'rgba(255,200,110,A)');

  // ---- 10. LIGHTING THAT TELLS THE STORY ----
  if(lit){
    // warm wash over the whole room
    ctx.fillStyle=rg(ctx,lcx,lcy,60,720,[[0,'rgba(255,180,80,0.34)'],[0.6,'rgba(255,160,60,0.14)'],[1,'rgba(255,160,60,0)']]);
    ctx.fillRect(0,0,W,H);
    // rotating beam out of the window
    ctx.save(); ctx.translate(wx+150,wy+130); ctx.rotate(Math.sin(t*0.00045)*0.5-0.35);
    ctx.fillStyle=lg(ctx,0,0,320,0,[[0,'rgba(255,220,130,0.5)'],[1,'rgba(255,220,130,0)']]);
    ctx.beginPath(); ctx.moveTo(0,-26); ctx.lineTo(330,-70); ctx.lineTo(330,70); ctx.lineTo(0,26); ctx.closePath(); ctx.fill();
    ctx.restore();
    // drifting dust motes in the gold light
    for(const m of MOTES){ const mx=(m[0]+t*0.012*m[3])%1280, my=m[1]+Math.sin(t*0.001+m[0])*6;
      ctx.fillStyle=`rgba(255,220,140,${0.25*m[3]})`; ctx.beginPath(); ctx.arc(mx,my,m[2],0,Math.PI*2); ctx.fill(); }
  } else {
    // cold blue night + moon shaft from the window
    ctx.fillStyle=rg(ctx,220,210,40,620,[[0,'rgba(90,120,200,0.16)'],[1,'rgba(90,120,200,0)']]); ctx.fillRect(0,0,W,H);
    ctx.save(); ctx.globalAlpha=0.10; ctx.fillStyle='#aebfff';
    ctx.beginPath(); ctx.moveTo(90,340); ctx.lineTo(370,340); ctx.lineTo(560,720); ctx.lineTo(180,720); ctx.closePath(); ctx.fill(); ctx.restore();
  }

  // ---- 11. HOTSPOT PLAQUES (no dashed boxes — soft glow + brass label) ----
  hotspot(ctx, wx+150, wy+130, 'Storm Window', hot('window'));
  hotspot(ctx, lcx, ly+8, 'The Lamp', hot('lamp'));
  hotspot(ctx, kx+65, ky+60, 'Brass Key Hook', hot('keyhook'));
  hotspot(ctx, cbx+100, cby+196, s.cupboardUnlocked?'Cupboard':'Locked Cupboard', hot('cupboard'));
  hotspot(ctx, cx, cy-52, 'Marlow the Cat', hot('cat'));
  if(!hasOil) hotspot(ctx, ox+65, oy+60, 'Oil Can', hot('oilcan'));

  // ---- 12. BANNERS (lit / won) — painted ribbon, not a UI box ----
  if(lit && !won){
    ctx.save(); ctx.translate(640,84); ctx.fillStyle='rgba(20,12,4,0.78)';
    ctx.beginPath(); ctx.roundRect(-210,-24,420,48,24); ctx.fill();
    ctx.strokeStyle='#d9a83a'; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(-206,-20,412,40,20); ctx.stroke();
    ctx.fillStyle='#ffe9a8'; ctx.font='600 22px Georgia, serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('✦  The lamp is lit  ✦',0,1); ctx.restore();
  }
  if(won){
    const score=1000+Math.max(0,600-Math.round(s.elapsedSec||0)*2);
    ctx.save();
    ctx.fillStyle='rgba(10,6,2,0.55)'; ctx.fillRect(0,0,W,H);
    ctx.translate(640,300);
    ctx.fillStyle=rg(ctx,0,0,10,420,[[0,'rgba(255,190,90,0.22)'],[1,'rgba(255,190,90,0)']]); ctx.fillRect(-420,-260,840,520);
    ctx.fillStyle='rgba(24,14,6,0.92)'; ctx.beginPath(); ctx.roundRect(-330,-110,660,220,18); ctx.fill();
    ctx.strokeStyle='#e8c87e'; ctx.lineWidth=3; ctx.beginPath(); ctx.roundRect(-322,-102,644,204,14); ctx.stroke();
    ctx.fillStyle='#ffe9a8'; ctx.font='700 44px Georgia, serif'; ctx.textAlign='center';
    ctx.fillText('The Lamp Is Lit!',0,-38);
    ctx.fillStyle='#e8c87e'; ctx.font='italic 21px Georgia, serif';
    ctx.fillText('Wren kept the light burning through the storm.',0,6);
    ctx.fillStyle='#fff6c8'; ctx.font='600 24px Georgia, serif';
    ctx.fillText(`Score  ${score}   ·   ${s.winSteps||0} steps   ·   ${Math.round(s.elapsedSec||0)}s`,0,52);
    ctx.restore();
  }

  // ---- 13. VIGNETTE + GRAIN (the painting's frame) ----
  ctx.fillStyle=rg(ctx,640,360,300,760,[[0,'rgba(0,0,0,0)'],[0.72,'rgba(10,6,2,0.12)'],[1,'rgba(8,4,1,0.42)']]);
  ctx.fillRect(0,0,W,H);
  speckle(ctx,null,0.55);
  ctx.restore();
}
