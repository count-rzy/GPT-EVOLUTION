// All prose and identifiers come from the local, reviewed catalog.
// Search text is used for matching only and never interpolated into HTML.
const Records = (() => {
  const {models,generations,sources,checked} = Catalog;
  const date = s=>'<time datetime="'+s+'">'+s.split('-').reverse().join('.')+'</time>';
  const external = (url,label)=>'<a class="source" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a>';
  const arrow = '<svg aria-hidden="true" class="icon"><use href="#i-up"/></svg>';
  const label = m=>m.archive?'Архив · выпуск отложен':'API · '+date(m.api);
  const glyph = m=>'<i aria-hidden="true" class="symbol '+m.family+'"></i>';
  const modelLink = (m,body,cls='')=>'<a href="'+m.hash+'" data-model="'+m.id+'" class="'+cls+'">'+body+'</a>';
  const row = (k,v)=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>';
  const tokens = n=>n.toLocaleString('ru-RU')+' <small>токенов</small>';
  const fold = (caption,html,cls='')=>'<details class="'+cls+'"><summary>'+caption+'</summary>'+html+'</details>';
  function configurations(m) {
    if(!m.health && !m.law) return '';
    let note='';
    if(m.health) note+='<p><code>'+m.id+'-healthcare</code><br>С '+date(m.health)+' в Responses API для допущенных клиентов. Веб-поиск использует специализированную базу медицинских источников. '+external(sources.healthcare,'Healthcare')+'</p>';
    if(m.law) {
      const lawURL = m.g===1?'https://openai.com/index/astra-for-law/':m.g===3?'https://openai.com/index/astra-law-6-2/':m.announcement;
      note+='<p><code>'+m.id+'-law</code><br>Юридическая конфигурация с ограниченным доступом. '+external(lawURL,'Упоминание OpenAI')+' от '+date(m.law)+'. Дата первого доступа в API не подтверждена. '+external(sources.law,'Astra for Law')+'</p>';
    }
    return fold('Отраслевые конфигурации',note+'<p>Лимиты выше относятся к базовой модели. '+external(sources.pricing,'Тарифы конфигураций')+'</p>','editions');
  }
  function publication(m) {
    const schedule = row('Анонс',date(m.announced))+
      (m.g===0 ? row('Предпросмотр API',date(m.announced)):'')+
      row(m.g===0?'Общий релиз API':'Релиз в журнале API',date(m.api))+
      row('Полный мировой охват','Дата не подтверждена');
    return fold('Хронология и доступ','<dl>'+schedule+'</dl><p>'+m.product+' '+(m.rollout||'')+'</p><p>'+
      (m.g===0?external(sources.preview,'Предпросмотр')+' ':'')+
      external(m.announcement,'Анонс')+' · '+external(sources.log,'Журнал API')+' · '+external(sources.chat,'ChatGPT')+'</p>');
  }
  function api(m) {
    const [input,cached,output] = m.rates.map(v=>'$'+v.toLocaleString('ru-RU'));
    const specs = row('ID модели','<code>'+m.id+'</code>')+row('Максимальный ввод',tokens(m.maxInput))+
      row('Граница знаний',date(m.cutoff))+row('Интерфейсы','Responses, Chat Completions, Batch');
    return fold('API, инструменты и цены','<dl>'+specs+'</dl><p>В Responses доступны вызов функций, поиск в интернете и по файлам, управление компьютером.</p><p>'+m.note+
      ' '+external(m.reference,'Спецификация')+' '+external(sources.effort,'Режимы')+'</p>'+
      '<p>Standard · USD за 1 млн текстовых токенов при вводе до 272 000 токенов включительно. На '+date(checked)+'.</p><dl>'+
      row('Ввод',input)+row('Из кеша',cached)+row('Вывод',output)+'</dl><p>Для более длинных запросов действуют другие ставки. '+external(sources.pricing,'Тарифы OpenAI')+'</p>');
  }
  function nearbyModel(m) {
    const neighbors = models.filter(n=>n.family===m.family && n!==m && !n.archive);
    neighbors.sort((a,b)=>Math.abs(m.g-a.g)-Math.abs(m.g-b.g) || a.g-b.g);
    const neighbor = neighbors[0];
    if(!neighbor) return '';
    const compare = modelLink(neighbor,neighbor.name);
    let detail;
    if(m.input!==neighbor.input) {
      detail = 'Ввод: '+m.input+' у этой модели, '+neighbor.input.toLowerCase()+' у '+compare+'.';
    } else if(m.effort.includes('none')!==neighbor.effort.includes('none')) {
      detail = m.effort.includes('none')
        ? 'В API этой модели есть режим <code>none</code>. У '+compare+' его нет.'
        : 'В API этой модели нет режима <code>none</code>. У '+compare+' он доступен.';
    } else if(m.rates[0]!==neighbor.rates[0]) {
      const rate = n=>'$'+n.rates[0].toLocaleString('ru-RU');
      detail = 'Стандартный ввод: '+rate(m)+' за 1 млн токенов у этой модели и '+rate(neighbor)+' у '+compare+
        '. Для запросов до 272 000 входных токенов, на '+date(checked)+'.';
    } else {
      detail = 'Ближайшая версия семейства: '+compare+'.';
    }
    return '<p class="dossier-neighbor">'+detail+'</p>';
  }
  function dossier(m) {
    const g = generations[m.g];
    const origin = '#gpt-'+g.version;
    const apiCaption = m.g===0?'Общий релиз API':'Релиз в журнале API';
    const release = m.archive?'Сообщение об отсрочке · '+date(m.reported):apiCaption+' · '+date(m.api);
    const heading = '<p class="kicker"><a href="'+origin+'">'+g.name+'</a><span>/</span>'+
      (m.archive?'Архив':'Техническое досье')+'</p><h1 id="model-title" tabindex="-1">'+m.family+'</h1>'+
      '<p class="dossier-release">'+release+'</p><p class="role">'+m.role+'</p>'+
      (m.archive?'':nearbyModel(m));
    const spec = m.archive
      ? row('Статус','Выпуск отложен')+row('Сообщение OpenAI',date(m.reported))+
        row('Анонс релиза','Не подтверждён')+row('API и мировой запуск','Даты не подтверждены')+
        row('Назначение и лимиты','Не проверены')+row('Модальности и рассуждение','Не проверены')
      : row('Контекст API',tokens(m.context))+row('Максимальный ответ',tokens(m.maxOutput))+
        row('Ввод',m.input)+row('Вывод',m.output)+row('Рассуждение','<span class="effort">'+m.effort.join(' · ')+'</span>');
    const nextTo = n=>modelLink(n,n.name+(n.archive?' · архив':''));
    const siblings = models.filter(n=>n.g===m.g && n!==m);
    const family = models.filter(n=>n.family===m.family && n!==m);
    return heading+'<dl class="specs">'+spec+'</dl>'+
      (m.archive?'<p class="sources">Дата сообщения относится к решению о выпуске. Характеристики других версий Astra здесь не использованы.</p>':
        (m.g===4?'<p class="sources">¹ Аудио и перечисленные уровни доступны в Responses API. Видео анализируется инструментом.</p>':'')+
        publication(m)+api(m)+configurations(m))+
      '<p class="provenance">'+external(m.reference,m.archive?'Публикация OpenAI':'OpenAI · модель')+
      (m.archive?'':' · '+external(sources.log,'API'))+'<span>Проверено '+date(checked)+'</span></p>'+
      '<a class="return-generation" href="'+origin+'"><svg class="icon reverse"><use href="#i-arrow"/></svg>К поколению '+g.name+'</a>'+
      '<nav class="crosslinks" aria-label="Связанные модели">'+
      (siblings.length?'<div><span>'+g.name+'</span>'+siblings.map(nextTo).join('')+'</div>':'')+
      '<div><span>'+m.family+'</span>'+family.map(nextTo).join('')+'</div></nav>';
  }
  function related(i) {
    return models.filter(m=>m.g===i).map(m=>modelLink(m,glyph(m)+m.family+'<span>'+label(m)+'</span>'+arrow,'to-model')).join('');
  }
  function directory(root) {
    const search = root.querySelector('input');
    const rows = [];
    for(const g of generations) {
      const tint = ' style="--tint:'+Engraving.tones[g.i]+'"';
      const heading = '<a class="index-row index-epoch" href="#gpt-'+g.version+'"'+tint+'><small>0'+(g.i+1)+'</small><i></i>'+g.name+'<span>'+g.title+(g.i===3?' · оценка автора':'')+'</span>'+arrow+'</a>';
      const list = models.filter(m=>m.g===g.i);
      const entries = list.map(m=>modelLink(m,glyph(m)+'<b>'+m.name+'</b><span>'+label(m)+'</span>'+arrow,'index-row index-model')).join('');
      root.querySelector('nav').insertAdjacentHTML('beforeend','<div'+tint+'>'+heading+entries+'</div>');
      const group = root.querySelector('nav').lastElementChild;
      const links = [...group.querySelectorAll('[data-model]')];
      rows.push({group,links,list,g});
    }
    const normalize = s=>s.toLowerCase().replace(/[,]/g,'.').replace(/[-–—‑]/g,' ').trim();
    function filter() {
      const words = normalize(search.value).split(/\s+/);
      let found=0;
      for(const {group,links,list,g} of rows) {
        links.forEach((link,i)=>{
          const m = list[i];
          const terms = normalize([m.name,m.id,g.title,m.archive?'архив отложен':'',m.health?'healthcare':'',m.law?'law':''].join(' '));
          link.hidden = !words.every(w=>terms.includes(w));
        });
        group.hidden = !links.some(a=>!a.hidden);
        if(!group.hidden) found++;
      }
      root.querySelector('.empty').hidden = !!found;
    }
    search.addEventListener('input',filter);
    search.addEventListener('keydown',e=>{
      if(e.key==='Escape' && search.value) {
        e.stopPropagation(); e.preventDefault(); search.value=''; filter();
      }
      if(e.key==='Enter') root.querySelector('[data-model]:not([hidden])')?.click();
    });
  }
  return {dossier,related,directory};
})();
