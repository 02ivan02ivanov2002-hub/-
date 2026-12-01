(function (g) {
  'use strict';
  const U = {
    // Разбор числа: поддерживает запятую и пробелы. null — пусто, NaN — ошибка.
    num(s) {
      s = String(s).trim().replace(/[\s\u00a0]/g, '').replace(',', '.');
      if (s === '') return null;
      if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return NaN;
      const n = Number(s);
      return Number.isFinite(n) ? n : NaN;
    },
    fmt(n) {
      if (typeof n !== 'number' || !Number.isFinite(n)) return '—';
      const r = Math.round(n * 1e8) / 1e8;
      return (Object.is(r, -0) ? 0 : r).toLocaleString('ru-RU', { maximumFractionDigits: 8 });
    },
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
    recent(slug) {
      const l = U.get('recent', []).filter(x => x !== slug);
      l.unshift(slug);
      U.set('recent', l.slice(0, 6));
    },
    copy(text) {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      return new Promise((ok, no) => {
        const t = document.createElement('textarea');
        t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); }
        t.remove();
      });
    }
  };
  g.U = U;
  if (typeof module !== 'undefined') module.exports = U;
})(typeof window !== 'undefined' ? window : globalThis);
