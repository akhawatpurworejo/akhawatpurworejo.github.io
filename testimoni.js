/* Testimoni publik: daftar + filter + galeri foto, dan form (foto opsional, persetujuan). Menggantikan skrip inline lama. */
(()=>{const C=window.AKHAWAT||{},ON=!!(C.url&&C.key),H={apikey:C.key,Authorization:"Bearer "+C.key},$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const ini=n=>n.split(/\s+/).filter(Boolean).slice(0,3).map(w=>w[0].toUpperCase()).join(".")+".";
const PUB=(C.url||"")+"/storage/v1/object/public/testimonial-public/",SVC=["Akhawat Ride","Akhawat Assist","Akhawat Care","Akhawat Gift","Akhawat Store"];
const photos=t=>(t.photos_pub||[]).slice(0,3).map(p=>PUB+p.split("/").map(encodeURIComponent).join("/"));
const card=t=>{const ph=photos(t);return `<figure class="tt tc"><span class="av" aria-hidden="true">${esc(((t.name||"").trim()[0]||"?").toUpperCase())}</span><div class="tb"><div class="th"><b>${esc(t.name)}</b>${t.service?`<span class="tpill">${esc(t.service)}</span>`:""}</div>${t.rating?`<div class="stars" aria-label="${t.rating} dari 5">${"★".repeat(t.rating)}</div>`:""}<blockquote>“${esc(t.message)}”</blockquote>${ph.length?`<div class="tph n${ph.length}">${ph.map(u=>`<button type="button" class="tph-i" data-src="${esc(u)}" aria-label="Lihat foto lebih besar"><img src="${esc(u)}" alt="Foto pengalaman pelanggan" loading="lazy" decoding="async"></button>`).join("")}</div>`:""}</div></figure>`};
const empty='<p>Belum ada testimoni yang ditampilkan. <a href="testimoni.html#bagikan" style="color:var(--cream)">Jadilah yang pertama bercerita.</a></p>';
/* ---- daftar ---- */
const list=$("tt-list")||$("tt-all");
if(list&&ON){const lim=+list.dataset.limit||30,base=`${C.url}/rest/v1/site_testimonials?approved=eq.true&order=created_at.desc&limit=${lim}&select=`;
 const get=u=>fetch(u,{headers:H}).then(r=>r.ok?r.json():Promise.reject());
 /* jika kolom baru belum ada di database, pakai kueri lama agar testimoni tetap tampil */
 get(base+"name,service,message,rating,photos_pub&or=(consent_web.is.null,consent_web.eq.true)").catch(()=>get(base+"name,service,message,rating")).then(d=>{
  let cur="";const draw=()=>{const x=cur?d.filter(t=>t.service===cur):d;list.innerHTML=x.length?x.map(card).join(""):empty};
  if(list.id==="tt-all"&&d.length>1){const sv=SVC.filter(s=>d.some(t=>t.service===s));
   if(sv.length>1){const bar=document.createElement("div");bar.className="tfilter";bar.setAttribute("role","group");bar.setAttribute("aria-label","Filter layanan");
    bar.innerHTML=["",...sv].map(s=>`<button type="button" class="tchip" data-s="${esc(s)}" aria-pressed="${!s}">${s?esc(s.replace("Akhawat ","")):"Semua"}</button>`).join("");
    bar.onclick=e=>{const b=e.target.closest(".tchip");if(!b)return;cur=b.dataset.s;bar.querySelectorAll(".tchip").forEach(x=>x.setAttribute("aria-pressed",x===b));draw()};list.before(bar)}}
  draw()}).catch(()=>{})}
/* ---- lightbox foto ---- */
document.addEventListener("click",e=>{const b=e.target.closest(".tph-i");if(!b)return;
 const o=document.createElement("div");o.className="tlb";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","Foto testimoni");
 o.innerHTML=`<button type="button" class="tlb-x" aria-label="Tutup">×</button><img alt="Foto pengalaman pelanggan" src="${esc(b.dataset.src)}">`;
 const close=()=>{o.remove();document.removeEventListener("keydown",k)},k=ev=>{if(ev.key==="Escape")close()};
 o.onclick=close;document.addEventListener("keydown",k);document.body.appendChild(o);o.querySelector(".tlb-x").focus()});
/* ---- galeri (gambar unggahan admin) ---- */
const gal=$("gal");
if(gal&&ON)fetch(`${C.url}/rest/v1/site_gallery?visible=eq.true&order=sort.asc,created_at.desc&select=path,caption`,{headers:H}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{if(!d.length)return;
 gal.innerHTML=d.map(g=>{const u=PUB+g.path.split("/").map(encodeURIComponent).join("/");return `<figure class="galf"><button type="button" class="tph-i gal-i" data-src="${esc(u)}" aria-label="Lihat gambar lebih besar"><img src="${esc(u)}" alt="${esc(g.caption||"Testimoni pelanggan Akhawat")}" loading="lazy" decoding="async"></button>${g.caption?`<figcaption>${esc(g.caption)}</figcaption>`:""}</figure>`}).join("");$("galeri").hidden=false}).catch(()=>{});
/* ---- form ---- */
const f=$("tf");if(!f)return;
const MAXF=3,MAXB=5*1024*1024,pv=$("tprev"),fm=$("tfmsg"),inp=$("tfoto"),inp1=$("tfoto1"),up=$("tup");let P=[];
const say=t=>{fm.textContent=t||""};
const blobOf=(cv,t,q)=>new Promise(r=>cv.toBlob(r,t,q));
async function prep(file){
 if(!/^image\/(jpeg|png|webp)$/.test(file.type)||!/\.(jpe?g|png|webp)$/i.test(file.name))throw"Format foto harus JPG, JPEG, PNG, atau WEBP: "+file.name;
 if(file.size>MAXB)throw"Ukuran foto maksimal 5 MB: "+file.name;
 let bmp;try{bmp=await createImageBitmap(file,{imageOrientation:"from-image"})}catch(_){try{bmp=await createImageBitmap(file)}catch(_){throw"Foto tidak bisa dibuka: "+file.name}}
 const k=Math.min(1,1600/Math.max(bmp.width,bmp.height)),cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(bmp.width*k));cv.height=Math.max(1,Math.round(bmp.height*k));
 const x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height);x.drawImage(bmp,0,0,cv.width,cv.height);
 let b=await blobOf(cv,"image/webp",.82),ext="webp";if(!b||b.type!=="image/webp"){b=await blobOf(cv,"image/jpeg",.85);ext="jpg"}
 if(!b)throw"Foto tidak bisa diproses: "+file.name;return{blob:b,ext,url:URL.createObjectURL(b)}}
