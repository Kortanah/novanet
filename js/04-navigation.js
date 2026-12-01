/* ================= navigation & meta ================= */
const NAV=[
 {group:'Utama',items:[{path:'dashboard',label:'Dashboard',ic:'dash'}]},
 {group:'PPPoE',items:[
   {path:'pppoe/users',label:'Pelanggan',ic:'users'},
   {path:'pppoe/profiles',label:'Profil Bandwidth',ic:'layers'},
   {path:'pppoe/sessions',label:'Sesi Online',ic:'activity',badge:()=>DB.sessions.length}]},
 {group:'Hotspot',items:[
   {path:'hs/vouchers',label:'Voucher',ic:'ticket',badge:()=>DB.vouchers.filter(v=>v.status==='unused').length},
   {path:'hs/agents',label:'Agen & Reseller',ic:'store'}]},
 {group:'Penagihan',items:[
   {path:'bill/invoices',label:'Tagihan',ic:'receipt'},
   {path:'bill/payments',label:'Pembayaran Manual',ic:'creditcard',badge:()=>DB.payments.filter(p=>p.status==='pending').length,badgeCls:'b-danger'},
   {path:'bill/gateways',label:'Gerbang Pembayaran',ic:'wallet'},
   {path:'bill/finance',label:'Keuangan',ic:'banknote'}]},
 {group:'Laporan',items:[{path:'reports',label:'Laporan & Ekspor',ic:'barchart'}]},
 {group:'Jaringan',items:[
   {path:'net/routers',label:'Router & NAS',ic:'router'},
   {path:'net/ftth',label:'Perangkat FTTH',ic:'server'}]},
 {group:'Sistem',items:[
   {path:'sys/wa',label:'WhatsApp Gateway',ic:'message'},
   {path:'sys/staff',label:'Pengguna Sistem',ic:'shield'},
   {path:'sys/settings',label:'Pengaturan',ic:'sliders'}]},
];
const PAGE_META={};
NAV.forEach(g=>g.items.forEach(i=>PAGE_META[i.path]={t:i.label,g:g.group,render:null}));
const RENDER={},WIRE={};
let curPath=null;
const ui={page:1,per:10,q:'',f:'all',f2:'all',tab:'daily',range:30,live:true};
const planById=id=>DB.plans.find(p=>p.id===id)||{name:'—',price:0,speed:'—',validity:0};

