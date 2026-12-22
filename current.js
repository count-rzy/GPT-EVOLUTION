// A moving layer the size of the viewport sits over the permanent engraving.
// It follows real scroll coordinates. Touch and keyboard retain native
// scrolling, and every stop stays usable without the highlights.
const Current = (() => {
  const clamp = x=>Math.min(1,Math.max(0,x));
  const smooth = x=>{const t=clamp(x);return t*t*(3-2*t)};
  const mix = (a,b,t)=>a+(b-a)*t;

  function create(canvas,rail,nodes,tips,generations,resetZoom) {
    const {t} = Locale;
    const ctx=canvas.getContext('2d');
    const aperture=document.querySelector('#aperture');
    const bar=document.querySelector('.bar');
    const controls=document.querySelector('.zoom');
    let layout, compact, sx,sy,height,view,ratio,zoom=1;
    let strips,branches, stops, reduced, start, active=-1;
    let frame=0, target=0, position=0, last=0, intro=0;
    const buttons=generations.map((g,i)=>{
      const button=document.createElement('button');
      button.textContent=g.version;
      button.setAttribute('aria-label',t('К узлу ',"Jump to ")+g.name);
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
    const magnetic=createMagneticField(climate);
    const hues=[[239,65,76],[102,111,121],[72,217,139],[79,143,255],[255,211,63]];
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
      stops=layout.points.slice(0,6).map(p=>p[1]*sy);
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
        ctx.globalAlpha=.21+.38*(1-Math.abs(r));
        ctx.lineWidth=compact ? 1.05 : 1.75;
        ctx.stroke();
        if(j===lead) {
          guide=[x1,y1,x2,y2];
          ctx.globalAlpha=.19;
          ctx.lineWidth=compact?6:11;
          ctx.stroke();
        }
      }
      // Keep the pulse on the visible strand as the viewport crosses the bend.
      // Its position depends only on scroll, including when scrolling back.
      if(focus<a[1] || focus>b[1]) return;
      const at=(t,n)=>a[n]*(1-t)**3+3*t*(1-t)**2*guide[n]+3*t*t*(1-t)*guide[n+2]+t**3*b[n];
      let low=0,high=1;
      for(let i=0;i<10;i++) {
        const t=(low+high)/2;
        if(at(t,1)<focus) low=t;
        else high=t;
      }
      const depth=(low+high)/2;
      const x=at(depth,0), y=at(depth,1);
      const light=ctx.createRadialGradient(x,y,0,x,y,compact?74:124);
      light.addColorStop(0,'#ffffffff');
      light.addColorStop(.33,'#ffffffd1');
      light.addColorStop(1,'#ffffff00');
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.bezierCurveTo(...guide,...b);
      ctx.strokeStyle=light;
      ctx.globalAlpha=smooth(Math.min(depth,1-depth)*13);
      ctx.lineWidth=compact?2.6:4;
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
      rail.style.setProperty('--signal','rgb('+hues[n].join(' ')+')');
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
      magnetic.scroll(target);
      if(reduced) return;
      if(Math.abs(target-position)>view*.72) position=target;
      if(!frame) frame=requestAnimationFrame(paint);
    }
    function stop() {
      enabled=false;
      cancelScroll();
      magnetic.stop();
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
      const colors=['#f7e9eb','#e9ebed','#e4f1e9','#e6eefb','#faf1d9'];
      const half=Math.min(26,view*.035);
      const entry=layout.prelude*sy*zoom;
      const bands=['#edecef','#eee9e5 '+(entry*.72)+'px',colors[0]+' '+(entry+view*.15)+'px'];
      colors.slice(1).forEach((color,i)=>{
        const seam=(stops[i]+stops[i+1])*zoom/2;
        bands.push(colors[i]+' '+(seam-half)+'px',color+' '+(seam+half)+'px');
      });
      climate.style.setProperty('--bands','linear-gradient('+bands.join(',')+')');
      magnetic.show(quiet);
      position=window.scrollY;
      canvas.hidden=reduced;
      intro=opening && Math.abs(position-entry)<2;
      start=last=performance.now();
      scroll();
    }
    return {prepare,show,scroll,stop};
  }
  function createMagneticField(climate) {
    const sheet=document.createElement('canvas');
    sheet.id='magnetic-field';
    sheet.setAttribute('aria-hidden','true');
    climate.after(sheet);
    const ctx=sheet.getContext('2d');
    const fine=matchMedia('(hover:hover) and (pointer:fine)');
    const spacing=23, radius=142, scrollScale=.55;
    let frame=0, px=-300, py=-300, aim=0, strength=0;
    let w=0,h=0,x=px,y=py,ratio=1,last=0,enabled=false,offset=0;

    function paint(now) {
      frame=0;
      const ease=1-Math.exp(-Math.min(48,now-last)/78);
      last=now;
      x=mix(x,px,ease);y=mix(y,py,ease);
      strength=mix(strength,aim,ease);
      if(Math.abs(strength-aim)<.006) strength=aim;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.clearRect(0,0,w,h);
      // Wrap the lattice by whole rows while keeping the magnet in viewport coordinates.
      for(let gy=-spacing*2+spacing/2-offset;gy<h+spacing*2;gy+=spacing) {
        for(let gx=spacing/2;gx<w;gx+=spacing) {
          const dx=gx-x,dy=gy-y;
          const d=Math.hypot(dx,dy);
          const force=smooth(1-d/radius)*strength;
          const push=force*Math.min(56,1.65*d)/Math.max(1,d);
          ctx.fillStyle='rgba(38,43,49,'+(.22+.39*force)+')';
          ctx.beginPath();
          ctx.arc(gx+dx*push,gy+dy*push,1.32+.85*force,0,2*Math.PI);
          ctx.fill();
        }
      }
      if(Math.abs(strength-aim)>.006 || (aim && Math.hypot(x-px,y-py)>.4)) schedule();
    }
    function schedule() {
      if(!frame) frame=requestAnimationFrame(paint);
    }
    function scroll(y) {
      const next=(y*scrollScale)%spacing;
      if(!enabled || next===offset) return;
      offset=next;
      schedule();
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame=0;enabled=false;sheet.hidden=true;
      strength=aim=0;
    }
    function show(quiet) {
      stop();
      if(quiet || !fine.matches) return;
      enabled=true;sheet.hidden=false;
      const rect=sheet.getBoundingClientRect();
      w=rect.width;h=rect.height;
      ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(2600000/(w*h)));
      sheet.width=Math.round(w*ratio);sheet.height=Math.round(h*ratio);
      last=performance.now();
      schedule();
    }
    function release() {
      if(enabled && aim) {aim=0;schedule();}
    }
    addEventListener('pointermove',event=>{
      if(!enabled || event.pointerType==='touch') return;
      if(!event.target.closest('#field') || document.querySelector('dialog[open]')) {
        release();
        return;
      }
      px=event.clientX;py=event.clientY-sheet.getBoundingClientRect().top;
      if(!aim && strength<.025) {x=px;y=py;}
      aim=1;schedule();
    },{passive:true});
    document.documentElement.addEventListener('pointerleave',release);
    addEventListener('blur',release);
    return {show,stop,scroll};
  }
  return {create};
})();
