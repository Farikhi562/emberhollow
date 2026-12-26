const URL_=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL;
const TOKEN=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
async function db(...cmd){const r=await fetch(URL_,{method:'POST',headers:{Authorization:'Bearer '+TOKEN},body:JSON.stringify(cmd)});const j=await r.json();if(j.error)throw Error(j.error);return j.result}
const teks=(s,n)=>String(s??'').replace(/[<>&"'`]/g,'').trim().slice(0,n);
const sah=a=>Array.isArray(a)&&a.length<=400&&a.some(x=>x?.[0]==='core')&&a.every(x=>Array.isArray(x)&&/^[a-z]{2,10}$/.test(x[0])&&x.slice(1,4).every(Number.isInteger)&&x[1]>=-6&&x[1]<24&&x[2]>=-6&&x[2]<24&&x[3]>=1&&x[3]<=7);
module.exports=async(req,res)=>{
const no=(s,error)=>res.status(s).json({error});
if(req.method!=='POST')return no(405,'Pakai POST');
if(!URL_||!TOKEN)return no(503,'Database belum disambungkan');
try{
const rl='rl:'+String(req.headers['x-forwarded-for']||'').split(',')[0];
const n=await db('INCR',rl);if(n===1)await db('EXPIRE',rl,60);if(n>60)return no(429,'Terlalu sering, tunggu semenit');
const b=req.body||{},id=String(b.id||''),k=String(b.k||'');
if(!/^[a-z0-9-]{8,40}$/i.test(id)||k.length<8||k.length>60)return no(400,'Identitas tidak valid');
const me=JSON.parse(await db('GET','p:'+id)||'null');
if(me&&me.k!==k)return no(403,'Akun ini milik orang lain');
const nama=teks(b.nama,16)||'Pemain',klan=teks(b.klan,20).toLowerCase();
if(b.act==='save'){if(!sah(b.base))return no(400,'Desa tidak valid');
await db('SET','p:'+id,JSON.stringify({k,nama,base:b.base.map(x=>x.slice(0,4))}));
await db('SADD','ids',id);await db('HSET','nama',id,nama);await db('ZADD','lb',Math.max(0,Math.min(1e6,Number(b.tr)||0)),id);
return res.json({inbox:await db('LRANGE','in:'+id,0,4)})}
if(!me)return no(400,'Buka menu Online dulu');
if(b.act==='cari'){const o=(await db('SRANDMEMBER','ids',10)).find(x=>x!==id);if(!o)return res.json({lawan:null});
const p=JSON.parse(await db('GET','p:'+o));return res.json({lawan:{id:o,nama:p.nama,base:p.base}})}
if(b.act==='lapor'){const t=String(b.target);if(t!==id&&await db('SISMEMBER','ids',t)){await db('LPUSH','in:'+t,`${me.nama} menyerang: desa hancur ${Math.max(0,Math.min(100,b.p|0))}%`);await db('LTRIM','in:'+t,0,9)}return res.json({ok:1})}
if(b.act==='top'){const r=await db('ZREVRANGE','lb',0,9,'WITHSCORES'),top=[];for(let i=0;i<r.length;i+=2)top.push([await db('HGET','nama',r[i]),r[i+1]]);return res.json({top})}
if(b.act==='chat'){if(!klan)return no(400,'Belum punya klan');const c='c:'+klan,m=teks(b.pesan,80);
if(m){await db('LPUSH',c,`${me.nama}: ${m}`);await db('LTRIM',c,0,19)}return res.json({isi:await db('LRANGE',c,0,9)})}
return no(400,'Aksi tidak dikenal')
}catch(e){console.error(e);return no(500,'Server error')}
};