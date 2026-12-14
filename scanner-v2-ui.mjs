import {executiveComments,pageLabels} from './scanner-v2-comments.mjs';
import {QUESTIONS,assess} from './scanner-v2.mjs';
import {frQuestions,frText} from './scanner-v2-fr.mjs';
import {esQuestions,esText} from './scanner-v2-es.mjs';
import {arQuestions,arText} from './scanner-v2-ar.mjs';
import {ptQuestions,ptText} from './scanner-v2-pt.mjs';
const locales={fr:[frQuestions,frText],es:[esQuestions,esText],ar:[arQuestions,arText],'pt-BR':[ptQuestions,ptText]};
const locale=()=>locales[document.documentElement.lang];
const t=x=>locale()?.[1][x]??x;
const limitations={"en":["Important — Assessment limitations","This automated assessment provides general, indicative feedback based exclusively on your selected answers. It does not constitute a professional business analysis, operational audit, financial evaluation or formal recommendation. Results have not been independently verified and should not be relied upon as the sole basis for business or investment decisions. A comprehensive assessment requires a detailed review of your actual business processes, systems and data."],"fr":["Important — Limites de l’évaluation","Cette évaluation automatisée fournit des commentaires généraux et indicatifs fondés exclusivement sur vos réponses. Elle ne constitue ni une analyse professionnelle de votre entreprise, ni un audit opérationnel, ni une évaluation financière, ni une recommandation formelle. Les résultats n’ont pas été vérifiés de manière indépendante et ne doivent pas constituer l’unique fondement de décisions commerciales ou d’investissement. Une évaluation complète nécessite un examen détaillé de vos processus, systèmes et données réels."],"es":["Importante — Limitaciones de la evaluación","Esta evaluación automatizada ofrece comentarios generales y orientativos basados exclusivamente en sus respuestas. No constituye un análisis empresarial profesional, una auditoría operativa, una evaluación financiera ni una recomendación formal. Los resultados no han sido verificados de forma independiente y no deben utilizarse como única base para decisiones empresariales o de inversión. Una evaluación completa requiere revisar detalladamente sus procesos, sistemas y datos reales."],"ar":["مهم — حدود التقييم","يقدم هذا التقييم الآلي ملاحظات عامة واستـرشادية تستند حصراً إلى إجاباتك المختارة. ولا يشكل تحليلاً مهنياً لأعمالك أو تدقيقاً تشغيلياً أو تقييماً مالياً أو توصية رسمية. لم يتم التحقق من النتائج بصورة مستقلة، ولا ينبغي الاعتماد عليها وحدها لاتخاذ قرارات تجارية أو استثمارية. يتطلب التقييم الشامل مراجعة مفصلة لعمليات شركتك وأنظمتها وبياناتها الفعلية."],"pt-BR":["Importante — Limitações da avaliação","Esta avaliação automatizada fornece comentários gerais e indicativos baseados exclusivamente nas suas respostas. Não constitui uma análise empresarial profissional, auditoria operacional, avaliação financeira ou recomendação formal. Os resultados não foram verificados de forma independente e não devem servir como única base para decisões empresariais ou de investimento. Uma avaliação abrangente exige uma revisão detalhada dos processos, sistemas e dados reais da sua empresa."]};
const host=document.getElementById('business-scanner');
if(host){
const answers=Object.create(null);let step=-1,started=false,shareSelected=false;
const emit=event=>{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event});};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=t(text);if(cls)n.className=cls;return n;};
function button(text,fn,cls='button'){const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;}
function focusTitle(){const h=host.querySelector('h3');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
function render(focus=false){
 const labels=pageLabels[document.documentElement.lang]??pageLabels.en;const nav=document.querySelector('nav a[href="#assessment"]');if(nav){nav.textContent=labels[0];if(nav.getAttribute('aria-current')==='page')document.title=labels[0]+' | Hamza Enzo Safadi';}host.dir=document.documentElement.lang==='ar'?'rtl':'ltr';document.querySelectorAll('.bis-entry').forEach(a=>a.textContent=t('Assess your business — free'));host.replaceChildren(el('h2','Business Intelligence Scanner'),el('p','Free, indicative self-assessment. Not an audit or guarantee of savings. No registration required. Answers remain in this browser unless you choose to share them.','diagnostic-note'));
 if(step<0){host.append(el('p','Discover business improvements, AI opportunities and integration needs in up to 30 short questions.'),button('Start assessment',()=>{step=0;if(!started){emit('bis_start');started=true;}render(true);}));return;}
 if(step<QUESTIONS.length){
 const q=QUESTIONS[step],localized=locale()?.[0][step]??q,p=el('p', (step+1)+' / '+QUESTIONS.length,'bis-progress');p.setAttribute('aria-live','polite');
 const bar=el('progress');bar.max=QUESTIONS.length;bar.value=step;bar.setAttribute('aria-label',t('Assessment progress'));host.append(p,bar,el('h3',localized.prompt));
 const form=el('form');const group=el('fieldset');group.append(el('legend',t('Select one answer')+(q.optional?t(' (optional)'):'')));
 const next=el('button',step===QUESTIONS.length-1?'See my results':'Next','button');next.type='submit';next.disabled=answers[q.id]==null&&!q.optional;
 localized.options.forEach((o,i)=>{const label=el('label');const input=el('input');input.type='radio';input.name=q.id;input.value=String(i);input.checked=answers[q.id]===i;input.addEventListener('change',()=>{answers[q.id]=i;next.disabled=false;});label.append(input,document.createTextNode(' '+o));group.append(label);});
 form.append(group,button('Back',()=>{step--;render(true);},'bis-reset'),' ',next);
 if(q.optional)form.append(' ',button('Skip',()=>{delete answers[q.id];advance();},'bis-reset'));
 form.addEventListener('submit',e=>{e.preventDefault();if(answers[q.id]!=null||q.optional)advance();});host.append(form);
 }else{
 const r=assess(answers);host.append(el('h3','Your assessment results'));
 for(const [label,value] of [['Business maturity',r.businessMaturity],['AI readiness',r.aiReadiness],['AI opportunity (selected use cases)',r.aiOpportunity]]){const row=el('div',undefined,'bis-meter-row');const bar=el('progress');bar.max=100;bar.value=value;bar.setAttribute('aria-label',t(label));row.append(el('span',t(label)+' — '+value+'/100'),bar);host.append(row);}
 host.append(el('h3',labels[1]));for(const comment of executiveComments(answers,r,document.documentElement.lang))host.append(el('p',comment));host.append(el('h3','Suggested next step'),el('p',r.deploymentGate));const list=el('ul');r.recommendations.slice(0,3).forEach(v=>list.append(el('li',v)));host.append(list,el('p','Recommendations are based on your answers and require validation with actual business data.','diagnostic-note'));
 const limitation=limitations[document.documentElement.lang]??limitations.en;host.append(el('h3',limitation[0]),el('p',limitation[1],'diagnostic-note'));
 const share=el('label');const check=el('input');check.type='checkbox';check.checked=shareSelected;check.addEventListener('change',()=>{shareSelected=check.checked;});share.append(check,document.createTextNode(t(' Include my scores and answers in my consulting inquiry (optional).')));host.append(share);
 const a=el('a','Discuss your results','button');a.href='#diagnostic-request';a.addEventListener('click',()=>{emit('bis_assessment_click');if(!check.checked)return;const field=document.querySelector('#consulting-inquiry textarea[name="message"]');if(!field)return;const summary='Assessment V2 — maturity '+r.businessMaturity+'/100; AI readiness '+r.aiReadiness+'/100; AI opportunity '+r.aiOpportunity+'/100.\n'+QUESTIONS.map(q=>q.prompt+' '+(r.answers[q.id]??'Skipped')).join('\n');if(!field.value.includes(summary)){const combined=(field.value?field.value+'\n\n':'')+summary;if(field.maxLength<0||combined.length<=field.maxLength)field.value=combined;else window.alert(t('The inquiry is too long to include the assessment. Your existing text was preserved.'));}});host.append(a,' ',button('Back',()=>{step--;render(true);},'bis-reset'),' ',button('Start again',()=>{for(const k of Object.keys(answers))delete answers[k];step=-1;started=false;shareSelected=false;render();},'bis-reset'));
 }
 if(focus)focusTitle();
}
function advance(){step++;if(step===QUESTIONS.length)emit('bis_complete');render(true);}
for(const parent of [document.querySelector('#about .hero-copy'),document.querySelector('#consulting .experience-intro .contact-links')]){if(parent){const a=el('a','Assess your business — free','button bis-entry');a.href='#business-scanner';parent.append(' ',a);}}
render();
new MutationObserver(()=>render()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
