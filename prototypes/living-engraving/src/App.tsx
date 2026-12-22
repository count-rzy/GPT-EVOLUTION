import { useEffect, useRef, useState, type CSSProperties } from 'react';

type View = 'atlas' | 'generation' | 'astra' | 'sheet';
type Camera = [number, number, number];
const eras = [
  { name: '5.6', color: '#EF414C', x: 150, y: 365, mx: 86, my: 140, note: 'IMPULSE' },
  { name: '6', color: '#F2F1ED', x: 380, y: 300, mx: 235, my: 255, note: 'STRUCTURE' },
  { name: '6.1', color: '#48D98B', x: 610, y: 355, mx: 116, my: 365, note: 'GROWTH' },
  { name: '6.2', color: '#4F8FFF', x: 845, y: 245, mx: 260, my: 475, note: 'PRECISION' },
  { name: '6.3', color: '#FFD33F', x: 1100, y: 315, mx: 128, my: 585, note: 'INTENSITY' },
];

function useMedia(query: string) {
  const [matches, set] = useState(() => matchMedia(query).matches);
  useEffect(() => { const media = matchMedia(query); const update = () => set(media.matches); media.addEventListener('change', update); update(); return () => media.removeEventListener('change', update); }, [query]);
  return matches;
}

export default function App() {
  const [view, setView] = useState<View>('atlas');
  const [pulse, setPulse] = useState(0);
  const mobile = useMedia('(max-width: 700px)');
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const [still, setStill] = useState(false);
  const noMotion = reduced || still;
  const svgGroup = useRef<SVGGElement>(null);
  const camera = useRef<Camera>([0, 0, 1]);
  const frame = useRef(0);
  const generationButton = useRef<HTMLButtonElement>(null);
  const astraButton = useRef<HTMLButtonElement>(null);
  const sheetHeading = useRef<HTMLHeadingElement>(null);
  const selected = view === 'astra' || view === 'sheet';

  // A single interruptible camera: a new target always starts at the current position.
  useEffect(() => {
    cancelAnimationFrame(frame.current);
    const target: Camera = mobile
      ? view === 'atlas' ? [0, 0, 1] : [0, -340, 1]
      : view === 'atlas' ? [0, 0, 1] : view === 'generation' ? [-660, 10, 1.4] : [-1190, 90, 1.55];
    const start = [...camera.current] as Camera;
    const time = performance.now();
    const write = (value: Camera) => { camera.current = value; svgGroup.current?.setAttribute('transform', `translate(${value[0]} ${value[1]}) scale(${value[2]})`); };
    const tick = (now: number) => {
      const progress = noMotion ? 1 : Math.min((now - time) / 680, 1);
      const ease = 1 - (1 - progress) ** 3;
      write(start.map((value, index) => value + (target[index] - value) * ease) as Camera);
      if (progress < 1) frame.current = requestAnimationFrame(tick);
      else svgGroup.current?.closest('svg')?.setAttribute('data-camera', view);
    };
    tick(time);
    return () => cancelAnimationFrame(frame.current);
  }, [view, mobile, noMotion]);

  function navigate(next: View) {
    setView(next);
    if (next === 'astra') setPulse(value => value + 1);
  }
  function closeSheet() { navigate('astra'); requestAnimationFrame(() => astraButton.current?.focus({ preventScroll: true })); }
  function returnAtlas() { navigate('atlas'); requestAnimationFrame(() => { generationButton.current?.focus({ preventScroll: true }); document.querySelector('.atlas-toolbar')?.scrollIntoView({ block: 'start', behavior: 'instant' }); }); }
  useEffect(() => { if (view === 'sheet') sheetHeading.current?.focus({ preventScroll: true }); }, [view]);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key !== 'Escape') return; if (view === 'sheet') closeSheet(); else if (view !== 'atlas') returnAtlas(); };
    window.addEventListener('keydown', escape); return () => window.removeEventListener('keydown', escape);
  }, [view]);

  const spine = mobile
    ? 'M86 104 V140 C86 198 235 197 235 255 S116 312 116 365 S260 419 260 475 S128 531 128 585 V625'
    : 'M75 365 H150 C250 365 280 300 380 300 S510 355 610 355 S745 245 845 245 S1000 315 1100 315 H1240';
  const astraPath = mobile ? 'M128 585 H203 L285 667 V700' : 'M1100 315 H1150 L1210 255 V160 L1175 125';
  const ax = mobile ? 285 : 1175, ay = mobile ? 667 : 125;

  return <div className={`app view-${view} ${noMotion ? 'still' : ''}`} data-view={view}>
    <header className="masthead"><a className="wordmark" href="#atlas" onClick={event => { event.preventDefault(); returnAtlas(); }}>GPT <span>//</span> EVOLUTION</a><span className="edition">INDEPENDENT EXHIBITION <i/> STUDY 03A</span><button className="motion-button" aria-pressed={noMotion} disabled={reduced} onClick={() => setStill(value => !value)}>{noMotion ? 'Движение выключено' : 'Остановить движение'} <span aria-hidden="true">Ⅱ</span></button></header>
    <main id="atlas">
      <div className="intro"><div><p className="eyebrow">PLATE 001 <span> / </span> THE EVOLUTIONARY TRACE</p><h1>Living<br/><em>Engraving.</em></h1></div><div className="intro-note"><span className="index-mark">[01—05]</span><p>Пять поколений.<br/>Один непрерывный след.</p><p className="muted">Независимая цифровая выставка.<br/>Контролируемый концептуальный прототип.</p></div></div>
      <div className="atlas-toolbar"><nav aria-label="Местоположение"><button onClick={returnAtlas} aria-current={view === 'atlas' ? 'location' : undefined}>Весь атлас</button><span aria-hidden="true">/</span>{view !== 'atlas' ? <button onClick={() => navigate('generation')} aria-current={view === 'generation' ? 'location' : undefined}>GPT-6.3</button> : <span>Обзор поколений</span>}{selected && <><span aria-hidden="true">/</span><button onClick={() => navigate('astra')} aria-current={view === 'astra' || view === 'sheet' ? 'location' : undefined}>Astra</button></>}</nav><span className="concept-label">КОНЦЕПТ · ИСТОРИЯ НЕ ВЕРИФИЦИРОВАНА</span></div>
      <section className="engraving" aria-label="Атлас эволюции GPT">
        <div className="plate-corner" aria-hidden="true">FIG. 01 <span>CONTINUOUS RECORD</span></div>
        <svg className="map" viewBox={mobile ? `0 0 390 ${view === 'atlas' ? 760 : 425}` : '0 0 1400 600'} aria-label="Непрерывная художественная хронология пяти поколений. Единственная подробная ветвь — концептуальная Astra поколения 6.3." role="group">
          <defs><filter id="neon" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3"/></filter></defs>
          <g ref={svgGroup}>
            <path d={spine} className="spine-echo" transform={mobile ? 'translate(9 0)' : 'translate(0 10)'}/><path d={spine} className="spine"/>
            {!mobile && <g className="traces" fill="none">
              {Array.from({ length: 10 }, (_, i) => <path key={`a${i}`} d={`M150 ${365 + i * 3} C210 ${420 + i * 6} 310 ${400 + i * 7} 380 ${300 + i * 2}`} stroke="#EF414C"/>)}
              {Array.from({ length: 8 }, (_, i) => <path key={`b${i}`} d={`M380 ${300 - i * 3} C425 ${260 - i * 7} 510 ${245 - i * 5} 580 ${284 - i * 2}`} stroke="#F2F1ED"/>)}
              {Array.from({ length: 13 }, (_, i) => <path key={`c${i}`} d={`M610 ${355 + i * 2} C640 ${430 + i * 4} 724 ${440 + i * 4} ${770 + i * 4} 394`} stroke="#48D98B"/>)}
              {Array.from({ length: 6 }, (_, i) => <path key={`d${i}`} d={`M845 ${245 - i * 3} L${875 + i * 5} ${177 - i * 8} H${985 + i * 4}`} stroke="#4F8FFF"/>)}
            </g>}
            {mobile && <g className="traces" fill="none">{Array.from({ length: 7 }, (_, i) => <g key={i}><path d={`M86 140 C${30-i*3} 160 ${25-i*2} 205 78 ${215+i*4}`} stroke="#EF414C"/><path d={`M116 365 C${40-i*3} 390 50 ${440+i*3} 150 ${435+i*4}`} stroke="#48D98B"/><path d={`M260 475 L${300+i*5} ${450-i*5} V${410-i*4}`} stroke="#4F8FFF"/></g>)}</g>}
            {eras.map((era, i) => { const x = mobile ? era.mx : era.x, y = mobile ? era.my : era.y; return <g key={era.name} className={`era era-${i} ${view !== 'atlas' && i !== 4 ? 'past-era' : ''}`} style={{ '--era': era.color } as CSSProperties}>
              <path d={`M${x} ${y - 10} V${y - 40} H${x + 38}`} className="era-leader"/><circle cx={x} cy={y} r={i === 4 ? 8 : 5} className="era-dot"/><circle cx={x} cy={y} r="13" className="era-ring"/>
              <text x={x + 18} y={y - 49} className="era-number">{era.name}</text><text x={x + 20} y={y - 29} className="era-note">{era.note}</text><text x={x - 5} y={y + 38} className="era-index">0{i + 1}</text>
              {i === 4 && <foreignObject x={x - 22} y={y - 22} width="44" height="44"><button ref={generationButton} className="node-hit" aria-label="Выбрать поколение GPT-6.3" onClick={() => navigate('generation')}/></foreignObject>}
            </g>; })}
            <g className={`astra-branch ${selected ? 'active' : ''}`}>
              {selected && <path d={astraPath} className="neon-halo" filter="url(#neon)"/>}<path d={astraPath} className="branch-line"/>
              {selected && <path key={pulse} d={astraPath} className="selection-pulse"/>}
              <path d={`M${ax} ${ay - 16} L${ax + 16} ${ay} L${ax} ${ay + 16} L${ax - 16} ${ay} Z`} className="astra-diamond"/>
              <circle cx={ax} cy={ay} r="3" className="astra-core"/>
              <text x={ax - (mobile ? 125 : 145)} y={ay - 20} className="astra-name">Astra</text><text x={ax - (mobile ? 125 : 145)} y={ay + 1} className="astra-caption">NEON INTELLIGENCE</text>
              <foreignObject x={ax - 25} y={ay - 25} width="50" height="50"><button ref={astraButton} className="node-hit" aria-label="Выбрать Astra" onClick={() => navigate('astra')}/></foreignObject>
            </g>
            {selected && <g className="annotation-lines" aria-hidden="true"><path d={`M${ax-10} ${ay+28} V${ay+70} H${ax-150}`}/><text x={ax-150} y={ay+89}>01 / CONCEPT SPECIMEN</text><path d={`M${ax+23} ${ay} H${ax+115}`}/><text x={ax+36} y={ay-10}>6.3 / ASTRA</text></g>}
          </g>
        </svg>
        <div className="scene-context" aria-live="polite"><span className="eyebrow">{view === 'atlas' ? 'A CONTINUOUS IMPRESSION' : view === 'generation' ? '05 / GENERATION FOCUS' : '05.01 / MODEL FOCUS'}</span><p>{view === 'atlas' ? 'Каждое поколение оставляет след.' : view === 'generation' ? 'GPT-6.3 — интенсивность, собранная в линию.' : 'Astra. Точность электрического контура.'}</p></div>
        {view !== 'sheet' && <div className="scene-action">{view === 'atlas' ? <button className="action" onClick={() => navigate('generation')}>Исследовать GPT-6.3 <span>↗</span></button> : view === 'generation' ? <button className="action yellow" onClick={() => navigate('astra')}>Выбрать Astra <span>↗</span></button> : <button className="action yellow" onClick={() => navigate('sheet')}>Техническое досье <span>↗</span></button>}{view !== 'atlas' && <button className="quiet-button" onClick={returnAtlas}>← Вернуться к атласу</button>}</div>}
        {view === 'sheet' && <section className="technical-sheet" aria-labelledby="sheet-title"><div className="sheet-top"><span>SPECIMEN 05.01 / TECHNICAL SHEET</span><button aria-label="Закрыть техническое досье" onClick={closeSheet}>Закрыть ×</button></div><div className="sheet-title"><h2 ref={sheetHeading} tabIndex={-1} id="sheet-title">Astra<span>GPT—6.3</span></h2><span className="sheet-seal">DEMO<br/>ONLY</span></div><p className="demo-warning">Демонстрационные значения. Не фактические характеристики модели.</p><dl><div><dt>01 <span>Дата релиза</span></dt><dd>Не проверено<small>Демонстрационная запись · дата не задана</small></dd></div><div className="major-row"><dt>02 <span>Context window</span></dt><dd>128 000 <small>токенов · макетное значение</small></dd></div><div><dt>03 <span>Maximum output</span></dt><dd>16 000 <small>токенов · макетное значение</small></dd></div><div><dt>04 <span>Modalities</span></dt><dd className="modality">Вход: текст, изображение<br/>Выход: текст<small>Демонстрационный набор модальностей</small></dd></div></dl><div className="source-note"><span>ИСТОЧНИКИ / СТАТУС ПРОВЕРКИ</span><p>Источники характеристик не подключены.<br/>Все поля — демонстрация композиции. История и связь модели с поколением не верифицированы.</p></div><button className="sheet-return" onClick={returnAtlas}>← Вернуться к общему атласу</button></section>}
      </section>
      <footer className="plate-footer"><p><span className="legend-line"/>Художественная хронология <span className="legend-trace"/>Визуальный след</p><p>Геометрия не изображает архитектуру нейросети.<br/>Расстояния не обозначают время или возможности.</p><span className="folio">001 <span>/</span> 001</span></footer>
    </main><div className="bottom-note">GPT // EVOLUTION — независимый проект. Не официальный проект OpenAI.<span>PHASE 03A · LIVING ENGRAVING</span></div>
  </div>;
}
