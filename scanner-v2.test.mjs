import test from 'node:test';
import assert from 'node:assert/strict';
import {QUESTIONS,assess} from './scanner-v2.mjs';
const base=()=>Object.fromEntries(QUESTIONS.filter(q=>!q.optional).map(q=>[q.id,0]));
test('30 unique questions and three optional commercial questions',()=>{assert.equal(QUESTIONS.length,30);assert.equal(new Set(QUESTIONS.map(q=>q.id)).size,30);assert.equal(QUESTIONS.filter(q=>q.optional).length,3);});
test('weak foundations produce zero maturity and readiness',()=>{const r=assess(base());assert.equal(r.businessMaturity,0);assert.equal(r.aiReadiness,0);assert.equal(r.aiOpportunity,0);assert.equal(r.deploymentGate,'Validate foundations first');});
test('strong foundations and high opportunity are independent',()=>{const a=base();for(const k of ['process','bottlenecks','manual','errors','losses','integration','quality','duplicates','visibility','history','security','staff','management','forecast','documents','monitoring','agents'])a[k]=2;const r=assess(a);assert.equal(r.businessMaturity,100);assert.equal(r.aiReadiness,100);assert.equal(r.aiOpportunity,100);assert.equal(r.deploymentGate,'Evaluate a controlled pilot');});
test('security weakness blocks pilot recommendation even with high demand',()=>{const a=base();Object.assign(a,{quality:2,history:2,security:0,agents:2});assert.equal(assess(a).deploymentGate,'Validate foundations first');});
test('optional answers may be absent; required and invalid values rejected',()=>{const a=base();assert.equal(assess(a).answers.budget,null);assert.throws(()=>assess({...a,quality:3}));assert.throws(()=>assess({...a,industry:-1}));assert.throws(()=>assess({...a,process:null}));assert.throws(()=>assess({...a,budget:99}));});
test('selected use cases produce corresponding recommendations',()=>{const a=base();Object.assign(a,{forecast:2,documents:2,monitoring:2,agents:2});const r=assess(a);for(const term of ['Forecasting','Document processing','Operational monitoring','Human-approved'])assert.ok(r.recommendations.some(x=>x.includes(term)));});
test('scores stay within range across varied valid responses',()=>{for(let i=0;i<100;i++){const a=Object.fromEntries(QUESTIONS.map((q,j)=>[q.id,(i+j)%q.options.length]));const r=assess(a);for(const s of [r.businessMaturity,r.aiReadiness,r.aiOpportunity])assert.ok(Number.isInteger(s)&&s>=0&&s<=100);assert.deepEqual(r,assess(a));}});

import {frQuestions,frText} from './scanner-v2-fr.mjs';
import {esQuestions,esText} from './scanner-v2-es.mjs';
import {arQuestions,arText} from './scanner-v2-ar.mjs';
import {ptQuestions,ptText} from './scanner-v2-pt.mjs';
test('all locales preserve question and option counts and translate the same UI keys',()=>{
 for(const [questions,strings] of [[frQuestions,frText],[esQuestions,esText],[arQuestions,arText],[ptQuestions,ptText]]){
 assert.equal(questions.length,QUESTIONS.length);
 questions.forEach((q,i)=>{assert.ok(q.prompt.trim());assert.equal(q.options.length,QUESTIONS[i].options.length);assert.ok(q.options.every(o=>o.trim()));});
 assert.deepEqual(Object.keys(strings).sort(),Object.keys(frText).sort());
 assert.ok(Object.values(strings).every(s=>s.trim()));
 }
});
