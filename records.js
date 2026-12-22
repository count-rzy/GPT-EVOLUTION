// All prose and identifiers come from the local, reviewed catalog.
// Search text is used for matching only and never interpolated into HTML.
function buildRecords({models,generations,sources,checked}) {
  const {t,region} = Locale;
  const englishDates = new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeZone:'UTC'});
  const date = s=>'<time datetime="'+s+'">'+t(s.split('-').reverse().join('.'),englishDates.format(new Date(s)))+'</time>';
  const external = (url,label)=>'<a class="source" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a>';
  const arrow = '<svg aria-hidden="true" class="icon"><use href="#i-up"/></svg>';
  const label = m=>m.archive?t('Архив · выпуск отложен',"Archive · release postponed"):'API · '+date(m.api);
  const glyph = m=>'<i aria-hidden="true" class="symbol '+m.family+'"></i>';
  const modelLink = (m,body,cls='')=>'<a href="'+m.hash+'" data-model="'+m.id+'" class="'+cls+'">'+body+'</a>';
  const row = (k,v)=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>';
  const tokens = n=>n.toLocaleString(region())+t(' <small>токенов</small>'," <small>tokens</small>");
  const fold = (caption,html,cls='')=>'<details class="'+cls+'"><summary>'+caption+'</summary>'+html+'</details>';
  function configurations(m) {
    if(!m.health && !m.law) return '';
    let note='';
    if(m.health) note+='<p><code>'+m.id+t('-healthcare</code><br>С ',"-healthcare</code><br>Since ")+date(m.health)+t(' в Responses API для допущенных клиентов. Веб-поиск использует специализированную базу медицинских источников. '," in the Responses API for approved customers. Web search uses a dedicated collection of medical sources. ")+external(sources.healthcare,'Healthcare')+'</p>';
    if(m.law) {
      const lawURL = m.g===1?'https://openai.com/index/astra-for-law/':m.g===3?'https://openai.com/index/astra-law-6-2/':m.announcement;
      note+='<p><code>'+m.id+t('-law</code><br>Юридическая конфигурация с ограниченным доступом. ',"-law</code><br>A restricted-access legal configuration. ")+external(lawURL,t('Упоминание OpenAI',"OpenAI reference"))+t(' от '," dated ")+date(m.law)+t('. Дата первого доступа в API не подтверждена. ',". First API access date unconfirmed. ")+external(sources.law,'Astra for Law')+'</p>';
    }
    return fold(t('Отраслевые конфигурации',"Industry configurations"),note+t('<p>Лимиты выше относятся к базовой модели. ',"<p>The limits above refer to the base model. ")+external(sources.pricing,t('Тарифы конфигураций',"Configuration pricing"))+'</p>','editions');
  }
  function publication(m) {
    const schedule = row(t('Анонс',"Announcement"),date(m.announced))+
      (m.g===0 ? row(t('Предпросмотр API',"API preview"),date(m.announced)):'')+
      row(m.g===0?t('Общий релиз API',"General API release"):t('Релиз в журнале API',"API changelog release"),date(m.api))+
      row(t('Полный мировой охват',"Full global availability"),t('Дата не подтверждена',"Date unconfirmed"));
    return fold(t('Хронология и доступ',"Timeline and access"),'<dl>'+schedule+'</dl><p>'+m.product+' '+(m.rollout||'')+'</p><p>'+
      (m.g===0?external(sources.preview,t('Предпросмотр',"Preview"))+' ':'')+
      external(m.announcement,t('Анонс',"Announcement"))+' · '+external(sources.log,t('Журнал API',"API changelog"))+' · '+external(sources.chat,'ChatGPT')+'</p>');
  }
  function api(m) {
    const [input,cached,output] = m.rates.map(v=>'$'+v.toLocaleString(region()));
    const specs = row(t('ID модели',"Model ID"),'<code>'+m.id+'</code>')+row(t('Максимальный ввод',"Max input"),tokens(m.maxInput))+
      row(t('Граница знаний',"Knowledge cutoff"),date(m.cutoff))+row(t('Интерфейсы',"Interfaces"),'Responses, Chat Completions, Batch');
    return fold(t('API, инструменты и цены',"API, tools and pricing"),'<dl>'+specs+t('</dl><p>В Responses доступны вызов функций, поиск в интернете и по файлам, управление компьютером.</p><p>',"</dl><p>Responses supports function calls, web and file search, and computer use.</p><p>")+m.note+
      ' '+external(m.reference,t('Спецификация',"Specification"))+' '+external(sources.effort,t('Режимы',"Reasoning levels"))+'</p>'+
      t('<p>Standard · USD за 1 млн текстовых токенов при вводе до 272 000 токенов включительно. На ',"<p>Standard · USD per 1 million text tokens for inputs of up to 272,000 tokens. As of ")+date(checked)+'.</p><dl>'+
      row(t('Ввод',"Input"),input)+row(t('Из кеша',"Cached input"),cached)+row(t('Вывод',"Output"),output)+t('</dl><p>Для более длинных запросов действуют другие ставки. ',"</dl><p>Different rates apply to longer inputs. ")+external(sources.pricing,t('Тарифы OpenAI',"OpenAI pricing"))+'</p>');
  }
  function nearbyModel(m) {
    const neighbors = models.filter(n=>n.family===m.family && n!==m && !n.archive);
    neighbors.sort((a,b)=>Math.abs(m.g-a.g)-Math.abs(m.g-b.g) || a.g-b.g);
    const neighbor = neighbors[0];
    if(!neighbor) return '';
    const compare = modelLink(neighbor,neighbor.name);
    let detail;
    if(m.input!==neighbor.input) {
      detail = t('Ввод: ',"Input: ")+m.input+t(' у этой модели, '," for this model, ")+neighbor.input.toLowerCase()+t(' у '," for ")+compare+'.';
    } else if(m.effort.includes('none')!==neighbor.effort.includes('none')) {
      detail = m.effort.includes('none')
        ? t('В API этой модели есть режим <code>none</code>. У ',"This model supports <code>none</code> in the API. ")+compare+t(' его нет.'," does not.")
        : t('В API этой модели нет режима <code>none</code>. У ',"This model does not support <code>none</code> in the API. ")+compare+t(' он доступен.'," does.");
    } else if(m.rates[0]!==neighbor.rates[0]) {
      const rate = n=>'$'+n.rates[0].toLocaleString(region());
      detail = t('Стандартный ввод: ',"Standard input: ")+rate(m)+t(' за 1 млн токенов у этой модели и '," per million tokens for this model and ")+rate(neighbor)+t(' у '," for ")+compare+
        t('. Для запросов до 272 000 входных токенов, на ',". For inputs up to 272,000 tokens, as of ")+date(checked)+'.';
    } else {
      detail = t('Ближайшая версия семейства: ',"Nearest version in the family: ")+compare+'.';
    }
    return '<p class="dossier-neighbor">'+detail+'</p>';
  }
  function dossier(m) {
    const g = generations[m.g];
    const origin = '#gpt-'+g.version;
    const apiCaption = m.g===0?t('Общий релиз API',"General API release"):t('Релиз в журнале API',"API changelog release");
    const release = m.archive?t('Сообщение об отсрочке · ',"Postponement announced · ")+date(m.reported):apiCaption+' · '+date(m.api);
    const heading = '<p class="kicker"><a href="'+origin+'">'+g.name+'</a><span>/</span>'+
      (m.archive?t('Архив',"Archive"):t('Техническое досье',"Technical record"))+'</p><h1 id="model-title" tabindex="-1">'+m.family+'</h1>'+
      '<p class="dossier-release">'+release+'</p><p class="role">'+m.role+'</p>'+
      (m.archive?'':nearbyModel(m));
    const spec = m.archive
      ? row(t('Статус',"Status"),t('Выпуск отложен',"Release postponed"))+row(t('Сообщение OpenAI',"OpenAI statement"),date(m.reported))+
        row(t('Анонс релиза',"Release announcement"),t('Не подтверждён',"Unconfirmed"))+row(t('API и мировой запуск',"API and global rollout"),t('Даты не подтверждены',"Dates unconfirmed"))+
        row(t('Назначение и лимиты',"Purpose and limits"),t('Не проверены',"Unverified"))+row(t('Модальности и рассуждение',"Modalities and reasoning"),t('Не проверены',"Unverified"))
      : row(t('Контекст API',"API context window"),tokens(m.context))+row(t('Максимальный ответ',"Max output"),tokens(m.maxOutput))+
        row(t('Ввод',"Input"),m.input)+row(t('Вывод',"Output"),m.output)+row(t('Рассуждение',"Reasoning"),'<span class="effort">'+m.effort.join(' · ')+'</span>');
    const nextTo = n=>modelLink(n,n.name+(n.archive?t(' · архив'," · archive"):''));
    const siblings = models.filter(n=>n.g===m.g && n!==m);
    const family = models.filter(n=>n.family===m.family && n!==m);
    return heading+'<dl class="specs">'+spec+'</dl>'+
      (m.archive?t('<p class="sources">Дата сообщения относится к решению о выпуске. Характеристики других версий Astra здесь не использованы.</p>',"<p class=\"sources\">The date refers to the postponement announcement. This record does not use specifications from other Astra versions.</p>"):
        (m.g===4?t('<p class="sources">¹ Аудио и перечисленные уровни доступны в Responses API. Видео анализируется инструментом.</p>',"<p class=\"sources\">¹ Audio and the listed reasoning levels are available in the Responses API. Video is analyzed through a tool.</p>"):'')+
        publication(m)+api(m)+configurations(m))+
      '<p class="provenance">'+external(m.reference,m.archive?t('Публикация OpenAI',"OpenAI publication"):t('OpenAI · модель',"OpenAI · model"))+
      (m.archive?'':' · '+external(sources.log,'API'))+t('<span>Проверено ',"<span>Checked ")+date(checked)+'</span></p>'+
      '<a class="return-generation" href="'+origin+t('"><svg class="icon reverse"><use href="#i-arrow"/></svg>К поколению ',"\"><svg class=\"icon reverse\"><use href=\"#i-arrow\"/></svg>Back to ")+g.name+'</a>'+
      t('<nav class="crosslinks" aria-label="Связанные модели">',"<nav class=\"crosslinks\" aria-label=\"Related models\">")+
      (siblings.length?'<div><span>'+g.name+'</span>'+siblings.map(nextTo).join('')+'</div>':'')+
      '<div><span>'+m.family+'</span>'+family.map(nextTo).join('')+'</div></nav>';
  }
  function related(i) {
    return models.filter(m=>m.g===i).map(m=>modelLink(m,glyph(m)+m.family+'<span>'+label(m)+'</span>'+arrow,'to-model')).join('');
  }
  function directory(root,earlyEntries) {
    const search = root.querySelector('input');
    const rows = [];
    const nav=root.querySelector('nav');
    root.querySelector(':scope > p').textContent=t(
      '11 поколений · ранние версии, современные модели и архив GPT-6.1 Astra',
      '11 generations · early releases, modern models and the GPT-6.1 Astra archive'
    );
    const earlyHeading=document.createElement('div');
    earlyHeading.className='index-early';
    earlyHeading.style.setProperty('--tint','#55545b');
    earlyHeading.innerHTML='<p class="kicker">'+t('Ранние GPT-5','Early GPT-5')+'</p>'+
      earlyEntries.map(m=>modelLink({...m,hash:'#'+m.id},
        '<i class="index-early-pin" aria-hidden="true"></i><b>'+m.name+'</b><span>'+m.line+'</span>'+arrow,
        'index-row index-model')).join('');
    nav.append(earlyHeading);
    rows.push({group:earlyHeading,links:[...earlyHeading.querySelectorAll('[data-model]')],list:earlyEntries,g:{title:''}});
    for(const g of generations) {
      const tint = ' style="--tint:'+Engraving.tones[g.i]+'"';
      const heading = '<a class="index-row index-epoch" href="#gpt-'+g.version+'"'+tint+'><small>0'+(g.i+1)+'</small><i></i>'+g.name+'<span>'+g.title+(g.i===3?t(' · оценка автора'," · author’s assessment"):'')+'</span>'+arrow+'</a>';
      const list = models.filter(m=>m.g===g.i);
      const entries = list.map(m=>modelLink(m,glyph(m)+'<b>'+m.name+'</b><span>'+label(m)+'</span>'+arrow,'index-row index-model')).join('');
      nav.insertAdjacentHTML('beforeend','<div'+tint+'>'+heading+entries+'</div>');
      const group = nav.lastElementChild;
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
          const terms = normalize([m.name,m.id,m.line,g.title,m.archive?t('архив отложен',"archive postponed"):'',m.health?'healthcare':'',m.law?'law':''].join(' '));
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
      if(e.key==='Enter') {
        e.preventDefault();
        root.querySelector('[data-model]:not([hidden])')?.click();
      }
    });
  }
  return {dossier,related,directory};
}
