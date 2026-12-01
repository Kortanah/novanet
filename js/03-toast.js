/* ================= toast ================= */
function toast(title,desc='',variant='success'){
  const t=document.createElement('div'); t.className='toast t-'+variant;
  t.innerHTML=`<div class="toast-ic">${icon(variant==='success'?'checkc':variant==='danger'?'xc':'info')}</div><div class="grow"><div class="toast-t">${esc(title)}</div>${desc?`<div class="toast-d">${esc(desc)}</div>`:''}</div><button class="toast-x" aria-label="Tutup">${icon('x')}</button>`;
  $('#toasts').append(t);
  const kill=()=>{t.classList.add('toast-out');setTimeout(()=>t.remove(),260)};
  t.querySelector('.toast-x').addEventListener('click',kill);
  setTimeout(kill,4200);
}
/* ================= dialog ================= */
function openDialog({title,desc='',body='',footer='',size='',onOpen}){
  const w=$('#dlgWrap');
  w.innerHTML=`<div class="overlay" data-close></div><div class="dlg ${size}" role="dialog" aria-modal="true">
    <div class="dlg-h"><div class="grow"><div class="dlg-t">${title}</div>${desc?`<div class="dlg-d">${desc}</div>`:''}</div>
    <button class="btn btn-ghost btn-icon btn-sm" data-close aria-label="Tutup dialog">${icon('x')}</button></div>
    <div class="dlg-b">${body}</div>${footer?`<div class="dlg-f">${footer}</div>`:''}</div>`;
  w.classList.add('show');
  $$('[data-close]').forEach(el=>el.addEventListener('click',closeDialog));
  if(onOpen)onOpen(w);
}
function closeDialog(){const w=$('#dlgWrap');w.classList.remove('show');w.innerHTML=''}
function confirmDlg({title,desc,okLabel='Hapus',onOk,okIcon='trash'}){
  openDialog({title,size:'dlg-sm',
    body:`<div class="row" style="gap:13px;align-items:flex-start"><div class="stat-ic si-rose" style="width:42px;height:42px;border-radius:12px">${iconLg('alert')}</div><div class="small muted" style="line-height:1.65;padding-top:2px">${desc}</div></div>`,
    footer:`<button class="btn btn-outline btn-sm" data-close>Batal</button><button class="btn btn-danger btn-sm" id="cfOk">${icon(okIcon)}${esc(okLabel)}</button>`});
  $('#cfOk').addEventListener('click',()=>{closeDialog();onOk()});
}
/* ================= dropdown menu ================= */
let _menuEl=null;
function closeMenu(){if(_menuEl){_menuEl.remove();_menuEl=null}}
function openMenu(anchor,items,align='right'){
  closeMenu();
  const m=document.createElement('div'); m.className='menu';
  items.forEach(it=>{
    if(it==='-'){const hr=document.createElement('div');hr.className='menu-sep';m.append(hr);return}
    if(it.header){const h=document.createElement('div');h.className='menu-label';h.textContent=it.label;m.append(h);return}
    const b=document.createElement('button'); b.className='menu-item'+(it.danger?' danger':'');
    b.innerHTML=(it.icon?icon(it.icon):'')+`<span class="ell">${esc(it.label)}</span>`+(it.badge?`<span class="badge ${it.badgeCls||'b-secondary'}" style="margin-left:auto">${it.badge}</span>`:'');
    b.addEventListener('click',e=>{e.stopPropagation();closeMenu();if(it.fn)it.fn()});
    m.append(b);
  });
  document.body.append(m); _menuEl=m;
  const r=anchor.getBoundingClientRect(), mw=m.offsetWidth;
  let left=align==='right'?r.right-mw:r.left; left=Math.max(8,Math.min(left,innerWidth-mw-8));
  let top=r.bottom+6; if(top+m.offsetHeight>innerHeight-8)top=Math.max(8,r.top-m.offsetHeight-6);
  m.style.left=left+'px'; m.style.top=top+'px';
  setTimeout(()=>document.addEventListener('pointerdown',function h(e){if(_menuEl&&!_menuEl.contains(e.target)){closeMenu();document.removeEventListener('pointerdown',h)}}),0);
}
/* ================= form helpers ================= */
const fld=(label,inner,hint='')=>`<div class="fld"><label class="lbl">${label}</label>${inner}${hint?`<div class="fld-hint">${hint}</div>`:''}</div>`;
const inp=(id,v='',ph='',type='text',attrs='')=>`<input class="inp" id="${id}" type="${type}" value="${esc(v)}" placeholder="${esc(ph)}" ${attrs}>`;
const sel=(id,opts,v='')=>`<div class="sel-wrap"><select class="sel" id="${id}">${opts.map(o=>`<option value="${esc(o.v)}"${String(o.v)===String(v)?' selected':''}>${esc(o.t)}</option>`).join('')}</select>${icon('chdown')}</div>`;
const txt=(id,v='')=>`<textarea class="txt" id="${id}">${esc(v)}</textarea>`;
const swtch=(id,on)=>`<label class="switch"><input type="checkbox" id="${id}"${on?' checked':''}><span></span></label>`;
const val=id=>{const el=document.getElementById(id);if(!el)return'';return el.type==='checkbox'?el.checked:String(el.value).trim()};
const vnum=id=>{const n=parseInt(val(id),10);return isNaN(n)?0:n};
const srchHTML=(id,ph='Cari…',v='')=>`<div class="srch">${icon('search')}<input class="inp" id="${id}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off"></div>`;
function wireSearch(id,set){const el=document.getElementById(id);if(el)el.addEventListener('input',()=>{set(el.value);rerender()})}
/* ================= badge maps ================= */
const ST={active:['b-success','Aktif'],expired:['b-warn','Kedaluwarsa'],isolated:['b-danger','Isolir'],disabled:['b-secondary','Nonaktif']};
const stBadge=s=>{const m=ST[s]||['b-outline',esc(s)];return`<span class="badge ${m[0]}"><span class="dot"></span>${m[1]}</span>`};
const INV={paid:['b-success','Terbayar'],unpaid:['b-warn','Belum Bayar'],overdue:['b-danger','Terlambat']};
const invBadge=s=>{const m=INV[s];return`<span class="badge ${m[0]}"><span class="dot"></span>${m[1]}</span>`};
const VO={unused:['b-info','Tersedia'],used:['b-success','Terjual'],expired:['b-secondary','Kedaluwarsa']};
const voBadge=s=>{const m=VO[s];return`<span class="badge ${m[0]}"><span class="dot"></span>${m[1]}</span>`};
const PAY={pending:['b-warn','Menunggu'],approved:['b-success','Disetujui'],rejected:['b-danger','Ditolak']};
const payBadge=s=>{const m=PAY[s];return`<span class="badge ${m[0]}"><span class="dot"></span>${m[1]}</span>`};
const DEV={online:['b-success','Online'],offline:['b-danger','Offline'],warning:['b-warn','Port Penuh'],maintenance:['b-info','Maintenance']};
const devBadge=s=>{const m=DEV[s];return`<span class="badge ${m[0]}"><span class="dot"></span>${m[1]}</span>`};
const av=(name,cls='')=>`<div class="av ${cls}" style="${avColor(name)}">${initials(name)}</div>`;
/* ================= layout helpers ================= */
const pageHead=(t,d,actions='')=>`<div class="pg-head"><div><div class="pg-title">${t}</div><div class="pg-desc">${d}</div></div><div class="pg-actions">${actions}</div></div>`;
const statCard=o=>`<div class="card stat"><div class="stat-c"><div class="stat-top"><div class="stat-label">${esc(o.label)}</div><div class="stat-ic ${o.cls||''}">${iconLg(o.ic)}</div></div><div class="stat-val">${o.val}</div>${o.foot?`<div class="stat-foot">${o.foot}</div>`:''}</div></div>`;
const trendUp=p=>`<span class="trend up">${icon('tup')}${p}%</span>`;
const trendDown=p=>`<span class="trend down">${icon('tdown')}${p}%</span>`;
function tableHTML(cols,rows,min=680,foot=''){
  return `<div class="tbl-wrap"><table class="table" style="min-width:${min}px"><thead><tr>${cols.map(c=>`<th class="${c.num?'s-num':''}">${c.h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>${foot}</div>`;
}
function pagerHTML(total,per,page){
  const pages=Math.max(1,Math.ceil(total/per)), start=total?(page-1)*per+1:0, end=Math.min(total,page*per);
  let nums='';const win=[];for(let p=1;p<=pages;p++){if(p===1||p===pages||Math.abs(p-page)<=1)win.push(p)}
  let last=0;win.forEach(p=>{if(p-last>1)nums+='<span class="pg-info">…</span>';nums+=`<button class="pg-btn ${p===page?'cur':''}" onclick="goPage(${p})">${p}</button>`;last=p});
  return `<div class="tbl-foot"><div class="pg-info">${total?`${start}–${end} dari <b>${total}</b> data`:'0 data'}</div><div class="tbl-pager">
    <button class="pg-btn" ${page<=1?'disabled':''} onclick="goPage(${page-1})" aria-label="Sebelumnya">${icon('chleft')}</button>${nums}
    <button class="pg-btn" ${page>=pages?'disabled':''} onclick="goPage(${page+1})" aria-label="Berikutnya">${icon('chright')}</button></div></div>`;
}
function goPage(n){ui.page=Math.max(1,n);rerender()}
/* ================= charts (pure SVG) ================= */
function areaSVG(data,labels,o={}){
  const color=o.color||'#8b5cf6',fmtY=o.fmtY||(v=>fmtNum(v)),h=o.h||230,w=700,id=o.id||'a';
  const pad={t:12,r:8,b:26,l:50},max=Math.max(...data)*1.18||1;
  const X=i=>pad.l+(w-pad.l-pad.r)*(data.length>1?i/(data.length-1):0.5);
  const Y=v=>pad.t+(h-pad.t-pad.b)*(1-v/max);
  let grid='',yl='';
  for(let g=0;g<=4;g++){const v=max*g/4,y=Y(v);grid+=`<line x1="${pad.l}" x2="${w-pad.r}" y1="${y}" y2="${y}" class="${g===0?'cg':'cg-dash'}"/>`;yl+=`<text x="${pad.l-8}" y="${y+4}" text-anchor="end" class="ct">${fmtY(v)}</text>`}
  let d='';data.forEach((v,i)=>{d+=(i?`L${X(i).toFixed(1)},${Y(v).toFixed(1)}`:`M${X(i).toFixed(1)},${Y(v).toFixed(1)}`)});
  const area=d+`L${X(data.length-1).toFixed(1)},${h-pad.b}L${X(0).toFixed(1)},${h-pad.b}Z`;
  const step=Math.ceil(labels.length/9);let xl='';
  labels.forEach((l,i)=>{if(i%step===0||i===labels.length-1)xl+=`<text x="${X(i).toFixed(1)}" y="${h-7}" text-anchor="middle" class="ct">${esc(l)}</text>`});
  let pts='';data.forEach((v,i)=>{pts+=`<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.5" class="c-dot" fill="${color}" stroke="hsl(var(--card))"><title>${esc(labels[i])}: ${esc(o.fmtT?o.fmtT(v):fmtY(v))}</title></circle>`});
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img"><defs><linearGradient id="ag-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".3"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${grid}${yl}
  <path d="${area}" fill="url(#ag-${id})"/><path d="${d}" class="c-line" stroke="${color}"/>${pts}${xl}</svg>`;
}
function donutSVG(segs,centerVal,centerLbl){
  const size=210,r=74,sw=28,c=105,C=2*Math.PI*r;
  const total=segs.reduce((s,x)=>s+x.value,0)||1;let off=0,parts='';
  segs.forEach(s=>{const len=C*(s.value/total);
    parts+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${sw}" stroke-dasharray="${len.toFixed(2)} ${(C-len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 ${c} ${c})"><title>${esc(s.label)}: ${fmtNum(s.value)}</title></circle>`;off+=len});
  return `<svg viewBox="0 0 ${size} ${size}" class="chart" style="max-width:225px;margin:0 auto" role="img">
    <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="hsl(var(--muted))" stroke-width="${sw}"/>${parts}
    <text x="${c}" y="${c+1}" text-anchor="middle" style="font-size:23px;font-weight:800;fill:hsl(var(--foreground))">${centerVal}</text>
    <text x="${c}" y="${c+21}" text-anchor="middle" class="ct">${esc(centerLbl)}</text></svg>`;
}
function barSVG(data,labels,o={}){
  const color=o.color||'#8b5cf6',fmtY=o.fmtY||(v=>fmtNum(v)),h=o.h||230,w=700;
  const pad={t:12,r:8,b:26,l:52},max=Math.max(...data)*1.18||1;
  const slot=(w-pad.l-pad.r)/data.length,bw=Math.min(slot*0.62,34);
  let grid='',yl='';
  for(let g=0;g<=4;g++){const v=max*g/4,y=pad.t+(h-pad.t-pad.b)*(1-v/max);grid+=`<line x1="${pad.l}" x2="${w-pad.r}" y1="${y}" y2="${y}" class="${g===0?'cg':'cg-dash'}"/>`;yl+=`<text x="${pad.l-8}" y="${y+4}" text-anchor="end" class="ct">${fmtY(v)}</text>`}
  let bars='',xl='';const step=Math.ceil(labels.length/12);
  data.forEach((v,i)=>{const bh=(h-pad.t-pad.b)*(v/max),x=pad.l+slot*i+(slot-bw)/2,y=h-pad.b-bh;
    bars+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(bh,2).toFixed(1)}" rx="5" fill="${color}" opacity="${i===data.length-1?1:.82}"><title>${esc(labels[i])}: ${esc(o.fmtT?o.fmtT(v):fmtY(v))}</title></rect>`;
    if(i%step===0||i===labels.length-1)xl+=`<text x="${(x+bw/2).toFixed(1)}" y="${h-7}" text-anchor="middle" class="ct">${esc(labels[i])}</text>`});
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img">${grid}${yl}${bars}${xl}</svg>`;
}
/* ================= csv & print ================= */
function exportCSV(name,rows){
  const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;
  const csv='\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.append(a);a.click();a.remove();
  toast('Ekspor berhasil',name+' berhasil diunduh','info');
}
function copyText(s){ if(navigator.clipboard){navigator.clipboard.writeText(s).then(()=>toast('Tersalin',s,'info')).catch(()=>toast('Gagal menyalin','','danger'))} else toast('Kode: '+s,'','info') }
function printVouchers(list,batchLabel){
  const S=DB.settings;
  const cards=list.map(v=>{const p=DB.plans.find(x=>x.id===v.profile);
    return `<div class="p-v"><div class="p-v-name">${esc(S.company.toUpperCase())}</div>
    <div class="p-v-code">${esc(v.code)}</div>
    <div class="p-v-row"><span>Paket</span><b>${esc(p.name)}</b></div>
    <div class="p-v-row"><span>Kecepatan</span><b>${esc(p.speed)}</b></div>
    <div class="p-v-row"><span>Masa Aktif</span><b>${p.validity} Hari</b></div>
    <div class="p-v-row"><span>Harga</span><b>${fmtRp(p.price)}</b></div>
    <div class="p-v-row"><span>Berlaku hingga</span><b>${fmtDate(v.createdAt)}</b></div></div>`}).join('');
  $('#printArea').innerHTML=`<div class="p-head"><div><div class="p-brand">${esc(S.company)}</div><div class="p-sub">Voucher Hotspot · ${esc(batchLabel)}</div></div><div class="p-meta">${list.length} voucher<br>${fmtDate(dOff(0))}</div></div>
  <div class="p-grid">${cards}</div><div class="p-foot">Hubungi ${esc(S.phone)} · ${esc(S.address)} · Terima kasih telah menggunakan layanan ${esc(S.company)}</div>`;
  window.print();
}
