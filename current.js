// A moving layer the size of the viewport sits over the permanent engraving.
// It follows real scroll coordinates. Touch and keyboard retain native
// scrolling, and every stop stays usable without the highlights.
const Current = (() => {
  const clamp = x=>Math.min(1,Math.max(0,x));
  const smooth = x=>{const t=clamp(x);return t*t*(3-2*t)};
  const mix = (a,b,t)=>a+(b-a)*t;

  function create(canvas,rail,nodes,tips,resetZoom) {
    const ctx=canvas.getContext('2d');
    const aperture=document.querySelector('#aperture');
    const bar=document.querySelector('.bar');
    const controls=document.querySelector('.zoom');
    let layout, compact, sx,sy,height,view,ratio,zoom=1;
    let strips,branches, stops, reduced, start, active=-1;
    let frame=0, target=0, position=0, last=0, intro=0;
    const buttons=Catalog.generations.map((g,i)=>{
      const button=document.createElement('button');
      button.textContent=g.version;
      button.setAttribute('aria-label','К узлу '+g.name);
      button.onclick=e=>{
        resetZoom();
        const y=Math.max(0,stops[i]*zoom-view*.43);
        if(reduced || !e.detail) {
          cancelScroll();
          window.scrollTo({top:y,behavior:'instant'});
        } else glideTo(y,420);
      };
      rail.append(button);
      return button;
    });

    const ns='http://www.w3.org/2000/svg';
    const mini=document.createElementNS(ns,'svg');
    mini.setAttribute('viewBox','0 0 112 304');
    mini.setAttribute('aria-hidden','true');
    const route='M84 28C84 54 62 64 62 90S84 126 84 152 62 188 62 214 84 250 84 276';
    mini.innerHTML='<path class="mini-bed" d="'+route+'"/><path class="mini-trail" d="'+route+'"/><circle class="mini-aura" r="12"/><circle class="mini-tip" r="4"/>';
    rail.append(mini);
    const track=mini.querySelector('.mini-trail');
    const tip=mini.querySelector('.mini-tip');
    const aura=mini.querySelector('.mini-aura');
    const length=track.getTotalLength();
    track.style.strokeDasharray=length;
    const climate=document.createElement('div');
    climate.id='climate';
    climate.setAttribute('aria-hidden','true');
    document.querySelector('#field').prepend(climate);
    const hues=[[239,65,76],[102,111,121],[72,217,139],[79,143,255],[255,211,63]];
    let lastClimate='';
    let scrollFrame=0, destination=0, written=0, scrollTime=0;
    let driving=false, enabled=false;

    function cancelScroll() {
      cancelAnimationFrame(scrollFrame);
      scrollFrame=0;
      driving=false;
    }

    function glideTo(y,inertia) {
      destination=Math.max(0,Math.min(y,document.documentElement.scrollHeight-innerHeight));
      if(scrollFrame) return;
      written=window.scrollY;
      driving=true;
      scrollTime=performance.now();
      let cursor=written;
      function step(now) {
        if(Math.abs(window.scrollY-written)>2) {
          cancelScroll();
          return;
        }
        const dt=Math.min(40,now-scrollTime);
        scrollTime=now;
        cursor=mix(cursor,destination,1-Math.exp(-dt/inertia));
        const done=Math.abs(destination-cursor)<.8;
        window.scrollTo({top:done?destination:cursor,behavior:'instant'});
        written=window.scrollY;
        if(done) cancelScroll();
        else scrollFrame=requestAnimationFrame(step);
      }
      scrollFrame=requestAnimationFrame(step);
    }

    addEventListener('wheel',e=>{
      if(!enabled || reduced || !e.cancelable || e.defaultPrevented ||
         e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX)>=Math.abs(e.deltaY) ||
         document.querySelector('dialog[open]')) return;
      const unit=e.deltaMode===1?16:e.deltaMode===2?view:1;
      const delta=e.deltaY*unit;
      const base=driving?destination:window.scrollY;
      const limit=Math.min(document.documentElement.scrollHeight-innerHeight,window.scrollY+view*1.15);
      const start=Math.max(0,window.scrollY-view*1.15);
      const next=Math.max(start,Math.min(limit,base+Math.max(-view*.5,Math.min(view*.5,delta*.76))));
      if(!driving && next===base) return;
      e.preventDefault();
      glideTo(next,125);
    },{passive:false});
    for(const event of ['pointerdown','keydown','touchstart']) {
      addEventListener(event,cancelScroll,{passive:true});
    }
    buttons.forEach((button,i)=>{
      button.style.setProperty('--i',i);
      button.style.setProperty('--bend',i%2 ? '62px' : '84px');
      button.style.setProperty('--hue',Engraving.tones[i]);
    });

    function prepare(plate,w,h,viewport) {
      layout=plate;
      compact=layout===Engraving.portrait;
      height=h; view=viewport;
      sx=w/layout.w;sy=h/layout.h;
      stops=layout.points.map(p=>p[1]*sy);
      const pixels=view*1.18;
      // Keep the stationary fine lines at full quality. Limit the extra
      // moving highlights to roughly one million pixels of backing store.
      ratio=Math.min(devicePixelRatio || 1,1.6,Math.sqrt(1050000/(pixels*w)));
      canvas.width=Math.round(w*ratio);
      canvas.height=Math.round(pixels*ratio);
      canvas.style.height=pixels+'px';
      strips=layout.river.map(([a,b,control,spread,twist],i)=>({
        a:layout.points[a]||a,b:layout.points[b]||b,control,spread,twist,i,
        from:Engraving.inks[a]||Engraving.inks[b],
        to:Engraving.inks[b]||Engraving.inks[a]
      }));
      branches=tips.map(({m,art},i)=>{
        const edge=document.querySelector('#routes').children[i].lastElementChild;
        const length=edge.getTotalLength();
        const samples=Array.from({length:49},(_,n)=>edge.getPointAtLength(length*n/48));
        return {art,m,samples,y:samples[48].y*sy,phase:-1};
      });
    }

    function flow(strip,focus,spreadY,phase) {
      const {a,b,control:c,spread:s,twist,i,from,to}=strip;
      if(Math.min(a[1],b[1])>focus+spreadY || Math.max(a[1],b[1])<focus-spreadY) return;
      const depth=clamp((focus-a[1])/(b[1]-a[1]));
      const ink=ctx.createLinearGradient(...a,...b);
      ink.addColorStop(.26,from);ink.addColorStop(.74,to);
      const swell=Math.sin(phase+i*1.8);
      const count=compact?24:36;
      const lead=Math.round(count*.5);
      let guide;
      for(let j=0;j<count;j++) {
        const f=j/(count-1), r=2*f-1;
        const u=r*.88+swell*.52+.37*Math.sin(r*3+phase*.86);
        const v=r*twist*.81+.74*Math.sin(r*3+i*1.3-phase*.8);
        const x1=c[0]+u*s[0],y1=c[1]+u*s[1],x2=c[2]+v*s[2],y2=c[3]+v*s[3];
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.bezierCurveTo(x1,y1,x2,y2,...b);
        ctx.strokeStyle=ink;
        ctx.globalAlpha=.25+.45*(1-Math.abs(r));
        ctx.lineWidth=compact ? 1.05 : 1.75;
        ctx.stroke();
        if(j===lead) {
          guide=[x1,y1,x2,y2];
          ctx.globalAlpha=.31;
          ctx.lineWidth=compact?10:20;
          ctx.stroke();
        }
      }
      // Follow a real strand, so the bright section changes direction
      // with the bend rather than crossing empty space between threads.
      const at=(t,n)=>a[n]*(1-t)**3+3*t*(1-t)**2*guide[n]+3*t*t*(1-t)*guide[n+2]+t**3*b[n];
      const x=at(depth,0), y=at(depth,1);
      const light=ctx.createRadialGradient(x,y,0,x,y,compact?137:280);
      light.addColorStop(0,'#ffffffff');
      light.addColorStop(1,'#ffffff00');
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.bezierCurveTo(...guide,...b);
      ctx.strokeStyle=light;
      ctx.globalAlpha=.97;
      ctx.lineWidth=compact?3:5;
      ctx.stroke();
    }

    function bloom(arm,focus) {
      const {m,art,y,samples}=arm;
      const proximity=(focus-y)*zoom/view;
      if(Math.abs(proximity)>.94) return;
      const p=smooth((proximity+.52)/.54);
      const intensity=Math.sin(p*Math.PI);
      // The tip stays on the branch. Its light gathers as the branch opens.
      if(arm.phase!==p) {
        arm.phase=p;
        art.style.setProperty('--growth',.7+.3*p+.16*intensity);
        art.style.setProperty('--phase',p);
      }
      if(m.archive || intensity<.015) return;
      const head=48*p;
      const a=Math.max(0,Math.floor(head-17)), b=Math.ceil(head);
      const path=new Path2D();
      path.moveTo(samples[a].x,samples[a].y);
      for(let j=a+1;j<=b;j++) path.lineTo(samples[j].x,samples[j].y);
      ctx.strokeStyle=Engraving.inks[m.g];
      ctx.globalAlpha=intensity*.88;
      ctx.lineWidth=compact?3.2:4.8;
      ctx.stroke(path);
      ctx.strokeStyle='white';
      ctx.lineWidth=compact?1.3:2;
      ctx.stroke(path);
    }

    function navigate(y) {
      controls.style.setProperty('--lift', Math.max(0,Math.round(y+view-height*zoom))+'px');
      const v=(y+view*.45)/zoom;
      let n=0;
      while(n<4 && v>(stops[n]+stops[n+1])/2) n++;
      if(n!==active) {
        buttons[active]?.removeAttribute('aria-current');
        active=n;
        buttons[n].setAttribute('aria-current','location');
      }
      const next=stops.findIndex(s=>s>v);
      const segment=Math.max(0,Math.min(3,next-1));
      const progress=v>=stops[4] ? 1 : (segment+clamp((v-stops[segment])/(stops[segment+1]-stops[segment])))/4;
      const point=track.getPointAtLength(progress*length);
      for(const el of [tip,aura]) {
        el.setAttribute('cx',point.x);
        el.setAttribute('cy',point.y);
      }
      track.style.strokeDashoffset=(1-progress)*length;
      const midpoint=n<4 ? (stops[n]+stops[n+1])/2 : Infinity;
      const prior=n>0 ? (stops[n-1]+stops[n])/2 : -Infinity;
      const half=view*.34/zoom;
      let a=n,b=n,t=0;
      if(v>midpoint-half) {b=n+1;t=smooth((v-midpoint+half)/(half*2));}
      else if(v<prior+half) {a=n-1;t=smooth((v-prior+half)/(half*2));}
      const rgb=hues[a].map((c,i)=>Math.round(mix(c,hues[b][i],t)));
      const color=rgb.join(' ');
      if(color!==lastClimate) {
        lastClimate=color;
        climate.style.setProperty('--tint-rgb',color);
        rail.style.setProperty('--signal','rgb('+color+')');
      }
      if(compact) bar.style.setProperty('--progress',clamp(y/(height*zoom-view)));
    }

    function paint(now) {
      frame=0;
      const dt=Math.min(64,Math.max(1,now-last));last=now;
      position=mix(position,target,1-Math.exp(-dt/88));
      if(Math.abs(target-position)<.35) position=target;
      const entrance=intro ? smooth((now-start)/1100) : 1;
      const focus=(position+view*.47*entrance)/zoom;
      const phase=focus/(view*.19);
      const top=Math.max(0,(target-view*.09)/zoom);
      canvas.style.transform='translateY('+top+'px)';
      ctx.resetTransform();
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(ratio*sx,0,0,ratio*sy,0,-top*ratio);
      ctx.lineCap='round';ctx.lineJoin='round';
      for(const strip of strips) flow(strip,focus/sy,view*.86/(zoom*sy),phase);
      // Only the middle of the screen receives moving light. Earlier and
      // later turns remain as a quiet printed map.
      const half=view*.59/(zoom*sy);
      const mask=ctx.createLinearGradient(0,focus/sy-half,0,focus/sy+half);
      mask.addColorStop(0,'#0000');mask.addColorStop(.5,'#000');mask.addColorStop(1,'#0000');
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation='destination-in';
      ctx.fillStyle=mask;
      ctx.fillRect(0,top/sy-1,layout.w,canvas.height/(sy*ratio)+2);
      ctx.globalCompositeOperation='source-over';
      for(const arm of branches) bloom(arm,focus);
      nodes.forEach((el,i)=>{
        const distance=Math.abs(focus-stops[i])*zoom/view;
        el.style.setProperty('--charge',smooth(1-distance*4)*.88);
      });
      const end=(focus-stops[5])*zoom/view;
      if(end>-.95) {
        const opened=smooth((end+.53)/.55);
        aperture.style.setProperty('--growth',.68+.32*opened);
        Engraving.iris(aperture,opened);
      }
      if(entrance===1) intro=0;
      if(intro || target!==position) frame=requestAnimationFrame(paint);
    }

    function scroll() {
      if(!layout || !canvas.isConnected) return;
      target=window.scrollY;
      navigate(target);
      if(reduced) return;
      if(Math.abs(target-position)>view*.72) position=target;
      if(!frame) frame=requestAnimationFrame(paint);
    }
    function stop() {
      enabled=false;
      cancelScroll();
      cancelAnimationFrame(frame);
      frame=0;intro=0;
      canvas.hidden=true;
      bar.style.setProperty('--progress',0);
      if(branches) for(const arm of branches) arm.phase=-1;
      for(const {art} of tips) {
        art.style.removeProperty('--growth');
        art.style.removeProperty('--phase');
      }
      for(const el of nodes) el.style.removeProperty('--charge');
      aperture.style.removeProperty('--growth');
      if(layout) Engraving.iris(aperture,1);
    }
    function show(scale,quiet,opening=false) {
      stop();
      zoom=scale;reduced=quiet;
      enabled=true;
      position=window.scrollY;
      canvas.hidden=reduced;
      intro=opening && position===0;
      start=last=performance.now();
      scroll();
    }
    return {prepare,show,scroll,stop};
  }
  return {create};
})();
