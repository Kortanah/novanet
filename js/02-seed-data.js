/* ================= seed data ================= */
const codeGen=(len)=>{const cs='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<len;i++)s+=cs[Math.floor(Math.random()*cs.length)];return s};
function seedDB(){
  const plans=[
    {id:'P1',name:'Home 10',type:'pppoe',speed:'10 Mbps',price:165000,validity:30,pool:'POOL-HOME',active:true},
    {id:'P2',name:'Home 20',type:'pppoe',speed:'20 Mbps',price:265000,validity:30,pool:'POOL-HOME',active:true},
    {id:'P3',name:'Home 30',type:'pppoe',speed:'30 Mbps',price:365000,validity:30,pool:'POOL-HOME',active:true},
    {id:'P4',name:'Home 50',type:'pppoe',speed:'50 Mbps',price:565000,validity:30,pool:'POOL-VIP',active:true},
    {id:'P5',name:'Bisnis 100',type:'pppoe',speed:'100 Mbps',price:1250000,validity:30,pool:'POOL-BIZ',active:true},
    {id:'H1',name:'Hotspot 3 Mbps · 1 Hari',type:'hotspot',speed:'3 Mbps',price:5000,validity:1,pool:'HS-POOL',active:true},
    {id:'H2',name:'Hotspot 5 Mbps · 3 Hari',type:'hotspot',speed:'5 Mbps',price:15000,validity:3,pool:'HS-POOL',active:true},
    {id:'H3',name:'Hotspot 10 Mbps · 7 Hari',type:'hotspot',speed:'10 Mbps',price:35000,validity:7,pool:'HS-POOL',active:true},
  ];
  const areas=['Pusat','Timur','Barat','Utara','Selatan'];
  const names=['Budi Santoso','Siti Rahayu','Ahmad Fauzi','Dewi Lestari','Joko Prasetyo','Rina Wulandari','Hendra Gunawan','Maya Sari','Agus Salim','Fitri Handayani','Rizky Ramadhan','Nur Aisyah','Dedi Kurniawan','Linda Puspita','Eko Prasetya','Sari Dewanti','Andi Wijaya','Ratna Juwita','Bambang Sutrisno','Tika Anggraini','Fajar Nugroho','Wulan Sari','Taufik Hidayat','Mega Utami'];
  const streets=['Jl. Merdeka No. 12','Jl. Diponegoro No. 45','Jl. Gatot Subroto Blok C2','Jl. Ahmad Yani No. 88','Jl. Melati Raya No. 7','Jl. Kenanga No. 21','Jl. Cendrawasih No. 3','Jl. Anggrek No. 64'];
  const planIds=['P1','P1','P1','P2','P2','P2','P3','P3','P4','P5'];
  const users=names.map((nm,i)=>{
    const st=i<16?'active':i<20?'expired':i<22?'isolated':'disabled';
    const exp=st==='active'?ri(2,26):st==='expired'?-ri(1,14):st==='isolated'?-ri(1,6):ri(3,20);
    return{id:'U'+(101+i),name:nm,username:nm.split(' ')[0].toLowerCase()+ri(11,99),phone:'+62 8'+ri(11,88)+' '+ri(2000,9999)+' '+ri(100,999),
      address:streets[i%streets.length],area:areas[i%5],planId:planIds[i%planIds.length],type:'pppoe',status:st,expiry:dOff(exp),
      balance:st==='active'&&R()<0.4?ri(2,15)*10000:0,ip:'10.20.'+ri(1,9)+'.'+ri(2,250),joined:dOff(-ri(20,420)),
      lastOnline:st==='active'?ri(1,600):null};
  });
  const vouchers=[];const batches=['B-2611','B-2612','B-2613'];const vProf=['H1','H2','H3'];
  batches.forEach((b,bi)=>{for(let i=0;i<12;i++){const g=bi*12+i;let status='unused',usedBy=null,usedAt=null;
    if(g<13){status='used';usedBy=users[ri(0,15)].username;usedAt=dOff(-ri(0,16))}
    else if(g===13||g===14){status='expired'}
    vouchers.push({id:'V'+(1001+g),code:'HS-'+codeGen(6),profile:vProf[g%3],batch:b,agentId:bi===0?'A1':bi===1?(g%2?'A2':'A3'):'A4',status,usedBy,usedAt,createdAt:dOff(-ri(1,26))});
  }});
  const soldOf=id=>vouchers.filter(v=>v.agentId===id&&v.status==='used').length;
  const valueOf=id=>vouchers.filter(v=>v.agentId===id&&v.status==='used').reduce((s,v)=>s+plans.find(p=>p.id===v.profile).price,0);
  const agents=[
    {id:'A1',name:'Wifi Mart Pusat',phone:'+62 812 4100 221',area:'Pusat',balance:1150000},
    {id:'A2',name:'Pulsa Bahari',phone:'+62 813 5500 847',area:'Timur',balance:420000},
    {id:'A3',name:'Toko Net Barat Jaya',phone:'+62 815 2200 903',area:'Barat',balance:685000},
    {id:'A4',name:'Counter Utara Net',phone:'+62 816 7700 118',area:'Utara',balance:150000},
    {id:'A5',name:'Agen Selatan Jaya',phone:'+62 817 3300 654',area:'Selatan',balance:920000},
  ].map(a=>({...a,sold:soldOf(a.id),commission:Math.round(valueOf(a.id)*0.1)}));
  const invoices=[];const duePat=[-8,-6,-3,-2,-1,0,1,2,3,4,5,6,7,8,9,10,12,14,-5,-9];
  for(let i=0;i<20;i++){const u=users[i],p=plans.find(x=>x.id===u.planId);let status;
    if(i<11)status='paid';else if(duePat[i]<0)status='overdue';else status='unpaid';
    invoices.push({id:'I'+(501+i),number:'INV-202611-'+String(4001+i),userId:u.id,userName:u.name,planName:p.name,period:'November 2026',
      amount:p.price,due:dOff(duePat[i]),status,method:status==='paid'?pick(['Transfer BCA','Midtrans','Xendit','Duitku']):null});
  }
  const payments=[
    {id:'PM1',userId:users[2].id,userName:users[2].name,amount:plans.find(x=>x.id===users[2].planId).price,method:'Transfer Bank',ref:'TF-88'+ri(10,99),date:dOff(0),status:'pending',note:'Bukti transfer dikirim via WhatsApp'},
    {id:'PM2',userId:users[6].id,userName:users[6].name,amount:plans.find(x=>x.id===users[6].planId).price,method:'Midtrans QRIS',ref:'MID-99'+ri(10,99),date:dOff(0),status:'pending',note:'QRIS otomatis — menunggu webhook'},
    {id:'PM3',userId:users[10].id,userName:users[10].name,amount:plans.find(x=>x.id===users[10].planId).price,method:'Transfer Bank',ref:'TF-77'+ri(10,99),date:dOff(-1),status:'pending',note:'Transfer a.n. Budi Santoso'},
    {id:'PM4',userId:users[1].id,userName:users[1].name,amount:plans.find(x=>x.id===users[1].planId).price,method:'Xendit VA',ref:'XND-55'+ri(10,99),date:dOff(-2),status:'approved',note:''},
    {id:'PM5',userId:users[4].id,userName:users[4].name,amount:plans.find(x=>x.id===users[4].planId).price,method:'Transfer Bank',ref:'TF-71'+ri(10,99),date:dOff(-3),status:'approved',note:''},
    {id:'PM6',userId:users[8].id,userName:users[8].name,amount:plans.find(x=>x.id===users[8].planId).price,method:'Duitku',ref:'DKK-31'+ri(10,99),date:dOff(-4),status:'approved',note:''},
    {id:'PM7',userId:users[13].id,userName:users[13].name,amount:plans.find(x=>x.id===users[13].planId).price,method:'Transfer Bank',ref:'TF-60'+ri(10,99),date:dOff(-5),status:'rejected',note:'Nominal transfer tidak sesuai tagihan'},
    {id:'PM8',userId:users[15].id,userName:users[15].name,amount:plans.find(x=>x.id===users[15].planId).price,method:'Midtrans QRIS',ref:'MID-88'+ri(10,99),date:dOff(-6),status:'approved',note:''},
  ];
  const routers=[
    {id:'R1',name:'MIKROTIK-CORE-01',ip:'10.10.0.1',model:'CCR2004-1G-12S+2XS',status:'online',uptime:'32h 14:22',cpu:34,users:128,ver:'7.14.3',loc:'NOK Pusat'},
    {id:'R2',name:'MIKROTIK-NAS-02',ip:'10.10.0.2',model:'RB5009UG+S+',status:'online',uptime:'18h 03:41',cpu:52,users:96,ver:'7.14.3',loc:'POP Timur'},
    {id:'R3',name:'MIKROTIK-NAS-03',ip:'10.10.0.3',model:'RB3011UiAS-RM',status:'online',uptime:'5h 22:08',cpu:61,users:54,ver:'7.13.5',loc:'POP Barat'},
    {id:'R4',name:'MIKROTIK-NAS-04',ip:'10.10.0.4',model:'hEX S',status:'offline',uptime:'—',cpu:0,users:0,ver:'7.12.1',loc:'POP Utara'},
    {id:'R5',name:'MIKROTIK-HS-05',ip:'10.10.0.5',model:'hAP ax3',status:'online',uptime:'11h 40:55',cpu:27,users:31,ver:'7.14.3',loc:'Hotspot Selatan'},
  ];
  const ftth=[
    {id:'F1',name:'OLT-CENTER-01',type:'OLT',model:'ZTE C320',ports:16,used:12,loc:'NOK Pusat',status:'online'},
    {id:'F2',name:'OLT-TIMUR-01',type:'OLT',model:'Huawei MA5608T',ports:16,used:9,loc:'POP Timur',status:'online'},
    {id:'F3',name:'ODC-PUST-01',type:'ODC',model:'Closure 1:8',ports:8,used:6,loc:'Jl. Merdeka',status:'online'},
    {id:'F4',name:'ODP-PST-12',type:'ODP',model:'APC 1:8',ports:8,used:5,loc:'Jl. Melati Raya',status:'online'},
    {id:'F5',name:'ODP-TRM-04',type:'ODP',model:'APC 1:8',ports:8,used:8,loc:'Jl. Kenanga',status:'warning'},
    {id:'F6',name:'ODP-BRT-07',type:'ODP',model:'APC 1:8',ports:8,used:3,loc:'Jl. Anggrek',status:'maintenance'},
    {id:'F7',name:'ODC-UTR-02',type:'ODC',model:'Closure 1:16',ports:16,used:11,loc:'Jl. Cendrawasih',status:'online'},
    {id:'F8',name:'ODP-SLT-09',type:'ODP',model:'APC 1:8',ports:8,used:6,loc:'Jl. Diponegoro',status:'online'},
  ];
  const staff=[
    {id:'S1',name:'Super Admin',email:'superadmin@salfanet.id',role:'SUPER_ADMIN',active:true,lastLogin:'Hari ini, 08:12'},
    {id:'S2',name:'Rina Kusuma',email:'finance@salfanet.id',role:'FINANCE',active:true,lastLogin:'Hari ini, 09:40'},
    {id:'S3',name:'Dita Amelia',email:'cs@salfanet.id',role:'CUSTOMER_SERVICE',active:true,lastLogin:'Kemarin, 17:22'},
    {id:'S4',name:'Rangga Pratama',email:'tek@nisi-salfanet.id',role:'TECHNICIAN',active:true,lastLogin:'Hari ini, 07:05'},
    {id:'S5',name:'Salsa Nabila',email:'marketing@salfanet.id',role:'MARKETING',active:true,lastLogin:'2 hari lalu'},
    {id:'S6',name:'Auditor Eksternal',email:'audit@salfanet.id',role:'VIEWER',active:false,lastLogin:'12 Nov 2026'},
  ];
  const sessions=[];const act=users.filter(u=>u.status==='active').slice(0,6);
  act.forEach((u,i)=>{const p=plans.find(x=>x.id===u.planId);const r=routers[i%3===2?2:i%3];
    sessions.push({id:'SE'+(201+i),user:u.username,name:u.name,type:'pppoe',ip:u.ip,mac:'A4:2B:'+ri(10,99)+':'+ri(10,99)+':'+ri(10,99)+':'+ri(10,99),
      planName:p.name,speed:p.speed,router:r.name,uptime:ri(600,43200),dl:+(0.4+R()*47).toFixed(2),ul:+(0.05+R()*9).toFixed(2)});
  });
  const hv=vouchers.filter(v=>v.status==='used').slice(0,2);
  hv.forEach((v,i)=>{const p=plans.find(x=>x.id===v.profile);
    sessions.push({id:'SE'+(207+i),user:v.code,name:'Voucher Hotspot',type:'hotspot',ip:'10.50.'+ri(1,3)+'.'+ri(2,240),mac:'F2:9C:'+ri(10,99)+':'+ri(10,99)+':'+ri(10,99)+':'+ri(10,99),
      planName:p.name,speed:p.speed,router:'MIKROTIK-HS-05',uptime:ri(300,14400),dl:+(0.2+R()*6).toFixed(2),ul:+(0.02+R()*1.5).toFixed(2)});
  });
  const transactions=[];const mkT=(d,type,label,amount,who)=>transactions.push({id:uid('TR'),date:d,type,label,amount,who});
  mkT(dOff(0),'payment','Tagihan dibayar — '+users[1].name,plans.find(x=>x.id===users[1].planId).price,'Invoice');
  mkT(dOff(0),'voucher','Penjualan voucher Hotspot 5 Mbps',15000,'Voucher');
  mkT(dOff(-1),'payment','Tagihan dibayar — '+users[4].name,plans.find(x=>x.id===users[4].planId).price,'Invoice');
  mkT(dOff(-1),'deposit','Top-up deposit agen — Wifi Mart Pusat',500000,'Agen');
  mkT(dOff(-2),'voucher','Penjualan voucher Hotspot 10 Mbps',35000,'Voucher');
  mkT(dOff(-2),'payment','Tagihan dibayar — '+users[8].name,plans.find(x=>x.id===users[8].planId).price,'Invoice');
  mkT(dOff(-3),'payment','Tagihan dibayar — '+users[13].name,plans.find(x=>x.id===users[13].planId).price,'Invoice');
  mkT(dOff(-4),'voucher','Penjualan voucher Hotspot 3 Mbps ×6',30000,'Voucher');
  mkT(dOff(-5),'deposit','Top-up deposit agen — Toko Net Barat Jaya',300000,'Agen');
  mkT(dOff(-6),'payment','Tagihan dibayar — '+users[15].name,plans.find(x=>x.id===users[15].planId).price,'Invoice');
  mkT(dOff(-7),'voucher','Penjualan voucher Hotspot 5 Mbps ×4',60000,'Voucher');
  mkT(dOff(-8),'payment','Tagihan dibayar — '+users[5].name,plans.find(x=>x.id===users[5].planId).price,'Invoice');
  mkT(dOff(-10),'payment','Tagihan dibayar — '+users[9].name,plans.find(x=>x.id===users[9].planId).price,'Invoice');
  mkT(dOff(-12),'voucher','Penjualan voucher Hotspot 10 Mbps ×3',105000,'Voucher');
  mkT(dOff(-14),'deposit','Top-up deposit agen — Counter Utara Net',200000,'Agen');
  mkT(dOff(-16),'payment','Tagihan dibayar — '+users[3].name,plans.find(x=>x.id===users[3].planId).price,'Invoice');
  mkT(dOff(-19),'voucher','Penjualan voucher Hotspot 3 Mbps ×10',50000,'Voucher');
  mkT(dOff(-22),'payment','Tagihan dibayar — '+users[7].name,plans.find(x=>x.id===users[7].planId).price,'Invoice');
  transactions.sort((a,b)=>b.date.localeCompare(a.date));
  const activations=users.slice(0,10).map((u,i)=>({id:'AC'+(301+i),user:u.username,name:u.name,plan:plans.find(x=>x.id===u.planId).name,area:u.area,date:dOff(-ri(0,20)),by:pick(['Online — Midtrans','Agen: Wifi Mart Pusat','Manual — CS','Online — Xendit'])}));
  const notifications=[
    {id:'N1',ic:'creditcard',t:'Pembayaran baru menunggu persetujuan — '+users[2].name,time:'5 menit lalu',read:false},
    {id:'N2',ic:'alert',t:'MIKROTIK-NAS-04 offline — POP Utara tidak merespons',time:'26 menit lalu',read:false},
    {id:'N3',ic:'clock',t:'4 pelanggan PPPoE jatuh tempo hari ini',time:'1 jam lalu',read:false},
    {id:'N4',ic:'ticket',t:'Batch voucher B-2613 terjual 60%',time:'3 jam lalu',read:true},
    {id:'N5',ic:'users',t:'Pelanggan baru terdaftar: '+users[9].name,time:'Kemarin, 20:14',read:true},
  ];
  const sales30=Array.from({length:30},(_,i)=>{const d=new Date(TODAY);d.setDate(d.getDate()-(29-i));const wd=d.getDay();let v=650000+R()*1500000;if(wd===0||wd===6)v*=1.45;if(i===29)v=1245000;return Math.round(v/1000)*1000});
  const mLabels=[];for(let i=11;i>=0;i--){const d=new Date(TODAY.getFullYear(),TODAY.getMonth()-i,1);mLabels.push(d.toLocaleDateString('id-ID',{month:'short'})+(d.getMonth()===0||i===11?' '+String(d.getFullYear()).slice(2):''))}
  const monthly=mLabels.map((_,i)=>Math.round((21000000+i*1100000+R()*7000000)/100000)*100000);
  return{plans,areas,users,vouchers,agents,invoices,payments,sessions,routers,ftth,staff,transactions,activations,notifications,sales30,monthly,
    settings:{company:'SalfaNet Networks',address:'Jl. Merdeka No. 88, Bandung, Jawa Barat',phone:'+62 22 4400 880',email:'support@salfanet.id',
      waProvider:'Fonnte',waToken:'FN-TOKEN-••••-8A21',smtpHost:'smtp.salfanet.id',smtpUser:'notify@salfanet.id',
      radiusSecret:'••••••••••••',authMode:'radius',sessionTimeout:30,nasPort:3799,autoSuspend:true,isolirTpl:'Pelanggan yang terhormat, akses internet Anda dinonaktifkan sementara karena masa aktif telah berakhir. Silakan lakukan pembayaran untuk aktivasi kembali. — {COMPANY}',
      reminderTpl:'Halo {NAME}, tagihan {PERIOD} sebesar {AMOUNT} jatuh tempo pada {DUE}. Terima kasih. — {COMPANY}',
      twoFA:false,autoRenew:true,timezone:'Asia/Jakarta',currency:'IDR',banks:[{bank:'BCA',number:'8820115532',name:'PT SalfaNet Nusantara'},{bank:'BRI',number:'0458-01-0229-11-5',name:'PT SalfaNet Nusantara'}]}};
}
