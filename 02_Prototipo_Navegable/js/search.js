/* =====================================================================
   Manual interactivo UltiMaker S5 — búsqueda global (Ctrl + K o «/»)
   Índice: data/search-index.js (capítulos, apartados, procedimientos,
   códigos de error, defectos, averías, diagnóstico, componentes,
   materiales, mantenimiento, accesorios, vídeos y glosario).
   Tolera mayúsculas, tildes y errores de escritura leves.
   ===================================================================== */
(function () {
  'use strict';
  const S5 = window.S5, esc = S5.esc, ic = S5.ic, norm = S5.norm, $ = S5.$, $$ = S5.$$;
  let INDEX = null;
  const SINON = { boquilla: 'tobera', nozzle: 'tobera', feeder: 'alimentador', hotend: 'print core', extrusor: 'alimentador', cama: 'placa', warping: 'deformacion', stringing: 'hilos', ptfe: 'bowden', tubo: 'bowden', nivelar: 'nivelacion', atasco: 'obstruido', tapado: 'obstruido' };
  function build() {
    INDEX = (S5.searchData || []).map((x) => Object.assign({}, x, { nt: norm(x.t), nk: norm(x.t + ' ' + (x.s || '') + ' ' + (x.k || '')) }));
    return INDEX;
  }
  /* Distancia de edición limitada (para errores de escritura) */
  function near(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  function fuzzyIn(tok, text) {
    if (tok.length < 5) return false;
    const words = text.split(/[^a-z0-9]+/);
    return words.some((w) => w.length >= 4 && near(tok, w));
  }
  S5.search = function (q, per) {
    INDEX = INDEX || build();
    let toks = norm(q).split(/\s+/).filter(Boolean);
    if (!toks.length) return [];
    /* «ER32», «er 32» o «32» → código */
    const code = norm(q).replace(/\s+/g, '').match(/^(?:er)?(\d{1,3})$/);
    toks = toks.map((t) => SINON[t] || t);
    const out = [];
    INDEX.forEach((x) => {
      let sc = 0;
      if (code && x.g === 'Códigos de error' && x.nt.replace(/\s+/g, '').indexOf('er' + code[1]) === 0) sc += 50;
      for (const t of toks) {
        if (x.nt.indexOf(t) >= 0) sc += x.nt.indexOf(t) === 0 ? 8 : 5;
        else if (x.nk.indexOf(t) >= 0) sc += 2;
        else if (fuzzyIn(t, x.nt)) sc += 3;
        else if (fuzzyIn(t, x.nk)) sc += 1;
        else if (!(code && sc >= 50)) return;
      }
      if (x.g === 'Capítulos') sc += 1;
      out.push(Object.assign({ sc }, x));
    });
    out.sort((a, b) => b.sc - a.sc);
    const cnt = {};
    return out.filter((x) => { cnt[x.g] = (cnt[x.g] || 0) + 1; return cnt[x.g] <= (per || 6); });
  };
  S5.highlight = function (text, q) {
    const toks = norm(q).split(/\s+/).filter((t) => t.length > 1); if (!toks.length) return esc(text);
    const n = norm(text); const marks = [];
    toks.forEach((t) => { const i = n.indexOf(t); if (i >= 0) marks.push([i, i + t.length]); });
    if (!marks.length) return esc(text);
    marks.sort((a, b) => a[0] - b[0]);
    let r = '', last = 0;
    marks.forEach(([a, b]) => { if (a < last) return; r += esc(text.slice(last, a)) + '<mark>' + esc(text.slice(a, b)) + '</mark>'; last = b; });
    return r + esc(text.slice(last));
  };
  S5.openSearch = function (initial) {
    if ($('.modal .cmd')) return;
    const m = S5.modal({
      raw: true, title: 'Buscar en el manual',
      body: '<div class="cmd"><div class="cmd-in">' + ic('search') + '<input type="search" placeholder="Buscar capítulos, procedimientos, códigos, defectos, componentes…" aria-label="Buscar en el manual" autocomplete="off"></div>' +
        '<div class="cmd-results" role="listbox" aria-label="Resultados"></div><div class="cmd-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> navegar</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Esc</kbd> cerrar</span></div></div>'
    });
    const input = $('input', m.el), box = $('.cmd-results', m.el);
    let sel = 0, items = [];
    function draw() {
      const q = input.value.trim();
      if (!q) {
        box.innerHTML = '<div class="cmd-group">Sugerencias</div>' + ['ER32', 'cambiar print core', 'filamento mordido', 'nivelación manual', 'hilos', 'deformación', 'PVA', 'lubricar ejes', 'Material Station', 'Cura soporte'].map((s) => '<a class="cmd-item" data-sug="' + esc(s) + '"><span class="ci">' + ic('search', 'sm') + '</span><span class="ct"><b>' + esc(s) + '</b></span></a>').join('');
        items = $$('.cmd-item', box); sel = 0; mark(); return;
      }
      const res = S5.search(q, 6);
      if (!res.length) { box.innerHTML = '<div class="empty-state">' + ic('search') + '<p>Sin resultados para «' + esc(q) + '». Pruebe con otra palabra, con el código (p. ej. 32) o use el <a href="#/diagnostico">asistente de diagnóstico</a>.</p></div>'; items = []; return; }
      let g = '', html = '';
      res.forEach((r) => {
        if (r.g !== g) { g = r.g; html += '<div class="cmd-group">' + esc(g) + '</div>'; }
        html += '<a class="cmd-item" href="' + esc(r.href) + '" role="option"><span class="ci">' + ic(r.icon || 'file', 'sm') + '</span><span class="ct"><b>' + S5.highlight(r.t, q) + '</b><small>' + esc(r.s || '') + '</small></span></a>';
      });
      box.innerHTML = html; items = $$('.cmd-item', box); sel = 0; mark();
    }
    function mark() { items.forEach((it, i) => it.classList.toggle('sel', i === sel)); const it = items[sel]; if (it) it.scrollIntoView({ block: 'nearest' }); }
    function go(it) {
      if (!it) return;
      if (it.dataset.sug) { input.value = it.dataset.sug; draw(); input.focus(); return; }
      const h = it.getAttribute('href'); m.close();
      if (location.hash === h) S5.render(); else location.hash = h;
    }
    input.addEventListener('input', draw);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, items.length - 1); mark(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); mark(); e.preventDefault(); }
      else if (e.key === 'Enter') { go(items[sel]); e.preventDefault(); }
    });
    box.addEventListener('click', (e) => { const it = e.target.closest('.cmd-item'); if (it) { e.preventDefault(); go(it); } });
    input.value = initial || ''; draw();
  };
})();
