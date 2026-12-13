/* Admin: tab Testimoni versi baru (moderasi, persetujuan, foto privat, poster). Dipakai oleh admin.html. */
(()=>{const BP='testimonial-private',BU='testimonial-public';
const st=t=>t.status||(t.approved?'approved':'pending'),ST={pending:'Menunggu persetujuan',approved:'Disetujui',rejected:'Ditolak'};
const iz=v=>v===true?'✓ ya':v===false?'✕ tidak':'– belum tercatat';
let FL='all',SCHEMA;
async function probe(){const r=await sb.from('site_testimonials').select('status,photos,photos_pub,consent_web,full_name').limit(1);SCHEMA=!r.error;wre()}
const reload=async()=>{const r=await sb.from('site_testimonials').select('*').order('created_at',{ascending:false});if(r.data)T=r.data;wre()};
const find=id=>T.find(x=>String(x.id)===String(id));
const card=t=>{const s=st(t),ph=t.photos||[],pub=t.photos_pub||[],canPoster=s==='approved'&&t.consent_social===true,noWeb=t.consent_web===false;
 return `<div class="card"><span class="badge" style="${s==='approved'?'background:#2e7d4f;color:#fff':s==='rejected'?'background:#a33;color:#fff':''}">${ST[s]}</span> <span class="badge">${t.show_name?'nama ditampilkan':'inisial saja'}</span>
<div>${stars(t.rating)}</div><p style="margin:4px 0"><small>Nama asli (hanya admin):</small> <b>${esc(t.full_name||t.name)}</b><br><small>Tampil sebagai:</small> <b>${esc(t.name)}</b> <small>${esc(t.service||'')}</small></p><p>${esc(t.message)}</p>
<p style="margin:6px 0"><small>Izin website: <b>${iz(t.consent_web)}</b> · media sosial: <b>${iz(t.consent_social)}</b> · foto: <b>${iz(t.consent_photo)}</b></small></p>
${ph.length?`<div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">${ph.map((p,i)=>`<div style="width:104px"><img data-ph="${esc(p)}" alt="Foto ${i+1}" style="width:104px;height:104px;object-fit:cover;border-radius:10px;background:#0001;display:block"><small>${pub.includes(p)?'tampil di situs':'privat'}</small><br><button class="btn r s" onclick="tmPhotoDel('${t.id}',${i})">Hapus foto</button></div>`).join('')}</div>`:''}
<input id="dn-${t.id}" placeholder="Ubah nama tampilan" value="${esc(t.name||'')}">
${noWeb?'<p class="err"><small>Pelanggan tidak mengizinkan publikasi di website, jadi tidak bisa disetujui.</small></p>':''}
<p>${s!=='approved'?`<button class="btn s" ${noWeb?'disabled style="opacity:.4"':''} onclick="tmSet('${t.id}','approved')">Setujui & tampilkan</button> `:`<button class="btn o s" onclick="tmSet('${t.id}','pending')">Sembunyikan</button> `}${s!=='rejected'?`<button class="btn o s" onclick="tmSet('${t.id}','rejected')">Tolak</button> `:''}<button class="btn o s" onclick="tA('${t.id}',{name:$('#dn-${t.id}').value.trim()})">Simpan nama</button> <button class="btn s" ${canPoster?'':'disabled style="opacity:.4"'} onclick="tmPoster('${t.id}')">Generate Poster</button> <button class="btn r s" onclick="tmDelAll('${t.id}')">Hapus</button></p>
${canPoster?'':'<p><small>Poster tersedia untuk testimoni yang disetujui dan mengizinkan media sosial.</small></p>'}</div>`};
/* ---- galeri: gambar testimoni yang diunggah admin ---- */
let GAL=null,GALERR=false,GALMSG='',GALOPEN=true,busyG=0;
const galLoad=async()=>{const r=await sb.from('site_gallery').select('*').order('sort',{ascending:true});GALERR=!!r.error;GAL=r.error?[]:(r.data||[]).sort((x,y)=>(x.sort-y.sort)||String(y.created_at).localeCompare(String(x.created_at)));wre()};
const pubUrl=p=>sb.storage.from(BU).getPublicUrl(p).data.publicUrl,gid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now()+''+Math.random().toString(16).slice(2)).replace(/[^a-z0-9-]/gi,'');
const galHtml=()=>{if(GAL===null){galLoad();return '<div class="card"><small>Memuat galeri …</small></div>'}
 if(GALERR)return '<div class="card" style="border-left:5px solid #a33"><b>Galeri belum aktif.</b><br><small>Jalankan berkas sql/galeri-testimoni.sql di Supabase (SQL Editor), lalu muat ulang halaman ini.</small></div>';
 const g=GAL.map((x,i)=>`<div style="opacity:${x.visible?1:.5}"><img src="${esc(pubUrl(x.path))}" alt="Galeri ${i+1}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px;background:#0001;display:block"><input placeholder="Keterangan (opsional)" value="${esc(x.caption||'')}" onchange="galCap('${x.id}',this.value)"><small>${x.visible?'tampil':'disembunyikan'}</small><br><button class="btn o s" ${i?'':'disabled'} onclick="galMove('${x.id}',-1)" aria-label="Geser ke depan">↑</button> <button class="btn o s" ${i<GAL.length-1?'':'disabled'} onclick="galMove('${x.id}',1)" aria-label="Geser ke belakang">↓</button> <button class="btn o s" onclick="galVis('${x.id}')">${x.visible?'Sembunyikan':'Tampilkan'}</button> <button class="btn r s" onclick="galDel('${x.id}')">Hapus</button></div>`).join('');
 return `<details class="card" ${GALOPEN?'open':''} ontoggle="galOpen(this.open)"><summary><b>Galeri testimoni (${GAL.length})</b></summary><p><small>Unggah tangkapan layar chat, kartu testimoni, atau poster. Gambar tampil di halaman Testimoni. Pastikan nama, nomor telepon, dan wajah pelanggan sudah disamarkan.</small></p><input type="file" accept="image/jpeg,image/png,image/webp" multiple onchange="galUp(this)"><p id="gal-msg"><small>${esc(GALMSG)}</small></p>${GAL.length?`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px">${g}</div>`:'<p><small>Belum ada gambar.</small></p>'}</details>`};
window.galOpen=v=>{GALOPEN=v};
const gmsg=t=>{GALMSG=t;const e=document.getElementById('gal-msg');if(e)e.textContent=t};
window.galUp=async inp=>{const fs=[...inp.files];inp.value='';if(!fs.length||busyG)return;busyG=1;let ok=0,bad=[];const base=Math.max(-1,...GAL.map(x=>x.sort||0));
 for(const f of fs){gmsg(`Mengunggah ${ok+bad.length+1} dari ${fs.length} …`);try{
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)||!/\.(jpe?g|png|webp)$/i.test(f.name))throw'format harus JPG, PNG, atau WEBP';
  if(f.size>5*1024*1024)throw'ukuran maksimal 5 MB';
  const bmp=await createImageBitmap(f),k=Math.min(1,1800/Math.max(bmp.width,bmp.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(bmp.width*k));cv.height=Math.max(1,Math.round(bmp.height*k));
  const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(bmp,0,0,cv.width,cv.height);
  const blob=await new Promise(r=>cv.toBlob(r,'image/webp',.86));if(!blob)throw'gambar tidak bisa diproses';
  const path='gallery/'+gid()+'.webp',u=await sb.storage.from(BU).upload(path,blob,{contentType:'image/webp'});if(u.error)throw u.error.message||'unggah gagal';
  const r=await sb.from('site_gallery').insert([{path,sort:base+1+ok,visible:true}]);if(r.error){await sb.storage.from(BU).remove([path]);throw r.error.message||'simpan gagal'}ok++}
  catch(e){bad.push(f.name+': '+(e.message||e))}}
 busyG=0;GALMSG=(ok?`${ok} gambar berhasil diunggah. `:'')+(bad.length?'Gagal: '+bad.join('; '):'');await galLoad()};
const gfind=id=>GAL.find(x=>String(x.id)===String(id));
window.galCap=async(id,v)=>{const r=await sb.from('site_gallery').update({caption:v.trim()||null}).eq('id',id);if(r.error)alert('Gagal menyimpan keterangan: '+r.error.message);else{const g=gfind(id);if(g)g.caption=v.trim()||null}};
window.galVis=async id=>{const g=gfind(id);if(!g)return;const r=await sb.from('site_gallery').update({visible:!g.visible}).eq('id',id);if(r.error)alert('Gagal: '+r.error.message);await galLoad()};
window.galMove=async(id,d)=>{const i=GAL.findIndex(x=>String(x.id)===String(id)),j=i+d;if(i<0||j<0||j>=GAL.length)return;const o=GAL.slice();[o[i],o[j]]=[o[j],o[i]];
 for(let n=0;n<o.length;n++)if(o[n].sort!==n){const r=await sb.from('site_gallery').update({sort:n}).eq('id',o[n].id);if(r.error){alert('Gagal: '+r.error.message);break}}await galLoad()};
window.galDel=async id=>{if(!confirm('Hapus gambar ini dari galeri secara permanen?'))return;const g=gfind(id);if(!g)return;
 try{await sb.storage.from(BU).remove([g.path]);const r=await sb.from('site_gallery').delete().eq('id',id);if(r.error)throw r.error}catch(e){alert('Gagal menghapus: '+(e.message||e))}await galLoad()};
window.wTestiV2=()=>{if(SCHEMA===undefined)probe();
 const n=k=>T.filter(t=>st(t)===k).length,rows=T.filter(t=>FL==='all'||st(t)===FL);
 const bar='<p style="display:flex;gap:6px;flex-wrap:wrap">'+[['all','Semua ('+T.length+')'],['pending','Menunggu ('+n('pending')+')'],['approved','Disetujui ('+n('approved')+')'],['rejected','Ditolak ('+n('rejected')+')']].map(([k,l])=>`<button class="btn ${FL===k?'':'o'} s" onclick="tmFilter('${k}')">${l}</button>`).join('')+'</p>';
 const warn=SCHEMA===false?'<div class="card" style="border-left:5px solid #a33"><b>Database belum diperbarui.</b><br><small>Jalankan berkas sql/migrasi-testimoni.sql di Supabase (SQL Editor), lalu muat ulang halaman ini. Tombol di bawah baru berfungsi penuh setelah itu.</small></div>':'';
 return galHtml()+warn+bar+(rows.length?rows.map(card).join(''):'<p>Tidak ada testimoni pada daftar ini.</p>')};
window.tmFilter=k=>{wsync();FL=k;wre()};
async function pubCopy(paths){const out=[];for(const p of paths){const d=await sb.storage.from(BP).download(p);if(d.error)throw d.error;const u=await sb.storage.from(BU).upload(p,d.data,{upsert:true,contentType:d.data.type||'image/webp'});if(u.error)throw u.error;out.push(p)}return out}
window.tmSet=async(id,status)=>{wsync();const t=find(id);if(!t)return;
 try{if(status==='approved'){if(t.consent_web===false)return alert('Pelanggan tidak mengizinkan publikasi di website.');
   const pub=t.consent_photo===true&&(t.photos||[]).length?await pubCopy(t.photos):[];
   const {error}=await sb.from('site_testimonials').update({status,photos_pub:pub}).eq('id',t.id);if(error){if(pub.length)await sb.storage.from(BU).remove(pub);throw error}}
  else{const {error}=await sb.from('site_testimonials').update({status,photos_pub:[]}).eq('id',t.id);if(error)throw error;if((t.photos_pub||[]).length)await sb.storage.from(BU).remove(t.photos_pub)}}
 catch(e){alert('Gagal memperbarui: '+(e.message||e))}await reload()};
window.tmPhotoDel=async(id,i)=>{if(!confirm('Hapus foto ini permanen?'))return;wsync();const t=find(id),p=(t.photos||[])[i];if(!p)return;
 try{await sb.storage.from(BP).remove([p]);await sb.storage.from(BU).remove([p]);const photos=t.photos.filter(x=>x!==p),patch={photos,photos_pub:(t.photos_pub||[]).filter(x=>x!==p)};if(!photos.length)patch.consent_photo=false;
  const {error}=await sb.from('site_testimonials').update(patch).eq('id',t.id);if(error)throw error}catch(e){alert('Gagal menghapus foto: '+(e.message||e))}await reload()};
window.tmDelAll=async id=>{if(!confirm('Hapus testimoni ini permanen beserta foto-fotonya?'))return;wsync();const t=find(id);if(!t)return;
 try{const all=[...new Set([...(t.photos||[]),...(t.photos_pub||[])])];if(all.length){await sb.storage.from(BP).remove(all);await sb.storage.from(BU).remove(all)}
  const {error}=await sb.from('site_testimonials').delete().eq('id',t.id);if(error)throw error}catch(e){alert('Gagal menghapus: '+(e.message||e))}await reload()};
window.tmPoster=id=>{wsync();const t=find(id);if(t)window.openPoster(t)};
/* foto privat: ambil tautan bertanda tangan (berlaku 1 jam) setelah tampilan digambar */
let busy=0;const hydrate=async()=>{const im=[...document.querySelectorAll('img[data-ph]:not([src])')];if(!im.length||busy)return;busy=1;
 try{const r=await sb.storage.from(BP).createSignedUrls([...new Set(im.map(i=>i.dataset.ph))],3600);(r.data||[]).forEach(o=>{if(o.signedUrl)im.filter(i=>i.dataset.ph===o.path).forEach(i=>i.src=o.signedUrl)})}catch(_){}busy=0};
new MutationObserver(()=>setTimeout(hydrate,50)).observe(document.getElementById('app'),{childList:true,subtree:true});
})();
