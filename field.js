/* The two engravings share the same sequence of junctions. Each ribbon passes
   through its endpoints, with two hand-placed controls and two spread vectors.
   The plate is drawn on layout changes only. Text and hit targets live in HTML. */
const Engraving = (() => {
  const red = '#EF414C', white = '#F2F1ED', green = '#48D98B', blue = '#4F8FFF', gold = '#FFD33F';
  const colors = [red, white, green, blue, gold, gold, '#929da6','#928b83','#c6a08e','#83858b','#899095','#90979f'];
  // Darker thread inks on aluminium. Nodes and light sources retain the
  // generation palette, including white light for the monochrome chapter.
  const inks = ['#dc2635','#383c42','#119c58','#2564db','#e8a207','#e8a207','#505c68','#67615c','#956450','#41444b','#464e54','#4d5660'];
  const tones = ['#ad1726','#202427','#03663e','#144caa','#885400','#885400'];
  // Each change of direction is an actual generation. The gaps also hold
  // the preceding generation's model branches, so the scroll is continuous.
  const landscape = {
    w:1440,h:5400,
    points:[[432,342],[919,1325],[423,2345],[936,3355],[427,4300],[910,4960]],
    labels:[[283,0],[-251,0],[282,0],[-282,0],[282,0],[0,238]],
    river:[
      [[-180,212],0,[73,162,144,458],[15,161,35,104],-1],
      [0,1,[371,826,1186,747],[372,108,342,-115],-1],
      [1,2,[845,1735,232,1837],[340,129,277,-142],-1],
      [2,3,[465,2781,1121,2912],[364,101,351,-97],-1],
      [3,4,[752,3693,271,3988],[377,130,265,-144],-1],
      [4,5,[540,4643,902,4598],[272,-22,218,108],-1],
      [5,[1700,5240],[1176,5295,1450,5052],[68,217,58,145],-1]
    ],
    branches:[
      [[-170,380],0,[119,425,339,199],[4,121,66,79],1],
      [0,1,[875,784,1355,652],[155,130,140,44],1],
      [0,1,[66,1025,579,1208],[168,-61,35,146],1],
      [1,2,[103,1518,86,2085],[202,102,79,120],1],
      [1,2,[1215,2080,671,2085],[41,173,110,177],1],
      [2,3,[633,2552,1405,2681],[134,-75,110,212],1],
      [2,3,[-18,2991,675,3160],[193,87,49,154],1],
      [3,4,[140,3571,88,3896],[249,63,54,170],1],
      [3,4,[1286,3904,953,4300],[81,142,111,224],1],
      [4,5,[256,4901,646,4729],[105,161,76,250],1],
      [4,5,[827,4577,1178,4483],[156,23,119,155],1],
      [5,[1600,4934],[1021,4691,1369,5140],[21,100,65,150],1]
    ]
  };
  const portrait = {
    w:390,h:3900,
    points:[[119,232],[246,935],[123,1655],[246,2365],[117,3075],[228,3555]],
    labels:[[114,0],[-107,0],[111,0],[-111,0],[113,0],[0,145]],
    river:[
      [[-50,171],0,[37,162,40,266],[4,56,6,38],-1],
      [0,1,[7,599,405,517],[133,35,97,-43],-1],
      [1,2,[350,1316,-28,1257],[130,48,120,-42],-1],
      [2,3,[48,2070,390,1960],[137,62,110,-49],-1],
      [3,4,[351,2730,-21,2705],[135,36,112,-51],-1],
      [4,5,[103,3263,253,3364],[94,27,86,-34],-1],
      [5,[480,3830],[292,3807,390,3691],[69,87,15,96],-1]
    ],
    branches:[
      [[-70,247],0,[34,318,60,194],[17,53,22,31],1],
      [0,1,[247,457,381,671],[55,31,48,112],1],
      [0,1,[7,611,117,843],[59,61,61,28],1],
      [1,2,[43,1155,9,1303],[35,85,53,54],1],
      [1,2,[354,1384,268,1551],[60,48,37,51],1],
      [2,3,[326,1837,375,2113],[46,37,59,41],1],
      [2,3,[9,2126,152,2150],[57,76,38,66],1],
      [3,4,[69,2489,-3,2869],[40,57,38,33],1],
      [3,4,[357,2733,280,3041],[43,48,58,37],1],
      [4,5,[25,3458,119,3383],[34,24,54,34],1],
      [4,5,[322,3221,342,3416],[22,45,51,33],1],
      [5,[425,3541],[306,3475,368,3512],[33,61,48,35],1]
    ]
  };

  function addPrelude(plate, rise, junctions, tips, river, arms) {
    const lift = ([x,y])=>[x,y+rise];
    const translatePath = ([a,b,c,spread,twist])=>[
      Array.isArray(a)?lift(a):a,Array.isArray(b)?lift(b):b,
      [...lift(c.slice(0,2)),...lift(c.slice(2,4))],spread,twist
    ];
    plate.baseHeight=plate.h;
    plate.prelude=rise;
    plate.h+=rise;
    plate.points=plate.points.map(lift).concat(junctions);
    plate.earlyTips=tips;
    plate.branches=plate.branches.slice(1).map(translatePath).concat(arms);
    plate.river=plate.river.map(translatePath);
    // Keep the current atlas's main path indices. The three archive runs share its canvas.
    plate.river[0]=river[3];
    plate.river.push(...river.slice(0,3));
  }

  const desktopTips=[[1090,184],[202,439]];
  addPrelude(landscape,1520,[[440,270],[960,754],[389,1260]],desktopTips,[
    [[-110,70],6,[140,50,191,286],[125,76,86,85],-1],
    [6,7,[401,541,1118,442],[208,98,244,-79],-1],
    [7,8,[959,1005,217,1007],[257,108,152,-99],-1],
    [8,0,[161,1470,540,1590],[178,67,153,71],-1]
  ],[
    [6,desktopTips[0],[608,157,909,108],[70,48,61,43],1],
    [6,desktopTips[1],[366,362,215,349],[46,31,22,37],1]
  ]);
  const phoneTips=[[309,165],[67,415]];
  addPrelude(portrait,1240,[[118,276],[265,672],[123,1050]],phoneTips,[
    [[-45,137],6,[20,145,47,283],[29,27,20,37],-1],
    [6,7,[98,441,331,459],[66,49,60,38],-1],
    [7,8,[246,850,72,886],[63,51,50,43],-1],
    [8,0,[49,1192,170,1323],[50,37,45,36],-1]
  ],[
    [6,phoneTips[0],[186,191,249,145],[19,18,15,14],1],
    [6,phoneTips[1],[92,332,51,356],[16,11,12,14],1]
  ]);

  function extendArchive(plate,rise,junctions,river) {
    const lift=([x,y])=>[x,y+rise];
    const shift=([a,b,c,spread,twist])=>[
      Array.isArray(a)?lift(a):a,Array.isArray(b)?lift(b):b,
      [...lift(c.slice(0,2)),...lift(c.slice(2,4))],spread,twist
    ];
    plate.h+=rise;
    plate.prelude+=rise;
    plate.points=plate.points.map(lift).concat(junctions);
    plate.earlyTips=plate.earlyTips.map(lift);
    plate.branches=plate.branches.map(shift);
    plate.river=plate.river.map(shift);
    plate.river[7]=river[3];
    plate.river.push(...river.slice(0,3));
  }

  extendArchive(landscape,1540,[[396,263],[932,768],[432,1256]],[
    [[-100,70],9,[95,62,222,286],[125,76,86,85],-1],
    [9,10,[393,540,1052,500],[195,84,211,-89],-1],
    [10,11,[911,1052,288,1019],[188,86,177,-81],-1],
    [11,6,[136,1521,648,1539],[167,83,129,73],-1]
  ]);
  extendArchive(portrait,1260,[[119,249],[263,662],[119,1043]],[
    [[-40,125],9,[11,136,63,249],[28,30,22,36],-1],
    [9,10,[114,432,322,463],[65,48,55,43],-1],
    [10,11,[244,845,61,859],[60,45,45,44],-1],
    [11,6,[39,1258,169,1350],[54,39,43,35],-1]
  ]);

  const tau = 2 * Math.PI;
  function randomStream(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function light(ctx, x, y, width, height, color, strength) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(width,height);
    const halo = ctx.createRadialGradient(0,0,0,0,0,1);
    halo.addColorStop(0, color);
    halo.addColorStop(.18, color + '99');
    halo.addColorStop(.5, color + '38');
    halo.addColorStop(1, color + '00');
    ctx.globalAlpha = strength;
    ctx.fillStyle = halo;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }

  function ring(ctx,x,y,r,color,width,alpha) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.stroke();
  }

  // Threads with a common phase read as a woven surface. A few threads
  // separate outside its envelope, forming the finer, engraved contours.
  function ribbon(ctx, layout, path, secondary, index) {
    const [start,end,control,spread,sign] = path;
    const a = layout.points[start] || start;
    const b = layout.points[end] || end;
    const from = inks[start] || inks[end], to = inks[end] || from;
    const rand = randomStream(index*7151 + (secondary ? 97 : 477));
    const small = layout === portrait;
    const gradient = ctx.createLinearGradient(...a,...b);
    gradient.addColorStop(.32, from);
    gradient.addColorStop(.72, to);
    ctx.strokeStyle = gradient;
    const n = secondary ? 18 : (small ? 84 : 138);
    const amplitude = secondary ? .86 : 1;
    function curve(u,v) {
      const [ax,ay,bx,by] = control;
      const [sx,sy,tx,ty] = spread;
      return [ax+u*sx, ay+u*sy, bx+v*tx, by+v*ty];
    }
    function draw(c,width,alpha) {
      ctx.lineWidth = width;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.bezierCurveTo(...c,...b);
      ctx.stroke();
    }

    for(let i=0; i<n; ++i) {
      const t = (i/(n-1) - .5) * 2;
      const f = Math.sin(1.6*t + index*.62);
      const u = t * amplitude + (rand()-.5)*.13;
      const v = (t*sign + .55*Math.sin(3*t + index*1.3)) * amplitude + (rand()-.5)*.11;
      const c = curve(u,v);
      const energy = (.28+.72*rand()) * (.72+.28*f);
      draw(c, .48 + rand()*.66, (secondary ? .27 : .44) * energy);
      if(!secondary && i%4===0) draw(c,3+rand()*7,energy*.038);
    }
    for(let i=0; i<(secondary ? 0 : 12); i++) {
      const u = (rand()-.5) * 3.1;
      const c = curve(u,(rand()-.5)*2.7);
      draw(c, .32+rand()*.51, (secondary ? .15 : .32) * (.45 + rand()*.55));
    }
    if(!secondary) {
      for(let i=0; i<6; ++i) {
        const k = (rand()-.5)*1.3;
        draw(curve(k, k*sign + .18), .65+rand()*.64, .35+rand()*.47);
      }
    }
  }

  function astra(ctx,x,y,r,open) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(r/100,r/100);
    ctx.globalCompositeOperation = 'source-over';
    const bevel = ctx.createLinearGradient(-55,-96,61,97);
    ['#999fa2','#fff','#acb1b6','#f6f6f6','#959a9f','#fff','#9b9ea0'].forEach((c,i)=>bevel.addColorStop(i/6,c));
    ctx.shadowColor='#22293355';
    ctx.shadowOffsetY=r*.05;
    ctx.shadowBlur=r*.13;
    ctx.fillStyle=bevel;
    ctx.beginPath();ctx.arc(0,0,109,0,tau);ctx.fill();
    ctx.shadowColor='transparent';
    ring(ctx,0,0,109,'#787e86',.65,.65);
    ring(ctx,0,0,107,'#ffffff',.85,.91);
    ctx.fillStyle='#272720';
    ctx.globalAlpha=1;
    ctx.beginPath();ctx.arc(0,0,102,0,tau);ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    light(ctx,0,0,129,129,'#FFB100',.16);
    light(ctx,0,0,98,98,'#FFC400',.37);
    // The four quarters begin as one circular filament. As the gold
    // junction approaches, their handles fold in to form the Astra outline.
    for(let q=0; q<4; q++) {
      for(let i=0; i<34; i++) {
        const t = i/33;
        const base=45+9*t;
        const radius=base+(71-31*t-base)*open;
        const tangent=base*.552285;
        ctx.beginPath();
        ctx.moveTo(0,-radius);
        ctx.bezierCurveTo(tangent+(4+36*t-tangent)*open,-base+(base-31)*open,
          base+(29-base)*open,-tangent+(tangent-9-33*t)*open,radius,0);
        ctx.lineWidth = i%11===0 ? 1.3 : .58;
        ctx.globalAlpha = i%11===0 ? .96 : .32;
        ctx.strokeStyle = i%11===0 ? '#FFE775' : gold;
        ctx.stroke();
      }
      ctx.rotate(tau/4);
    }
    light(ctx,0,0,83,2,'#FFD336',.62*open);
    light(ctx,0,0,47,47,'#FFA800',.26+.35*open);
    light(ctx,0,0,16,16,'#FFF693',.92);
    ctx.restore();
  }

  // The gold model can now fade with other branches while the map stays put.
  function aperture(canvas,diameter,ratio) {
    const pixels = Math.min(1200,Math.max(640,Math.ceil(diameter*ratio)));
    canvas.width=canvas.height=pixels;
    canvas.dataset.step='';
    iris(canvas,1);
    canvas.style.width=canvas.style.height=diameter+'px';
  }
  function iris(canvas,open) {
    const step=Math.round(open*80);
    if(canvas.dataset.step===String(step)) return;
    canvas.dataset.step=step;
    const ctx=canvas.getContext('2d'), pixels=canvas.width;
    ctx.clearRect(0,0,pixels,pixels);
    astra(ctx,pixels/2,pixels/2,pixels/2.6,step/80);
  }

  function render(canvas,layout,width,height,quality) {
    const compact = layout===portrait;
    const ratio = Math.min(quality, 5120/width, 12288/height, Math.sqrt(13500000/(width*height)));
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    const ctx = canvas.getContext('2d');
    const sx = width/layout.w, sy = height/layout.h;
    const unit = Math.min(sx,sy);
    ctx.scale(ratio,ratio);
    ctx.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.scale(sx,sy);
    layout.points.forEach(([x,y],i) => {
      light(ctx,x,y,compact ? 152 : 385,compact ? 210 : 385,inks[i],i===1 ? .065 : .115);
    });
    layout.branches.forEach((p,i)=>ribbon(ctx,layout,p,true,i));
    layout.river.forEach((p,i)=>ribbon(ctx,layout,p,false,i));
    ctx.restore();
    layout.points.forEach(([left,top],i)=>{
      const x=left*sx, y=top*sy, c=colors[i];
      if(i===5) {
        const plate = document.querySelector('#aperture');
        plate.style.left = x+'px';
        plate.style.top = y+'px';
        aperture(plate,unit*(compact?93:171)*2.6,ratio);
        return;
      }
      const r = (compact ? 19 : 30)*unit;
      light(ctx,x,y,r*4.8,r*4.8,c,.46);
      light(ctx,x,y,r*2.3,r*2.3,c,.72);
      light(ctx,x,y,r*5,1.4*unit,'#ffffff',.94);

    });
  }
  return { landscape, portrait, colors, inks, tones, render, iris };
})();
