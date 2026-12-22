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
const levels={"en":[["Reactive","Developing","Structured","Optimized","Advanced"],["Not ready","Limited","Developing","Ready for evaluation","Advanced"],["Minimal","Low","Moderate","High","Very high"]],"fr":[["Réactif","En développement","Structuré","Optimisé","Avancé"],["Non prêt","Limité","En développement","Prêt pour évaluation","Avancé"],["Minime","Faible","Modéré","Élevé","Très élevé"]],"es":[["Reactivo","En desarrollo","Estructurado","Optimizado","Avanzado"],["No preparado","Limitado","En desarrollo","Listo para evaluación","Avanzado"],["Mínimo","Bajo","Moderado","Alto","Muy alto"]],"ar":[["تفاعلي","قيد التطوير","منظم","محسن","متقدم"],["غير جاهز","محدود","قيد التطوير","جاهز للتقييم","متقدم"],["ضئيل","منخفض","متوسط","مرتفع","مرتفع جداً"]],"pt-BR":[["Reativo","Em desenvolvimento","Estruturado","Otimizado","Avançado"],["Não preparado","Limitado","Em desenvolvimento","Pronto para avaliação","Avançado"],["Mínimo","Baixo","Moderado","Alto","Muito alto"]]};
const collectionText={
en:['Share responses for private market research (optional)','I agree to send my selected answers, language and scores to the site owner for market research. No name or email is requested.','Share responses','Responses saved. Thank you.','Unable to confirm storage. Please try again.','Verifying…','Verification unavailable. Please try again.'],
fr:['Partager les réponses pour une étude de marché privée (facultatif)','J’accepte de transmettre mes réponses, la langue et les scores au propriétaire du site pour une étude de marché. Aucun nom ni courriel demandé.','Partager les réponses','Réponses enregistrées. Merci.','Enregistrement non confirmé. Réessayez.','Vérification…','Vérification indisponible. Réessayez.'],
es:['Compartir respuestas para investigación de mercado privada (opcional)','Acepto enviar mis respuestas, idioma y puntuaciones al propietario del sitio para investigación de mercado. No se solicita nombre ni correo.','Compartir respuestas','Respuestas guardadas. Gracias.','No se pudo confirmar el guardado. Inténtelo de nuevo.','Verificando…','Verificación no disponible. Inténtelo de nuevo.'],
ar:['مشاركة الإجابات لأبحاث السوق الخاصة (اختياري)','أوافق على إرسال إجاباتي واللغة والدرجات إلى مالك الموقع لأبحاث السوق. لا يُطلب الاسم أو البريد الإلكتروني.','مشاركة الإجابات','تم حفظ الإجابات. شكراً.','تعذر تأكيد الحفظ. حاول مجدداً.','جارٍ التحقق…','التحقق غير متاح. حاول مجدداً.'],
'pt-BR':['Compartilhar respostas para pesquisa de mercado privada (opcional)','Concordo em enviar minhas respostas, idioma e pontuações ao proprietário do site para pesquisa de mercado. Não solicitamos nome ou e-mail.','Compartilhar respostas','Respostas salvas. Obrigado.','Não foi possível confirmar o armazenamento. Tente novamente.','Verificando…','Verificação indisponível. Tente novamente.']
};

