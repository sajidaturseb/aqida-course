(function(){
  const root=document.documentElement;
  const buttons=[...document.querySelectorAll('[data-set-lang]')];
  let saved='tt';
  try{saved=localStorage.getItem('aqida-method-lang')||'tt'}catch(_){/* local preview may block storage */}
  const initial=new URLSearchParams(location.search).get('lang')||saved;
  function setLang(lang){
    lang=lang==='ru'?'ru':'tt';
    root.dataset.lang=lang;
    root.lang=lang;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.setLang===lang)));
    try{localStorage.setItem('aqida-method-lang',lang)}catch(_){/* language still switches on this page */}
  }
  buttons.forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.setLang)));
  setLang(initial);
})();
