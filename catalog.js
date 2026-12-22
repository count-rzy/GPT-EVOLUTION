// Editorial snapshot. One record per base release, independent of the map geometry.
// API specifications were checked individually at /api/docs/models/<id>.md.
const Catalog = (() => {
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
    ['5.6','Импульс','Три модели вышли вместе. Luna рассчитана на большой поток запросов, Terra сочетает качество и экономичность, а Sol берёт на себя сложные рабочие задачи.'],
    ['6','Структура','Первой появилась Astra. Через несколько недель к ней присоединились Sol для программирования и работы с агентами и Luna для массовых задач.'],
    ['6.1','Ветвление','В сентябре вышла Sol, в октябре — Terra. Об истории Astra этого поколения известно из публикации OpenAI о решении отложить выпуск.'],
    ['6.2','Ленивость','Обе модели вышли в один день. Sol ориентирована на повседневную работу с кодом и агентами, Astra — на более сложный анализ и работу с документами.'],
    ['6.3','Свечение','Astra умеет разбирать звук напрямую. Для анализа видео модель может выбирать фрагменты записи и возвращаться к ним с помощью инструмента video_read.']
  ].map(([version,title,description],i)=>({version,title,description,i,name:'GPT-'+version}));

  const releases = {
    july: {
      announced:'2026-06-26', api:'2026-07-09', article:'gpt-5-6',
      product:'26 июня избранные партнёры получили предварительный доступ в API и Codex. 9 июля началось глобальное развёртывание в ChatGPT, Codex и API.'
    },
    astra: {
      api:'2026-09-03', article:'gpt-6-astra',
      product:'Сначала доступ открыли отдельным организациям. Расширение на платные тарифы ChatGPT и API шло поэтапно.'
    },
    september: {
      api:'2026-09-22', article:'introducing-gpt-6-sol-and-luna',
      product:'22 сентября началось развёртывание в ChatGPT Work и Codex.'
    },
    sol: {
      api:'2026-09-29', article:'introducing-gpt-6-1-sol',
      product:'В ChatGPT Work и Codex доступ начался с подписчиков Pro.'
    },
    terra: {
      api:'2026-10-26',
      product:'Вместе с выпуском в API началось развёртывание в ChatGPT Work и Codex на поддерживаемых тарифах.'
    },
    november: {
      api:'2026-11-17', article:'introducing-gpt-6-2-astra-sol',
      product:'В ChatGPT Work и Codex доступ на старте получили пользователи Plus, Pro, Enterprise и Edu.'
    },
    december: {
      api:'2026-12-11', article:'introducing-gpt-6-3-astra',
      product:'В ChatGPT Work и Codex доступ открывался поэтапно на поддерживаемых тарифах.'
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
      input:'Текст, изображения', output:'Текст',
      reference:docs+'models/'+id, announcement:article ? blog+article+'/' : sources.notes,
      ...extras
    });
  }

  release(0,'Luna','july','2026-02-16',optional,[.2,.02,1.2],
    'Быстрая модель для большого числа коротких запросов, когда особенно важна стоимость обработки.',
    'В линейке GPT-5.6 Luna занимает место, близкое к классу nano в предыдущих поколениях.');
  release(0,'Terra','july','2026-02-16',optional,[2,.2,12],
    'Универсальная модель для повседневных рабочих задач с балансом качества и стоимости.',
    'По назначению близка к классу mini в более ранних поколениях GPT-5.');
  release(0,'Sol','july','2026-02-16',optional,[5,.5,30],
    'Флагман GPT-5.6 для сложной профессиональной работы, разработки и многошаговых задач.',
    'Короткий идентификатор gpt-5.6 в API тоже направляет запрос к Sol.');
  release(1,'Luna','september','2026-05-18',optional,[.1,.01,.5],
    'Для потока однотипных задач с чёткими условиями. Приоритеты Luna — скорость и низкая стоимость запроса.',
    'В Chat Completions вызов функций доступен при уровне none. Для встроенных инструментов нужен Responses API.',
    {rollout:'На 8 октября OpenAI планировала расширить доступ в Chat на Free и Go.',health:'2026-12-11'});
  release(1,'Sol','september','2026-04-20',optional,[2,.2,10],
    'Для разработки и работы с агентами, которые пишут код и выполняют последовательности действий.',
    'В Chat Completions вызов функций доступен при уровне none. Для встроенных инструментов нужен Responses API.',
    {rollout:'7 октября началось глобальное развёртывание версии Sol в Chat для Plus, Pro, Business и Enterprise.'});
  release(1,'Astra','astra','2026-04-30',standard,[10,1,50],
    'Для исследований и сложной разработки, управления приложениями и подготовки документов.',
    'Глубину рассуждения можно менять от low до max. Отключение рассуждения через none не предусмотрено.',
    {health:'2026-11-24',law:'2026-09-17'});
  release(2,'Terra','terra','2026-06-01',optional,[1,.05,5],
    'Разбирает технические чертежи, сопоставляет фотографии с каталогом, работает с интерфейсами и редактирует тексты.',
    'Вызов инструментов доступен через Responses API. Уровень рассуждения по умолчанию — medium.',
    {health:'2026-12-11'});
  release(2,'Sol','sol','2026-04-30',standard,[2,.1,10],
    'Для сложных задач программирования и профессиональной работы с меньшими затратами, чем у GPT-6 Astra.',
    'В Responses API модель может поручать части задачи другим агентам в режиме Multi-agent beta. В ChatGPT и Codex стандартное окно для этой модели — 500 тыс. токенов.',
    {health:'2026-11-24'});
  // The archive key is local navigation only. No public API identifier is inferred.
  models.push({g:2,id:'archive-6.1-astra',hash:'#archive-6.1-astra',family:'Astra',name:'GPT-6.1 Astra',
    archive:true,reference:sources.risk,reported:'2026-11-18',
    role:'OpenAI сообщила, что отложила выпуск этой модели, чтобы получить больше времени на выполнение требований безопасности.'});
  release(3,'Sol','november','2026-06-01',standard,[2,.1,10],
    'Для повседневной работы с кодом и многошаговых задач с участием агентов.',
    'В Responses API доступны вызов инструментов и передача подзадач другим агентам. Значение none отклоняется.',
    {rollout:'23 ноября началось глобальное развёртывание адаптированной версии в Chat для Plus, Pro, Business и Enterprise.',health:'2026-11-24'});
  release(3,'Astra','november','2026-05-18',standard,[8,.4,40],
    'Для сложной разработки, работы с интерфейсами и редактирования документов, включая таблицы и презентации.',
    'Для вызова инструментов нужен Responses API. В режиме Multi-agent beta модель может распределять работу между агентами.',
    {health:'2026-11-24',law:'2026-11-17'});
  release(4,'Astra','december','2026-05-18',standard,[8,.4,40],
    'Для сложной разработки, визуального дизайна и исследований. Может анализировать речь и другие звуки без предварительной расшифровки.',
    'В Responses API звук доступен напрямую, видео — через инструмент video_read. В бета-режиме Persistent reasoning модель может работать до 24 часов за ход. Фиксированный уровень при этом не задают.',
    {input:'Текст, изображения, аудио¹',health:'2026-12-11',law:'2026-12-11'});
  return {models,generations,sources,checked};
})();