/* ================= shell rendering ================= */
function drawNav(){
  $('#sbNav').innerHTML=NAV.map(g=>`<div class="sb-group">${g.group}</div>`+g.items.map(i=>{
    const cnt=i.badge?i.badge():0;
    return `<button class="sb-item" data-path="${i.path}" onclick="go('${i.path}')">${icon(i.ic)}<span class="ell">${i.label}</span>${cnt?`<span class="sb-count">${cnt}</span>`:''}</button>`;
  }).join('')).join('');
  $$('.sb-item').forEach(b=>b.classList.toggle('active',b.dataset.path===curPath));
  const unread=DB.notifications.filter(n=>!n.read).length;
  $('#bellBtn').innerHTML=icon('bell')+(unread?`<span class="pin"></span>`:'');
}
function drawThemeBtn(){ $('#themeBtn').innerHTML=icon(themeIsDark()?'sun':'moon') }
function go(p){ if(location.hash==='#/'+p){route()}else{location.hash='#/'+p} }
function route(){
  const hash=location.hash.replace(/^#\/?/,'')||'dashboard';
  const path=PAGE_META[hash]?hash:'dashboard';
  if(path!==curPath){curPath=path;ui.page=1;ui.q='';ui.f='all';ui.f2='all';ui.tab='daily';ui.range=30}
  $$('.sb-item').forEach(b=>b.classList.toggle('active',b.dataset.path===path));
  const meta=PAGE_META[path];
  $('#crumb').innerHTML=`<span class="crumb-g">${meta.g}</span><span class="crumb-sep">${icon('chright')}</span><span class="crumb-p">${meta.t}</span>`;
  $('#page').innerHTML=RENDER[path]();
  if(WIRE[path])WIRE[path]();
  drawNav(); closeMenu(); closeSidebar();
}
function rerender(){
  const ae=document.activeElement,fid=ae&&ae.id,pos=ae&&ae.selectionStart;
  route();
  if(fid){const n=document.getElementById(fid);if(n){n.focus();if(pos!=null&&n.setSelectionRange){try{n.setSelectionRange(pos,pos)}catch(e){}}}}
}
function closeSidebar(){$('#sb').classList.remove('open');$('#sbOv').hidden=true}
function openSidebar(){$('#sb').classList.add('open');$('#sbOv').hidden=false}
/* ================= login / logout ================= */
function boot(){
  const auth=sessionStorage.getItem(AUTH_KEY)==='1';
  $('#login').hidden=auth; $('#appRoot').hidden=!auth;
  if(auth){drawNav();route()}
}
$('#loginForm').addEventListener('submit',e=>{
  e.preventDefault();
  if(!val('lgUser')||!val('lgPass')){toast('Login gagal','Lengkapi username dan password terlebih dahulu','danger');return}
  sessionStorage.setItem(AUTH_KEY,'1');
  toast('Selamat datang, Super Admin','Login berhasil — mode demo, data tersimpan di browser');
  boot();
});
function doLogout(){ sessionStorage.removeItem(AUTH_KEY); location.hash='#/dashboard'; curPath=null; boot(); toast('Anda telah keluar','','info'); }
/* ================= quick search ================= */
function quickSearch(){
  const q=($('#tbSearch').value||'').trim().toLowerCase();
  if(!q){closeMenu();return}
  const items=[];
  NAV.forEach(g=>g.items.forEach(i=>{if(i.label.toLowerCase().includes(q))items.push({label:i.label,icon:i.ic,fn:()=>{go(i.path);$('#tbSearch').value='';closeMenu()}})}));
  if(q.length>=2)DB.users.slice(0,30).forEach(u=>{if(u.name.toLowerCase().includes(q)||u.username.includes(q))items.push({label:u.name+' · Pelanggan '+u.area,icon:'users',fn:()=>{openUserView(u.id);$('#tbSearch').value='';closeMenu()}})});
  if(q.length>=2)DB.vouchers.slice(0,40).forEach(v=>{if(v.code.toLowerCase().includes(q))items.push({label:v.code+' · Voucher '+planById(v.profile).name,icon:'ticket',fn:()=>{go('hs/vouchers');closeMenu()}})});
  if(!items.length){closeMenu();return}
  openMenu($('#tbSearch'),items.slice(0,9),'left');
}
/* ================= bell & avatar menus ================= */
function bellMenu(){
  const items=[{header:true,label:'Notifikasi'}];
  DB.notifications.forEach(n=>items.push({label:n.t,icon:n.ic,badge:n.read?null:'Baru',badgeCls:'b-brand',fn:()=>{n.read=true;drawNav();rerender()}}));
  items.push('-',{label:'Tandai semua dibaca',icon:'check',fn:()=>{DB.notifications.forEach(n=>n.read=true);dbSave();drawNav()}});
  openMenu($('#bellBtn'),items,'right');
}
function avaMenu(){
  openMenu($('#avaBtn'),[
    {header:true,label:'superadmin@salfanet.id'},
    {label:'Profil Saya',icon:'user',fn:()=>toast('Profil','Halaman profil tidak tersedia dalam demo','info')},
    {label:'Pengaturan',icon:'sliders',fn:()=>go('sys/settings')},
    '-',
    {label:'Keluar',icon:'logout',danger:true,fn:doLogout},
  ],'right');
}
/* ================= dashboard ================= */
RENDER['dashboard']=function(){
  const online=DB.sessions.length;
  const nActive=DB.users.filter(u=>u.status==='active').length;
  const nExp=DB.users.filter(u=>u.status==='expired').length;
  const nIso=DB.users.filter(u=>u.status==='isolated').length;
  const today=DB.sales30[29],yest=DB.sales30[28];
  const pct=Math.abs((today-yest)/yest*100).toFixed(1);
  const up=today>=yest;
  const vSold=DB.vouchers.filter(v=>v.status==='used');
  const unpaid=DB.invoices.filter(i=>i.status!=='paid');
  const unpaidSum=unpaid.reduce((s,i)=>s+i.amount,0);
  const rev30=DB.sales30.reduce((a,b)=>a+b,0);
  const labels=DB.sales30.map((_,i)=>{const d=new Date(TODAY);d.setDate(d.getDate()-(29-i));return d.getDate()+'/'+(d.getMonth()+1)});
  const n=ui.range;
  const segs=DB.plans.filter(p=>p.type==='pppoe').map((p,i)=>({label:p.name,value:DB.users.filter(u=>u.status!=='disabled'&&u.planId===p.id).length,color:CHART[i%CHART.length]}));
  const sessRows=DB.sessions.slice(0,6).map(s=>`<tr>
    <td><div class="cell-u"><div><div class="t-title mono">${esc(s.user)}</div><div class="t-sub">${esc(s.name)}</div></div></div></td>
    <td class="mono small">${esc(s.ip)}</td>
    <td><span class="small">${esc(s.planName)}</span><div class="t-sub">${esc(s.router)}</div></td>
    <td class="mono small up-t" data-id="${s.id}">${fmtUptime(s.uptime)}</td>
    <td class="small"><span class="dl-t" data-id="${s.id}">${fmtGB(s.dl)}</span> <span class="muted">↓</span></td>
    <td>${icon('power','ic')} <button class="btn btn-outline btn-xs" onclick="kickSession('${s.id}')">Putus</button></td></tr>`).join('');
  const tlMap={payment:['creditcard','si-green'],voucher:['ticket','si-violet'],deposit:['wallet','si-amber'],invoice:['receipt','si-sky']};
  const tl=DB.transactions.slice(0,6).map(t=>{const m=tlMap[t.type]||['receipt',''];
    return `<div class="tl-item"><div class="tl-ic ${m[1]}">${icon(m[0])}</div><div class="grow"><div class="tl-t">${esc(t.label)}</div><div class="tl-d">${esc(t.who)} · ${fmtDate(t.date)}</div></div><div style="font-weight:600;font-size:13px" class="nowrap">${fmtRp(t.amount)}</div></div>`}).join('');
  return pageHead('Dashboard',new Date(TODAY).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · '+esc(DB.settings.company),
    `<button class="btn btn-outline btn-sm" onclick="exportSales()">${icon('download')}Ekspor Penjualan</button>
     <button class="btn btn-primary btn-sm" onclick="userDlg()">${icon('plus')}Pelanggan Baru</button>`)
  +`<div class="grid c4">
    ${statCard({label:'Pelanggan Online',val:fmtNum(online),ic:'activity',cls:'si-green',foot:`<span class="live"><i></i>LIVE</span><span>via polling NAS 10 detik</span>`})}
    ${statCard({label:'Pelanggan Aktif',val:fmtNum(nActive),ic:'users',cls:'si-sky',foot:`<span class="trend down">${nExp}</span><span>kedaluwarsa</span><span class="trend down">${nIso}</span><span>isolir</span>`})}
    ${statCard({label:'Pendapatan Hari Ini',val:fmtRp(today),ic:'banknote',cls:'si-violet',foot:`${up?trendUp(pct):trendDown(pct)}<span>vs kemarin</span>`})}
    ${statCard({label:'Tunggakan Tagihan',val:fmtRp(unpaidSum),ic:'receipt',cls:'si-rose',foot:`<span>${unpaid.length} tagihan belum lunas</span>`})}
  </div>
  <div class="grid c-21 mt-16">
    <div class="card"><div class="card-h"><div><div class="card-t">Pendapatan Penjualan</div><div class="card-d">Total ${fmtRp(rev30)} dalam 30 hari terakhir</div></div>
      <div class="tabs-list">${[7,14,30].map(r=>`<button class="tab ${ui.range===r?'active':''}" onclick="ui.range=${r};rerender()">${r} Hari</button>`).join('')}</div></div>
      <div class="card-c">${areaSVG(DB.sales30.slice(30-n),labels.slice(30-n),{id:'rev',fmtY:v=>v>=1e6?(v/1e6).toFixed(1).replace('.',',')+' jt':Math.round(v/1000)+' rb',fmtT:v=>fmtRp(v)})}</div></div>
    <div class="card"><div class="card-h"><div><div class="card-t">Distribusi Paket</div><div class="card-d">Pelanggan per profil bandwidth</div></div></div>
      <div class="card-c">${donutSVG(segs,fmtNum(segs.reduce((s,x)=>s+x.value,0)),'pelanggan')}
      <div class="legend mt-12">${segs.map(s=>`<span class="lg-it"><span class="lg-dot" style="background:${s.color}"></span>${esc(s.label)} · ${s.value}</span>`).join('')}</div></div></div>
  </div>
  <div class="grid c-21 mt-16">
    <div class="card flush"><div class="card-h"><div><div class="card-t">Sesi Online Terbaru</div><div class="card-d">Realtime dari RADIUS accounting</div></div><span class="live"><i></i>LIVE</span></div>
      <div class="card-c pt0">${tableHTML([{h:'Pengguna'},{h:'IP'},{h:'Paket / NAS'},{h:'Uptime'},{h:'Download'},{h:''}],sessRows,620)}</div>
      <div class="card-f"><button class="btn btn-ghost btn-sm" onclick="go('pppoe/sessions')">Lihat semua sesi ${icon('chright')}</button></div></div>
    <div class="card"><div class="card-h"><div><div class="card-t">Aktivitas Terbaru</div><div class="card-d">Transaksi & pembayaran masuk</div></div></div>
      <div class="card-c"><div class="tl">${tl}</div></div></div>
  </div>`;
};
function exportSales(){
  const rows=[['Tanggal','Penjualan (Rp)']];
  DB.sales30.forEach((v,i)=>{const d=new Date(TODAY);d.setDate(d.getDate()-(29-i));rows.push([d.toISOString().slice(0,10),v])});
  exportCSV('laporan-penjualan-30hari.csv',rows);
}
function kickSession(id){
  const s=DB.sessions.find(x=>x.id===id); if(!s)return;
  confirmDlg({title:'Putuskan sesi?',desc:`RADIUS CoA Packet-of-Disconnect akan dikirim ke <b>${esc(s.router)}</b> untuk memutus <b class="mono">${esc(s.user)}</b> (${esc(s.ip)}).`,okLabel:'Putuskan',okIcon:'power',onOk:()=>{
    DB.sessions=DB.sessions.filter(x=>x.id!==id);dbSave();drawNav();
    toast('Sesi diputus','CoA dikirim — '+s.user+' telah offline');rerender();
  }});
}
/* ================= pppoe: users ================= */
RENDER['pppoe/users']=function(){
  const q=(ui.q||'').toLowerCase();
  const counts={all:DB.users.length,active:0,expired:0,isolated:0,disabled:0};
  DB.users.forEach(u=>counts[u.status]++);
  let list=DB.users.filter(u=>(ui.f==='all'||u.status===ui.f)&&(ui.f2==='all'||u.area===ui.f2))
    .filter(u=>!q||u.name.toLowerCase().includes(q)||u.username.toLowerCase().includes(q)||u.phone.includes(q));
  const total=list.length;const per=10;
  list=list.slice((ui.page-1)*per,ui.page*per);
  const rows=list.map(u=>{const p=planById(u.planId);const dl=daysUntil(u.expiry);
    return `<tr>
    <td><div class="cell-u">${av(u.name)}<div><div class="t-title">${esc(u.name)}</div><div class="t-sub mono">${esc(u.username)}</div></div></div></td>
    <td>${esc(p.name)}<div class="t-sub">${esc(p.speed)}</div></td>
    <td>${esc(u.area)}</td>
    <td class="mono small">${esc(u.ip)}</td>
    <td>${stBadge(u.status)}<div class="t-sub">${u.status==='active'?`sisa ${dl} hari`:(dl<0?`telat ${-dl} hr`:'—')}</div></td>
    <td class="nowrap small">${fmtDate(u.expiry)}</td>
    <td class="s-num small">${u.balance?fmtRp(u.balance):'—'}</td>
    <td style="width:44px"><button class="btn btn-ghost btn-icon btn-sm" aria-label="Aksi" onclick="rowMenu(event,'${u.id}','user')">${icon('more')}</button></td></tr>`}).join('');
  const empty=`<tr><td colspan="8"><div class="empty"><div class="empty-ic">${icon('inbox')}</div><div class="empty-t">Tidak ada pelanggan</div><div class="empty-d">Coba ubah kata kunci atau filter pencarian</div></div></td></tr>`;
  return pageHead('Pelanggan PPPoE',DB.users.length+' pelanggan terdaftar pada '+DB.areas.length+' area layanan',
    `<button class="btn btn-outline btn-sm" onclick="exportUsers()">${icon('download')}Ekspor CSV</button>
     <button class="btn btn-primary btn-sm" onclick="userDlg()">${icon('plus')}Pelanggan Baru</button>`)
  +`<div class="grid c4">
    ${statCard({label:'Total Pelanggan',val:fmtNum(counts.all),ic:'users',cls:'si-sky'})}
    ${statCard({label:'Aktif',val:fmtNum(counts.active),ic:'checkc',cls:'si-green'})}
    ${statCard({label:'Kedaluwarsa',val:fmtNum(counts.expired),ic:'clock',cls:'si-amber'})}
    ${statCard({label:'Isolir',val:fmtNum(counts.isolated),ic:'power',cls:'si-rose'})}
  </div>
  <div class="mt-16">
    <div class="tbar">
      ${srchHTML('uQ','Cari nama, username, telepon…',ui.q)}
      <div style="min-width:150px">${sel('uF',[{v:'all',t:'Semua status'},{v:'active',t:'Aktif'},{v:'expired',t:'Kedaluwarsa'},{v:'isolated',t:'Isolir'},{v:'disabled',t:'Nonaktif'}],ui.f)}</div>
      <div style="min-width:140px">${sel('uF2',[{v:'all',t:'Semua area'},...DB.areas.map(a=>({v:a,t:'Area '+a}))],ui.f2)}</div>
    </div>
    ${tableHTML([{h:'Pelanggan'},{h:'Paket'},{h:'Area'},{h:'IP'},{h:'Status'},{h:'Jatuh Tempo'},{h:'Saldo','num':1},{h:''}],total?rows:empty,820,pagerHTML(total,per,ui.page))}
  </div>`;
};
WIRE['pppoe/users']=function(){wireSearch('uQ',v=>ui.q=v);wireSel('uF',v=>{ui.f=v;ui.page=1});wireSel('uF2',v=>{ui.f2=v;ui.page=1})};
function wireSel(id,set){const el=document.getElementById(id);if(el)el.addEventListener('change',()=>{set(el.value);rerender()})}
function exportUsers(){
  const rows=[['Nama','Username','Telepon','Paket','Area','IP','Status','Jatuh Tempo','Saldo']];
  DB.users.forEach(u=>{const p=planById(u.planId);rows.push([u.name,u.username,u.phone,p.name,u.area,u.ip,(ST[u.status]||[])[1]||u.status,u.expiry,u.balance])});
  exportCSV('data-pelanggan-pppoe.csv',rows);
}
function rowMenu(e,id,kind){e.stopPropagation();const btn=e.target.closest('button');const u=DB.users.find(x=>x.id===id);if(!u)return;
  openMenu(btn,[
    {label:'Lihat detail',icon:'eye',fn:()=>openUserView(id)},
    {label:'Edit pelanggan',icon:'pencil',fn:()=>userDlg(id)},
    {label:'Aktifkan 30 hari',icon:'zap',fn:()=>activateUser(id)},
    '-',
    {label:u.status==='isolated'?'Cabut isolir':'Isolir pelanggan',icon:'power',danger:u.status!=='isolated',fn:()=>toggleIsolir(id)},
    {label:'Hapus',icon:'trash',danger:true,fn:()=>delUser(id)},
  ],'right');
}
function openUserView(id){
  const u=DB.users.find(x=>x.id===id);if(!u)return;const p=planById(u.planId);const dl=daysUntil(u.expiry);
  const row=(k,v)=>`<div class="row-b" style="padding:8px 0;border-bottom:1px solid hsl(var(--border))"><span class="small muted">${k}</span><span style="font-weight:500;text-align:right">${v}</span></div>`;
  openDialog({title:esc(u.name),desc:'Pelanggan PPPoE · Area '+esc(u.area),
    body:`<div>${row('Status',stBadge(u.status))}${row('Username','<span class="mono">'+esc(u.username)+'</span>')}${row('Paket',esc(p.name)+' · '+esc(p.speed))}${row('IP Address','<span class="mono">'+esc(u.ip)+'</span>')}${row('Telepon',esc(u.phone))}${row('Alamat',esc(u.address))}${row('Jatuh Tempo',fmtDate(u.expiry)+(dl>=0?` <span class="badge b-secondary">sisa ${dl} hr</span>`:` <span class="badge b-danger">telat ${-dl} hr</span>`))}${row('Saldo',fmtRp(u.balance))}${row('Terdaftar',fmtDate(u.joined))}</div>`,
    footer:`<button class="btn btn-outline btn-sm" data-close>Tutup</button><button class="btn btn-primary btn-sm" onclick="closeDialog();userDlg('${u.id}')">${icon('pencil')}Edit</button>`});
}
function userDlg(id){
  const u=id?DB.users.find(x=>x.id===id):null;
  const planOpts=DB.plans.filter(p=>p.type==='pppoe').map(p=>({v:p.id,t:p.name+' — '+p.speed+' · '+fmtRp(p.price)}));
  const areaOpts=DB.areas.map(a=>({v:a,t:'Area '+a}));
  openDialog({title:u?'Edit Pelanggan':'Pelanggan Baru',desc:u?'Ubah data '+esc(u.name):'Daftarkan pelanggan PPPoE baru — RADIUS secret dibuat otomatis',
    body:fld('Nama lengkap <span class="req">*</span>',inp('fName',u?u.name:'','cth: Budi Santoso'))
      +`<div class="fg-2">${fld('Username <span class="req">*</span>',inp('fUser',u?u.username:'','cth: budi12'))}${fld('Password PPPoE',inp('fPass',u?'':'net'+Math.floor(1000+Math.random()*9000),'otomatis'))}</div>`
      +`<div class="fg-2">${fld('Paket bandwidth',sel('fPlan',planOpts,u?u.planId:'P2'))}${fld('Area layanan',sel('fArea',areaOpts,u?u.area:'Pusat'))}</div>`
      +`<div class="fg-2">${fld('Telepon / WhatsApp',inp('fPhone',u?u.phone:'+62 ','+62 …'))}${fld('Jatuh tempo',inp('fExp',u?u.expiry:dOff(30),'','date'))}</div>`
      +fld('Alamat pemasangan',inp('fAddr',u?u.address:'','Jl. …')),
    footer:`<button class="btn btn-outline btn-sm" data-close>Batal</button><button class="btn btn-primary btn-sm" onclick="saveUser('${id||''}')">${icon('check')}Simpan</button>`});
}
function saveUser(id){
  const name=val('fName'),user=val('fUser');
  if(!name||!user){toast('Data belum lengkap','Nama dan username wajib diisi','danger');return}
  const exist=DB.users.find(u=>u.username===user&&u.id!==id);
  if(exist){toast('Username dipakai','Username "'+user+'" sudah digunakan pelanggan lain','danger');return}
  if(id){const u=DB.users.find(x=>x.id===id);Object.assign(u,{name,username:user,phone:val('fPhone'),planId:val('fPlan'),area:val('fArea'),expiry:val('fExp')||u.expiry,address:val('fAddr')});
    toast('Perubahan disimpan',name+' berhasil diperbarui')}
  else{DB.users.unshift({id:uid('U'),name,username:user,phone:val('fPhone'),planId:val('fPlan'),area:val('fArea'),type:'pppoe',status:'active',expiry:val('fExp')||dOff(30),balance:0,ip:'10.20.'+ri(1,9)+'.'+ri(2,250),joined:dOff(0),lastOnline:null});
    toast('Pelanggan ditambahkan',name+' — menunggu sinkronisasi ke MikroTik');drawNav()}
  dbSave();closeDialog();rerender();
}
function activateUser(id){
  const u=DB.users.find(x=>x.id===id);if(!u)return;
  u.status='active';u.expiry=dOff(30);dbSave();
  toast('Aktivasi berhasil',u.name+' aktif 30 hari — isolir dicabut otomatis');rerender();
}
function toggleIsolir(id){
  const u=DB.users.find(x=>x.id===id);if(!u)return;
  if(u.status==='isolated'){u.status='active';toast('Isolir dicabut','CoA aktifkan ulang dikirim ke NAS — '+u.name)}
  else{u.status='isolated';toast('Pelanggan diisolir','CoA isolir dikirim — '+u.name+' diarahkan ke halaman isolir','info')}
  dbSave();rerender();
}
function delUser(id){
  const u=DB.users.find(x=>x.id===id);if(!u)return;
  confirmDlg({title:'Hapus pelanggan?',desc:`<b>${esc(u.name)}</b> (${esc(u.username)}) akan dihapus permanen dari RADIUS dan MikroTik beserta riwayat sesinya.`,okLabel:'Hapus',onOk:()=>{
    DB.users=DB.users.filter(x=>x.id!==id);dbSave();drawNav();
    toast('Pelanggan dihapus',u.name+' telah dihapus dari sistem','info');rerender();
  }});
}
/* ================= pppoe: profiles ================= */
RENDER['pppoe/profiles']=function(){
  const rows=DB.plans.filter(p=>p.type==='pppoe').map(p=>{
    const members=DB.users.filter(u=>u.planId===p.id).length;
    return `<tr>
    <td><div class="t-title">${esc(p.name)}</div><div class="t-sub">${esc(p.speed)} · IP Pool ${esc(p.pool)}</div></td>
    <td class="s-num" style="font-weight:600">${fmtRp(p.price)}</td>
    <td>${p.validity} hari</td>
    <td>${fmtNum(members)} <span class="muted small">pelanggan</span></td>
    <td>${swtch('sw-'+p.id,p.active)}</td>
    <td style="width:76px;text-align:right"><button class="btn btn-ghost btn-icon btn-sm" aria-label="Aksi" onclick="planMenu(event,'${p.id}')">${icon('more')}</button></td></tr>`}).join('');
  return pageHead('Profil Bandwidth PPPoE','Kecepatan, harga dan masa aktif — tersinkron ke MikroTik PPP Profile',
    `<button class="btn btn-primary btn-sm" onclick="planDlg()">${icon('plus')}Profil Baru</button>`)
  +`<div class="grid c4">
    ${statCard({label:'Profil Aktif',val:fmtNum(DB.plans.filter(p=>p.type==='pppoe'&&p.active).length),ic:'layers',cls:'si-violet'})}
    ${statCard({label:'Paket Terlaris',val:'<span style="font-size:17px">'+esc('Home 20')+'</span>',ic:'tup',cls:'si-green',foot:`<span>${fmtNum(DB.users.filter(u=>u.planId==='P2').length)} pelanggan</span>`})}
    ${statCard({label:'Rata-rata Harga',val:'<span style="font-size:17px">'+fmtRp(Math.round(DB.plans.filter(p=>p.type==='pppoe').reduce((s,p)=>s+p.price,0)/5))+'</span>',ic:'banknote',cls:'si-sky'})}
    ${statCard({label:'Estimasi MRR',val:'<span style="font-size:17px">'+fmtRp(DB.users.filter(u=>u.status==='active').reduce((s,u)=>s+planById(u.planId).price,0))+'</span>',ic:'barchart',cls:'si-amber',foot:'<span>pendapatan berulang / bulan</span>'})}
  </div>
  <div class="mt-16">${tableHTML([{h:'Profil'},{h:'Harga / bulan','num':1},{h:'Masa Aktif'},{h:'Pengguna'},{h:'Aktif'},{h:''}],rows,700)}</div>`;
};
WIRE['pppoe/profiles']=function(){$$('.switch input[id^="sw-"]').forEach(el=>el.addEventListener('change',()=>{const pid=el.id.slice(3);const p=DB.plans.find(x=>x.id===pid);if(p){p.active=el.checked;dbSave();toast(el.checked?'Profil diaktifkan':'Profil dinonaktifkan',p.name+(el.checked?' tampil di pendaftaran':' disembunyikan dari pendaftaran'),'info')}}))};
function planMenu(e,id){e.stopPropagation();const btn=e.target.closest('button');
  openMenu(btn,[
    {label:'Edit profil',icon:'pencil',fn:()=>planDlg(id)},
    {label:'Hapus profil',icon:'trash',danger:true,fn:()=>delPlan(id)},
  ],'right');}
function planDlg(id){
  const p=id?DB.plans.find(x=>x.id===id):null;
  openDialog({title:p?'Edit Profil':'Profil Bandwidth Baru',desc:'Profil otomatis dibuat di MikroTik sebagai PPP Profile',
    body:`<div class="fg-2">${fld('Nama profil <span class="req">*</span>',inp('pName',p?p.name:'','cth: Home 40'))}${fld('Kecepatan',inp('pSpeed',p?p.speed:'','cth: 40 Mbps'))}</div>`
      +`<div class="fg-2">${fld('Harga / bulan (Rp)',inp('pPrice',p?p.price:'','cth: 465000','number'))}${fld('Masa aktif (hari)',inp('pValidity',p?p.validity:30,'30','number'))}</div>`
      +fld('IP Pool',inp('pPool',p?p.pool:'POOL-HOME','POOL-HOME')),
    footer:`<button class="btn btn-outline btn-sm" data-close>Batal</button><button class="btn btn-primary btn-sm" onclick="savePlan('${id||''}')">${icon('check')}Simpan</button>`});
}
function savePlan(id){
  const name=val('pName');if(!name){toast('Nama wajib diisi','','danger');return}
  const data={name,speed:val('pSpeed')||'—',price:vnum('pPrice'),validity:vnum('pValidity')||30,pool:val('pPool')||'POOL-HOME'};
  if(id){Object.assign(DB.plans.find(x=>x.id===id),data);toast('Profil diperbarui',name)}
  else{DB.plans.push({id:uid('P'),type:'pppoe',active:true,...data});toast('Profil dibuat',name+' — tersinkron ke MikroTik');drawNav()}
  dbSave();closeDialog();rerender();
}
function delPlan(id){
  const p=DB.plans.find(x=>x.id===id);if(!p)return;
  const members=DB.users.filter(u=>u.planId===id).length;
  if(members>0){toast('Tidak dapat dihapus',p.name+' masih dipakai '+members+' pelanggan','danger');return}
  confirmDlg({title:'Hapus profil?',desc:`Profil <b>${esc(p.name)}</b> akan dihapus dari sistem dan MikroTik.`,okLabel:'Hapus',onOk:()=>{
    DB.plans=DB.plans.filter(x=>x.id!==id);dbSave();drawNav();toast('Profil dihapus',p.name,'info');rerender();
  }});
}
/* ================= pppoe: sessions ================= */
RENDER['pppoe/sessions']=function(){
  const totDl=DB.sessions.reduce((s,x)=>s+x.dl,0),totUl=DB.sessions.reduce((s,x)=>s+x.ul,0);
  const rows=DB.sessions.map(s=>`<tr>
    <td><div class="cell-u"><span class="badge ${s.type==='pppoe'?'b-brand':'b-info'}" style="min-width:66px;justify-content:center">${s.type==='pppoe'?'PPPoE':'Hotspot'}</span><div><div class="t-title mono">${esc(s.user)}</div><div class="t-sub">${esc(s.name)}</div></div></div></td>
    <td class="mono small">${esc(s.ip)}<div class="t-sub mono">${esc(s.mac)}</div></td>
    <td>${esc(s.planName)}<div class="t-sub">${esc(s.speed)}</div></td>
    <td class="small">${esc(s.router)}</td>
    <td class="mono small up-t" data-id="${s.id}">${fmtUptime(s.uptime)}</td>
    <td class="small nowrap"><span class="dl-t" data-id="${s.id}">${fmtGB(s.dl)}</span> <span class="muted">↓ /</span> <span class="ul-t" data-id="${s.id}">${fmtGB(s.ul)}</span> <span class="muted">↑</span></td>
    <td style="width:44px"><button class="btn btn-ghost btn-icon btn-sm" aria-label="Putuskan" onclick="kickSession('${s.id}')">${icon('power')}</button></td></tr>`).join('');
  const empty=`<tr><td colspan="7"><div class="empty"><div class="empty-ic">${icon('activity')}</div><div class="empty-t">Tidak ada sesi aktif</div><div class="empty-d">Semua pelanggan sedang offline</div></div></td></tr>`;
  return pageHead('Sesi Online','Accounting realtime dari FreeRADIUS · pemutusan via CoA (RADIUS Disconnect)',
    `${swtch('swLive',ui.live)}<span class="small muted" style="margin-right:6px">Auto-refresh</span>
     <button class="btn btn-outline btn-sm" onclick="rerender()">${icon('refresh')}Muat ulang</button>`)
  +`<div class="grid c4">
    ${statCard({label:'Sesi Aktif',val:fmtNum(DB.sessions.length),ic:'activity',cls:'si-green',foot:'<span class="live"><i></i>LIVE</span><span>pembaruan tiap 5 detik</span>'})}
    ${statCard({label:'Total Download',val:fmtGB(totDl),ic:'tdown',cls:'si-sky'})}
    ${statCard({label:'Total Upload',val:fmtGB(totUl),ic:'tup',cls:'si-violet'})}
    ${statCard({label:'NAS Merespons',val:fmtNum(DB.routers.filter(r=>r.status==='online').length)+' / '+DB.routers.length,ic:'router',cls:'si-amber'})}
  </div>
  <div class="mt-16">${tableHTML([{h:'Pengguna'},{h:'IP / MAC'},{h:'Paket'},{h:'NAS'},{h:'Uptime'},{h:'Traffic'},{h:''}],DB.sessions.length?rows:empty,880)}</div>`;
};
WIRE['pppoe/sessions']=function(){const el=document.getElementById('swLive');if(el)el.addEventListener('change',()=>{ui.live=el.checked;toast(el.checked?'Auto-refresh aktif':'Auto-refresh dimatikan','','info')})};