const replyText={
en:['I would like to be contacted to discuss my assessment results.','Company name (optional)','Business email (required)','Request a reply','Your email, optional company name and assessment scores will be sent to Enzo Safadi through Formspree to respond to this request. No purchase is required. Your detailed answers are not included.'],
fr:['Je souhaite être contacté pour discuter des résultats de mon évaluation.','Nom de l’entreprise (facultatif)','Courriel professionnel (obligatoire)','Demander une réponse','Votre courriel, le nom facultatif de votre entreprise et vos scores seront transmis à Enzo Safadi via Formspree pour répondre à cette demande. Aucun achat requis. Vos réponses détaillées ne sont pas incluses.'],
es:['Deseo que se pongan en contacto conmigo para comentar los resultados de mi evaluación.','Nombre de la empresa (opcional)','Correo electrónico empresarial (obligatorio)','Solicitar una respuesta','Su correo, el nombre opcional de su empresa y las puntuaciones se enviarán a Enzo Safadi mediante Formspree para responder a esta solicitud. No es necesario realizar ninguna compra. No se incluyen las respuestas detalladas.'],
ar:['أرغب في أن يتم التواصل معي لمناقشة نتائج تقييمي.','اسم الشركة (اختياري)','البريد الإلكتروني للعمل (مطلوب)','طلب رد','سيُرسل بريدك الإلكتروني واسم شركتك الاختياري ودرجات التقييم إلى إنزو صفدي عبر Formspree للرد على طلبك. لا يلزم الشراء. لن تُرسل إجاباتك التفصيلية.'],
'pt-BR':['Gostaria de ser contatado para discutir os resultados da minha avaliação.','Nome da empresa (opcional)','E-mail profissional (obrigatório)','Solicitar retorno','Seu e-mail, o nome opcional da empresa e as pontuações serão enviados a Enzo Safadi pelo Formspree para responder a esta solicitação. Nenhuma compra é necessária. Suas respostas detalhadas não serão incluídas.']
};
const replyState={selected:false,company:'',email:''};
function resetReply(){replyState.selected=false;replyState.company='';replyState.email='';}
function appendReply(host,r,el){
 const endpoint=document.querySelector('#consulting-inquiry')?.getAttribute('action');
 if(!endpoint)return;
 const lang=document.documentElement.lang, words=replyText[lang]??replyText.en;
 const form=el('form',undefined,'diagnostic-request');form.id='bis-reply-form';form.action=endpoint;form.method='POST';
 const choice=el('label'), opt=el('input');opt.type='checkbox';opt.id='bis-reply-opt-in';opt.checked=replyState.selected;
 choice.append(opt,document.createTextNode(' '+words[0]));form.append(choice);
 const fieldset=el('fieldset');fieldset.id='bis-reply-fields';opt.setAttribute('aria-controls',fieldset.id);
 const hidden=(name,value)=>{const n=el('input');n.type='hidden';n.name=name;n.value=String(value);fieldset.append(n);};
 hidden('_subject','Website assessment — reply requested');hidden('contact_consent','yes');hidden('language',lang);
 hidden('business_maturity',r.businessMaturity);hidden('ai_readiness',r.aiReadiness);hidden('ai_opportunity',r.aiOpportunity);
 const trap=el('div',undefined,'form-trap');trap.setAttribute('aria-hidden','true');const gotcha=el('input');gotcha.type='text';gotcha.name='_gotcha';gotcha.tabIndex=-1;gotcha.autocomplete='off';trap.append(gotcha);fieldset.append(trap);
 const field=(name,label,type,required,max,auto)=>{
  const wrapper=el('label',label), input=el('input');input.name=name;input.type=type;input.required=required;input.maxLength=max;input.autocomplete=auto;input.value=replyState[name];
  if(type==='email'){input.dir='ltr';input.inputMode='email';}
  input.addEventListener('input',()=>{replyState[name]=input.value;});wrapper.append(input);fieldset.append(wrapper);return input;
 };
 const company=field('company',words[1],'text',false,160,'organization');
 const email=field('email',words[2],'email',true,254,'email');
 const note=el('p',words[4],'diagnostic-note');note.id='bis-reply-note';email.setAttribute('aria-describedby',note.id);fieldset.append(note);
 const submit=el('button',words[3],'button');submit.type='submit';fieldset.append(submit);form.append(fieldset);
 const sync=()=>{fieldset.hidden=!opt.checked;fieldset.disabled=!opt.checked;opt.setAttribute('aria-expanded',String(opt.checked));};
 opt.addEventListener('change',()=>{replyState.selected=opt.checked;if(!opt.checked){resetReply();company.value='';email.value='';}sync();});
 form.addEventListener('submit',event=>{if(!opt.checked||!email.validity.valid){event.preventDefault();}});
 sync();host.append(form);
}

