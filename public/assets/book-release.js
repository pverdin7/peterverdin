/* Book release announcement. Separate from portfolio access. */
(() => {
  'use strict';
  const BOOK='https://goldinthecracksofficial.com/';
  const FOREWORD=BOOK+'downloads/sonny-von-cleveland-foreword.pdf';
  const DISMISSED='pv-book-release-dismissed-at-v1', CONFIRMED='pv-book-preorder-confirmed-v1';
  const TWO_WEEKS=14*86400000, RELEASE=Date.parse('2027-02-16T00:00:00-07:00');
  const read=key=>{try{return localStorage.getItem(key)}catch(_){try{return sessionStorage.getItem(key)}catch(_){return null}}};
  const save=(key,value)=>{try{localStorage.setItem(key,value)}catch(_){try{sessionStorage.setItem(key,value)}catch(_){}}};
  const remove=key=>{try{localStorage.removeItem(key)}catch(_){}try{sessionStorage.removeItem(key)}catch(_){}};
  function eligible(now=Date.now()){
    const dismissed=Number(read(DISMISSED)||0);
    return now<RELEASE && read(CONFIRMED)!=='1' && (!dismissed||dismissed>now||now-dismissed>=TWO_WEEKS);
  }
  function start(){
    if(!['/','/my-work/','/resume/','/contact/','/teaching-philosophy/'].includes(document.body.dataset.page))return;
    if(new URLSearchParams(location.search).has('case')||/^#(?:case-|private-library|preview-)/i.test(location.hash))return;
    if(!eligible()||document.getElementById('pv-book-release'))return;
    const dialog=document.createElement('dialog');
    if(typeof dialog.showModal!=='function')return;
    dialog.id='pv-book-release';
    dialog.setAttribute('aria-labelledby','pv-book-title');
    dialog.setAttribute('aria-describedby','pv-book-description');
    dialog.innerHTML='<button type="button" class="pv-br-close" aria-label="Dismiss book announcement">×</button>'+
      '<div class="pv-br-layout"><div class="pv-br-art"><img src="/assets/img/gold-in-the-cracks-book-2026.png?v=20261128" alt="Gold in the Cracks book cover" width="580" height="786" decoding="async"></div>'+
      '<div class="pv-br-copy"><div class="pv-br-initial"><p class="pv-br-kicker">MY DEBUT MEMOIR · EXIT DOOR PRESS</p>'+
      '<h2 id="pv-book-title" tabindex="-1">Gold in the Cracks</h2>'+
      '<p class="pv-br-subtitle">A memoir of silence, performance, and repair.</p>'+
      '<p class="pv-br-date">Releasing <time datetime="2027-02-16">February 16, 2027</time></p>'+
      '<p id="pv-book-description">I wrote this memoir and founded Exit Door Press to publish it. Preorders aren’t live yet, but they’re close. Join the list and read the foreword by Sonny Von Cleveland.</p>'+
      '<form class="pv-br-form"><label for="pv-book-email">Email address</label><input id="pv-book-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="Your email address" required aria-describedby="pv-book-consent pv-book-status">'+
      '<div class="pv-br-hp" aria-hidden="true"><label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label></div>'+
      '<button class="pv-br-submit" type="submit">Join the Preorder List <span aria-hidden="true">↗</span></button>'+
      '<p id="pv-book-consent">One email when preorders open. <a href="'+BOOK+'privacy.html" target="_blank" rel="noopener noreferrer">Privacy</a>.</p>'+
      '<p id="pv-book-status" role="status" aria-live="polite"></p></form>'+
      '<div class="pv-br-links"><button type="button" class="pv-br-later">Not now</button><a href="'+BOOK+'" target="_blank" rel="noopener noreferrer">Visit the book website ↗</a></div></div>'+
      '<div class="pv-br-success" hidden><p class="pv-br-kicker">GOLD IN THE CRACKS · FEBRUARY 16, 2027</p>'+
      '<h2 id="pv-book-success-title" tabindex="-1">You’re on the list.</h2><p>I’ll email you when preorders open. Enjoy the foreword by Sonny Von Cleveland.</p>'+
      '<a class="pv-br-submit" href="'+FOREWORD+'" target="_blank" rel="noopener noreferrer">Read the Foreword ↗</a>'+
      '<button type="button" class="pv-br-later">Back to the website</button></div></div></div>';
    document.body.append(dialog);
    const initial=dialog.querySelector('.pv-br-initial'),success=dialog.querySelector('.pv-br-success');
    const form=dialog.querySelector('form'),status=dialog.querySelector('#pv-book-status');
    const submit=form.querySelector('button[type="submit"]'),close=dialog.querySelector('.pv-br-close');
    let startedAt=0,confirmed=false,pending=false,offered=false,previousFocus;
    function dismiss(){if(!pending&&dialog.open)dialog.close()}
    close.addEventListener('click',dismiss);
    dialog.querySelectorAll('.pv-br-later').forEach(button=>button.addEventListener('click',dismiss));
    dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss()});
    dialog.addEventListener('click',event=>{
      event.stopPropagation();
      if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismiss()}
    });
    dialog.addEventListener('close',()=>{
      if(!confirmed)save(DISMISSED,String(Date.now()));
      if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
    });
    function maybeOpen(){
      if(offered||!eligible()||document.visibilityState==='hidden'||document.querySelector('dialog[open]'))return;
      previousFocus=document.activeElement;startedAt=Date.now();dialog.showModal();offered=true;
      dialog.querySelector('#pv-book-title').focus({preventScroll:true});
    }
    document.addEventListener('visibilitychange',maybeOpen);
    document.addEventListener('close',()=>{if(!offered)setTimeout(maybeOpen,0)},true);
    window.addEventListener('storage',event=>{if(event.key===CONFIRMED&&event.newValue==='1'&&dialog.open&&!pending){confirmed=true;dialog.close()}});
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      if(pending||!form.reportValidity())return;
      if(Date.now()-startedAt<1200){status.textContent='Please try again in a moment.';return}
      // Reserve the tab in the click gesture, navigate only on confirmed signup.
      let forewordWindow=null;
      try{forewordWindow=window.open('about:blank','_blank');if(forewordWindow){forewordWindow.opener=null;forewordWindow.document.title='Joining the preorder list…';forewordWindow.document.body.textContent='Joining the preorder list…'}}catch(_){}
      pending=true;submit.disabled=true;close.disabled=true;status.textContent='Joining the list…';
      try{
        const response=await fetch('/api/book-preorder',{
          method:'POST',credentials:'omit',headers:{'Content-Type':'application/json','Accept':'application/json'},
          body:JSON.stringify({email:form.elements.email.value,website:form.elements.website.value,startedAt}),
          signal:AbortSignal.timeout(16000)
        });
        const result=await response.json();
        if(!response.ok||result.ok!==true)throw new Error(result.error||'The signup could not be completed. Please try again.');
        confirmed=true;save(CONFIRMED,'1');remove(DISMISSED);
        initial.hidden=true;success.hidden=false;
        dialog.setAttribute('aria-labelledby','pv-book-success-title');dialog.removeAttribute('aria-describedby');
        if(dialog.open)dialog.querySelector('#pv-book-success-title').focus({preventScroll:true});
        try{if(forewordWindow&&!forewordWindow.closed)forewordWindow.location.replace(FOREWORD)}catch(_){}
        // Visible success-state link remains usable if a browser blocked the tab.
      }catch(error){
        try{if(forewordWindow&&!forewordWindow.closed)forewordWindow.close()}catch(_){}
        status.textContent=error instanceof Error&&!['TimeoutError','SyntaxError','TypeError'].includes(error.name)?error.message:'The signup is temporarily unavailable. Please try again.';
      }finally{pending=false;submit.disabled=false;close.disabled=false}
    });
    maybeOpen();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
