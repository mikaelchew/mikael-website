/* Flight 2027 portrait share card (1080×1350). Rendered locally; the only request is
   the same-origin /photo/<destination id>. Without a usable, creditable photo it draws
   a labelled map instead. PortraitTicket.create(model) -> {blob, usedPhoto, caption, boxes} */
const PortraitTicket=(()=>{
'use strict';
const W=1080,H=1350,HERO=620,PHOTO_WAIT=4000,MAX_BYTES=5e6;
const SERIF='Georgia,"Songti TC","Noto Serif CJK TC","Noto Serif TC",serif';
const SANS='system-ui,-apple-system,"Segoe UI",Roboto,"PingFang TC","Noto Sans CJK TC","Noto Sans TC",sans-serif';
const C={navy:'#0d1a30',navy2:'#1b3152',gold:'#e9c27d',cream:'#fbf4e4',stub:'#f3e6c9',ink:'#17293f',label:'#6b6353',rust:'#a24a2a',mist:'#b4c1d4'};
const PLANE='M22 12c0-.8-.9-1.4-2.2-1.4H14L8.6 2.6H6.4l2.7 8H4.6L2.9 8.3H1.4l1 3.7-1 3.7h1.5l1.7-2.3h4.5l-2.7 8h2.2L14 13.4h5.8c1.3 0 2.2-.6 2.2-1.4z';

/* ---------- licence and credit ---------- */
const LICENCE=/^(CC0|Public domain|CC BY(-SA)? \d\.\d( [a-z]{2})?)$/;
const httpsOn=(value,host)=>{try{const u=new URL(value);return u.protocol==='https:'&&u.hostname===host?u.href:''}catch{return ''}};
function creditFor(meta,zh){
  if(!meta||!LICENCE.test(meta.license||''))return null;
  const author=String(meta.author||'').replace(/\s+,/g,',').replace(/\s+/g,' ').trim();
  const file=String(meta.fileTitle||'').replace(/^File:/,'').trim();
  const licence=httpsOn(meta.licenseUrl,'creativecommons.org').replace(/\/deed\.[a-z-]+$/i,'').replace(/\/$/,'');
  const source=httpsOn(meta.sourceUrl,'commons.wikimedia.org');
  if(!author||!file||!licence||!source)return null;
  const sa=/BY-SA/.test(meta.license),shortLicence=licence.replace('https://','');
  const change=zh?'照片經裁切及改編'+(sa?'，改編後的照片以相同授權條款分享。':'。'):'Cropped and adapted'+(sa?'; adapted photo shared under the same licence.':'.');
  return {
    image:(zh?'照片：':'Photo: ')+author+' · “File:'+file+'” · commons.wikimedia.org · '+meta.license+' · '+shortLicence+' · '+change,
    caption:(zh?'照片：':'Photo: ')+file+(zh?'，作者 ':' by ')+author+' · '+meta.license+' '+licence+'\n'+(zh?'來源：':'Source: ')+source+'\n'+change
  };
}

/* ---------- photo loading ---------- */
let cached=null;
async function loadPhoto(id){
  const origin=location.origin==='https://www.mikaelchew.com'?'https://flight-2027-mikael.mikaelchew.chatgpt.site':location.origin;
  const url=new URL('/photo/'+encodeURIComponent(id),origin);
  const r=await fetch(url.href,{mode:'cors',credentials:'omit',redirect:'error'});
  if(!r.ok||!/^image\/(jpeg|png|webp)\b/i.test(r.headers.get('content-type')||''))throw Error('photo unavailable');
  const data=await r.blob();
  if(!data.size||data.size>MAX_BYTES)throw Error('photo size');
  const objectURL=URL.createObjectURL(data);
  try{
    const img=new Image();
    await new Promise((ok,bad)=>{img.onload=ok;img.onerror=()=>bad(Error('photo decode'));img.src=objectURL});
    if(img.naturalWidth<480||img.naturalHeight<160)throw Error('photo too small');
    return img;
  }finally{URL.revokeObjectURL(objectURL)}
}
function photoWithin(id,ms){
  // One entry only: a late photo is still reused by the next render of the same city.
  if(cached?.id!==id){const entry={id};entry.promise=loadPhoto(id).catch(()=>{if(cached===entry)cached=null;return null});cached=entry}
  let timer;
  return Promise.race([cached.promise,new Promise(done=>{timer=setTimeout(done,ms,null)})]).finally(()=>clearTimeout(timer));
}

/* ---------- text ---------- */
const splitter=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
const glyphs=s=>splitter?Array.from(splitter.segment(s),v=>v.segment):Array.from(s);
const WIDE=/[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef\u3000-\u303f]/,NO_START=/^[，。！？、；：）》」』”,.!?;:)]/;
function tokens(text){
  const out=[];let word='';
  for(const g of glyphs(text)){
    if(/\s/.test(g)){out.push(word+' ');word=''}
    else if(WIDE.test(g)){if(word)out.push(word);word='';if(NO_START.test(g)&&out.length)out[out.length-1]+=g;else out.push(g)}
    else word+=g;
  }
  if(word)out.push(word);
  return out.filter(Boolean);
}
function wrap(x,text,width){
  const lines=[];let line='';
  const fits=s=>x.measureText(s.trimEnd()).width<=width;
  for(const token of tokens(text)){
    if(fits(line+token)){line+=token;continue}
    if(line.trim()){lines.push(line.trimEnd());line=''}
    if(fits(token)){line=token;continue}
    for(const g of glyphs(token)){if(line&&!fits(line+g)){lines.push(line);line=''}line+=g}
  }
  if(line.trim())lines.push(line.trimEnd());
  return lines;
}
/* Largest size that fits the box. One line is preferred until it costs over 30% of the size. */
function fitText(x,text,b){
  const setFont=s=>{x.font=b.font.replace('$',s)},lead=b.lead||1.16;
  const attempt=(limit,floor)=>{
    for(let s=b.max;s>=floor;s--){setFont(s);const lines=wrap(x,text,b.w);if(lines.length<=limit&&lines.length*s*lead<=b.h+.5)return {size:s,lines}}
    return null;
  };
  const many=b.lines||1,least=b.min||12;
  return (many>1&&attempt(1,Math.max(least,Math.ceil(b.max*.7))))||attempt(many,least);
}

/* ---------- drawing ---------- */
function painter(x,boxes){
  return (id,text,b)=>{
    text=String(text??'').replace(/\s+/g,' ').trim();
    x.save();
    if('letterSpacing' in x)x.letterSpacing=(b.track||0)+'px';
    const t=fitText(x,text,b);
    if(!t){x.restore();throw Error('text does not fit: '+id)}
    const lead=t.size*(b.lead||1.16),height=lead*t.lines.length;
    const top=b.v==='bottom'?b.y+b.h-height:b.v==='middle'?b.y+(b.h-height)/2:b.y;
    x.font=b.font.replace('$',t.size);x.fillStyle=b.color;x.textAlign=b.align||'left';x.textBaseline='alphabetic';
    const px=b.align==='center'?b.x+b.w/2:b.align==='right'?b.x+b.w:b.x;
    if(b.glow){x.shadowColor='#081224e6';x.shadowBlur=b.glow}
    let widest=0;
    t.lines.forEach((l,i)=>{widest=Math.max(widest,x.measureText(l).width);x.fillText(l,px,top+lead*i+t.size*.9)});
    x.restore();
    boxes.push({id,text,lines:t.lines,size:t.size,width:widest,maxWidth:b.w,x:b.x,top,bottom:top+height,limitTop:b.y,limitBottom:b.y+b.h});
  };
}
function plane(x,cx,cy,size,color){x.save();x.translate(cx-size/2,cy-size/2);x.scale(size/24,size/24);x.fillStyle=color;x.fill(new Path2D(PLANE));x.restore()}
function panel(x,l,t,w,h,r){
  // roundRect is newer than the rest of the canvas API used here.
  x.beginPath();x.moveTo(l+r,t);x.arcTo(l+w,t,l+w,t+h,r);x.arcTo(l+w,t+h,l,t+h,r);x.arcTo(l,t+h,l,t,r);x.arcTo(l,t,l+w,t,r);x.closePath();
}
function photoHero(x,img){
  const iw=img.naturalWidth,ih=img.naturalHeight,cover=(s,cy)=>{const w=iw*s,h=ih*s;x.drawImage(img,(W-w)/2,(HERO-h)*cy,w,h)};
  const s=Math.max(W/iw,HERO/ih);
  x.imageSmoothingQuality='high';
  if(s<=2.2){cover(s,ih>iw?.38:.5);return}
  // A thin panorama: keep it sharp at full width over a softened copy of itself.
  const tiny=document.createElement('canvas');tiny.width=54;tiny.height=31;
  const t=tiny.getContext('2d'),k=Math.max(54/iw,31/ih);t.drawImage(img,(54-iw*k)/2,(31-ih*k)/2,iw*k,ih*k);
  x.drawImage(tiny,0,0,W,HERO);x.fillStyle='#0d1a3066';x.fillRect(0,0,W,HERO);
  const h=ih*W/iw;x.drawImage(img,0,Math.max(70,235-h/2),W,h);
}
function mapHero(x,m,text){
  const s=2.6,px=(Number(m.destination.lon)+180)*1000/360,py=(90-Number(m.destination.lat))*500/180;
  const sea=x.createLinearGradient(0,0,0,HERO);sea.addColorStop(0,'#2c5570');sea.addColorStop(1,'#1c3c58');x.fillStyle=sea;x.fillRect(0,0,W,HERO);
  const cx=W/2,cy=235,top=Math.min(0,Math.max(HERO-500*s,cy-py*s)),land=m.land.map(p=>new Path2D(p));
  x.save();x.beginPath();x.rect(0,0,W,HERO);x.clip();x.fillStyle='#8fb39a';x.strokeStyle='#c8d9c0';x.lineWidth=.5;
  for(const lap of [-1000,0,1000]){x.save();x.translate(cx+(lap-px)*s,top);x.scale(s,s);for(const p of land){x.fill(p);x.stroke(p)}x.restore()}
  x.restore();
  const pin=top+py*s;
  x.strokeStyle='#fff4d8';x.lineWidth=5;x.beginPath();x.arc(cx,pin,38,0,7);x.stroke();
  x.fillStyle='#e5a03f';x.beginPath();x.arc(cx,pin,17,0,7);x.fill();x.stroke();
  const left=pin>130;
  text('map-label',m.city,{x:cx-300,y:left?pin-92:pin+50,w:600,h:44,max:34,min:16,align:'center',v:'middle',font:'700 $px '+SANS,color:'#fff8e6',glow:12});
}
function stamp(x,cx,cy,r,code){
  x.save();x.translate(cx,cy);x.rotate(-.21);x.globalAlpha=.72;x.globalCompositeOperation='multiply';x.strokeStyle=x.fillStyle=C.rust;
  x.lineWidth=4;x.beginPath();x.arc(0,0,r,0,7);x.stroke();x.lineWidth=1.6;x.beginPath();x.arc(0,0,r-7,0,7);x.stroke();
  x.textAlign='center';x.textBaseline='middle';
  const ring=(s,radius,flip)=>{x.font='700 11px '+SANS;const step=.155*(66/radius)*.8;[...s].forEach((c,i)=>{const a=(i-(s.length-1)/2)*step*(flip?-1:1);x.save();x.rotate(a);x.translate(0,flip?radius:-radius);x.fillText(c,0,0);x.restore()})};
  ring('WISH PASSPORT',r-18,false);ring('DREAM · '+code,r-18,true);
  x.font='700 34px '+SERIF;x.fillText('2027',0,2);
  x.lineWidth=1.6;for(const y of [-19,21]){x.beginPath();x.moveTo(-30,y);x.lineTo(30,y);x.stroke()}
  x.restore();
}

function paint(m,img,credit){
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const x=cv.getContext('2d'),boxes=[],text=painter(x,boxes),zh=m.lang==='zh',L=(en,z)=>zh?z:en;
  const bold='700 $px '+SANS,serifB='700 $px '+SERIF,italic=(zh?'':'italic ')+'400 $px '+SERIF;
  const code=String(m.destination.code||'2027').toUpperCase();
  let g=x.createLinearGradient(0,HERO,0,H);g.addColorStop(0,C.navy);g.addColorStop(.55,'#14294a');g.addColorStop(1,C.navy);x.fillStyle=g;x.fillRect(0,0,W,H);

  // Hero
  x.save();x.beginPath();x.rect(0,0,W,HERO);x.clip();
  if(img)photoHero(x,img);else mapHero(x,m,text);
  g=x.createLinearGradient(0,0,0,150);g.addColorStop(0,'#0a1629b8');g.addColorStop(1,'#0a162900');x.fillStyle=g;x.fillRect(0,0,W,150);
  g=x.createLinearGradient(0,330,0,HERO);g.addColorStop(0,'#0d1a3000');g.addColorStop(.4,'#0d1a3085');g.addColorStop(.72,'#0d1a30d9');g.addColorStop(1,C.navy);x.fillStyle=g;x.fillRect(0,330,W,HERO-330);
  x.restore();
  text('wordmark','FLIGHT 2027',{x:60,y:44,w:460,h:34,max:25,font:bold,color:'#fff6e0',track:5});
  text('kicker',L('MY DREAM DESTINATION','我的夢想目的地'),{x:560,y:46,w:460,h:32,max:21,min:12,align:'right',font:bold,color:C.gold,track:zh?4:2.5});
  text('country',m.country,{x:60,y:512,w:960,h:46,max:32,min:16,v:'middle',font:'600 $px '+SANS,color:C.gold,track:1});
  text('city',m.city,{x:58,y:342,w:964,h:160,max:zh?104:108,min:34,lines:2,lead:1.04,v:'bottom',font:serifB,color:'#fffaf0',glow:28});

  // Boarding pass
  const l=40,t=580,w=1000,h=478,perf=742,foot=t+h-46;
  x.save();x.shadowColor='#000a';x.shadowBlur=44;x.shadowOffsetY=18;x.fillStyle=C.cream;panel(x,l,t,w,h,24);x.fill();x.restore();
  x.save();panel(x,l,t,w,h,24);x.clip();
  x.fillStyle=C.stub;x.fillRect(perf,t,l+w-perf,h);
  x.fillStyle=C.navy2;x.fillRect(l,t,w,74);x.fillStyle=C.gold;x.fillRect(l,t+74,w,5);
  x.fillStyle=C.gold;x.fillRect(l,foot,w,46);
  x.restore();
  plane(x,90,t+37,36,C.gold);
  text('pass-brand','FLIGHT 2027',{x:122,y:t+19,w:250,h:38,max:27,font:bold,color:'#fff6e0',v:'middle',track:1.5});
  text('pass-type',L('DREAM BOARDING PASS','夢想登機證'),{x:390,y:t+19,w:326,h:38,max:23,font:bold,color:C.gold,align:'right',v:'middle',track:zh?3:.5});
  text('stub-flight','MC 2027',{x:766,y:t+19,w:250,h:38,max:27,font:bold,color:'#fff6e0',align:'center',v:'middle',track:1.5});
  const label=(id,s,lx,ly,lw)=>text(id+'-label',s,{x:lx,y:ly,w:lw,h:24,max:18,min:11,font:bold,color:C.label,track:zh?2:1});
  const value=(id,s,lx,ly,lw,lh,max,lines)=>text(id,s,{x:lx,y:ly,w:lw,h:lh,max,min:12,lines,lead:1.1,font:bold,color:C.ink});
  const L1=74,yb=t+79;
  label('name',L('PASSENGER','旅客姓名'),L1,yb+18,300);
  value('name',m.name,L1,yb+42,640,58,46,2);
  label('from',L('FROM','出發地'),L1,yb+112,150);label('to',L('TO','目的地'),352,yb+112,200);
  text('home',L('HOME','HOME'),{x:L1,y:yb+132,w:216,h:84,max:70,font:bold,color:C.ink});
  text('code',code,{x:350,y:yb+132,w:210,h:84,max:70,font:bold,color:C.ink});
  x.strokeStyle='#b8894a';x.lineWidth=3;x.setLineDash([2,8]);x.lineCap='round';x.beginPath();x.moveTo(288,yb+172);x.lineTo(338,yb+172);x.stroke();x.setLineDash([]);
  plane(x,312,yb+172,34,C.rust);
  value('route',m.city+L(', ','，')+m.country,L1,yb+218,490,36,29,1);
  x.fillStyle='#d9c7a0';x.fillRect(L1,yb+263,640,2);
  label('date',L('DREAM DEPARTURE','夢想出發日'),L1,yb+276,300);value('date',m.dateText,L1,yb+300,300,42,31,1);
  label('flight',L('FLIGHT','航班'),398,yb+276,150);value('flight','MC 2027',398,yb+300,150,42,31,1);
  label('class',L('CLASS','艙等'),574,yb+276,140);value('class',L('Dreamer','夢想家'),574,yb+300,140,42,31,1);
  stamp(x,640,yb+182,66,code);

  // Stub
  const S=770,sw=242;
  label('stub-name',L('PASSENGER','旅客'),S,yb+18,sw);value('stub-name',m.name,S,yb+42,sw,54,27,3);
  text('stub-code',code,{x:S,y:yb+104,w:sw,h:76,max:64,font:bold,color:C.ink});
  value('stub-city',m.city,S,yb+178,sw,34,22,2);
  value('stub-date',m.dateText,S,yb+220,sw,30,23,1);
  // Decorative bars: nothing is encoded.
  x.fillStyle=C.ink;for(let i=0,bx=S;bx<S+sw-6;i++){const bar=2+(i*7+3)%5;x.fillRect(bx,yb+264,bar,56);bx+=bar+2+(i*5+1)%4}
  text('stub-note',L('KEEPSAKE','紀念'),{x:S,y:yb+327,w:sw,h:22,max:15,font:bold,color:C.label,track:4});
  x.strokeStyle='#a98f63';x.lineWidth=3;x.setLineDash([3,11]);x.beginPath();x.moveTo(perf,t+96);x.lineTo(perf,foot-14);x.stroke();x.setLineDash([]);
  text('disclaimer',L('YOUR 2027 DREAM KEEPSAKE · HAPPY NEW YEAR','你的2027夢想紀念卡 · 新年快樂'),{x:l+24,y:foot+4,w:perf-l-48,h:38,max:24,min:18,align:'center',v:'middle',font:'800 $px '+SANS,color:C.ink,track:zh?3:.6});
  text('stub-foot','2027',{x:S,y:foot+4,w:sw,h:38,max:24,v:'middle',font:'800 $px '+SANS,color:C.ink,track:6});
  // Notches, painted last with the colour behind the card.
  for(const [ny,col] of [[t,C.navy],[t+h,'#11223f']]){x.fillStyle=col;x.beginPath();x.arc(perf,ny,15,0,7);x.fill()}

  // Greeting and credit
  text('wish',m.wish,{x:80,y:1084,w:920,h:88,max:36,min:18,lines:2,lead:1.2,align:'center',v:'middle',font:italic,color:'#fff5df'});
  text('signature',L('Happy New Year, with warm wishes from Mikael Chew','新年快樂 · Mikael Chew 衷心祝福'),{x:80,y:1178,w:920,h:42,max:27,min:16,align:'center',v:'middle',font:serifB,color:C.gold});
  x.fillStyle='#e9c27d55';x.fillRect(60,1232,960,1.5);
  text('credit',credit?credit.image:L('Destination map: Natural Earth (public domain). A verified photo was unavailable.','目的地地圖：Natural Earth（公有領域）。暫無可用的已驗證照片。'),{x:60,y:1243,w:960,h:88,max:18,min:15,lines:4,lead:1.2,align:'center',v:'middle',font:'400 $px '+SANS,color:C.mist});
  return new Promise((ok,bad)=>cv.toBlob(b=>b?ok({blob:b,usedPhoto:!!img,caption:credit?credit.caption:'',boxes}):bad(Error('encode failed')),'image/jpeg',.93));
}

async function create(m,{wait=PHOTO_WAIT}={}){
  const model={...m},id=model.destination?.id;
  const credit=/^[a-z0-9-]+$/.test(id||'')?creditFor(model.photo,model.lang==='zh'):null;
  const img=credit?await photoWithin(id,wait):null;
  if(img){try{return await paint(model,img,credit)}catch{/* unsafe canvas or unfittable credit: use the map */}}
  return paint(model,null,null);
}
return {create,creditFor,WIDTH:W,HEIGHT:H,HERO};
})();