let turnstileLoader;
function loadTurnstile(){
 if(window.turnstile)return Promise.resolve(window.turnstile);
 if(!turnstileLoader)turnstileLoader=new Promise((resolve,reject)=>{
 const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
 const timer=setTimeout(()=>{script.remove();reject(Error('Verification timeout'));},15000);
 script.onload=()=>{clearTimeout(timer);window.turnstile?resolve(window.turnstile):reject(Error('Verification unavailable'));};
 script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('Verification unavailable'));};document.head.append(script);
 }).catch(e=>{turnstileLoader=null;throw e;});
 return turnstileLoader;
}
let collectionWidget=null,collectionGeneration=0,collectionSaved=false,collectionBusy=false;
function removeCollectionWidget(){collectionGeneration++;if(collectionWidget!==null&&window.turnstile){try{window.turnstile.remove(collectionWidget);}catch{}collectionWidget=null;}}
function appendCollection(host,answers,el){
 const lang=document.documentElement.lang, labels=collectionText[lang]??collectionText.en, generation=collectionGeneration;
 const section=el('section');section.append(el('h3',labels[0]));
 const label=el('label'),consent=el('input');consent.type='checkbox';label.append(consent,document.createTextNode(' '+labels[1]));
 const submit=el('button',labels[2],'button');submit.type='button';submit.disabled=true;
 const status=el('p');status.setAttribute('role','status');const widget=el('div');
 if(collectionSaved){section.append(el('p',labels[3]));host.append(section);return;}
 section.append(label,submit,widget,status);host.append(section);
 consent.addEventListener('change',()=>{submit.disabled=!consent.checked||collectionBusy;});
 submit.addEventListener('click',async()=>{
 if(!consent.checked||collectionBusy)return;collectionBusy=true;submit.disabled=true;consent.disabled=true;status.textContent=labels[5];
 const active=()=>generation===collectionGeneration&&section.isConnected;
 const finish=(message)=>{collectionBusy=false;if(active()){status.textContent=message;consent.disabled=collectionSaved;submit.disabled=collectionSaved||!consent.checked;}else if(host.isConnected){const event=new Event('assessment-collection-finished');host.dispatchEvent(event);}};
 try{
 const ts=await loadTurnstile();if(!active()){finish(labels[4]);return;}
 if(collectionWidget!==null){ts.remove(collectionWidget);collectionWidget=null;}
 let handled=false;
 collectionWidget=ts.render(widget,{sitekey:'0x4AAAAAAGv27vEUSKC5Omsd',action:'assessment_submit',callback:async token=>{
 if(handled)return;handled=true;if(!active()){finish(labels[4]);return;}
 try{const res=await fetch('https://assessment-collector.enzo-safadi.workers.dev/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:'2.1',consent:true,language:lang,answers:{...answers},turnstileToken:token})});const result=await res.json();if(!res.ok||result.success!==true)throw Error('Storage unconfirmed');collectionSaved=true;finish(labels[3]);}catch{finish(labels[4]);}
 },'error-callback':()=>{if(!handled){handled=true;finish(labels[6]);}},'expired-callback':()=>{if(!handled){handled=true;finish(labels[6]);}},'timeout-callback':()=>{if(!handled){handled=true;finish(labels[6]);}}});
 }catch{finish(labels[6]);}
 });
}

const host=document.getElementById('business-scanner');
if(host){
const answers=Object.create(null);let step=-1,started=false,shareSelected=false;
const emit=event=>{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event});};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=t(text);if(cls)n.className=cls;return n;};
function button(text,fn,cls='button'){const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;}
function focusTitle(){const h=host.querySelector('h3');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
function render(focus=false){
 removeCollectionWidget();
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
 for(const [label,value,idx] of [['Business maturity',r.businessMaturity,0],['AI readiness',r.aiReadiness,1],['AI opportunity (selected use cases)',r.aiOpportunity,2]]){const row=el('div',undefined,'bis-meter-row');const bar=el('progress');bar.max=100;bar.value=value;bar.setAttribute('aria-label',t(label));row.append(el('span',t(label)+' — '+(levels[document.documentElement.lang]??levels.en)[idx][Math.min(4,Math.floor(value/20))]+' ('+value+'/100)'),bar);host.append(row);}
 host.append(el('h3',labels[1]));for(const comment of executiveComments(answers,r,document.documentElement.lang))host.append(el('p',comment));host.append(el('h3','Suggested next step'),el('p',r.deploymentGate));const list=el('ul');r.recommendations.slice(0,3).forEach(v=>list.append(el('li',v)));host.append(list,el('p','Recommendations are based on your answers and require validation with actual business data.','diagnostic-note'));
 const limitation=limitations[document.documentElement.lang]??limitations.en;const notice=el('div',undefined,'bis-limitations');notice.style.color='#ff9a9a';const heading=el('h3',limitation[0]);const body=el('p',limitation[1]);heading.style.color='inherit';body.style.color='inherit';notice.append(heading,body);host.append(notice);
 appendCollection(host,answers,el);
 appendReply(host,r,el);
 const share=el('label');const check=el('input');check.type='checkbox';check.checked=shareSelected;check.addEventListener('change',()=>{shareSelected=check.checked;});share.append(check,document.createTextNode(t(' Include my scores and answers in my consulting inquiry (optional).')));host.append(share);
 const a=el('a','Discuss your results','button');a.href='#diagnostic-request';a.addEventListener('click',()=>{emit('bis_assessment_click');if(!check.checked)return;const field=document.querySelector('#consulting-inquiry textarea[name="message"]');if(!field)return;const summary='Assessment V2 — maturity '+r.businessMaturity+'/100; AI readiness '+r.aiReadiness+'/100; AI opportunity '+r.aiOpportunity+'/100.\n'+QUESTIONS.map(q=>q.prompt+' '+(r.answers[q.id]??'Skipped')).join('\n');if(!field.value.includes(summary)){const combined=(field.value?field.value+'\n\n':'')+summary;if(field.maxLength<0||combined.length<=field.maxLength)field.value=combined;else window.alert(t('The inquiry is too long to include the assessment. Your existing text was preserved.'));}});host.append(a,' ',button('Back',()=>{if(collectionBusy)return;collectionSaved=false;resetReply();step--;render(true);},'bis-reset'),' ',button('Start again',()=>{if(collectionBusy)return;for(const k of Object.keys(answers))delete answers[k];collectionSaved=false;resetReply();step=-1;started=false;shareSelected=false;render();},'bis-reset'));
 }
 if(focus)focusTitle();
}
function advance(){step++;if(step===QUESTIONS.length)emit('bis_complete');render(true);}
for(const parent of [document.querySelector('#about .hero-copy'),document.querySelector('#consulting .experience-intro .contact-links')]){if(parent&&!parent.querySelector('a.bis-entry[href="#assessment"]')){const a=el('a','Assess your business — free','button bis-entry');a.href='#assessment';parent.append(' ',a);}}
host.addEventListener('assessment-collection-finished',()=>render());
render();
new MutationObserver(()=>{if(!collectionBusy)render();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
