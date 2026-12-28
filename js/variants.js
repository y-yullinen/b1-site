/* Б1 — боковой переключатель вариантов блоков.
   Чтобы добавить блок или вариант, достаточно дописать запись в BLOCKS. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const hero = $('#hero'), so = $('#so'), projects = $('#projects'), body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* section — к какому блоку прокручивать; options — подписи; get/set — номер текущего варианта;
     desktopOnly — в мобильной версии варианты не отличаются, строка скрыта */
  const BLOCKS = [
    {
      name: 'Первый экран: фото', section: hero, options: ['1', '2', '3', '4'],
      hints: ['Женщина', 'Мужчина', 'Двое у стола', 'Женщина, другой ракурс'],
      get: () => +hero.dataset.hv || 0,
      set: i => { hero.dataset.hv = String(i); },
    },
    {
      name: 'Услуги и отрасли', section: so, options: ['Лента', 'Все 12 сразу'],
      get: () => +so.classList.contains('is-grid'),
      set: i => {
        // вид «все 12» есть только у отраслей — открываем эту вкладку
        if (i && so.dataset.state !== 'industries') $('[data-so-tab="industries"]', so).click();
        so.classList.toggle('is-grid', !!i);
        $('#so-track').dispatchEvent(new Event('scroll')); // обновить доступность стрелок
      },
    },
    {
      name: 'Реализованные проекты', section: projects, options: ['Клиент сверху', 'Теги сверху'], desktopOnly: true,
      get: () => +!projects.classList.contains('is-u'),
      set: i => { projects.classList.toggle('is-u', !i); },
    },
    {
      name: 'Теги на странице', options: ['Крупные', 'Мелкие'],
      get: () => +!body.classList.contains('tags-big'),
      set: i => { body.classList.toggle('tags-big', !i); $('.hero__focus').dataset.fv = i ? 's' : '0'; },
    },
    {
      name: 'Знак сноски', options: ['Цифра', 'Треугольник'],
      get: () => +body.classList.contains('fn-tri'),
      set: i => { body.classList.toggle('fn-tri', !!i); },
    },
  ];

  const root = document.createElement('aside');
  root.className = 'vsw';
  root.setAttribute('aria-label', 'Варианты блоков');
  root.innerHTML = `
    <button class="vsw__tab" type="button" aria-expanded="false" aria-controls="vswPanel"><span>Варианты</span></button>
    <div class="vsw__panel" id="vswPanel" inert>
      <div class="vsw__head"><span>Варианты блоков</span><button class="vsw__close" type="button" aria-label="Свернуть"><svg><use href="#i-close"/></svg></button></div>
    </div>`;
  const panel = $('.vsw__panel', root), tab = $('.vsw__tab', root);

  const inView = sec => { const r = sec.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; };
  const goTo = sec => sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  BLOCKS.forEach((b, n) => {
    const row = b.row = document.createElement('div');
    row.className = 'vsw__row' + (b.desktopOnly ? ' vsw__row--d' : '');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-labelledby', `vsw-${n}`);
    const name = document.createElement(b.section ? 'button' : 'span');
    name.className = 'vsw__name'; name.id = `vsw-${n}`; name.textContent = b.name;
    if (b.section) { name.type = 'button'; name.title = 'Перейти к блоку'; name.addEventListener('click', () => goTo(b.section)); }
    const seg = document.createElement('div');
    seg.className = 'vsw__seg';
    b.buttons = b.options.map((label, i) => {
      const o = document.createElement('button');
      o.type = 'button'; o.className = 'vsw__opt'; o.textContent = label;
      if (b.hints) { o.title = b.hints[i]; o.setAttribute('aria-label', `${label}: ${b.hints[i]}`); }
      o.addEventListener('click', () => {
        b.set(i); sync();
        if (b.section && !inView(b.section)) goTo(b.section); // чтобы изменение было видно
      });
      seg.append(o);
      return o;
    });
    row.append(name, seg);
    panel.append(row);
  });

  const sync = () => BLOCKS.forEach(b => { const cur = b.get(); b.buttons.forEach((o, i) => o.setAttribute('aria-pressed', String(i === cur))); });
  const mark = () => BLOCKS.forEach(b => b.section && b.row.classList.toggle('is-here', inView(b.section)));

  const setOpen = on => {
    root.classList.toggle('is-open', on);
    tab.setAttribute('aria-expanded', String(on));
    panel.inert = !on;
    if (on) mark();
  };
  tab.addEventListener('click', () => setOpen(true));
  $('.vsw__close', root).addEventListener('click', () => { setOpen(false); tab.focus({ preventScroll: true }); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.contains(document.activeElement)) { setOpen(false); tab.focus({ preventScroll: true }); } });

  let raf = 0;
  const onMove = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; mark(); }); };
  addEventListener('scroll', onMove, { passive: true });
  addEventListener('resize', onMove);

  body.append(root);
  sync(); mark();
})();
