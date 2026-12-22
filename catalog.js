// Editorial snapshot. One record per base release, independent of the map geometry.
// API specifications were checked individually at /api/docs/models/<id>.md.
function buildCatalog() {
  const {t} = Locale;
  const checked = '2026-12-22';
  const docs = 'https://developers.openai.com/api/docs/';
  const blog = 'https://openai.com/index/';
  const help = 'https://help.openai.com/en/articles/';
  const sources = {
    log: docs+'changelog',
    chat: help+'6825453-chatgpt-release-notes',
    notes: help+'9624314-model-release-notes',
    risk: blog+'managing-frontier-ai-risk/',
    preview: blog+'previewing-gpt-5-6-sol/',
    effort: docs+'guides/deployment-checklist',
    pricing: docs+'pricing',
    healthcare: help+'20001656-healthcare-model-configurations-in-the-openai-api',
    law: help+'20001528-astra-for-law',
    catalog: docs+'models/all'
  };
  const generations = [
    ['5.6',t('Импульс',"Impulse"),t('Три модели вышли вместе. Luna рассчитана на большой поток запросов, Terra сочетает качество и экономичность, а Sol берёт на себя сложные рабочие задачи.',"Three models launched together. Luna handles high request volumes, Terra balances quality and cost, and Sol takes on complex professional work.")],
    ['6',t('Структура',"Structure"),t('Первой появилась Astra. Через несколько недель к ней присоединились Sol для программирования и работы с агентами и Luna для массовых задач.',"Astra arrived first. Sol followed for coding and agent workflows, alongside Luna for high-volume tasks.")],
    ['6.1',t('Ветвление',"Branching"),t('В сентябре вышла Sol, в октябре — Terra. Об истории Astra этого поколения известно из публикации OpenAI о решении отложить выпуск.',"Sol arrived in September and Terra in October. OpenAI documented its decision to postpone this generation’s Astra.")],
    ['6.2',t('Ленивость',"Laziness"),t('Обе модели вышли в один день. Sol ориентирована на повседневную работу с кодом и агентами, Astra — на более сложный анализ и работу с документами.',"Both models arrived on the same day. Sol targets everyday coding and agent workflows, while Astra handles more complex analysis and document work.")],
    ['6.3',t('Свечение',"Radiance"),t('Astra умеет разбирать звук напрямую. Для анализа видео модель может выбирать фрагменты записи и возвращаться к ним с помощью инструмента video_read.',"Astra can process audio directly. For video analysis, it can select segments and revisit them using the video_read tool.")]
  ].map(([version,title,description],i)=>({version,title,description,i,name:'GPT-'+version}));

  const releases = {
    july: {
      announced:'2026-06-26', api:'2026-07-09', article:'gpt-5-6',
      product:t('26 июня избранные партнёры получили предварительный доступ в API и Codex. 9 июля началось глобальное развёртывание в ChatGPT, Codex и API.',"Selected partners received an API and Codex preview on June 26. Global rollout across ChatGPT, Codex and the API began on July 9.")
    },
    astra: {
      api:'2026-09-03', article:'gpt-6-astra',
      product:t('Сначала доступ открыли отдельным организациям. Расширение на платные тарифы ChatGPT и API шло поэтапно.',"Access opened to selected organizations first, then expanded in stages to paid ChatGPT plans and the API.")
    },
    september: {
      api:'2026-09-22', article:'introducing-gpt-6-sol-and-luna',
      product:t('22 сентября началось развёртывание в ChatGPT Work и Codex.',"Rollout in ChatGPT Work and Codex started on September 22.")
    },
    sol: {
      api:'2026-09-29', article:'introducing-gpt-6-1-sol',
      product:t('В ChatGPT Work и Codex доступ начался с подписчиков Pro.',"Pro subscribers received access first in ChatGPT Work and Codex.")
    },
    terra: {
      api:'2026-10-26',
      product:t('Вместе с выпуском в API началось развёртывание в ChatGPT Work и Codex на поддерживаемых тарифах.',"Rollout to supported plans in ChatGPT Work and Codex began alongside the API release.")
    },
    november: {
      api:'2026-11-17', article:'introducing-gpt-6-2-astra-sol',
      product:t('В ChatGPT Work и Codex доступ на старте получили пользователи Plus, Pro, Enterprise и Edu.',"ChatGPT Work and Codex access began with Plus, Pro, Enterprise and Edu.")
    },
    december: {
      api:'2026-12-11', article:'introducing-gpt-6-3-astra',
      product:t('В ChatGPT Work и Codex доступ открывался поэтапно на поддерживаемых тарифах.',"Access rolled out in stages to supported plans in ChatGPT Work and Codex.")
    }
  };
  const standard = ['low','medium','high','xhigh','max'];
  const optional = ['none',...standard];
  const models = [];
  function release(g,family,event,cutoff,effort,rates,role,note,extras={}) {
    const generation = generations[g];
    const id = 'gpt-'+generation.version+'-'+family.toLowerCase();
    const {api,announced=api,article,product} = releases[event];
    models.push({
      id, family, g, name:generation.name+' '+family, hash:g===4 ? '#astra' : '#'+id,
      api, announced, product, role, note, cutoff, effort, rates,
      context:1050000, maxInput:922000, maxOutput:128000,
      input:t('Текст, изображения',"Text, images"), output:t('Текст',"Text"),
      reference:docs+'models/'+id, announcement:article ? blog+article+'/' : sources.notes,
      ...extras
    });
  }

  release(0,'Luna','july','2026-02-16',optional,[.2,.02,1.2],
    t('Быстрая модель для большого числа коротких запросов, когда особенно важна стоимость обработки.',"A fast model for high volumes of short requests where processing cost matters."),
    t('В линейке GPT-5.6 Luna занимает место, близкое к классу nano в предыдущих поколениях.',"GPT-5.6 Luna fills a role similar to nano models in earlier generations."));
  release(0,'Terra','july','2026-02-16',optional,[2,.2,12],
    t('Универсальная модель для повседневных рабочих задач с балансом качества и стоимости.',"A general-purpose model for everyday work that balances quality and cost."),
    t('По назначению близка к классу mini в более ранних поколениях GPT-5.',"Its role is similar to mini models in earlier GPT-5 generations."));
  release(0,'Sol','july','2026-02-16',optional,[5,.5,30],
    t('Флагман GPT-5.6 для сложной профессиональной работы, разработки и многошаговых задач.',"The GPT-5.6 flagship for complex professional work, software development and multi-step tasks."),
    t('Короткий идентификатор gpt-5.6 в API тоже направляет запрос к Sol.',"The short API identifier gpt-5.6 also routes to Sol."));
  release(1,'Luna','september','2026-05-18',optional,[.1,.01,.5],
    t('Для потока однотипных задач с чёткими условиями. Приоритеты Luna — скорость и низкая стоимость запроса.',"Built for repeated tasks with clear requirements. Luna prioritizes speed and low cost per request."),
    t('В Chat Completions вызов функций доступен при уровне none. Для встроенных инструментов нужен Responses API.',"In Chat Completions, function calling is available at the none reasoning level. Built-in tools require the Responses API."),
    {rollout:t('На 8 октября OpenAI планировала расширить доступ в Chat на Free и Go.',"As of October 8, OpenAI planned to expand Chat access to Free and Go."),health:'2026-12-11'});
  release(1,'Sol','september','2026-04-20',optional,[2,.2,10],
    t('Для разработки и работы с агентами, которые пишут код и выполняют последовательности действий.',"For software development and agents that write code and perform sequences of actions."),
    t('В Chat Completions вызов функций доступен при уровне none. Для встроенных инструментов нужен Responses API.',"In Chat Completions, function calling is available at the none reasoning level. Built-in tools require the Responses API."),
    {rollout:t('7 октября началось глобальное развёртывание версии Sol в Chat для Plus, Pro, Business и Enterprise.',"Global rollout of Sol in Chat began on October 7 for Plus, Pro, Business and Enterprise.")});
  release(1,'Astra','astra','2026-04-30',standard,[10,1,50],
    t('Для исследований и сложной разработки, управления приложениями и подготовки документов.',"For research, complex development, operating applications and preparing documents."),
    t('Глубину рассуждения можно менять от low до max. Отключение рассуждения через none не предусмотрено.',"Reasoning effort ranges from low to max. The none setting is unavailable."),
    {health:'2026-11-24',law:'2026-09-17'});
  release(2,'Terra','terra','2026-06-01',optional,[1,.05,5],
    t('Разбирает технические чертежи, сопоставляет фотографии с каталогом, работает с интерфейсами и редактирует тексты.',"Interprets technical drawings, matches photos to catalogs, works with interfaces and edits text."),
    t('Вызов инструментов доступен через Responses API. Уровень рассуждения по умолчанию — medium.',"Tool calls are available through the Responses API. The default reasoning level is medium."),
    {health:'2026-12-11'});
  release(2,'Sol','sol','2026-04-30',standard,[2,.1,10],
    t('Для сложных задач программирования и профессиональной работы с меньшими затратами, чем у GPT-6 Astra.',"For complex programming and professional work at a lower cost than GPT-6 Astra."),
    t('В Responses API модель может поручать части задачи другим агентам в режиме Multi-agent beta. В ChatGPT и Codex стандартное окно для этой модели — 500 тыс. токенов.',"In the Responses API, the Multi-agent beta can delegate parts of a task to other agents. The standard context window in ChatGPT and Codex is 500,000 tokens."),
    {health:'2026-11-24'});
  // The archive key is local navigation only. No public API identifier is inferred.
  models.push({g:2,id:'archive-6.1-astra',hash:'#archive-6.1-astra',family:'Astra',name:'GPT-6.1 Astra',
    archive:true,reference:sources.risk,reported:'2026-11-18',
    role:t('OpenAI сообщила, что отложила выпуск этой модели, чтобы получить больше времени на выполнение требований безопасности.',"OpenAI announced that it postponed the release to allow more time to meet safety requirements.")});
  release(3,'Sol','november','2026-06-01',standard,[2,.1,10],
    t('Для повседневной работы с кодом и многошаговых задач с участием агентов.',"For everyday coding and multi-step work with agents."),
    t('В Responses API доступны вызов инструментов и передача подзадач другим агентам. Значение none отклоняется.',"The Responses API supports tool calls and delegation to other agents. The none setting is rejected."),
    {rollout:t('23 ноября началось глобальное развёртывание адаптированной версии в Chat для Plus, Pro, Business и Enterprise.',"Global rollout of an adapted version started in Chat on November 23 for Plus, Pro, Business and Enterprise."),health:'2026-11-24'});
  release(3,'Astra','november','2026-05-18',standard,[8,.4,40],
    t('Для сложной разработки, работы с интерфейсами и редактирования документов, включая таблицы и презентации.',"For complex development, interface work and editing documents, including spreadsheets and presentations."),
    t('Для вызова инструментов нужен Responses API. В режиме Multi-agent beta модель может распределять работу между агентами.',"Tool calls require the Responses API. The Multi-agent beta can distribute work among agents."),
    {health:'2026-11-24',law:'2026-11-17'});
  release(4,'Astra','december','2026-05-18',standard,[8,.4,40],
    t('Для сложной разработки, визуального дизайна и исследований. Может анализировать речь и другие звуки без предварительной расшифровки.',"For complex development, visual design and research. It can analyze speech and other sounds without prior transcription."),
    t('В Responses API звук доступен напрямую, видео — через инструмент video_read. В бета-режиме Persistent reasoning модель может работать до 24 часов за ход. Фиксированный уровень при этом не задают.',"The Responses API supports audio directly and video through video_read. In the Persistent reasoning beta, the model can work for up to 24 hours per turn, without a fixed reasoning level."),
    {input:t('Текст, изображения, аудио¹',"Text, images, audio¹"),health:'2026-12-11',law:'2026-12-11'});
  return {models,generations,sources,checked};
}
