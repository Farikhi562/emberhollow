(()=>{
const now=()=>Date.now(),esc=s=>String(s??'').replace(/[<>&"]/g,''),ok=['Tutup',()=>{}];
const army=()=>used()?true:(say('Latih pasukan dulu'),false);
const area=(judul,isi,btn)=>show(`<h2>${judul}</h2><textarea id="tx" style="width:100%;height:90px;user-select:text">${esc('')}</textarea>`,btn)||($('#tx').value=isi);
const val=()=>$('#tx').value.trim();

/* AI menyerang + perisai + log */
function kena(p){const lose=p>=50,e=lose?Math.floor(S.e*p*.003):0,d=lose?Math.floor(S.d*p*.003):0;
S.e-=e;S.d-=d;S.shield=now()+(lose?6e5:18e4);if(!lose)S.wins=(S.wins||0)+1;
const n=NAMES[Math.random()*NAMES.length|0];S.log=[{n,p,e,d},...(S.log||[])].slice(0,6);save();
return `${n}: hancur ${p}%, dicuri ${e} emas dan ${d} kristal`}
function simRaid(){const old=bt,a=S.army;try{const n=2+th()*2;S.army={pike:n,moth:n,tank:th()>1?th():0};
bt={raid:true,b:S.b.filter(ready).map(spawnB),u:[],fx:[],time:120,left:0,boost:.4+.1*th()};return plan().p}finally{bt=old;S.army=a}}
const finish0=finish;finish=()=>{const baru=!bt.over;finish0();if(baru&&!bt.sim&&bt.ai)say(kena(pct()))};
const home0=home;home=()=>{const kabur=bt&&bt.ai&&!bt.over?Math.max(pct(),simRaid()):null;home0();if(kabur!==null)say(kena(kabur))};
let next=now()+18e4,kabar=had&&now()-S.t>18e5&&!(S.shield>now())?kena(simRaid()):'';

/* log, balas dendam, pencapaian */
function logSerang(){const l=S.log||[],m=l.find(x=>!x.balas);
show(`<h2>Log serangan</h2><p>${l.map(x=>`${esc(x.n)}: ${+x.p}%, -${+x.e} emas`).join('<br>')||'Belum ada serangan.'}</p>`,
[...(m?[['Balas dendam',()=>{if(!army())return;m.balas=1;const v=gen();v.name=esc(m.n);v.loot=Math.round(v.loot*1.5);startBattle(v)}]]:[]),ok])}
const GOAL=[['10 bangunan',()=>S.b.filter(b=>b.k!='wall').length>=10,100],['Balai Api Lv3',()=>th()>=3,300],['100 piala',()=>(S.tr||0)>=100,250],['Tahan 3 serangan',()=>S.wins>=3,200]];
function prestasi(){S.got=S.got||{};const siap=GOAL.map((g,i)=>i).filter(i=>!S.got[i]&&GOAL[i][1]());
show(`<h2>Pencapaian</h2><p>${GOAL.map((g,i)=>`${S.got[i]?'✔':'○'} ${g[0]} (+${g[2]} kristal)`).join('<br>')}</p>`,
[...(siap.length?[['Klaim',()=>{for(const i of siap){S.got[i]=1;S.d=Math.min(cap(),S.d+GOAL[i][2])}save();say('Hadiah diklaim')}]]:[]),ok])}

/* klan (anggota bot) + desa teman */
function klan(){if(!S.klan)return show('<h2>Buat klan</h2><input id="kn" maxlength="20" placeholder="Nama klan" style="user-select:text">',[['Buat',()=>{S.klan=esc($('#kn').value)||'Bara';save();klan()}],ok]);
show(`<h2>Klan ${esc(S.klan)}</h2><p>Anggota: Raka (bot), Sinta (bot), Bimo (bot)</p>`,[
['Minta bantuan',()=>{if(now()<(S.don||0))return say('Tunggu 10 menit');const n=Math.min(3,space()-used());if(n<1)return say('Barak penuh');S.army.moth=(S.army.moth||0)+n;S.don=now()+6e5;save();say(`Sinta (bot) kirim ${n} pemanah`)}],
['Kode desaku',()=>area('Kirim kode ini ke teman',JSON.stringify(S.b.map(b=>[b.k,b.x,b.y,b.l])),[ok])],
['Serang desa teman',()=>area('Tempel kode teman','',[['Serang',teman],ok])],ok])}
function teman(){if(!army())return;try{const a=JSON.parse(val());
if(a.length>400||!a.every(([k,x,y,l])=>Object.hasOwn(B,k)&&[x,y,l].every(Number.isInteger)&&x>=-6&&y>=-6&&x<24&&y<24&&l>=1&&l<=7))throw 0;
a.sort((p,q)=>(q[0]=='core')-(p[0]=='core'));if(a[0][0]!='core')throw 0;const l=a[0][3];
startBattle({list:a.map(([k,x,y,l])=>spawnB({k,x,y,l})),df:l-1,lv:l,name:'Desa teman',loot:0})}catch(e){say('Kode tidak valid')}}

/* kenyamanan: hemat baterai, cadangan save, konfirmasi jual */
function atur(){show('<h2>Pengaturan</h2>',[
[S.hemat?'Mode hemat: nyala':'Mode hemat: mati',()=>{S.hemat=!S.hemat;sun.castShadow=!S.hemat;save();atur()}],
['Cadangkan',()=>area('Salin dan simpan teks ini',JSON.stringify(S),[ok])],
['Pulihkan',()=>area('Tempel cadangan','',[['Pulihkan',()=>{try{const o=JSON.parse(val());if(!o.army||!o.b.every(b=>Object.hasOwn(B,b.k))||!o.b.some(b=>b.k=='core'))throw 0;S=o;save();location.reload()}catch(e){say('Cadangan tidak valid')}}],ok])],ok])}
sun.castShadow=!S.hemat;
const add0=add;add=(p,t,f,...r)=>add0(p,t,t==='Jual 50%'?()=>show('<p>Jual bangunan ini?</p>',[['Jual',f],['Batal',()=>{}]]):f,...r);
const ui0=ui;ui=()=>{ui0();if(mode!='village')return;const lf=$('#ctl .lf');add(lf,'Klan',klan);add(lf,'Log Serangan',logSerang);add(lf,'Pencapaian',prestasi);add(lf,'Pengaturan',atur)};

/* realistis: siang-malam ikut jam HP, hujan memperlambat pasukan */
const hemi=sc.children.find(o=>o.isHemisphereLight),malam=new T.Color('#14233a'),siang=new T.Color('#3f8f2f');
function langit(){const d=new Date(),f=Math.max(0,Math.sin((d.getHours()+d.getMinutes()/60-6)/12*Math.PI));
sun.intensity=.2+.55*f;hemi.intensity=.3+.25*f;sc.background.copy(malam).lerp(siang,f)}
const pos=new Float32Array(1800).map((_,i)=>i%3==1?Math.random()*20:Math.random()*40-20),geo=new T.BufferGeometry();
geo.setAttribute('position',new T.BufferAttribute(pos,3));
const hujan=new T.Points(geo,new T.PointsMaterial({color:'#bfe4ff',size:.12}));hujan.visible=false;sc.add(hujan);
const spd={};for(const k in U)spd[k]=U[k][6];
function cuaca(on){hujan.visible=on;for(const k in spd)U[k][6]=spd[k]*(on?.8:1);if(on&&mode!='menu')say('Hujan turun, pasukan melambat 20%')}
(function tetes(){if(hujan.visible){for(let i=1;i<1800;i+=3)pos[i]=pos[i]<0?20:pos[i]-.4;geo.attributes.position.needsUpdate=true}requestAnimationFrame(tetes)})();
langit();setInterval(langit,6e4);setInterval(()=>cuaca(Math.random()<.3),18e4);

setInterval(()=>{if(mode!='village'||shop||pick||$('#modal').style.display=='grid')return;
if(kabar){show(`<h2>Desamu diserang saat kamu pergi</h2><p>${kabar}</p>`,[ok]);kabar='';return}
if(now()<next||now()<(S.shield||0))return;next=now()+24e4+Math.random()*24e4;
show('<h2>Desamu diserang!</h2>',[['Bertahan',()=>{startBattle(null,true);bt.ai=true}],['Biarkan',()=>say(kena(simRaid()))]])},1000);
})();
;(()=>{
const esc=s=>String(s??'').replace(/[<>&"]/g,''),ok=['Tutup',()=>{}];
/* HERO FARIKHI (TH7) */
Object.defineProperty(U,'farikhi',{value:['Farikhi',7,0,0,4000,220,1.8,2.5,'#19f0d0','']});
const troop0=troop;troop=u=>{const g=troop0(u);if(u.k==='farikhi'){const halo=M(g,new T.TorusGeometry(.3,.05,6,20),'#ffd23a',0,1.3,0);halo.rotation.x=1.57;box(g,.45,.65,.05,'#6a2cff',0,.5,-.18);orb(g,.13,'#19f0d0',.35,.85,.15);g.children.forEach(m=>{m.scale.multiplyScalar(1.8);m.position.multiplyScalar(1.8)})}return g};
const hit0=hit;hit=(o,n)=>{if(!(o.inv>0))hit0(o,n)};
function skill(u,dt){u.inv=(u.inv||0)-dt;u.nova=(u.nova??2)-dt;
if(u.nova<=0){u.nova=5;for(const b of bt.b)if(b.hp&&b.k!=='snare'&&Math.hypot(center(b)[0]-u.x,center(b)[1]-u.y)<4)hit(b,900);u.hp=Math.min(u.max,u.hp+u.max*.08);bt.fx.push({x:u.x,y:u.y,r:4,t:1.5,c:'#19f0d0'})}
if(!u.tim&&u.hp<u.max*.6){u.tim=1;for(const d of[-.8,0,.8])deploy('tank',u.x+d,u.y+.6);say('Farikhi memanggil Tim Agen AI')}
if(!u.kebal&&u.hp<u.max*.3){u.kebal=1;u.inv=4;u.q*=2;say('Mode Founder: kebal 4 detik, damage 2×')}}
const step0=step;step=dt=>{step0(dt);if(bt&&!bt.over&&bt.on)for(const u of[...bt.u])if(u.k==='farikhi')skill(u,dt)};
const start0=startBattle;startBattle=(v,raid)=>{start0(v,raid);if(!raid&&th()>=7){bt.sp.Farikhi=1;ui()}};
const cast0=cast;cast=(x,y)=>{if(spell!=='Farikhi')return cast0(x,y);spell=null;if(bt.over||!bt.sp.Farikhi)return ui();
const o=at(bt.b,Math.floor(x),Math.floor(y));if(o&&o.k!=='snare')return say('Terlalu dekat bangunan');bt.sp.Farikhi=0;deploy('farikhi',x,y);ui()};

/* ONLINE: serang desa pemain lain, peringkat, chat klan */
async function api(data){const r=await fetch('/api/online',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...S.on,...data})});
const j=await r.json().catch(()=>({error:'Server online belum aktif'}));if(!r.ok)throw Error(j.error||'Server online belum aktif');return j}
const coba=f=>()=>f().catch(e=>show(`<p>${esc(e.message)}</p>`,[ok]));
const isian=ph=>`<input id="in" maxlength="80" placeholder="${ph}" style="user-select:text;width:90%">`;
function online(){if(!S.on)return show('<h2>Nama pemain</h2>'+isian('Nama lu'),[['Daftar',()=>{S.on={id:crypto.randomUUID(),k:crypto.randomUUID(),nama:esc($('#in').value).slice(0,16)||'Pemain',klan:S.klan||''};save();online()}],ok]);
coba(menuOnline)()}
async function menuOnline(){S.on.klan=S.klan||'';
const j=await api({act:'save',tr:S.tr||0,base:S.b.map(b=>[b.k,b.x,b.y,b.l])});
show(`<h2>Online: ${esc(S.on.nama)}</h2><p>${j.inbox.map(esc).join('<br>')||'Belum ada yang menyerang.'}</p>`,[
['Cari lawan',coba(async()=>{if(!used()&&th()<7)return say('Latih pasukan dulu');const {lawan:o}=await api({act:'cari'});if(!o)return say('Belum ada pemain lain');
const a=o.base.filter(x=>Object.hasOwn(B,x[0])).sort((p,q)=>(q[0]==='core')-(p[0]==='core')),l=a[0][3];
startBattle({list:a.map(([k,x,y,l])=>spawnB({k,x,y,l})),df:l-1,lv:l,name:esc(o.nama),loot:600*l});bt.lawan=o.id})],
['Peringkat',coba(async()=>{const {top}=await api({act:'top'});show(`<h2>Peringkat</h2><p>${top.map((t,i)=>`${i+1}. ${esc(t[0])}: ${+t[1]}`).join('<br>')}</p>`,[ok])})],
['Chat klan',coba(chat)],ok])}
async function chat(pesan){if(!S.klan)return say('Buat klan dulu lewat tombol Klan');S.on.klan=S.klan;const {isi}=await api({act:'chat',pesan});
show(`<h2>Chat ${esc(S.klan)}</h2><p>${isi.reverse().map(esc).join('<br>')}</p>${isian('Tulis pesan')}`,[['Kirim',coba(()=>chat($('#in').value))],['Muat ulang',coba(chat)],ok])}
const fin0=finish;finish=()=>{const baru=!bt.over;fin0();if(baru&&!bt.sim&&bt.lawan)api({act:'lapor',target:bt.lawan,p:pct()}).catch(()=>{})};
const ui1=ui;ui=()=>{ui1();if(mode==='village')add($('#ctl .lf'),'Online',online,0,0,'g')};
})();
;(()=>{
const now=()=>Date.now(),ok=['Tutup',()=>{}],bebas=()=>mode==='village'&&!shop&&!pick&&$('#modal').style.display!=='grid';
const tambah=(e,d)=>{S.e=Math.min(cap(),S.e+e);S.d=Math.min(cap(),S.d+d)};
/* CoC: mantra Beku & Amarah, kampanye, boost produksi, gerobak jarahan */
const sb=startBattle;startBattle=(v,raid)=>{sb(v,raid);if(!raid){bt.sp.Beku=1;bt.sp.Amarah=1;ui()}};
const c1=cast;cast=(x,y)=>{const k=spell;if(k!=='Beku'&&k!=='Amarah')return c1(x,y);spell=null;if(bt.over||!bt.sp[k])return ui();bt.sp[k]=0;bt.on=true;
if(k==='Beku'){for(const b of bt.b)if(Math.hypot(center(b)[0]-x,center(b)[1]-y)<4)b.cd=5}else for(const u of bt.u)if(Math.hypot(u.x-x,u.y-y)<3.5)u.q*=1.5;
bt.fx.push({x,y,r:k==='Beku'?4:3.5,t:1,c:k==='Beku'?'#bdefff':'#c04dff'});ui()};
function kampanye(){const n=S.camp||0;if(n>=7)return say('Kampanye tamat');
show(`<h2>Kampanye ${n+1}/7</h2><p>Hadiah ${(n+1)*500} emas</p>`,[['Serang',()=>{if(n>th())return say('Butuh Balai Api Lv'+n);if(!used())return say('Latih pasukan dulu');let v;do v=gen();while(v.df!==n);v.name='Kampanye '+(n+1);startBattle(v);bt.camp=n}],ok])}
const fin=finish;finish=()=>{const baru=!bt.over;fin();if(!baru||bt.sim||bt.camp!==(S.camp||0))return;
if(pct()>=50||bt.b.some(b=>b.k==='core'&&!b.hp)){tambah((bt.camp+1)*500,0);S.camp=bt.camp+1;save();say('Level kampanye selesai')}};
function boost(){if(now()<(S.boost||0))return say('Boost masih aktif');if(S.d<100)return say('Kristal tidak cukup');S.d-=100;S.boost=now()+6e5;save();say('Produksi 2× selama 10 menit')}
setInterval(()=>{if(mode==='village'&&now()<(S.boost||0))for(const b of S.b)if((b.k==='farm'||b.k==='well')&&ready(b))b.s=Math.min(300*b.l,(b.s||0)+2*b.l)},1000);
function gerobak(){const c=S.log[0];tambah(Math.floor(c.e/2),Math.floor(c.d/2));c.diambil=1;save();say('Setengah jarahan kembali')}
/* nyaman seharian: filter mata, pengingat istirahat, notifikasi tukang */
function mata(){const h=new Date().getHours(),on=S.mata===2||(S.mata===1&&(h>=18||h<6));cv.style.filter=on?'sepia(.35) brightness(.88)':''}
mata();setInterval(mata,6e4);
let main=0,cek=now();
setInterval(()=>{if(!document.hidden)main+=5;if(main>=1800&&S.istirahat!==0&&bebas()){main=0;show('<p>Udah 30 menit main. Berdiri bentar, minum, dan istirahatin mata.</p>',[['Oke',()=>{}]])}
const t=now();if(S.notif&&document.hidden)for(const b of S.b)if(b.done>cek&&b.done<=t)try{new Notification('Emberhollow',{body:B[b.k][0]+' selesai dibangun'})}catch(e){}cek=t},5000);
function lain(){const c=S.log?.[0];show('<h2>Lainnya</h2>',[['Kampanye',kampanye],['Boost produksi (100 kristal)',boost],
...(c&&!c.diambil&&(c.e||c.d)?[['Gerobak jarahan',gerobak]]:[]),
['Nyaman mata: '+['mati','auto','nyala'][S.mata||0],()=>{S.mata=((S.mata||0)+1)%3;save();mata();lain()}],
['Pengingat istirahat: '+(S.istirahat===0?'mati':'nyala'),()=>{S.istirahat=S.istirahat===0?1:0;save();lain()}],
['Notifikasi: '+(S.notif?'nyala':'mati'),async()=>{S.notif=!S.notif&&(await window.Notification?.requestPermission())==='granted';save();lain()}],ok])}
const u0=ui;ui=()=>{u0();if(mode==='village')add($('#ctl .lf'),'Lainnya',lain)};
/* realistis: bangunan rusak berasap, pasukan terluka melambat */
const st=step;step=dt=>{st(dt);if(!bt||bt.over||!bt.on)return;for(const u of bt.u)if(u.k!=='farikhi'&&u.hp<u.max*.3)u.slow=Math.max(u.slow,.2);
if(!bt.sim&&(bt.asap=(bt.asap||0)-dt)<0){bt.asap=.8;for(const b of bt.b)if(b.hp&&b.hp<b.max/2&&b.k!=='wall'&&b.k!=='snare'){const[x,y]=center(b);bt.fx.push({x,y,r:1.4,t:1,c:'#555555'})}}};
})();