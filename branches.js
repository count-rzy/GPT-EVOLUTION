// Coordinates belong to the original engravings, not to the viewport.
// Each tip stores x, y, the two transverse control offsets and label direction.
const Branches = (() => {
  const tips = {
    'gpt-5.6-luna':  [[169,451,33,36], [56,367,23,5]],
    'gpt-5.6-terra': [[283,679,84,71], [79,565,71,35]],
    'gpt-5.6-sol':   [[1109,211,-168,-94], [317,401,-19,-4]],
    'gpt-6-luna':    [[1158,1220,32,-11], [326,1072,-24,-8]],
    'gpt-6-sol':     [[287,1576,-93,-121], [62,1126,-38,-28]],
    'gpt-6-astra':   [[982,1846,-165,-113], [287,1403,-76,-43]],
    'gpt-6.1-terra': [[210,2184,-24,-31], [57,1556,-12,-24,-1]],
    'gpt-6.1-sol':   [[1100,2503,104,85], [320,1895,-24,-9]],
    'archive-6.1-astra': [[238,2808,56,74], [68,2095,78,42]],
    'gpt-6.2-sol':   [[1144,3250,9,13], [323,2285,12,15,-1]],
    'gpt-6.2-astra': [[311,3615,-69,-108], [64,2626,6,18]]
  };
  const series = (n,fn)=>Array.from({length:n},(_,i)=>fn(i,i/n)).join('');
  const color = 'currentColor';
  function emblem(m) {
    const key = m.id.replaceAll('.','_');
    const fill = id=>'url(#'+key+id+')';
    const core = '<radialGradient id="'+key+'glow"><stop stop-color="'+color+'"/><stop offset=".45" stop-color="'+color+'" stop-opacity=".46"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></radialGradient>';
    const halo = r=>'<circle r="'+r+'" fill="'+fill('glow')+'"/>';
    const arc = (r,o,w=1,dash='none')=>'<circle r="'+r+'" fill="none" stroke="currentColor" stroke-opacity="'+o+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
    const metal = id=>'<linearGradient id="'+key+id+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset=".25" stop-color="currentColor"/><stop offset="1" stop-color="#050608"/></linearGradient>';
    const heat = '<radialGradient id="'+key+'heat"><stop stop-color="white"/><stop offset=".19" stop-color="#fffdf2"/><stop offset=".46" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>';
    let art;
    if(m.family==='Luna') {
      const mist = series(18,(i,t)=>'<ellipse rx="'+(49+29*t)+'" ry="'+(45+24*t)+'" cx="'+(10-23*t)+'" transform="rotate('+(145*t-46)+')" stroke="currentColor" stroke-width=".9" opacity="'+(.48-t*.39)+'" fill="none"/>');
      art = halo(118)+mist+halo(73)+
        '<g class="breath"><circle r="39" fill="currentColor"/><circle r="34" cx="8" cy="-6" fill="#090c10" opacity=".80"/><circle r="34" cx="8" cy="-6" fill="'+fill('glow')+'" opacity=".42"/>'+
        '<path d="M-12 -37A39 39 0 0 0 18 34Q-43 35 -12 -37Z" fill="#fff" opacity=".82"/></g>';
    } else if(m.family==='Terra') {
      const facet = (d,opacity)=>'<path d="'+d+'" fill="#05080a"/><path d="'+d+'" fill="'+fill('ore')+'" fill-opacity="'+opacity+'" stroke="currentColor" stroke-width="1.1"/>';
      art = '<g opacity=".52">'+halo(105)+'</g><g class="mass">'+
        facet('M-60 -33L0 -70 60 -34 0 0Z',.96)+facet('M-60 -33L0 0V70L-60 34Z',.62)+facet('M0 0L60 -34V34L0 70Z',.28)+
        '<path d="M-60 -33L0 0 60 -34M0 0V70" stroke="#fff" stroke-width="1.7" fill="none"/></g>';
    } else if(m.family==='Sol') {
      const rays = series(56,(i,t)=>{
        const length = 62+20*Math.cos(6*t*Math.PI)**2+15*Math.sin(i*21);
        return '<path d="M8 -20 Q30 -50 0 -'+length+'" stroke="currentColor" fill="none" stroke-width="'+(i%3===0?1.2:.6)+'" opacity="'+(i%2?.54:.82)+'" transform="rotate('+360*t+')"/>';
      });
      const plasma = series(20,(i,t)=>'<ellipse rx="'+(23+39*t)+'" ry="'+(57-24*t)+'" transform="rotate('+t*300+')" fill="none" stroke="'+(i%9===0?'#fff':'currentColor')+'" opacity=".58" stroke-width=".8"/>');
      art = halo(108)+'<g class="flare">'+rays+plasma+'</g>'+
        '<circle r="59" fill="'+fill('heat')+'"/><ellipse rx="92" ry="2" fill="'+fill('heat')+'"/>';
    } else {
      const sparks = series(4,i=>'<g transform="rotate('+i*90+')">'+series(12,(j,t)=>
        '<path d="M0 '+(-77+36*t)+' Q'+(6+30*t)+' '+(-9-30*t)+' '+(77-36*t)+' 0" fill="none" stroke="currentColor" stroke-width="'+(j===0?3:1.1)+'" opacity="'+(1-.65*t)+'"/>')+'</g>');
      art = (m.archive ? arc(90,.68,1.2,'36 15') : halo(104))+
        '<g class="electric" '+(m.archive?'stroke-dasharray="9 6"':'')+'>'+sparks+'</g>'+
        '<path d="M0 -22L22 0 0 22 -22 0Z" stroke="currentColor" stroke-width="4" fill="'+(m.archive?'#08090b':'white')+'"/>';
    }
    return '<svg viewBox="-110 -110 220 220" aria-hidden="true"><defs>'+core+heat+metal('ore')+'</defs>'+art+'</svg>';
  }
  function geometry(m,layout) {
    const mobile = layout===Engraving.portrait;
    if(m.g===4) return {point:layout.points[5],line:'M'+layout.points[4]+' C'+layout.river[5][2]+' '+layout.points[5]};
    const [x,baseY,a,b,side=1] = tips[m.id][mobile?1:0];
    const y=baseY+layout.prelude;
    const [x0,y0] = layout.points[m.g];
    const dx=x-x0, dy=y-y0, norm=Math.hypot(dx,dy);
    const ctrl = (t,o)=>[x0+t*dx-dy*o/norm,y0+t*dy+dx*o/norm];
    const curve = (d=0)=>'M'+x0+','+y0+' C'+ctrl(.34,a+d)+' '+ctrl(.7,b-d*.65)+' '+[x,y];
    const ink = Engraving.inks[m.g];
    const strands = m.archive?'':series(10,(i,t)=>'<path d="'+curve((t-.46)*(mobile?72:182))+'" opacity="'+(.09+.16*Math.sin(Math.PI*t))+'" stroke-width=".75"/>');
    const path = '<g stroke="'+ink+'" fill="none">'+strands+'<path d="'+curve()+'" stroke-width="'+(mobile?1.2:1.65)+'" opacity=".86" '+(m.archive?'stroke-dasharray="3 6"':'')+'/></g>';
    return {point:[x,y],side,line:curve(),path};
  }
  return {geometry,emblem};
})();
