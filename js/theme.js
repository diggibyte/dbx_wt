/* Theme (light / dark) and snow toggles. Choices persist in localStorage.
   The saved theme is applied before first paint by the inline script in index.html. */

(function(){
  const root=document.documentElement;
  const themeBtn=document.getElementById('themeBtn');
  const snowBtn=document.getElementById('snowBtn');
  const store={
    get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},
    set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}
  };

  const label=(b,t)=>{b.title=t;b.setAttribute('aria-label',t)};

  /* ---------- theme ---------- */
  function setTheme(t,save){
    root.dataset.theme=t;root.style.colorScheme=t;
    themeBtn.setAttribute('aria-pressed',t==='dark');
    label(themeBtn,t==='dark'?'Switch to light theme':'Switch to dark theme');
    if(save)store.set('theme',t);
    snowColor=getComputedStyle(root).getPropertyValue('--snow').trim()||'#fff';
  }
  themeBtn.addEventListener('click',()=>setTheme(root.dataset.theme==='dark'?'light':'dark',true));

  /* ---------- snow ---------- */
  // new key: older builds auto-saved "off" on load, which would hide the new default
  const SNOW_KEY='snowPref';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cv=null,ctx=null,flakes=[],raf=0,last=0,W=0,H=0,snowColor='#fff';

  function size(){
    const dpr=Math.min(window.devicePixelRatio||1,2);
    W=innerWidth;H=innerHeight;
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const want=Math.round(Math.min(260,W*H/(reduce?16000:7000)));
    while(flakes.length<want)flakes.push(flake(true));
    flakes.length=want;
  }
  function flake(anywhere){
    const r=Math.random()*2.6+0.9;
    return{x:Math.random()*W,y:anywhere?Math.random()*H:-r*2,r,
      vy:(18+r*16)*(reduce?.4:1),            // px per second, bigger flakes fall faster
      sway:Math.random()*18+6,ph:Math.random()*Math.PI*2,ps:Math.random()*.8+.4,
      a:Math.random()*.45+.5};
  }
  function frame(now){
    const dt=Math.min((now-(last||now))/1000,.05);last=now;
    ctx.clearRect(0,0,W,H);ctx.fillStyle=snowColor;
    for(const f of flakes){
      f.y+=f.vy*dt;f.ph+=f.ps*dt;
      const x=f.x+Math.sin(f.ph)*f.sway;
      if(f.y>H+f.r)Object.assign(f,flake(false));
      ctx.globalAlpha=f.a;ctx.beginPath();ctx.arc(x,f.y,f.r,0,Math.PI*2);ctx.fill();
    }
    raf=requestAnimationFrame(frame);
  }
  function setSnow(on,save){
    snowBtn.setAttribute('aria-pressed',on);
    label(snowBtn,on?'Turn snow off':'Turn snow on');
    if(save)store.set(SNOW_KEY,on?'on':'off');
    if(on){
      if(!cv){
        cv=document.createElement('canvas');cv.className='snow';cv.setAttribute('aria-hidden','true');
        ctx=cv.getContext('2d');document.body.appendChild(cv);
        addEventListener('resize',()=>cv&&size());
      }
      cv.hidden=false;size();last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
    }else if(cv){
      cancelAnimationFrame(raf);ctx.clearRect(0,0,W,H);cv.hidden=true;
    }
  }
  snowBtn.addEventListener('click',()=>setSnow(snowBtn.getAttribute('aria-pressed')!=='true',true));

  setTheme(root.dataset.theme==='dark'?'dark':'light');
  setSnow(store.get(SNOW_KEY)!=='off');   // snow is on by default; only a visitor's own "off" click disables it
})();
