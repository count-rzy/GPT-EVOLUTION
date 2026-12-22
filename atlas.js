function startAtlas() {
  'use strict';
  const {t} = Locale;
  const $ = selector => document.querySelector(selector);
  const icon = (name,rotate=false) => '<svg aria-hidden="true" class="icon'+(rotate?' reverse':'')+'"><use href="#i-'+name+'"/></svg>';
  const catalog = buildCatalog();
  const {models,generations} = catalog;
  const Records = buildRecords(catalog);
  const orders = [...generations.map(g=>g.version),'astra'];
  const name = i => i===5 ? 'Astra' : generations[i].name;
  const hash = i => i===5 ? '#astra' : '#gpt-'+orders[i];
  const number = i => String(i+1).padStart(2,'0');
  const atlas = $('#atlas'), directory = $('#directory'), field = $('#field');
  const camera = $('#camera'), canvas = $('#fibres'), about = $('#about');
  const archive=buildEarlyArchive();
  const mobileMedia = matchMedia('(max-width:800px), (max-aspect-ratio:1/1)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  const ease = 'cubic-bezier(.33,0,.14,1)';
  const easeOut = 'cubic-bezier(.23,1,.32,1)';
  const animations = new Set();
  let selected = -1, zoom = 1, offset = [0,0], size = [], moving = null;
  let layout, unit, active, preview, remembered, restoring=false;
  const mapOpen=()=>selected<0 && !atlas.hidden;
  const bar=$('.bar');
  const descriptions = {
    'gpt-5.6-luna':t('Массовые запросы',"High-volume requests"),
    'gpt-5.6-terra':t('Повседневные задачи',"Everyday tasks"),
    'gpt-5.6-sol':t('Сложные проекты',"Complex projects"),
    'gpt-6-luna':t('Однотипные запросы',"Routine requests"),
    'gpt-6-sol':t('Код и агенты',"Code and agents"),
    'gpt-6-astra':t('Исследования',"Research"),
    'gpt-6.1-terra':t('Работа с интерфейсами',"Interfaces"),
    'gpt-6.1-sol':t('Разработка',"Software development"),
    'gpt-6.2-sol':t('Работа с агентами',"Agent workflows"),
    'gpt-6.2-astra':t('Анализ и документы',"Analysis and documents")
  };
  Records.directory(directory,archive.entries);

  function play(el,frames,duration,easing=ease,delay=0) {
    const animation=el.animate(frames,{duration,easing,delay,fill:'backwards'});
    animations.add(animation);
    animation.onfinish=animation.oncancel=()=>animations.delete(animation);
  }
  function stopMotion() {
    atlas.classList.remove('travel');
    for(const animation of animations) animation.cancel();
    animations.clear();
  }
  reduced.addEventListener('change',()=>{
    stopMotion();
    // CSS transitions already in flight can outlive the media query.
    if(reduced.matches) atlas.getAnimations({subtree:true}).forEach(a=>a.cancel());
    if(mapOpen()) current.show(zoom,reduced.matches);
  });

  const pose = el => new DOMMatrix(getComputedStyle(el).transform);
  const translate = (x,y,k,ky=k)=>'translate('+x+'px,'+y+'px) scale('+k+','+ky+')';
  // Read the position currently being displayed before cancelling a trip.
  // The camera's inline style always holds the final resting position.
  function snapshot() {
    return {
      camera:pose(camera), top:field.getBoundingClientRect().top,
      scales:tips.map(t=>pose(t.art)), plate:pose($('#aperture')),
      framing:selected>=0,
      model:active
    };
  }
  function fly(from,controls=false) {
    const start=from.camera, end=new DOMMatrixReadOnly(camera.style.transform);
    const [w,,mobile,h]=size;
    start.f+=from.top-field.getBoundingClientRect().top;
    const cx=w*(mobile ? .5 : .27);
    const cy=selected>=0 && mobile ? $('.reading').offsetTop*.54 : h/2;
    const dx=(cx-start.e)/start.a-(cx-end.e)/end.a;
    const dy=(cy-start.f)/start.d-(cy-end.f)/end.d;
    const crossing=from.framing && selected>=0;
    const distance=crossing
      ? Math.hypot(dx/(mobile ? w : w*.52),dy/(mobile ? $('.reading').offsetTop : h))
      : Math.hypot(dx/w,dy/h);
    const pull=crossing ? Math.min(1,Math.max(0,(distance-.18)/.54)) : 0;
    const duration=controls ? 200 : Math.round(Math.min(800,400+260*distance+180*Math.abs(Math.log(end.a/start.a))));
    const mix=(a,b,p)=>a+(b-a)*p;
    // A long trip widens the view at mid-course. Interpolate around the
    // illustration centre so scale changes never pull the subject sideways.
    const overview=Math.min(start.a,end.a,Math.max(.38,.85/Math.max(distance,.01)));
    const ratios=[];
    const frames=Array.from({length:31},(_,i)=>{
      const p=i/30;
      const scale=mix(start.a,end.a,p);
      const k=scale-(scale-overview)*4*p*(1-p)*pull;
      const sy=mix(start.d,end.d,p);
      const ky=sy*k/scale;
      const x=cx+(mix(start.e,end.e,p)-cx)*k/scale;
      const y=cy+(mix(start.f,end.f,p)-cy)*ky/sy;
      ratios.push(k/ky);
      return {transform:translate(x,y,k,ky)};
    });
    play(camera,frames,duration,controls ? easeOut : ease);
    if(controls) return;
    // When the tall map folds into a generation view, correct the aspect
    // ratio of the emblems throughout the flight, including reversals.
    tips.forEach(({art},i)=>{
      const before=from.scales[i].a, after=Number(art.style.getPropertyValue('--scale'));
      if(Math.abs(after-before)>.001 || Math.abs(ratios[0]-ratios.at(-1))>.001) {
        play(art,ratios.map((aspect,n)=>{
          const value=mix(before,after,n/30);
          return {transform:'scale('+value+','+value*aspect+')'};
        }),duration);
      }
    });
    const plate=$('#aperture');
    if(!plate.classList.contains('muted')) {
      const target=pose(plate).a;
      play(plate,ratios.map((aspect,n)=>{
        const k=mix(from.plate.a,target,n/30);
        return {transform:'translate(-50%,-50%) scale('+k+','+k*aspect+')'};
      }),duration);
    }
    const enter=(el,ms=180,delay=duration-ms)=>{
      if(el) play(el,[{opacity:0},{opacity:1}],ms,easeOut,delay);
    };
    if(selected>=0) {
      const mobileEntry=mobile && !from.framing;
      const article=mobileEntry ? $('.reading') : $('.reading article:not([hidden])');
      enter(article,200,from.framing ? 0 : duration*.5);
      if(!active) enter($('#nodes'));
      if(active && !mobile) enter($('#connector'));
      if(active && !active.archive) lightBranch(active,duration*.7);
      else if(from.model?.g===selected && !from.model.archive) lightBranch(from.model,duration*.7,true);
    } else {
      enter($('#nodes'));
      enter($('.intro'));
      enter($('.map-controls'));
    }
  }

  // Only the portion of the actual model connection under the moving
  // light is visible. Nothing travels outside the path or runs at rest.
  function lightBranch(model,duration,reverse=false) {
    const line=Branches.geometry(model,layout).line;
    const thread=$('#thread');
    thread.setAttribute('d',line);
    $('#glint').setAttribute('d',line);
    $('#trace').style.color=Engraving.inks[model.g];
    const length=thread.getTotalLength();
    const beam=$('#beam');
    beam.setAttribute('r',Math.min(68,length*.42));
    const frames=Array.from({length:25},(_,i)=>{
      const p=thread.getPointAtLength(length*(reverse ? 1-i/24 : i/24));
      return {transform:'translate('+p.x+'px,'+p.y+'px)'};
    });
    play(beam,frames,duration);
    play($('#trace g'),[{opacity:0},{opacity:.95,offset:.28},{opacity:1,offset:.68},{opacity:0}],duration,'linear');
  }

  // Hover identifies the connection without launching a camera movement.
  function highlight(g,model) {
    clearHighlight();
    preview={g,model};
    if(selected<0 && zoom===1) {
      $('.hint').lastChild.textContent=model
        ? model.name+(model.archive?t(' · архив'," · archive"):'')
        : generations[g].name+' · '+models.filter(m=>m.g===g).map(m=>m.family+(m.archive?t(' (архив)'," (archive)"):'')).join(', ');
    }
    nodes[g].classList.add('linked');
    if(g===4) $('#aperture').classList.add('linked');
    tips.forEach(({m,art},i)=>{
      if(m.g!==g || (model && m!==model)) return;
      art.classList.add('lit');
      $('#routes').children[i].classList.add('linked');
    });
  }
  function clearHighlight() {
    if(!preview) return;
    atlas.querySelectorAll('.lit,.linked').forEach(el=>el.classList.remove('lit','linked'));
    preview=null;
    if(zoom===1) $('.hint').lastChild.textContent=t('Выберите узел на карте',"Choose a node on the map");
  }
  function previewOn(el,g,model) {
    el.onpointerenter = e=>{
      if(finePointer.matches && e.pointerType==='mouse' && !moving) highlight(g,model);
    };
    el.onpointerleave=el.onblur=clearHighlight;
  }
  function connectDossier(x,y) {
    const target = $('.specs').getBoundingClientRect();
    const end = target.top - field.getBoundingClientRect().top + .5;
    const bend = (target.left-x)*.55;
    $('#connector path').setAttribute('d','M'+x+' '+y+' h'+(bend*.35)+' L'+(target.left-bend)+' '+end+' H'+target.left);
    $('#connector circle').setAttribute('cx',x);
    $('#connector circle').setAttribute('cy',y);
  }
  const nodes = orders.map((id,i) => {
    const a = document.createElement('a');
    a.className = 'node';
    a.dataset.node = id;
    a.classList.toggle('reverse-label',i===1 || i===3);
    a.href = hash(i);
    if(i===5) a.dataset.model = models.at(-1).id;
    a.ariaLabel = i===5 ? t('GPT-6.3 Astra — открыть техническое досье',"GPT-6.3 Astra — open the technical record") : t('Поколение ',"Generation ")+name(i);
    if(i===3) a.title=t('Ленивость — авторская оценка',"Laziness — author’s assessment");
    previewOn(a,Math.min(i,4),i===5?models.at(-1):null);
    a.onfocus = () => {
      if(!a.matches(':focus-visible')) return;
      if(zoom>1 && mapOpen() && !restoring) {
        const [x,y] = layout.points[i];
        offset = clampOffset(size[0]*(.5-x/layout.w*zoom),size[1]*(.5-y/layout.h*zoom));
        position();
      }
      highlight(Math.min(i,4),i===5?models.at(-1):null);
    };
    a.style.setProperty('--tint',Engraving.tones[i]);
    a.style.setProperty('--light',Engraving.colors[i]);
    a.innerHTML = '<span class="leader"></span><span class="pin"></span><span class="label"><small>'+
      (i===5 ? 'GPT-6.3' : '<span class="ordinal">'+number(i)+' / </span>'+generations[i].title)+'</small><strong>'+name(i)+(i===5 ? icon('up') : '')+'</strong></span>';
    if(i===3) a.querySelector('small').insertAdjacentHTML('beforeend',t('<span class="by-author"> · оценка автора</span>',"<span class=\"by-author\"> · author’s assessment</span>"));
    if(i===5) a.querySelector('.label').insertAdjacentHTML('beforeend',t('<span class="plate-link">Техническое досье</span>',"<span class=\"plate-link\">Technical record</span>"));
    $('#nodes').append(a);
    return a;
  });

  // The primary gold aperture already belongs to the original Canvas.
  // Other models get an independent vector layer at the end of their own line.
  const tips = models.filter(m=>m.g!==4).map(m=>{
    const marker = document.createElement('a');
    const art = document.createElement('div');
    const tint = Engraving.colors[m.g];
    art.className = 'signature '+m.family+(m.archive?' archived':'');
    art.innerHTML = Branches.emblem(m);
    marker.className = 'branch';
    marker.dataset.model = m.id;
    marker.href = m.hash;
    marker.ariaLabel = m.name+(m.archive?t(' — архив'," — archive"):t(' — открыть досье'," — open record"));
    marker.innerHTML = '<span>'+m.family+(m.archive?t('<small>Архив</small>',"<small>Archive</small>"):'<small class="model-note">'+descriptions[m.id]+'</small>')+'</span>';
    marker.style.setProperty('--tint',Engraving.tones[m.g]);
    art.style.color = tint;
    previewOn(marker,m.g,m);
    marker.onfocus = ()=>{
      if(!marker.matches(':focus-visible')) return;
      if(zoom>1 && mapOpen() && !restoring) {
        const [x,y] = Branches.geometry(m,layout).point;
        offset=clampOffset(size[0]*(.5-x/layout.w*zoom),size[1]*(.5-y/layout.h*zoom));
        position();
      }
      highlight(m.g,m);
    };
    $('#signatures').append(art);
    nodes[m.g+1].before(marker);
    return {m,art,marker};
  });
  const current=Current.create($('#current'),$('#stops'),nodes,tips,generations,()=>{
    if(zoom!==1) magnify(-2,true);
  });
  addEventListener('scroll',()=>{
    if(!mapOpen() || !layout) return;
    atlas.toggleAttribute('data-early-scroll',scrollY<entryY()-size[3]*.26);
    current.scroll();
  },{passive:true});
  function drawBranches() {
    $('#routes').setAttribute('viewBox','0 0 '+layout.w+' '+layout.h);
    $('#routes').innerHTML = tips.map(({m,art,marker})=>{
      const {point:[x,y],side,path} = Branches.geometry(m,layout);
      for(const el of [art,marker]) {
        el.style.left = x/layout.w*100+'%';
        el.style.top = y/layout.h*100+'%';
      }
      marker.classList.toggle('above',side<0);
      return path;
    }).join('');
  }
  function frameBranches(k,ky,diameter) {
    const mobile = mobileMedia.matches;
    atlas.style.setProperty('--aspect',k/ky);
    const small = mobile ? Math.max(62,Math.min(112,unit*78)) : Math.min(112,Math.max(64,unit*86));
    for(const [i,{m,art,marker}] of tips.entries()) {
      const focus = m===active;
      const mute = selected>=0 && (active ? !focus : selected!==m.g);
      const px = focus ? diameter/k : selected>=0 ? (mobile ? 38 : 62)/k : small;
      art.classList.toggle('chosen',focus);
      art.classList.toggle('muted',mute);
      $('#routes').children[i].classList.toggle('muted',mute);
      marker.hidden = mute;
      art.style.setProperty('--scale',px/360);
      marker.style.setProperty('--radius',px*k/2+'px');
    }
    nodes[5].hidden = selected>=0 && selected!==4;
    $('#aperture').classList.toggle('muted',nodes[5].hidden);
    atlas.style.setProperty('--aperture',unit*(mobile ? 93 : 171)*k+'px');
    atlas.style.setProperty('--unzoom',1/k+','+1/ky);
  }

  function placeNodes(w,h) {
    nodes[5].hidden = false;
    nodes.forEach((a,i) => {
      const [x,y] = layout.points[i];
      a.style.left = x/layout.w*100+'%';
      a.style.top = y/layout.h*100+'%';
      const label = a.querySelector('.label');
      const [dx,dy] = i===5
        ? mobileMedia.matches
          ? [0,unit*108*zoom+label.offsetHeight/2+9]
          : [-w*.35*zoom,0]
        : layout.labels[i].map((v,k) => v*(k ? h/layout.h : w/layout.w)*zoom);
      label.style.left = 'calc(50% + '+dx+'px)';
      label.style.top = 'calc(50% + '+dy+'px)';
      const leader = a.firstElementChild;
      const len = Math.hypot(dx,dy);
      const gap = Math.min((label.offsetWidth/2+4)*len/Math.abs(dx), (label.offsetHeight/2+5)*len/Math.abs(dy));
      const r = (i===5 ? 0 : mobileMedia.matches ? 24 : 36)*unit*zoom;
      leader.style.height = Math.max(0,len-gap-r)+'px';
      leader.style.transform = 'rotate('+Math.atan2(-dx,dy)+'rad) translateY('+r+'px)';
    });
  }

  // Fit the complete group in the illustration beside (or above) the text.
  // This also keeps an asymmetric group such as GPT-6.1 inside the frame.
  function frameGeneration(w,h,frame,mobile) {
    const points = [layout.points[selected],...models.filter(m=>m.g===selected)
      .map(m=>Branches.geometry(m,layout).point)];
    const xs = points.map(p=>p[0]*w/layout.w);
    const ys = points.map(p=>p[1]*h/layout.h);
    if(selected===4) {
      const r=unit*(mobile ? 93 : 171);
      const k=Math.min(w*(mobile ? .25 : .12),frame*.22)/r;
      const ky=Math.min(k,frame*.37/(ys[1]-ys[0]));
      return [k,ky,w*(mobile ? .62 : .32)-xs[1]*k,frame*.62-ys[1]*ky];
    }
    const left = Math.min(...xs), right = Math.max(...xs);
    const top = Math.min(...ys), bottom = Math.max(...ys);
    const k = Math.min(1.45,w*(mobile ? .70 : .36)/(right-left));
    const ky = Math.min(k,frame*(mobile ? .49 : .59)/(bottom-top));
    return [k,ky,w*(mobile ? .5 : .253)-(left+right)*k/2,frame*(mobile ? .53 : .51)-(top+bottom)*ky/2];
  }
  function position() {
    let k=zoom, ky=zoom;
    let [tx,ty] = offset;
    const [w,h] = size;
    let diameter = 0;
    if(selected>=0) {
      const mobile = mobileMedia.matches;
      const frame = mobile ? $('.reading').offsetTop : field.clientHeight;
      diameter = Math.min(w*(mobile ? .51 : .293), frame*(mobile ? .62 : .61));
      if(active) {
        const [x,y] = Branches.geometry(active,layout).point;
        ky=k = active.g===4 ? diameter/(2*(mobile ? 93 : 171)*unit) : mobile ? 2.15 : 2.35;
        tx = w * (mobile ? .5 : .27) - x*w/layout.w*k;
        ty = frame * (mobile ? .54 : .5) - y*h/layout.h*k;
        if(!mobile) connectDossier(w*.27+diameter*.56,frame*.5);
      } else {
        [k,ky,tx,ty] = frameGeneration(w,h,frame,mobile);
      }
    }
    if(!moving) {
      frameBranches(k,ky,diameter);
      atlas.style.setProperty('--length',Math.round(zoom*h)+'px');
      atlas.style.setProperty('--entry-top',entryY()+'px');
    }
    camera.style.transform = translate(tx,ty,k,ky);
    atlas.toggleAttribute('data-zoomed',zoom>1 && selected<0);
    $('#scale').textContent = Math.round(zoom*100)+'%';
    $('#minus').disabled = zoom<=1;
    $('#plus').disabled = zoom>=2.5;
    $('.hint').lastChild.textContent = zoom===1?t('Выберите узел на карте',"Choose a node on the map"):t('Перетащите карту',"Drag the map");
  }

  function resize() {
    if(atlas.hidden) return;
    const w=field.clientWidth;
    const mobile=mobileMedia.matches;
    const view=Math.max(360,$('#measure').offsetHeight);
    // Stretch the continuous plate vertically while preserving its full-width composition.
    const baseHeight=mobile ? Math.max(3610,view*5.7,w*5.25) : Math.max(4210,view*6.6,w*2.8);
    // On ultrawide displays the diagonal threads need a little more vertical
    // room to gain the same length as the steeper threads on narrower screens.
    const wideAllowance=mobile ? 0 : Math.max(0,3.4-baseHeight/w)/6;
    const plate=mobile?Engraving.portrait:Engraving.landscape;
    const h=Math.round(baseHeight*(1.75+wideAllowance)*plate.h/plate.baseHeight);
    if(!w) return;
    const changed=size[0]!==w || size[1]!==h || size[2]!==mobile || size[3]!==view;
    if(changed) {
      const anchor=size.length ? locationOnMap() : null;
      stopMotion();
      offset=[0,0];zoom=1;
      size=[w,h,mobile,view];
      atlas.style.setProperty('--height',h+'px');
      layout=plate;
      $('#trace').setAttribute('viewBox','0 0 '+layout.w+' '+layout.h);
      unit = Math.min(w/layout.w,h/layout.h);
      drawBranches();
      archive.place(layout);
      Engraving.render(canvas,layout,w,h,Math.max(mobile ? 2 : 1.4,window.devicePixelRatio));
      current.prepare(layout,w,h,view);
      if(anchor && mapOpen()) {
        atlas.style.setProperty('--length',h+'px');
        window.scrollTo(0,anchor.part*h);
      }
    }
    if(selected<0 || changed) placeNodes(w,h);
    position();
    if(changed && mapOpen()) current.show(zoom,reduced.matches);
  }

  function entryY() {
    return size[1]*layout.prelude/layout.h*zoom;
  }

  function locationOnMap() {
    return {part:window.scrollY/(size[1]*zoom),zoom,x:offset[0]/size[0],width:size[0]};
  }
  function savePlace() {
    if(mapOpen()) {
      remembered=locationOnMap();
      history.replaceState({place:remembered},'');
    } else if(!directory.hidden) {
      history.replaceState({list:window.scrollY,place:remembered},'');
    }
  }
  function restorePlace(previous,old,initial,earlyRecord,jumpEarly) {
    const place=history.state?.place || remembered;
    const [w,h,,view]=size;
    const node=previous ? Branches.geometry(previous,layout).point : layout.points[old];
    zoom=jumpEarly?1:place?.width===w?place.zoom:1;
    offset=clampOffset((place?.x || 0)*w);
    let y=place?place.part*h*zoom:entryY();
    // A direct link may have no prior stop on the map.
    if(node && !place) {
      const x=node[0]*w/layout.w*zoom;
      const point=node[1]*h/layout.h*zoom;
      y=point-view*.45;
      if(x+offset[0]<0 || x+offset[0]>w) offset=clampOffset(w/2-x);
    }
    if(jumpEarly || (earlyRecord && (!history.state?.archiveVisit || history.state.archiveFromIndex))) {
      const point=jumpEarly?layout.points[8]:archive.point(earlyRecord,layout);
      y=point[1]*h/layout.h*zoom-view*.44;
    }
    placeNodes(w,h);
    position();
    window.scrollTo(0,y);
    atlas.toggleAttribute('data-early-scroll',y<entryY()-view*.26);
    current.show(zoom,reduced.matches,initial);
  }

  function chapter(i) {
    $('#generation-no').textContent = t('Поколение ',"Generation ")+number(i)+' / 05';
    $('#generation-name').textContent = name(i);
    $('#generation-title').innerHTML = generations[i].title+(i===3?t('<small>Авторская оценка</small>',"<small>Author’s assessment</small>"):'');
    $('#generation-text').textContent = generations[i].description;
    $('#related').innerHTML = Records.related(i);
    $('#related').querySelectorAll('[data-model]').forEach(a=>{
      const m = models.find(item=>item.id===a.dataset.model);
      previewOn(a,i,m);
      a.onfocus=()=>{if(a.matches(':focus-visible')) highlight(i,m)};
    });
    const prev = i===0 ? '<a href="#map" data-home>'+icon('arrow',true)+t('Карта</a>',"Map</a>")
      : '<a href="'+hash(i-1)+'">'+icon('arrow',true)+name(i-1)+'</a>';
    const next = i===4 ? t('<a href="#map" data-home>Карта',"<a href=\"#map\" data-home>Map")+icon('arrow')+'</a>'
      : '<a href="'+hash(i+1)+'">'+name(i+1)+icon('arrow')+'</a>';
    $('.siblings').innerHTML = prev+next;
  }

  function route(initial=false,keyboard=false) {
    const old = selected, previous = active;
    const directoryWasOpen = !directory.hidden;
    const index = location.hash==='#index';
    const earlyRecord=archive.find(location.hash);
    const jumpEarly=location.hash==='#early-gpt';
    const travel = !initial && !directoryWasOpen && !index && !earlyRecord && !jumpEarly && !keyboard && !reduced.matches;
    const from = travel ? snapshot() : null;
    clearHighlight();
    stopMotion();
    current.stop();
    atlas.classList.toggle('travel',travel);
    active = models.find(m=>m.hash===location.hash || '#'+m.id===location.hash);
    selected = active ? active.g : generations.findIndex(g=>hash(g.i)===location.hash);
    const detail = selected>=0;
    atlas.hidden = index;
    directory.hidden = !index;
    $('#index-link').toggleAttribute('aria-current',index);
    $('#map-link').toggleAttribute('aria-current',!index);
    $(index?'#index-link':'#map-link').setAttribute('aria-current','page');
    $('.reading').hidden = $('.back').hidden = !detail;
    $('#generation').hidden = !detail || !!active;
    $('#dossier').hidden = !active;
    atlas.toggleAttribute('data-selected',detail);
    atlas.toggleAttribute('data-record',!!active);
    atlas.dataset.family = active?.family || '';
    if(detail) atlas.style.setProperty('--accent',Engraving.tones[selected]);
    if(active) $('#dossier').innerHTML = Records.dossier(active);
    else if(detail) chapter(selected);
    const title = earlyRecord?.name || (index ? t('Индекс',"Index") : active ? active.name : detail ? name(selected) : t('Карта эволюции',"Evolution map"));
    document.title = 'GPT // EVOLUTION — '+title;
    if(about.open) about.close();
    if(!earlyRecord && archive.dialog.open) archive.dialog.close();
    window.scrollTo(0,index ? history.state?.list || 0 : 0);
    resize();
    if(mapOpen()) restorePlace(previous,old,initial,earlyRecord,jumpEarly);
    if(earlyRecord) archive.show(earlyRecord);
    if(from && atlas.classList.contains('travel')) fly(from);
    if(!initial) {
      const focus = index ? $('#directory-title') : detail ? $('.reading article:not([hidden]) h1')
        : previous ? $('#nodes [data-model="'+previous.id+'"]') : old>=0 ? nodes[old] : directoryWasOpen ? $('#map-link') : null;
      restoring=true;
      focus?.focus({preventScroll:true});
      restoring=false;
    }
  }

  function clampOffset(x) {
    return [Math.min(0,Math.max(-size[0]*(zoom-1),x)),0];
  }
  function magnify(delta,keyboard=false) {
    const [x,y]=[size[0]/2,size[3]/2];
    const center=(window.scrollY+y)/zoom;
    const from=keyboard || reduced.matches ? null : snapshot();
    clearHighlight();
    stopMotion();
    const old = zoom;
    zoom = Math.min(2.5,Math.max(1,zoom+delta));
    offset = clampOffset(x-(x-offset[0])*zoom/old, y-(y-offset[1])*zoom/old);
    placeNodes(...size);
    position();
    window.scrollTo(0,center*zoom-y);
    current.show(zoom,reduced.matches);
    if(from) fly(from,true);
  }
  $('#minus').onclick = e=>magnify(-.25,e.detail===0);
  $('#plus').onclick = e=>magnify(.25,e.detail===0);
  $('#fit').onclick = e=>magnify(-2,e.detail===0);
  camera.addEventListener('dragstart',event=>event.preventDefault());
  camera.onpointerdown = e => {
    if(selected>=0 || zoom===1 || e.button || e.target.closest('a') || !e.isPrimary) return;
    camera.setPointerCapture(e.pointerId);
    const transform=pose(camera);
    stopMotion();
    if(Math.abs(transform.a-zoom)>.001) {
      offset=clampOffset(e.offsetX*(transform.a-zoom)+transform.e);
      position();
    }
    moving = [e.clientX-offset[0],e.clientY+window.scrollY];
    camera.classList.add('drag');
  };
  camera.onpointermove = e => {
    if(!moving || !camera.hasPointerCapture(e.pointerId)) return;
    offset=clampOffset(e.clientX-moving[0]);
    if(e.pointerType==='mouse') window.scrollTo(0,moving[1]-e.clientY);
    position();
  };
  camera.onlostpointercapture = () => {moving=null;camera.classList.remove('drag')};
  $('#about-link').onclick = ()=>about.showModal();
  about.onclick = e => {
    if(e.target!==about) return;
    const r = about.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) about.close();
  };
  const fullscreen = $('#fullscreen');
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.onclick = async () => {
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {fullscreen.hidden = true}
  };
  document.addEventListener('fullscreenchange',()=>{
    const active = !!document.fullscreenElement;
    fullscreen.innerHTML = icon(active?'exit':'full');
    fullscreen.title = fullscreen.ariaLabel = active?t('Выйти из полноэкранного режима',"Exit full screen"):t('На весь экран',"Full screen");
  });
  document.addEventListener('keydown',e=>{
    if(about.open || archive.dialog.open || document.documentElement.classList.contains('opening-active') ||
       e.ctrlKey || e.metaKey || e.altKey) return;
    if(e.key==='Escape') {
      if(selected>=0 || !directory.hidden) {
        savePlace();
        history.pushState(null,'','#map');
        route(false,true);
      } else magnify(-2,true);
    } else if(selected<0 && !atlas.hidden && zoom>1 && ['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      stopMotion();
      offset=clampOffset(offset[0]+(e.key==='ArrowLeft'?70:-70));
      position();
    }
  });
  // Apply local links in the input event, including quick successive taps.
  // Native hashes keep the same deep links on file:// and project subpaths.
  document.addEventListener('click',event=>{
    const link = event.target.closest('a[href^="#"]');
    if(!link || event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if(link.hasAttribute('data-home') && selected<0 && directory.hidden) {
      magnify(-2,event.detail===0);
      window.scrollTo({top:entryY(),behavior:reduced.matches || !event.detail?'instant':'smooth'});
      return;
    }
    if(location.hash===link.hash) return;
    savePlace();
    const nextRecord=archive.find(link.hash);
    history.pushState(nextRecord?{archiveVisit:!archive.dialog.open,archiveFromIndex:!directory.hidden,place:remembered}:null,'',link.hash);
    route(false,event.detail===0);
  });
  archive.dialog.addEventListener('close',()=>{
    if(!archive.find(location.hash)) return;
    if(history.state?.archiveVisit) history.back();
    else {
      savePlace();
      history.replaceState(history.state,'','#map');
      route(false,true);
    }
  });
  history.scrollRestoration='manual';
  addEventListener('atlas:uncover',()=>{
    if(mapOpen()) current.show(zoom,reduced.matches,true);
  });
  addEventListener('hashchange',()=>route());
  route(true);
  new ResizeObserver(resize).observe(field);
  addEventListener('resize',resize);
  document.fonts.ready.then(resize);
}
