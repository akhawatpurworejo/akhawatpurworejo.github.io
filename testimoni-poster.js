/* Generate Poster 1080x1350 dari data testimoni. Template A (quote) dan B (pengalaman, dengan/tanpa foto). */
(()=>{const W=1080,H=1350,K={cream:'#F6EFE6',beige:'#EADBC8',card:'#FFFBF5',ink:'#2E211B',mocha:'#8A5F44',mut:'#6F5B4E',line:'#D9C7B2',dark:'#4A2F22',gold:'#D9B98C'};
const SERIF='"Cormorant Garamond",Georgia,serif',SANS='"DM Sans",system-ui,sans-serif';
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const sp=(c,v)=>{if('letterSpacing' in c)c.letterSpacing=v};
function lines(c,text,maxW){const out=[];for(const para of String(text).split(/\n+/)){let cur='';for(const w of para.split(/\s+/).filter(Boolean)){const t=cur?cur+' '+w:w;if(c.measureText(t).width>maxW&&cur){out.push(cur);cur=w}else cur=t}if(cur)out.push(cur)}return out}
/* teks otomatis mengecil sampai muat; tidak pernah dipotong */
function para(c,text,x,y,w,h,max,min,lhk,font,color){let s=max,L;for(;;){c.font=font(s);L=lines(c,text,w);if(L.length*s*lhk<=h||s<=min)break;s-=2}
 const lh=s*lhk,tot=L.length*lh;c.fillStyle=color;c.textAlign='center';c.textBaseline='alphabetic';let yy=y+(h-tot)/2+lh*.78;L.forEach(l=>{c.fillText(l,x,yy);yy+=lh});return{size:s,lines:L.length}}
function stars(c,n,cx,y,size,on,off){c.font=`${size}px ${SANS}`;c.textAlign='center';const gap=size*1.25,x0=cx-gap*2;for(let i=0;i<5;i++){c.fillStyle=i<n?on:off;c.fillText('★',x0+i*gap,y)}}
function pill(c,text,cx,y){c.font=`600 30px ${SANS}`;sp(c,'1px');const w=c.measureText(text).width+64;c.fillStyle=K.beige;rr(c,cx-w/2,y,w,60,30);c.fill();c.fillStyle=K.mocha;c.textAlign='center';c.textBaseline='middle';c.fillText(text,cx,y+31);c.textBaseline='alphabetic';sp(c,'0px')}
function logoPill(c,img,x,y,w,h){c.fillStyle='#fff';rr(c,x,y,w,h,h/2);c.fill();if(img&&img.naturalWidth){const r=Math.min((w-30)/img.naturalWidth,(h-14)/img.naturalHeight),iw=img.naturalWidth*r,ih=img.naturalHeight*r;c.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}else{c.fillStyle=K.dark;c.font=`600 34px ${SERIF}`;c.textAlign='center';sp(c,'5px');c.fillText('AKHAWAT',x+w/2,y+h/2+11);sp(c,'0px')}}
function footer(c,dark){c.fillStyle=K.dark;c.fillRect(0,1210,W,140);c.fillStyle=K.cream;c.textAlign='center';c.font=`600 34px ${SERIF}`;sp(c,'8px');c.fillText('AKHAWAT PURWOREJO',W/2,1278);sp(c,'1px');c.font=`400 24px ${SANS}`;c.fillStyle=K.gold;c.fillText('@akhawat.purworejo',W/2,1316);sp(c,'0px')}
const quote=t=>'“'+String(t.message).trim()+'”';
function drawA(c,t,o){c.fillStyle=K.cream;c.fillRect(0,0,W,H);c.strokeStyle=K.line;c.lineWidth=2;rr(c,36,36,W-72,1138,40);c.stroke();
 logoPill(c,o.logo,W/2-120,74,240,96);
 c.fillStyle=K.line;c.font=`500 220px ${SERIF}`;c.textAlign='center';c.fillText('“',W/2,330);
 para(c,quote(t),W/2,330,820,570,62,30,1.34,s=>`italic 500 ${s}px ${SERIF}`,K.ink);
 stars(c,t.rating||0,W/2,985,54,K.mocha,K.line);
 c.fillStyle=K.ink;c.font=`600 42px ${SANS}`;c.textAlign='center';c.fillText(t.name,W/2,1062);
 if(t.service)pill(c,t.service,W/2,1090);footer(c)}
function drawB(c,t,o){c.fillStyle=K.cream;c.fillRect(0,0,W,H);c.fillStyle=K.dark;c.fillRect(0,0,W,560);
 c.fillStyle=K.gold;c.font=`600 26px ${SANS}`;c.textAlign='left';sp(c,'6px');c.fillText('CERITA PELANGGAN',90,92);sp(c,'0px');logoPill(c,o.logo,W-90-200,44,200,70);
 if(o.photo){c.save();rr(c,90,140,900,310,36);c.clip();const p=o.photo,r=Math.max(900/p.width,310/p.height),w=p.width*r,h=p.height*r;c.drawImage(p,90+(900-w)/2,140+(310-h)/2,w,h);c.restore()}
 else{c.fillStyle='#6a4635';c.font=`500 420px ${SERIF}`;c.textAlign='center';c.fillText('“',W/2,500)}
 c.save();c.shadowColor='rgba(46,33,27,.18)';c.shadowBlur=40;c.shadowOffsetY=14;c.fillStyle=K.card;rr(c,70,420,940,760,44);c.fill();c.restore();
 stars(c,t.rating||0,W/2,515,52,K.mocha,K.line);
 para(c,quote(t),W/2,545,820,455,54,28,1.34,s=>`italic 500 ${s}px ${SERIF}`,K.ink);
 c.fillStyle=K.ink;c.font=`600 40px ${SANS}`;c.textAlign='center';c.fillText(t.name,W/2,1062);
 if(t.service)pill(c,t.service,W/2,1090);footer(c)}
const img=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
async function fonts(){try{await Promise.race([Promise.all([document.fonts.load(`italic 500 40px ${SERIF}`),document.fonts.load(`500 40px ${SERIF}`),document.fonts.load(`600 40px ${SERIF}`),document.fonts.load(`600 30px ${SANS}`),document.fonts.load(`400 30px ${SANS}`)]),new Promise(r=>setTimeout(r,2500))])}catch(_){}}
window.openPoster=async t=>{
 if(!(t.status==='approved'||(!t.status&&t.approved))||t.consent_social!==true)return alert('Poster hanya bisa dibuat dari testimoni yang disetujui dan mengizinkan media sosial.');
 const ph=t.consent_photo===true?(t.photos||[]):[];let tpl='A',pi=0,photo=null;
 const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:9999;background:#f7f0e6;overflow:auto';
 ov.innerHTML=`<div class="wrap"><p><button class="btn o s" id="pb-back">← Kembali ke data testimoni</button></p><h2>Generate Poster</h2><p><small>1080 × 1350 px (4:5). Memakai ${t.show_name?'nama':'inisial'} sesuai pilihan pelanggan.</small></p>
 <p><label style="display:inline"><input type="radio" name="pb-t" value="A" checked style="width:auto"> Template A · Minimalis Quote</label><br><label style="display:inline"><input type="radio" name="pb-t" value="B" style="width:auto"> Template B · Customer Experience</label></p><div id="pb-ph"></div><div id="pb-note"></div>
 <canvas id="pb-c" width="${W}" height="${H}" style="width:100%;max-width:432px;height:auto;border-radius:12px;box-shadow:0 4px 18px #0003;display:block;margin:10px 0"></canvas>
 <p><button class="btn" id="pb-jpg">Unduh JPG</button> <button class="btn o" id="pb-png">Unduh PNG</button></p></div>`;
 document.body.appendChild(ov);document.body.style.overflow='hidden';const $=s=>ov.querySelector(s),cv=$('#pb-c'),c=cv.getContext('2d');
 const close=()=>{ov.remove();document.body.style.overflow='';document.removeEventListener('keydown',kd)},kd=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',kd);$('#pb-back').onclick=close;
 await fonts();const logo=await img('logo.webp');let logoOn=true;
 async function loadPhoto(){photo=null;if(tpl!=='B'||!ph.length)return;try{const d=await sb.storage.from('testimonial-private').download(ph[pi]);if(!d.error)photo=await createImageBitmap(d.data)}catch(_){}}
 async function draw(){tpl=ov.querySelector('input[name=pb-t]:checked').value;await loadPhoto();(tpl==='A'?drawA:drawB)(c,t,{logo:logoOn?logo:null,photo});
  $('#pb-ph').innerHTML=tpl==='B'&&ph.length>1?'<p><small>Pilih foto:</small> '+ph.map((_,i)=>`<button class="btn ${i===pi?'':'o'} s" data-i="${i}">Foto ${i+1}</button>`).join(' ')+'</p>':'';
  $('#pb-note').innerHTML=tpl==='B'&&!photo?'<p><small>Tidak ada foto yang diizinkan untuk dipublikasikan, jadi poster memakai tampilan tanpa foto.</small></p>':''}
 ov.querySelectorAll('input[name=pb-t]').forEach(r=>r.onchange=draw);$('#pb-ph').onclick=e=>{const b=e.target.closest('button[data-i]');if(b){pi=+b.dataset.i;draw()}};
 const slug=String(t.name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'pelanggan';
 const out=(type,ext)=>cv.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`akhawat-testimoni-${slug}-${tpl}.${ext}`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},type,.95);
 const save=(type,ext)=>async()=>{try{out(type,ext)}catch(_){logoOn=false;await draw();out(type,ext)}};
 $('#pb-jpg').onclick=save('image/jpeg','jpg');$('#pb-png').onclick=save('image/png','png');await draw()};
})();
