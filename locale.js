const Locale = (() => {
  const storageKey = 'gpt-evolution:language';
  const requested = new URLSearchParams(location.search).get('lang');
  let language = 'ru';
  try { if(localStorage.getItem(storageKey)==='en') language='en'; } catch { /* storage may be disabled */ }
  if(requested==='en' || requested==='ru') language=requested;

  const staticText = new Map(Object.entries({
    'Карта эволюции':'Evolution map',
    'Карта пяти поколений GPT. Модели Luna, Terra, Sol и Astra, технические досье, история выпуска и источники OpenAI.':'An atlas of five GPT generations, with technical records, release history and OpenAI sources for Luna, Terra, Sol and Astra.',
    'GPT Evolution — на карту':'GPT Evolution — back to the map',
    'Разделы':'Sections',
    'Карта':'Map',
    'Индекс':'Index',
    'О проекте':'About',
    'На весь экран':'Full screen',
    'Интерактивная карта поколений':'Interactive map of GPT generations',
    'эволюции':'map',
    'Интерактивный атлас поколений GPT':'An interactive atlas of GPT generations',
    'Вся карта':'Back to the map',
    'Переход к поколению на карте':'Jump to a generation on the map',
    'Поколение':'Generation',
    'Модель':'Model',
    'Архив':'Archive',
    'Выберите узел на карте':'Choose a node on the map',
    'Масштаб карты':'Map zoom',
    'Уменьшить':'Zoom out',
    'Увеличить':'Zoom in',
    'Сбросить масштаб':'Reset zoom',
    'Модели поколения':'Models in this generation',
    'Соседние поколения':'Neighboring generations',
    'Пять поколений · 11 выпущенных моделей · 1 архивная запись':'Five generations · 11 released models · 1 archive record',
    'Поиск по индексу':'Search the index',
    'Модель, поколение или ID в API':'Model, generation or API ID',
    'Совпадений нет. Попробуйте название семейства или номер поколения.':'No matches. Try a family name or a generation number.',
    'Все узлы карты':'All map nodes',
    'Включите JavaScript, чтобы открыть интерактивную карту.':'Enable JavaScript to open the interactive map.',
    'Независимый проект':'Independent project',
    'Атлас моделей GPT':'GPT model atlas',
    'Закрыть':'Close',
    'Независимая интерактивная выставка о пяти поколениях GPT. Проект не связан с OpenAI.':'An independent interactive exhibition about five GPT generations. The project is unaffiliated with OpenAI.',
    'Цвет отмечает поколение. Линии связывают пять узлов в последовательность, которую выбрали авторы выставки. Их длина и плотность не измеряют время или возможности моделей.':'Color marks each generation. The lines connect five nodes in the order chosen for the exhibition. Their length and density do not measure time or model capabilities.',
    'Ответвления обозначают модели поколения. У Luna мягкий ореол, у Terra гранёное ядро, у Sol лучи, у Astra электрический контур. Разомкнутая ветвь GPT-6.1 Astra ведёт в архив.':'Branches represent models within each generation. Luna has a soft halo, Terra a faceted core, Sol radiating light, and Astra an electric outline. The broken GPT-6.1 Astra branch leads to the archive.',
    'Даты и параметры сверены с публикациями OpenAI. Лимиты относятся к API. «Ленивость» у GPT-6.2 — личная оценка автора выставки.':'Dates and specifications were checked against OpenAI publications. Limits refer to the API. “Laziness” for GPT-6.2 is the exhibition author’s opinion.',
    'Прокручивайте карту вниз или переходите к поколению по шкале. Выберите узел на карте или откройте его через индекс. Увеличенную карту можно перемещать пальцем, мышью или стрелками. Esc возвращает к месту на карте.':'Scroll down or use the scale to jump to a generation. Select a node on the map or open it from the index. Pan the zoomed map with touch, the mouse or arrow keys. Press Esc to return to your place on the map.',
    'Язык интерфейса':'Interface language',
    'Подготовка атласа':'Preparing the atlas',
    'Открыть атлас':'Open the atlas',
    'Независимый атлас моделей GPT':'An independent atlas of GPT models'
  }));
  const savedText = [];
  const savedAttributes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const mapTitle = document.querySelector('.intro h1');
  const remember = (node,en) => {
    const original=node.data;
    const translated=original.replace(original.trim(),en);
    savedText.push([node,original,translated]);
  };
  while(walker.nextNode()) {
    const node=walker.currentNode;
    const en=node.parentElement===mapTitle?'Evolution':staticText.get(node.data.trim());
    if(en) remember(node,en);
  }
  for(const element of document.querySelectorAll('[aria-label],[title],[placeholder],meta[name="description"]')) {
    for(const attribute of ['aria-label','title','placeholder','content']) {
      const original=element.getAttribute(attribute);
      const en=staticText.get(original);
      if(en) savedAttributes.push([element,attribute,original,en]);
    }
  }
  const controls=[...document.querySelectorAll('[data-locale]')];
  function render() {
    document.documentElement.lang=language;
    for(const [node,ru,en] of savedText) node.data=t(ru,en);
    for(const [node,attribute,ru,en] of savedAttributes) node.setAttribute(attribute,t(ru,en));
    for(const button of controls) button.setAttribute('aria-pressed',String(button.dataset.locale===language));
    document.title='GPT // EVOLUTION — '+t('Карта эволюции','Evolution map');
  }
  function set(next) {
    if(next===language) return;
    language=next;
    try { localStorage.setItem(storageKey,next); } catch { /* use this page’s selection */ }
    render();
  }
  function t(ru,en) { return language==='en'?en:ru; }
  function region() { return t('ru-RU','en-US'); }
  for(const button of controls) {
    button.addEventListener('click',()=>{
      const next=button.dataset.locale;
      if(next===language) return;
      if(button.closest('#opening')) {
        set(next);
        if(requested) {
          const url=new URL(location.href);
          url.searchParams.set('lang',next);
          try { history.replaceState(history.state,'',url); } catch { /* file URLs may restrict query changes */ }
        }
      } else {
        try { localStorage.setItem(storageKey,next); } catch { /* URL carries the preference */ }
        const url=new URL(location.href);
        url.searchParams.delete('intro');
        url.searchParams.set('lang',next);
        if(!url.hash) url.hash='map';
        location.replace(url);
      }
    });
  }
  render();
  return {t,region};
})();