function draw(){pv.innerHTML=P.map((p,i)=>`<figure class="tpv"><img src="${p.url}" alt="Pratinjau foto ${i+1}"><figcaption><button type="button" data-a="ganti" data-i="${i}">Ganti</button><button type="button" data-a="hapus" data-i="${i}" aria-label="Hapus foto ${i+1}">Hapus</button></figcaption></figure>`).join("");
 up.classList.toggle("full",P.length>=MAXF);inp.disabled=P.length>=MAXF;$("izfoto").hidden=!P.length;if(!P.length)f.izin_foto.checked=false}
inp.onchange=async()=>{say();const fs=[...inp.files];inp.value="";let room=MAXF-P.length;const lim=fs.length>room?"Maksimal 3 foto per testimoni; foto selebihnya tidak ditambahkan. ":"";
 const er=[];for(const fl of fs.slice(0,room)){try{P.push(await prep(fl))}catch(e){er.push(String(e))}}say(lim+er.join(" "));draw()};
let rep=-1;inp1.onchange=async()=>{const fl=inp1.files[0];inp1.value="";if(!fl||rep<0)return;say();try{const n=await prep(fl);URL.revokeObjectURL(P[rep].url);P[rep]=n}catch(e){say(String(e))}draw()};
pv.onclick=e=>{const b=e.target.closest("button[data-a]");if(!b)return;const i=+b.dataset.i;say();
 if(b.dataset.a==="hapus"){URL.revokeObjectURL(P[i].url);P.splice(i,1);draw()}else{rep=i;inp1.click()}};
const uid=()=>(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2)).replace(/[^a-z0-9-]/gi,"");
f.onsubmit=async e=>{e.preventDefault();const m=$("tm"),b=f.querySelector("button[type=submit]");m.className="err";
 const thanks="Terima kasih! Testimonimu akan tampil setelah kami setujui.";
 if(f.website.value){m.className="ok";m.textContent=thanks;return}
 const nm=f.nama.value.trim(),msg=f.pesan.value.trim(),show=f.tampil.value==="nama";
 if(!nm||nm.length>60){m.textContent="Isi nama (maksimal 60 huruf).";return}
 if(msg.length<10||msg.length>600){m.textContent="Tulis testimoni 10 sampai 600 huruf.";return}
 try{if(Date.now()-(+localStorage.getItem("tt_last")||0)<60000){m.textContent="Tunggu sebentar sebelum mengirim lagi.";return}}catch(_){}
 const cw=f.izin_web.checked,cs=f.izin_sosial.checked,cp=!!P.length&&f.izin_foto.checked;
 if(!ON){window.open(wa(`Assalamu'alaikum Akhawat, saya ingin membagikan testimoni.\n\nNama: ${nm} (${show?"tampilkan nama":"tampilkan inisial saja"})\nLayanan: ${f.layanan.value||"-"}\nNilai: ${f.rating.value||"-"}/5\n\n${msg}`),"_blank");return}
 b.disabled=true;m.textContent="Mengirim …";
 try{const paths=[];
  if(P.length){const sid=uid();
   for(let i=0;i<P.length;i++){const p=`submissions/${sid}/${i+1}.${P[i].ext}`,r=await fetch(`${C.url}/storage/v1/object/testimonial-private/${p}`,{method:"POST",headers:{...H,"Content-Type":P[i].blob.type,"x-upsert":"false"},body:P[i].blob});
    if(!r.ok){m.textContent="Foto belum berhasil diunggah, jadi testimoni belum dikirim. Coba lagi, atau hapus foto lalu kirim tanpa foto.";b.disabled=false;return}paths.push(p)}}
  const body={name:show?nm:ini(nm),full_name:nm,show_name:show,service:f.layanan.value||null,message:msg,rating:+f.rating.value||null,photos:paths,consent_web:cw,consent_social:cs,consent_photo:cp};
  const r=await fetch(`${C.url}/rest/v1/site_testimonials`,{method:"POST",headers:{...H,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(body)});
  if(!r.ok)throw 0;m.className="ok";m.textContent=thanks;f.reset();P.forEach(p=>URL.revokeObjectURL(p.url));P=[];draw();say();try{localStorage.setItem("tt_last",Date.now())}catch(_){}}
 catch(_){m.textContent="Pesan belum terkirim. Periksa koneksi lalu coba lagi."}
 b.disabled=false};
draw();
})();
