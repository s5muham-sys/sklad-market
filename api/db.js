import https from 'https';
import dns from 'dns';
import { promisify } from 'util';
const HOST = "qzcgnvxooiyaigoigmx.supabase.co";
const KEY = "sb_publishable_h-E4DgrUMP-aCypmTudong_tigyV3j_";
async function resolveIP(){
  const r = new dns.Resolver(); r.setServers(['8.8.8.8','1.1.1.1']);
  const ips = await promisify(r.resolve4.bind(r))(HOST);
  return ips[0];
}
function call(ip, path, method, body){
  return new Promise((resolve, reject)=>{
    const req = https.request({host: ip, servername: HOST, path, method, headers:{'Host':HOST,'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json','Prefer':'return=representation'}}, res=>{
      let d=''; res.on('data',c=>d+=c); res.on('end',()=>resolve({status:res.statusCode, body:d}));
    });
    req.on('error', reject);
    if(body) req.write(JSON.stringify(body));
    req.end();
  });
}
export default async function handler(req, res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS') return res.status(200).end();
  const table=req.query.table;
  if(!table) return res.status(400).json({error:'no table'});
  let path='/rest/v1/'+table;
  if(req.method==='GET') path+='?select=*&order=created_at.desc';
  else if(req.method==='PATCH'||req.method==='DELETE') path+='?id=eq.'+req.query.id;
  else path+='?select=*';
  try{
    const ip = await resolveIP();
    const r=await call(ip, path, req.method, ['POST','PATCH'].includes(req.method)?req.body:null);
    let data; try{data=JSON.parse(r.body);}catch{data=r.body;}
    return res.status(r.status).json(data);
  }catch(e){ return res.status(500).json({error:String(e)}); }
}
