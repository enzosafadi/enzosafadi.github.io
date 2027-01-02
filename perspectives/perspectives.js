(() => {
 'use strict';
 const search=document.getElementById('article-search'), select=document.getElementById('article-category');
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase();
 if(search&&select){
   const cards=[...document.querySelectorAll('.article-card')],empty=document.getElementById('no-articles');
   const filter=()=>{const q=norm(search.value.trim());let shown=0;for(const card of cards){const visible=(!select.value||card.dataset.category===select.value)&&norm(card.dataset.search).includes(q);card.hidden=!visible;shown+=Number(visible);}empty.hidden=shown>0;};
   search.addEventListener('input',filter);select.addEventListener('change',filter);filter();
 }
 const feedback=document.querySelector('.feedback[data-article]');
 if(feedback && !feedback.querySelector('.copy-link-button')){
   const share=feedback.querySelector('.share-link');
   if(share){
     const button=document.createElement('button');
     button.type='button';button.className='copy-link-button';button.textContent='Copy link';
     const status=document.createElement('span');status.className='copy-link-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
     share.insertAdjacentElement('afterend',button);button.insertAdjacentElement('afterend',status);
     button.addEventListener('click',async()=>{
       const url=document.querySelector('link[rel="canonical"]')?.href||location.href;
       try{
         if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
         else{
           const area=document.createElement('textarea');area.value=url;area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.select();
           const ok=document.execCommand('copy');area.remove();if(!ok)throw Error('Copy unavailable');
         }
         button.textContent='Copied!';status.textContent='Link copied';
       }catch{status.textContent='Unable to copy. Use your browser share menu.';}
     });
   }
 }
 const section=document.querySelector('.feedback[data-article]'),cfg=window.PERSPECTIVES_VOTING;
 if(!section||!cfg?.endpoint||!cfg?.siteKey)return;
 const article=section.dataset.article,labels=JSON.parse(section.dataset.labels);
 const controls=section.querySelector('.vote-controls'),pending=section.querySelector('.feedback-pending'),status=section.querySelector('.feedback-status');
 const buttons=[...section.querySelectorAll('button[data-vote]')];
 let endpoint;
 try{endpoint=new URL(cfg.endpoint);if(endpoint.protocol!=='https:')return;}catch{return;}
 endpoint.pathname='/votes';endpoint.search='';
 const voterKey='perspectives-voter-v1',choiceKey='perspectives-choice-'+article;
 let voter,choice,widget=null,token=null,busy=false,selected=null;
 try{voter=localStorage.getItem(voterKey);if(!voter){voter=crypto.randomUUID();localStorage.setItem(voterKey,voter);}choice=localStorage.getItem(choiceKey);}catch{return;}
 const render=(counts)=>{if(counts)for(const k of ['like','dislike']){if(Number.isSafeInteger(counts[k])&&counts[k]>=0)section.querySelector('[data-count="'+k+'"]').textContent=counts[k];}for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.vote===choice));};
 const disable=(value)=>buttons.forEach(b=>b.disabled=value);
 const fetchCounts=async()=>{try{const u=new URL(endpoint);u.searchParams.set('article',article);const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw Error();render(await r.json());}catch{status.textContent=labels.unavailable;}};
 const clearWidget=()=>{const id=widget;widget=null;token=null;if(id!==null)window.turnstile?.remove(id);};
 const submit=async()=>{if(busy||!token||!selected)return;busy=true;disable(true);status.textContent=labels.working;try{const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({article,voter,choice:selected,token})});if(!r.ok)throw Error();const result=await r.json();choice=selected;try{localStorage.setItem(choiceKey,choice)}catch{}render(result);status.textContent='';window.dataLayer?.push({event:'perspective_vote',article,choice});}catch{status.textContent=labels.failed;}finally{busy=false;selected=null;clearWidget();disable(false);}};
 const createWidget=()=>{if(widget!==null||!window.turnstile||!selected)return;try{widget=window.turnstile.render(section.querySelector('.turnstile-slot'),{sitekey:cfg.siteKey,action:'article_vote',theme:'dark',appearance:'interaction-only',callback:value=>{token=value;submit();},'expired-callback':()=>{token=null;},'error-callback':()=>{token=null;status.textContent=labels.failed;disable(false);}});}catch{status.textContent=labels.failed;disable(false);}};
 let loading=false;
 const loadWidget=()=>{if(window.turnstile){createWidget();return;}if(loading)return;loading=true;const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=()=>{loading=false;createWidget();};script.onerror=()=>{status.textContent=labels.failed;disable(false);loading=false;script.remove();};document.head.append(script);};
 for(const b of buttons)b.addEventListener('click',()=>{if(busy)return;selected=b.dataset.vote;if(token)submit();else{status.textContent=labels.verify;loadWidget();}});
 pending.hidden=true;controls.hidden=false;render();fetchCounts();
})();
