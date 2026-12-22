function buildEarlyArchive() {
  const {t,region}=Locale;
  const chart=document.querySelector('#early-nodes');
  const dialog=document.querySelector('#early-record');
  const source='https://openai.com/index/';
  const spec='https://developers.openai.com/api/docs/models/';
  const early=t('Ранние GPT-5','Early GPT-5');
  const entries=[
    {id:'gpt-5',name:'GPT-5',short:'GPT-5',point:9,
      line:t('Единая система','Unified system'),announced:'2025-08-07',api:'2025-08-07',
      detail:t('В ChatGPT система выбирала между быстрым ответом и более длительным рассуждением. Параметры ниже относятся к модели gpt-5 в API.',
        'In ChatGPT, the system routed requests between fast answers and longer reasoning. The specifications below refer to gpt-5 in the API.'),
      article:'introducing-gpt-5/',apiArticle:'introducing-gpt-5-for-developers/',model:'gpt-5',context:400000,output:128000,effort:'minimal · low · medium · high'},
    {id:'gpt-5.1',name:'GPT-5.1',short:'GPT-5.1',point:10,
      line:t('Адаптивное рассуждение','Adaptive reasoning'),announced:'2025-11-12',api:'2025-11-13',
      detail:t('Обновление GPT-5 улучшило разговорный тон в ChatGPT. Модель в API адаптирует время рассуждения под сложность задачи.',
        'The GPT-5 update improved conversational tone in ChatGPT. The API model adapts its reasoning time to the difficulty of the task.'),
      article:'gpt-5-1/',apiArticle:'gpt-5-1-for-developers/',model:'gpt-5.1',context:400000,output:128000,effort:'none · low · medium · high'},
    {id:'gpt-5.2',name:'GPT-5.2',short:'GPT-5.2',point:11,
      line:t('Длинные документы','Long documents'),announced:'2025-12-11',api:'2025-12-11',
      detail:t('Семейство для профессиональной работы с длинным контекстом, электронными таблицами, презентациями и кодом.',
        'A model family for professional work with long context, spreadsheets, presentations and code.'),
      article:'introducing-gpt-5-2/',model:'gpt-5.2',context:400000,output:128000},
    {id:'gpt-5.3',name:'GPT-5.3',short:'GPT-5.3',point:6,
      line:t('Две специализации','Two specializations'),
      detail:t('Instant предназначена для повседневных диалогов. Codex — для разработки и задач с агентами. У версий отдельные даты и спецификации.',
        'Instant serves everyday conversations. Codex is designed for software development and agent workflows. They have separate release dates and specifications.')},
    {id:'gpt-5.3-instant',name:'GPT-5.3 Instant',short:'Instant',tip:0,
      line:t('Диалог','Conversation'),announced:'2026-03-03',api:'2026-03-03',
      detail:t('Версия для повседневных разговоров в ChatGPT, с упором на тон, уместность ответов и работу с поиском.',
        'A model for everyday ChatGPT conversations, with an emphasis on tone, relevance and web-assisted answers.'),
      article:'gpt-5-3-instant/',model:'gpt-5.3-chat-latest',context:128000,output:16384},
    {id:'gpt-5.3-codex',name:'GPT-5.3-Codex',short:'Codex',tip:1,
      line:t('Разработка','Coding'),announced:'2026-02-05',
      detail:t('Модель для агентного программирования и продолжительных задач с инструментами. На момент анонса доступ открыли в Codex.',
        'A model for agentic coding and long-running work with tools. At announcement, access opened in Codex.'),
      article:'introducing-gpt-5-3-codex/',model:'gpt-5.3-codex',context:400000,output:128000,effort:'low · medium · high · xhigh'},
    {id:'gpt-5.4',name:'GPT-5.4',short:'GPT-5.4',point:7,
      line:t('Профессиональные задачи','Professional work'),announced:'2026-03-05',api:'2026-03-05',
      detail:t('Универсальная модель для профессиональных задач, объединяющая работу с кодом, документами и инструментами.',
        'A model for professional work spanning coding, documents and tool use.'),
      article:'introducing-gpt-5-4/',model:'gpt-5.4',context:1050000,output:128000,effort:'none · low · medium · high · xhigh'},
    {id:'gpt-5.5',name:'GPT-5.5',short:'GPT-5.5',point:8,
      line:t('Работа с инструментами','Tool-assisted work'),announced:'2026-04-23',api:'2026-04-24',
      detail:t('Модель для многошаговой работы с кодом, документами и инструментами. Доступ в API появился на следующий день после анонса.',
        'A model for multi-step work across code, documents and tools. API access began the day after the announcement.'),
      article:'introducing-gpt-5-5/',model:'gpt-5.5',context:1050000,output:128000}
  ];
  const localeDate=new Intl.DateTimeFormat(region(),{dateStyle:'medium',timeZone:'UTC'});
  const date=s=>'<time datetime="'+s+'">'+localeDate.format(new Date(s))+'</time>';
  const href=m=>'#'+m.id;
  const link=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
  const row=(label,value)=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>';
  const find=hash=>entries.find(m=>href(m)===hash);
  const point=(m,layout)=>m.tip===undefined?layout.points[m.point]:layout.earlyTips[m.tip];

  chart.setAttribute('aria-label',early);
  dialog.querySelector('button').setAttribute('aria-label',t('Закрыть','Close'));
  const entryLink=document.querySelector('.early-entry');
  entryLink.textContent='↑ '+early;
  chart.innerHTML=entries.map(m=>'<a class="early-marker '+(m.tip===undefined?'early-generation':m.tip===0?'early-branch early-instant':'early-branch early-codex')+
    '" href="'+href(m)+'" aria-label="'+m.name+'"><i aria-hidden="true"></i><span><strong>'+
    m.short+'</strong><small>'+m.line+'</small></span></a>').join('');

  function place(layout) {
    entries.forEach((m,i)=>{
      const [x,y]=point(m,layout);
      const el=chart.children[i];
      el.style.left=x/layout.w*100+'%';
      el.style.top=y/layout.h*100+'%';
      el.classList.toggle('early-left',x>layout.w*.59);
    });
  }

  function show(m) {
    const stats=m.model?'<dl>'+
      row(t('Анонс','Announcement'),date(m.announced))+
      row(t('Первый доступ в API','First API access'),m.api?date(m.api):t('Дата не указана в анонсе','Date not stated in the announcement'))+
      row(t('Модель в API','API model'),'<code>'+m.model+'</code>')+
      row(t('Окно контекста','Context window'),m.context.toLocaleString(region()))+
      row(t('Максимальный вывод','Max output'),m.output.toLocaleString(region()))+
      row(t('Ввод / вывод','Input / output'),t('Текст и изображения / текст','Text and images / text'))+
      (m.effort?row(t('Рассуждение','Reasoning effort'),m.effort):'')+'</dl>':'';
    const navigation=m.model
      ? (m.tip===undefined?'':'<a href="#gpt-5.3">GPT-5.3 ↑</a>')
      : entries.filter(e=>e.tip!==undefined).map(e=>'<a href="'+href(e)+'">'+e.short+' →</a>').join('');
    dialog.querySelector('article').innerHTML='<p class="kicker">'+early+'</p><h2 id="early-title">'+m.name+
      '</h2><p class="early-role">'+m.detail+'</p>'+stats+
      (m.model?'<div class="early-sources">'+link(source+m.article,t('Анонс OpenAI','OpenAI announcement'))+
        (m.apiArticle?link(source+m.apiArticle,t('Релиз API','API release')):'')+
        link(spec+m.model,t('Спецификация API','API specification'))+'</div>':'')+
      (navigation?'<nav class="early-sources">'+navigation+'</nav>':'');
    if(!dialog.open) dialog.showModal();
  }
  return {dialog,find,place,show,point,entries};
}
