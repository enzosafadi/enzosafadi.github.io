// Cloudflare Worker, deployed independently of the GitHub Pages site.
const ORIGIN='https://enzosafadi.com';
const ARTICLE=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_BODY=4096;
function cors(origin){return {'Access-Control-Allow-Origin':origin===ORIGIN?ORIGIN:'null','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'};}
const json=(data,status,origin)=>new Response(JSON.stringify(data),{status,headers:{...cors(origin),'Content-Type':'application/json; charset=utf-8'}});
const validArticle=(s)=>typeof s==='string'&&s.length<=100&&ARTICLE.test(s);
async function isPublished(db,article){return Boolean(await db.prepare('SELECT slug FROM articles WHERE slug=?').bind(article).first());}
async function counts(db,article){const r=await db.prepare("SELECT COALESCE(SUM(CASE WHEN choice='like' THEN 1 ELSE 0 END),0) AS likes, COALESCE(SUM(CASE WHEN choice='dislike' THEN 1 ELSE 0 END),0) AS dislikes FROM votes WHERE article=?").bind(article).first();return {like:Number(r.likes),dislike:Number(r.dislikes)};}
async function digest(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(x=>x.toString(16).padStart(2,'0')).join('');}
async function verify(token,env,fetcher=fetch){
 const body=new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token});
 const r=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body});
 if(!r.ok)return false;
 const result=await r.json();
 return result.success===true&&result.hostname==='enzosafadi.com'&&result.action==='article_vote';
}
export function createHandler({verifyToken=verify}={}){
 return async function handle(request,env){
 const origin=request.headers.get('Origin');
 const u=new URL(request.url);
 if(u.pathname!=='/votes')return json({error:'not_found'},404,origin);
 if(origin!==ORIGIN)return json({error:'origin'},403,origin);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...cors(origin),'Access-Control-Max-Age':'600'}});
 if(!env.DB||!env.TURNSTILE_SECRET)return json({error:'unavailable'},503,origin);
 try{
 if(request.method==='GET'){
  const article=u.searchParams.get('article');
  if(!validArticle(article)||!(await isPublished(env.DB,article)))return json({error:'article'},404,origin);
  return json(await counts(env.DB,article),200,origin);
 }
 if(request.method!=='POST')return json({error:'method'},405,origin);
 if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return json({error:'content_type'},415,origin);
 const length=Number(request.headers.get('Content-Length')||0);
 if(length>MAX_BODY)return json({error:'too_large'},413,origin);
 const reader=request.body?.getReader();if(!reader)return json({error:'body'},400,origin);
 let size=0;const chunks=[];
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();return json({error:'too_large'},413,origin);}chunks.push(value);}
 let payload;try{const data=new Uint8Array(size);let offset=0;for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.length;}payload=JSON.parse(new TextDecoder().decode(data));}catch{return json({error:'json'},400,origin);}
 if(!payload||typeof payload!=='object'||Array.isArray(payload))return json({error:'input'},400,origin);
 const {article,voter,choice,token}=payload;
 if(!validArticle(article)||typeof voter!=='string'||!UUID.test(voter)||!['like','dislike'].includes(choice)||typeof token!=='string'||!token||token.length>2048)return json({error:'input'},400,origin);
 if(!(await isPublished(env.DB,article)))return json({error:'article'},404,origin);
 if(!(await verifyToken(token,env)))return json({error:'verification'},403,origin);
 const voterHash=await digest(article+'|'+voter);
 // One record per article and browser identifier. A different choice replaces the prior vote.
 await env.DB.prepare('INSERT INTO votes(article,voter_hash,choice) VALUES(?,?,?) ON CONFLICT(article,voter_hash) DO UPDATE SET choice=excluded.choice').bind(article,voterHash,choice).run();
 return json(await counts(env.DB,article),200,origin);
 }catch{return json({error:'unavailable'},503,origin);}
 };
}
export default {fetch:createHandler()};
