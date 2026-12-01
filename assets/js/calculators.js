(function (g) {
  'use strict';
  const U = g.U, f = U.fmt, N = U.num, E = U.esc;
  const fail = m => { throw new Error(m); };
  const fld = (id, label, o) => Object.assign({ id, label }, o || {});
  const UN = {
    dist: [['км', 1], ['м', 0.001], ['миль', 1.609344]],
    time: [['ч', 1], ['мин', 1 / 60], ['с', 1 / 3600]],
    spd: [['км/ч', 1], ['м/с', 3.6]]
  };
  const hms = s => {
    const neg = s < 0; s = Math.round(Math.abs(s));
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), c = s % 60;
    return (neg ? '−' : '') + h + ':' + String(m).padStart(2, '0') + ':' + String(c).padStart(2, '0');
  };
  const hm = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ' ч ' + (m % 60) + ' мин'; };
  const nonneg = v => { for (const k in v) if (v[k] < 0) fail('Значения не могут быть отрицательными.'); };
  const T = (grp, p) => [fld('h' + p, 'Часы', { g: grp, o: 1 }), fld('m' + p, 'Минуты', { g: grp, o: 1 }), fld('s' + p, 'Секунды', { g: grp, o: 1 })];
  const sec = (v, p) => v['h' + p] * 3600 + v['m' + p] * 60 + v['s' + p];

  const C = {};

  C.percent = { modes: [
    { name: 'Процент от числа', f: [fld('p', 'Процент, %', { ph: '15' }), fld('n', 'Число', { ph: '2400' })],
      run: v => { const r = v.n * v.p / 100;
        return { rows: [['Результат', f(r)]], steps: [`${f(v.p)}% от ${f(v.n)} = ${f(v.n)} × ${f(v.p)} ÷ 100 = ${f(r)}`] }; } },
    { name: 'Сколько процентов', f: [fld('a', 'Число', { ph: '45' }), fld('b', 'От числа', { ph: '180' })],
      run: v => { if (v.b === 0) fail('Второе число не может быть нулём: на ноль делить нельзя.');
        const r = v.a / v.b * 100;
        return { rows: [['Результат', f(r) + ' %']], steps: [`${f(v.a)} ÷ ${f(v.b)} × 100 = ${f(r)}%`] }; } },
    { name: 'Увеличить на %', f: [fld('n', 'Число', { ph: '3200' }), fld('p', 'Процент, %', { ph: '12' })],
      run: v => { const d = v.n * v.p / 100, r = v.n + d;
        return { rows: [['Результат', f(r)], ['Изменение', '+' + f(d)]], steps: [`${f(v.p)}% от ${f(v.n)} = ${f(d)}`, `${f(v.n)} + ${f(d)} = ${f(r)}`] }; } },
    { name: 'Уменьшить на %', f: [fld('n', 'Число', { ph: '3200' }), fld('p', 'Процент, %', { ph: '12' })],
      run: v => { const d = v.n * v.p / 100, r = v.n - d;
        return { rows: [['Результат', f(r)], ['Изменение', '−' + f(d)]], steps: [`${f(v.p)}% от ${f(v.n)} = ${f(d)}`, `${f(v.n)} − ${f(d)} = ${f(r)}`] }; } }
  ] };

  C.discount = { modes: [
    { name: 'Скидка', f: [fld('price', 'Исходная цена', { ph: '4990' }), fld('d', 'Скидка, %', { ph: '30' })],
      run: v => { if (v.price < 0) fail('Цена не может быть отрицательной.');
        if (v.d < 0 || v.d > 100) fail('Скидка должна быть от 0 до 100%.');
        const s = v.price * v.d / 100, r = v.price - s;
        return { rows: [['Итоговая цена', f(r)], ['Сумма экономии', f(s)]],
          steps: [`Экономия = ${f(v.price)} × ${f(v.d)} ÷ 100 = ${f(s)}`, `Итоговая цена = ${f(v.price)} − ${f(s)} = ${f(r)}`] }; } }
  ] };

  C.proportion = { modes: [
    { name: 'A : B = C : X', f: [fld('a', 'A', { ph: '3' }), fld('b', 'B', { ph: '12' }), fld('c', 'C', { ph: '5' })],
      run: v => { if (v.a === 0) fail('A не может быть нулём: на ноль делить нельзя.');
        const x = v.b * v.c / v.a;
        return { rows: [['X', f(x)]], steps: [
          `Пропорция: ${f(v.a)} : ${f(v.b)} = ${f(v.c)} : X`,
          'Произведение крайних членов равно произведению средних: A × X = B × C',
          `X = B × C ÷ A = ${f(v.b)} × ${f(v.c)} ÷ ${f(v.a)} = ${f(x)}`,
          `Проверка: ${f(v.a)} × ${f(x)} = ${f(v.a * x)}, ${f(v.b)} × ${f(v.c)} = ${f(v.b * v.c)}`] }; } }
  ] };

  C.time = { modes: [
    { name: 'Сложить', f: [...T('Первое время', 1), ...T('Второе время', 2)],
      run: v => { nonneg(v); const a = sec(v, 1), b = sec(v, 2), t = a + b;
        return { rows: [['Сумма (ч:мм:сс)', hms(t)], ['В секундах', f(t)], ['В минутах', f(t / 60)], ['В часах', f(t / 3600)]],
          steps: [`${hms(a)} = ${f(a)} с, ${hms(b)} = ${f(b)} с`, `${f(a)} + ${f(b)} = ${f(t)} с = ${hms(t)}`] }; } },
    { name: 'Вычесть', f: [...T('Уменьшаемое', 1), ...T('Вычитаемое', 2)],
      run: v => { nonneg(v); const a = sec(v, 1), b = sec(v, 2), t = a - b;
        return { rows: [['Разность (ч:мм:сс)', hms(t)], ['В секундах', f(t)], ['В минутах', f(t / 60)], ['В часах', f(t / 3600)]],
          steps: [`${hms(a)} = ${f(a)} с, ${hms(b)} = ${f(b)} с`, `${f(a)} − ${f(b)} = ${f(t)} с = ${hms(t)}`] }; } },
    { name: 'Часы в минуты и секунды', f: [fld('h', 'Часы', { ph: '2,5' })],
      run: v => { nonneg(v);
        return { rows: [['Минуты', f(v.h * 60)], ['Секунды', f(v.h * 3600)], ['Часы:минуты:секунды', hms(v.h * 3600)]],
          steps: [`${f(v.h)} ч × 60 = ${f(v.h * 60)} мин`, `${f(v.h)} ч × 3600 = ${f(v.h * 3600)} с`] }; } }
  ] };

  C.speed = { modes: [
    { name: 'Найти скорость', f: [fld('s', 'Расстояние', { u: 'dist', ph: '150' }), fld('t', 'Время', { u: 'time', ph: '2' })],
      run: v => { nonneg(v); if (v.t === 0) fail('Время не может быть нулём: на ноль делить нельзя.');
        const r = v.s / v.t;
        return { rows: [['Скорость, км/ч', f(r)], ['Скорость, м/с', f(r / 3.6)]], steps: [`v = S ÷ t = ${f(v.s)} км ÷ ${f(v.t)} ч = ${f(r)} км/ч`, `${f(r)} км/ч ÷ 3,6 = ${f(r / 3.6)} м/с`] }; } },
    { name: 'Найти расстояние', f: [fld('v', 'Скорость', { u: 'spd', ph: '60' }), fld('t', 'Время', { u: 'time', ph: '1,5' })],
      run: v => { nonneg(v); const r = v.v * v.t;
        return { rows: [['Расстояние, км', f(r)], ['Расстояние, м', f(r * 1000)]], steps: [`S = v × t = ${f(v.v)} км/ч × ${f(v.t)} ч = ${f(r)} км`] }; } },
    { name: 'Найти время', f: [fld('v', 'Скорость', { u: 'spd', ph: '60' }), fld('s', 'Расстояние', { u: 'dist', ph: '90' })],
      run: v => { nonneg(v); if (v.v === 0) fail('Скорость не может быть нулём: на ноль делить нельзя.');
        const r = v.s / v.v;
        return { rows: [['Время', hm(r)], ['В часах', f(r)], ['В минутах', f(r * 60)], ['В секундах', f(r * 3600)]], steps: [`t = S ÷ v = ${f(v.s)} км ÷ ${f(v.v)} км/ч = ${f(r)} ч = ${hm(r)}`] }; } }
  ] };

  const TT = [fld('th', 'Время: часы', { o: 1, ph: '2' }), fld('tm', 'Время: минуты', { o: 1, ph: '30' })];
  C['distance-time'] = { modes: [
    { name: 'Найти путь', f: [fld('v', 'Скорость, км/ч', { ph: '80' }), ...TT],
      run: v => { nonneg(v); const t = v.th + v.tm / 60, s = v.v * t;
        return { rows: [['Путь, км', f(s)]], steps: [`Время: ${v.th} ч ${v.tm} мин = ${f(t)} ч`, `S = v × t = ${f(v.v)} × ${f(t)} = ${f(s)} км`] }; } },
    { name: 'Найти время', f: [fld('s', 'Путь, км', { ph: '360' }), fld('v', 'Скорость, км/ч', { ph: '90' })],
      run: v => { nonneg(v); if (v.v === 0) fail('Скорость не может быть нулём: на ноль делить нельзя.');
        const t = v.s / v.v;
        return { rows: [['Время в пути', hm(t)], ['В часах', f(t)]], steps: [`t = S ÷ v = ${f(v.s)} ÷ ${f(v.v)} = ${f(t)} ч`, `0,1 ч = 6 мин, поэтому ${f(t)} ч = ${hm(t)}`] }; } },
    { name: 'Найти скорость', f: [fld('s', 'Путь, км', { ph: '150' }), ...TT],
      run: v => { nonneg(v); const t = v.th + v.tm / 60; if (t === 0) fail('Время в пути не может быть нулём.');
        const r = v.s / t;
        return { rows: [['Скорость, км/ч', f(r)], ['Скорость, м/с', f(r / 3.6)]], steps: [`Время: ${v.th} ч ${v.tm} мин = ${f(t)} ч`, `v = S ÷ t = ${f(v.s)} ÷ ${f(t)} = ${f(r)} км/ч`] }; } }
  ] };

  // ---------- Рендер результата ----------
  function show(root, r) {
    const el = root.querySelector('.result'); root._t = '';
    if (r.err) { el.className = 'result err'; el.innerHTML = '<p role="alert">' + E(r.err) + '</p>'; return; }
    if (r.hint) { el.className = 'result hint'; el.innerHTML = '<p>' + E(r.hint) + '</p>'; return; }
    el.className = 'result ok';
    const [l, val] = r.rows[0];
    let h = `<div class="main"><span>${E(l)}</span><strong>${E(val)}</strong></div>`;
    if (r.rows.length > 1) h += '<dl>' + r.rows.slice(1).map(x => `<div><dt>${E(x[0])}</dt><dd>${E(x[1])}</dd></div>`).join('') + '</dl>';
    if (r.steps && r.steps.length) h += '<details open><summary>Как посчитано</summary><ol>' + r.steps.map(s => '<li>' + E(s) + '</li>').join('') + '</ol></details>';
    h += '<button type="button" class="btn" data-act="copy">Скопировать результат</button>';
    el.innerHTML = h;
    root._t = r.rows.map(x => x[0] + ': ' + x[1]).join('\n');
  }
  function doCopy(root, btn) {
    if (!root._t) return;
    U.copy(root._t).then(() => { btn.textContent = 'Скопировано'; }, () => { btn.textContent = 'Не удалось скопировать'; });
    setTimeout(() => { btn.textContent = 'Скопировать результат'; }, 1600);
  }

  // ---------- Калькуляторы с режимами ----------
  function modeCalc(root, key, c) {
    let mi = 0;
    root.innerHTML = '<div class="tabs" role="tablist" aria-label="Режим расчёта"></div><div class="fields"></div><div class="actions"><button type="button" class="btn ghost" data-act="clear">Очистить поля</button></div><div class="result hint" aria-live="polite"></div>';
    const tabs = root.querySelector('.tabs'), fl = root.querySelector('.fields');
    function drawTabs() {
      tabs.hidden = c.modes.length < 2;
      tabs.innerHTML = c.modes.map((m, i) => `<button type="button" role="tab" aria-selected="${i === mi}" data-act="tab" data-i="${i}">${E(m.name)}</button>`).join('');
    }
    function drawFields() {
      let h = '', last = '';
      c.modes[mi].f.forEach(x => {
        if ((x.g || '') !== last) { if (last) h += '</fieldset>'; if (x.g) h += `<fieldset><legend>${E(x.g)}</legend>`; last = x.g || ''; }
        h += `<label><span>${E(x.label)}</span><span class="in"><input id="${key}-${x.id}" inputmode="decimal" autocomplete="off" placeholder="${x.ph || ''}">` +
          (x.u ? `<select data-for="${x.id}" aria-label="Единица: ${E(x.label)}">${UN[x.u].map((u, i) => `<option value="${i}">${u[0]}</option>`).join('')}</select>` : '') + '</span></label>';
      });
      if (last) h += '</fieldset>';
      fl.innerHTML = h; calc();
    }
    function calc() {
      const m = c.modes[mi], v = {}; let bad = null, req = 0, reqF = 0, opt = 0, optF = 0;
      for (const x of m.f) {
        const el = root.querySelector('#' + key + '-' + x.id), n = N(el.value);
        el.removeAttribute('aria-invalid');
        if (Number.isNaN(n)) { bad = bad || x; el.setAttribute('aria-invalid', 'true'); continue; }
        if (x.o) { opt++; if (n !== null) optF++; } else { req++; if (n !== null) reqF++; }
        v[x.id] = n === null ? (x.o ? 0 : null) : n;
        if (x.u && n !== null) v[x.id] = n * UN[x.u][root.querySelector('select[data-for="' + x.id + '"]').value][1];
      }
      if (bad) return show(root, { err: `Поле «${bad.g ? bad.g + ', ' : ''}${bad.label}»: введите число, например 12,5.` });
      if (reqF < req || (opt && !optF)) return show(root, { hint: 'Заполните поля — результат появится автоматически.' });
      try { show(root, m.run(v)); } catch (e) { show(root, { err: e.message }); }
    }
    root.addEventListener('input', e => { if (e.target.matches('input')) { U.recent(key); calc(); } });
    root.addEventListener('change', e => { if (e.target.matches('select')) calc(); });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'tab') { mi = +b.dataset.i; drawTabs(); drawFields(); }
      if (b.dataset.act === 'clear') { fl.querySelectorAll('input').forEach(i => { i.value = ''; }); calc(); fl.querySelector('input').focus(); }
      if (b.dataset.act === 'copy') doCopy(root, b);
    });
    drawTabs(); drawFields();
  }

  // ---------- Средняя оценка ----------
  function avgCalc(root, key) {
    root.innerHTML = '<div class="rows"></div><div class="actions"><button type="button" class="btn" data-act="add">Добавить оценку</button><button type="button" class="btn ghost" data-act="clear">Очистить поля</button></div><div class="result hint" aria-live="polite"></div>';
    const rows = root.querySelector('.rows');
    const reindex = () => rows.querySelectorAll('.ix').forEach((b, i) => { b.textContent = i + 1; });
    const add = () => {
      const d = document.createElement('div'); d.className = 'grow';
      d.innerHTML = '<label><span>Оценка <b class="ix"></b></span><input inputmode="decimal" autocomplete="off" placeholder="5"></label><button type="button" class="btn icon" data-act="del" aria-label="Удалить оценку">×</button>';
      rows.appendChild(d); reindex(); return d;
    };
    function calc() {
      const vals = []; let bad = 0;
      rows.querySelectorAll('input').forEach((el, i) => {
        const n = N(el.value); el.removeAttribute('aria-invalid');
        if (Number.isNaN(n)) { bad = bad || i + 1; el.setAttribute('aria-invalid', 'true'); } else if (n !== null) vals.push(n);
      });
      if (bad) return show(root, { err: `Оценка ${bad}: введите число, например 4,5.` });
      if (!vals.length) return show(root, { hint: 'Введите хотя бы одну оценку — среднее появится автоматически.' });
      const sum = vals.reduce((a, b) => a + b, 0), avg = sum / vals.length;
      show(root, { rows: [['Средняя оценка', f(avg)], ['Округлённо до сотых', f(Math.round(avg * 100) / 100)], ['Количество оценок', String(vals.length)], ['Сумма', f(sum)], ['Наименьшая', f(Math.min(...vals))], ['Наибольшая', f(Math.max(...vals))]],
        steps: [`(${vals.map(f).join(' + ')}) ÷ ${vals.length} = ${f(sum)} ÷ ${vals.length} = ${f(avg)}`] });
    }
    root.addEventListener('input', e => { if (e.target.matches('input')) { U.recent(key); calc(); } });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'add') { add().querySelector('input').focus(); }
      if (b.dataset.act === 'del') { const r = b.closest('.grow'); if (rows.children.length > 1) r.remove(); else r.querySelector('input').value = ''; reindex(); calc(); }
      if (b.dataset.act === 'clear') { rows.querySelectorAll('input').forEach(i => { i.value = ''; }); calc(); }
      if (b.dataset.act === 'copy') doCopy(root, b);
    });
    add(); add(); add(); calc();
  }

  // ---------- Конвертеры ----------
  const L = (id, label, k) => ({ id, label, to: v => v * k, from: b => b / k, k });
  const UNITS = {
    length: { base: 'м', def: [3, 2], list: [L('mm', 'мм', 0.001), L('cm', 'см', 0.01), L('m', 'м', 1), L('km', 'км', 1000), L('in', 'дюйм', 0.0254), L('ft', 'фут', 0.3048)] },
    mass: { base: 'г', def: [2, 1], list: [L('mg', 'мг', 0.001), L('g', 'г', 1), L('kg', 'кг', 1000), L('t', 'т', 1e6), L('lb', 'фунт', 453.59237)] },
    temperature: { base: 'K', def: [0, 1], temp: 1, list: [
      { id: 'c', label: '°C', to: v => v + 273.15, from: b => b - 273.15 },
      { id: 'f', label: '°F', to: v => (v - 32) * 5 / 9 + 273.15, from: b => (b - 273.15) * 9 / 5 + 32 },
      { id: 'k', label: 'K', to: v => v, from: b => b }] }
  };
  function convCalc(root, key, S) {
    const opts = S.list.map((u, i) => `<option value="${i}">${u.label}</option>`).join('');
    root.innerHTML = `<div class="fields conv"><label><span>Значение</span><input id="${key}-v" inputmode="decimal" autocomplete="off" placeholder="1"></label><label><span>Из</span><select id="${key}-a">${opts}</select></label><label><span>В</span><select id="${key}-b">${opts}</select></label></div><div class="actions"><button type="button" class="btn" data-act="swap">Поменять местами</button><button type="button" class="btn ghost" data-act="clear">Очистить поле</button></div><div class="result hint" aria-live="polite"></div>`;
    const v = root.querySelector('#' + key + '-v'), a = root.querySelector('#' + key + '-a'), b = root.querySelector('#' + key + '-b');
    a.value = S.def[0]; b.value = S.def[1];
    function calc() {
      const n = N(v.value); v.removeAttribute('aria-invalid');
      if (Number.isNaN(n)) { v.setAttribute('aria-invalid', 'true'); return show(root, { err: 'Введите число, например 12,5.' }); }
      if (n === null) return show(root, { hint: 'Введите значение — результат появится автоматически.' });
      const A = S.list[a.value], B = S.list[b.value], base = A.to(n);
      if (S.temp && base < -1e-9) return show(root, { err: 'Температура не может быть ниже абсолютного нуля (−273,15 °C, 0 K).' });
      const out = B.from(base);
      const rows = [[`${f(n)} ${A.label} =`, `${f(out)} ${B.label}`]];
      S.list.forEach(u => { if (u !== B) rows.push([u.label, f(u.from(base))]); });
      const steps = S.temp ? ['Сначала переводим в кельвины, затем в нужную шкалу.', 'K = °C + 273,15; °F = (K − 273,15) × 9/5 + 32'] : [`1 ${A.label} = ${f(A.k / B.k)} ${B.label}`, `${f(n)} × ${f(A.k / B.k)} = ${f(out)} ${B.label}`];
      show(root, { rows, steps });
    }
    root.addEventListener('input', e => { if (e.target === v) { U.recent(key); calc(); } });
    root.addEventListener('change', e => { if (e.target.matches('select')) calc(); });
    root.addEventListener('click', e => {
      const x = e.target.closest('[data-act]'); if (!x) return;
      if (x.dataset.act === 'swap') { const t = a.value; a.value = b.value; b.value = t; calc(); }
      if (x.dataset.act === 'clear') { v.value = ''; calc(); v.focus(); }
      if (x.dataset.act === 'copy') doCopy(root, x);
    });
    calc();
  }

  g.Calc = {
    C, hms, hm,
    mount(el) {
      const key = el.dataset.calc;
      if (key === 'average-grade') return avgCalc(el, key);
      if (UNITS[key]) return convCalc(el, key, UNITS[key]);
      if (C[key]) return modeCalc(el, key, C[key]);
    }
  };
  if (typeof module !== 'undefined') module.exports = g.Calc;
})(typeof window !== 'undefined' ? window : globalThis);
