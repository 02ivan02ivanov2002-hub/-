(function () {
  'use strict';
  const root = document.documentElement;
  // Тема
  const tb = document.getElementById('theme');
  const setTheme = t => {
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
    if (tb) { tb.setAttribute('aria-pressed', t === 'dark'); tb.setAttribute('aria-label', t === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'); }
  };
  if (tb) { setTheme(root.dataset.theme || 'light'); tb.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark')); }
  // Меню
  const mb = document.getElementById('menu'), nav = document.getElementById('nav');
  if (mb) mb.addEventListener('click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });

  // Калькуляторы на странице
  document.querySelectorAll('[data-calc]').forEach(el => window.Calc.mount(el));

  // Избранное
  const bySlug = s => (window.CATALOG || []).find(c => c.slug === s);
  const card = c => `<article class="card"><a href="/calculators/${c.slug}"><h3>${c.title}</h3><p>${c.short}</p></a><button type="button" class="fav" data-slug="${c.slug}" aria-pressed="false" aria-label="Добавить в избранное: ${c.title}">★</button></article>`;
  function paintFavs() {
    const favs = U.get('favs', []);
    document.querySelectorAll('.fav').forEach(b => {
      const on = favs.includes(b.dataset.slug);
      b.setAttribute('aria-pressed', on);
      if (b.dataset.text) b.textContent = on ? '★ В избранном' : '☆ В избранное';
    });
  }
  function lists() {
    [['favs', 'favs'], ['recent', 'recent']].forEach(([key, id]) => {
      const sec = document.getElementById(id); if (!sec) return;
      const items = U.get(key, []).map(bySlug).filter(Boolean);
      sec.hidden = !items.length;
      sec.querySelector('.grid').innerHTML = items.map(card).join('');
    });
    paintFavs();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.fav'); if (!b) return;
    let favs = U.get('favs', []);
    favs = favs.includes(b.dataset.slug) ? favs.filter(x => x !== b.dataset.slug) : [...favs, b.dataset.slug];
    U.set('favs', favs); lists();
  });
  lists();

  // Поиск на главной
  const q = document.getElementById('q');
  if (q) {
    const cards = [...document.querySelectorAll('#catalog .card')];
    const none = document.getElementById('none');
    q.addEventListener('input', () => {
      const s = q.value.trim().toLowerCase().replace(/ё/g, 'е');
      let shown = 0;
      cards.forEach(c => { const ok = !s || c.dataset.s.includes(s); c.hidden = !ok; if (ok) shown++; });
      document.querySelectorAll('#catalog .cat').forEach(sec => { sec.hidden = ![...sec.querySelectorAll('.card')].some(c => !c.hidden); });
      none.hidden = shown > 0;
    });
  }
})();
