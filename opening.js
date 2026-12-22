(() => {
  const replay = new URLSearchParams(location.search).get('intro') === '1';
  const seenKey = 'gpt-evolution:opening:v1';
  if(location.hash) {startAtlas();return;}
  let seen=false;
  try {
    seen=!!localStorage.getItem(seenKey);
  } catch { /* file URLs and privacy settings may disable storage */ }
  if(seen && !replay) {startAtlas();return;}

  const opening = document.querySelector('#opening');
  const entry = opening.querySelector('.opening-entry');
  const meter = opening.querySelector('progress');
  const percent = opening.querySelector('.opening-load output');
  const canvas = opening.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const quiet = matchMedia('(prefers-reduced-motion:reduce)');
  const page = [...document.querySelectorAll('body > header,body > main,body > footer')];
  const clamp = t=>Math.max(0,Math.min(1,t));
  const ease = t=>t*t*(3-2*t);
  const mix = (a,b,t)=>a+(b-a)*t;
  const duration = 4000;
  const releaseDuration = 920;
  const step = 23;
  let frame=0,width=0,height=0,ratio=1,centerX=0,centerY=0,barHeight=0,ring=0;
  let openingAt=performance.now(),releaseAt=0,phase='forming',grid=[];
  let keyboard=false, started=false;

  function showAtlas() {
    if(started) return;
    started=true;
    startAtlas();
  }

  function resize() {
    const box=opening.getBoundingClientRect();
    width=box.width;height=box.height;
    centerX=width/2;centerY=height/2;
    barHeight=page[0].getBoundingClientRect().height;
    ring=entry.getBoundingClientRect().width*.74;
    if(ctx) {
      ratio=Math.min(devicePixelRatio||1,1.6,Math.sqrt(2300000/(width*height)));
      canvas.width=Math.round(width*ratio);
      canvas.height=Math.round(height*ratio);
    }
    grid=[];
    const near=ring*1.85;
    for(let y=(barHeight+step/2)%step;y<height;y+=step) {
      for(let x=step/2;x<width;x+=step) {
        const dx=x-centerX,dy=y-centerY;
        const d=Math.hypot(dx,dy);
        grid.push({x,y,d,angle:Math.atan2(dy,dx),weight:ease(clamp(1-d/near))});
      }
    }
    if(phase==='ready') paint(1,0);
  }

  function paint(formation,release) {
    if(!ctx) return;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    const collapse=ease(clamp((formation-.06)/.84));
    const dissolve=ease(release);
    for(const dot of grid) {
      const motion=collapse*(1-dissolve)*dot.weight;
      const angle=dot.angle + motion*.45;
      const targetRadius=Math.max(ring,dot.d*.7);
      const x=mix(dot.x,centerX+Math.cos(angle)*targetRadius,motion);
      const y=mix(dot.y,centerY+Math.sin(angle)*targetRadius,motion);
      const alpha=(.22+motion*.51)*(1-dissolve);
      ctx.fillStyle='rgba(38,43,49,'+alpha+')';
      ctx.beginPath();
      ctx.arc(x,y,1.32+motion*.44,0,2*Math.PI);
      ctx.fill();
    }
  }

  function ready() {
    phase='ready';
    paint(1,0);
    opening.dataset.opening=phase;
    opening.removeAttribute('aria-busy');
    entry.disabled=false;
    if(!opening.contains(document.activeElement)) entry.focus({preventScroll:true});
  }

  function finish() {
    showAtlas();
    cancelAnimationFrame(frame);
    opening.hidden=true;
    document.documentElement.classList.remove('opening-active');
    for(const el of page) el.inert=false;
    removeEventListener('resize',resize);
    removeEventListener('hashchange',finish);
    quiet.removeEventListener('change',preference);
    if(keyboard) document.querySelector('#map-link').focus({preventScroll:true});
  }

  function tick(now) {
    if(phase==='forming') {
      const progress=clamp((now-openingAt)/duration);
      const value=Math.floor(progress*100);
      if(meter.value!==value) {
        meter.value=value;
        percent.textContent=value+'%';
      }
      if(progress===1) {ready();return;}
      paint(progress,0);
    } else if(phase==='leaving') {
      const progress=clamp((now-releaseAt)/releaseDuration);
      if(progress===1) {finish();return;}
      paint(1,progress);
    }
    frame=requestAnimationFrame(tick);
  }

  function preference() {
    if(!quiet.matches) return;
    cancelAnimationFrame(frame);
    if(phase==='forming') ready();
    else if(phase==='leaving') finish();
  }

  entry.addEventListener('click',event=>{
    if(phase!=='ready') return;
    try {localStorage.setItem(seenKey,'1');} catch { /* opening still works */ }
    keyboard=event.detail===0;
    if(quiet.matches || keyboard) {finish();return;}
    showAtlas();
    phase='leaving';
    opening.style.setProperty('--opening-x',event.clientX+'px');
    opening.style.setProperty('--opening-y',event.clientY+'px');
    opening.dataset.opening=phase;
    entry.disabled=true;
    dispatchEvent(new Event('atlas:uncover'));
    releaseAt=performance.now();
    frame=requestAnimationFrame(tick);
  });

  document.documentElement.classList.add('opening-active');
  for(const el of page) el.inert=true;
  opening.setAttribute('aria-busy','true');
  opening.dataset.opening=phase;
  opening.hidden=false;
  addEventListener('resize',resize);
  addEventListener('hashchange',finish);
  quiet.addEventListener('change',preference);
  resize();
  if(quiet.matches) ready();
  else {
    openingAt=performance.now();
    frame=requestAnimationFrame(tick);
  }
})();
