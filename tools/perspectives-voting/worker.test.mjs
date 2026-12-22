import test from 'node:test';
import assert from 'node:assert/strict';
import {createHandler} from './worker.mjs';
const article='ai-is-not-a-strategy',origin='https://enzosafadi.com';
const voter1='0f5857a0-34f1-4d37-bc77-64e857357c75',voter2='8f5857a0-34f1-4d37-bc77-64e857357c75';
function makeDB(){
 const rows=new Map();
 return {rows,prepare(sql){return{bind(...args){return{async first(){if(sql.startsWith('SELECT slug'))return args[0]===article?{slug:article}:null;const r=[...rows.entries()].filter(([k])=>k.startsWith(args[0]+'|')).map(([,v])=>v);return{likes:r.filter(v=>v==='like').length,dislikes:r.filter(v=>v==='dislike').length};},async run(){rows.set(args[0]+'|'+args[1],args[2]);return{success:true};}};}};}};
}
const make=(params={},requestOrigin=origin)=>new Request('https://worker.example/votes?article='+article,{headers:{Origin:requestOrigin},...params});
function post(data,requestOrigin=origin){return make({method:'POST',headers:{Origin:requestOrigin,'Content-Type':'application/json'},body:JSON.stringify(data)},requestOrigin);}
const data=(voter=voter1,choice='like',token='valid',slug=article)=>({voter,choice,token,article:slug});
const handler=createHandler({verifyToken:async token=>token==='valid'});
test('rejects wrong origin, bad token, unknown article and invalid choice',async()=>{
 const env={DB:makeDB(),TURNSTILE_SECRET:'test-only'};
 assert.equal((await handler(make({},'https://example.test'),env)).status,403);
 assert.equal((await handler(post(data(voter1,'like','bad')),env)).status,403);
 assert.equal((await handler(post(data(voter1,'like','valid','unpublished')),env)).status,404);
 assert.equal((await handler(post(data(voter1,'maybe')),env)).status,400);
 assert.equal(env.DB.rows.size,0);
});
test('repeated vote does not inflate totals; switching replaces old vote; second browser counts independently',async()=>{
 const env={DB:makeDB(),TURNSTILE_SECRET:'test-only'};
 assert.deepEqual(await (await handler(make(),env)).json(),{like:0,dislike:0});
 assert.deepEqual(await (await handler(post(data()),env)).json(),{like:1,dislike:0});
 assert.deepEqual(await (await handler(post(data()),env)).json(),{like:1,dislike:0});
 assert.deepEqual(await (await handler(post(data(voter1,'dislike')),env)).json(),{like:0,dislike:1});
 assert.deepEqual(await (await handler(post(data(voter2)),env)).json(),{like:1,dislike:1});
 assert.equal(env.DB.rows.size,2);
 assert.ok([...env.DB.rows.keys()].every(key=>!key.includes(voter1)&&!key.includes(voter2)&&/\|[a-f0-9]{64}$/.test(key)));
});
test('fails closed without database or verification secret',async()=>{
 assert.equal((await handler(make(),{DB:makeDB()})).status,503);
});
