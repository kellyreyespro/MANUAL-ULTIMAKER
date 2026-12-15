/* =====================================================================
   Manual interactivo UltiMaker S5 — módulos de consulta
   Visor de componentes, fichas, materiales, plan de mantenimiento,
   correctivo, defectos, códigos de error, accesorios, vídeos, glosario,
   referencias, créditos y listas de comprobación.
   ===================================================================== */
(function () {
  'use strict';
  const S5 = window.S5, D = S5.data || {}, W = S5.W;
  const esc = S5.esc, ic = S5.ic, norm = S5.norm, $ = S5.$, $$ = S5.$$, inl = S5.inl;
  const secA = (id) => (id ? S5.secLink(id, 'Apartado ' + id) : '');
  const kv = (rows) => '<dl class="kv">' + rows.filter((r) => r[1]).map((r) => '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>').join('') + '</dl>';
  const chips = (id, opts, cur) => '<div class="chip-row" id="' + id + '">' + opts.map((o) => '<button class="chip" type="button" data-v="' + esc(o[0]) + '" aria-pressed="' + (o[0] === cur) + '">' + esc(o[1]) + (o[2] != null ? ' <span class="small muted">' + o[2] + '</span>' : '') + '</button>').join('') + '</div>';
  const search = (id, ph, val) => '<label class="field-inline">' + ic('search', 'sm') + '<input id="' + id + '" type="search" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '" value="' + esc(val || '') + '"></label>';
  const match = (q, txt) => { const t = norm(txt); return norm(q).split(/\s+/).filter(Boolean).every((w) => t.indexOf(w) >= 0); };
  const ext = (url, label) => (url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + '</a>' : '');
  const NIVEL = { Operador: 'green', 'Técnico': 'blue', 'Servicio técnico': 'amber' };

  /* ======================= Visor de componentes ======================= */
  W.componentes = function (el, p) {
    const comps = D.componentes || [], vistas = D.vistas || [];
    let view = vistas[0] ? vistas[0].id : 'frontal', comp = null;
    const sel = p && p.c ? comps.find((x) => x.id === p.c) : null;
    if (sel) { comp = sel.id; if (sel.v) view = sel.v; }
    const num = (c) => comps.indexOf(c) + 1;
    function panel(c) {
      return '<div class="eyebrow">' + ic('target', 'sm') + 'Componente ' + num(c) + '</div><h3>' + esc(c.nombre) + '</h3>' +
        (c.foto ? S5.img(c.foto) : '') +
        '<dl><dt>Ubicación</dt><dd>' + esc(c.ubicacion) + '</dd><dt>Función</dt><dd>' + esc(c.funcion) + '</dd><dt>Importancia</dt><dd>' + esc(c.importancia) + '</dd>' +
        '<dt>Problemas frecuentes</dt><dd>' + esc(c.problemas) + '</dd><dt>Mantenimiento</dt><dd>' + esc(c.mantenimiento) + '</dd></dl>' +
        '<a class="btn sm" href="#/cap/' + parseInt(c.cap, 10) + '/' + c.cap + '">' + ic('book', 'sm') + 'Ver apartado ' + esc(c.cap) + '</a>';
    }
    function draw() {
      const v = vistas.find((x) => x.id === view) || vistas[0];
      const onView = comps.filter((c) => c.v === view);
      const hidden = comps.filter((c) => !c.v);
      if (!comp) comp = (onView[0] || comps[0]).id;
      const c = comps.find((x) => x.id === comp);
      el.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:12px"><div class="view-tabs" role="tablist">' +
        vistas.map((x) => '<button class="chip" type="button" role="tab" data-view="' + x.id + '" aria-pressed="' + (x.id === view) + '">' + esc(x.t) + '</button>').join('') + '</div>' +
        '<span class="small muted">' + comps.length + ' componentes</span></div>' +
        '<div class="viewer"><div><div class="viewer-stage">' + S5.img(v.foto, { noCaption: true }) +
        onView.map((x) => '<button class="hotspot' + (x.id === comp ? ' active' : '') + '" type="button" style="left:' + x.x + '%;top:' + x.y + '%" data-comp="' + x.id + '" aria-label="' + esc(num(x) + '. ' + x.nombre) + '" title="' + esc(x.nombre) + '">' + num(x) + '</button>').join('') +
        '</div><p class="small muted" style="margin-top:8px">' + ic('info', 'sm') + ' ' + esc((S5.P(v.foto) || {}).credito || '') + '</p>' +
        '<ul class="comp-list">' + onView.map((x) => '<li><button type="button" data-comp="' + x.id + '" class="' + (x.id === comp ? 'active' : '') + '"><span class="n">' + num(x) + '</span>' + esc(x.nombre) + '</button></li>').join('') + '</ul>' +
        (hidden.length ? '<p class="small" style="margin:12px 0 6px"><b>Dentro del cabezal o de la electrónica</b> (sin punto sobre la foto):</p><ul class="comp-list">' + hidden.map((x) => '<li><button type="button" data-comp="' + x.id + '" class="' + (x.id === comp ? 'active' : '') + '"><span class="n">' + num(x) + '</span>' + esc(x.nombre) + '</button></li>').join('') + '</ul>' : '') +
        '</div><div class="card comp-panel" aria-live="polite">' + (c ? panel(c) : '') + '</div></div>';
    }
    el.addEventListener('click', (e) => {
      const vb = e.target.closest('[data-view]'); if (vb) { view = vb.dataset.view; comp = null; draw(); return; }
      const cb = e.target.closest('[data-comp]');
      if (cb) { comp = cb.dataset.comp; const x = comps.find((k) => k.id === comp); if (x && x.v && x.v !== view) view = x.v; draw(); if (window.innerWidth < 900) { const pn = $('.comp-panel', el); if (pn) pn.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
    });
    draw();
  };

  /* ======================= Fichas de componentes ======================= */
  W['fichas-componentes'] = function (el) {
    const comps = D.componentes || [];
    let q = '';
    el.innerHTML = '<div class="filters">' + search('fcQ', 'Filtrar componentes') + '</div><div class="grid c2 s5-fichas" id="fcG"></div>';
    function draw() {
      $('#fcG', el).innerHTML = comps.filter((c) => !q || match(q, Object.values(c).join(' '))).map((c) =>
        '<article class="card s5-ficha" id="comp-' + c.id + '"><div class="s5-ficha-h"><span class="s5-num">' + (comps.indexOf(c) + 1) + '</span><h3>' + esc(c.nombre) + '</h3></div>' +
        (c.foto && S5.P(c.foto) ? '<div class="s5-ficha-img" data-gallery>' + S5.img(c.foto, { noCaption: true }) + '</div>' : '') +
        kv([['Ubicación', esc(c.ubicacion)], ['Función', esc(c.funcion)], ['Importancia', esc(c.importancia)], ['Problemas frecuentes', esc(c.problemas)], ['Mantenimiento', esc(c.mantenimiento)], ['Más información', secA(c.cap)]]) +
        '<a class="btn sm ghost" href="#/componentes?c=' + c.id + '">' + ic('target', 'sm') + 'Ver en el visor</a></article>').join('') || '<div class="empty-state">Sin resultados.</div>';
    }
    $('#fcQ', el).addEventListener('input', (e) => { q = e.target.value; draw(); });
    draw();
  };

  /* ======================= Print cores ======================= */
  W['fichas-printcores'] = function (el) {
    const pc = D.printcores || [];
    let t = '';
    const tipos = [...new Set(pc.map((x) => x.tipo))];
    el.innerHTML = chips('pcT', [['', 'Todos', pc.length]].concat(tipos.map((x) => [x, 'Tipo ' + x, pc.filter((k) => k.tipo === x).length])), '') + '<div class="grid c2 s5-fichas" id="pcG" style="margin-top:12px"></div>';
    function draw() {
      $('#pcG', el).innerHTML = pc.filter((x) => !t || x.tipo === t).map((x) =>
        '<article class="card s5-ficha"><div class="s5-ficha-h"><span class="badge ' + (x.tipo === 'AA' ? 'blue' : x.tipo === 'BB' ? 'green' : 'amber') + '">' + esc(x.tipo) + '</span><h3>Print core ' + esc(x.id) + '</h3></div>' +
        kv([['Diámetro', esc(x.d)], ['Función', esc(x.funcion)], ['Materiales', esc(x.materiales)], ['Altura de capa', esc(x.capa)], ['Aplicaciones', esc(x.aplicaciones)], ['Ventajas', esc(x.ventajas)], ['Limitaciones', esc(x.limitaciones)], ['Cuándo usarlo', esc(x.usar)], ['Cuándo reemplazarlo', esc(x.reemplazar)]]) + '</article>').join('');
    }
    el.addEventListener('click', (e) => { const b = e.target.closest('#pcT [data-v]'); if (b) { t = b.dataset.v; $$('#pcT .chip', el).forEach((c) => c.setAttribute('aria-pressed', c === b)); draw(); } });
    draw();
  };

  /* ======================= Materiales ======================= */
  const apl = () => (D.aplicaciones || []);
  const aplT = (id) => (apl().find((a) => a[0] === id) || [id, id])[1];
  function matFicha(m) {
    return '<article class="card s5-ficha" id="mat-' + m.id + '"><div class="s5-ficha-h"><h3>' + esc(m.n) + '</h3>' + (m.cc ? '<span class="badge amber">Requiere CC</span>' : '') + '</div>' +
      '<p class="small">' + esc(m.desc) + '</p>' +
      kv([['Usos', esc(m.usos)], ['Print core', esc(m.core)], ['Adherencia', esc(m.adh)], ['Soporte PVA / Breakaway', 'PVA: ' + esc(m.pva) + ' · Breakaway: ' + esc(m.ba)], ['Secado', esc(m.secado)], ['Almacenamiento', esc(m.alm)], ['Ventilación', esc(m.vent)], ['Aplicaciones', (m.apl || []).map((a) => '<span class="badge outline">' + esc(aplT(a)) + '</span>').join(' ')]]) + '</article>';
  }
  W['fichas-materiales'] = function (el) {
    el.innerHTML = '<div class="grid c2 s5-fichas">' + (D.materiales || []).map(matFicha).join('') + '</div>' +
      '<p class="small muted">Fuentes: ' + (D.fuentesMateriales || []).map((f) => ext(f[1], f[0])).join(' · ') + '.</p>';
  };
  W['matriz-materiales'] = function (el) {
    const ap = apl().filter((a) => a[0] !== 'soporte');
    el.innerHTML = '<div class="table-wrap"><table class="t s5-matrix"><thead><tr><th>Material</th>' + ap.map((a) => '<th>' + esc(a[1]) + '</th>').join('') + '</tr></thead><tbody>' +
      (D.materiales || []).map((m) => '<tr><td><b>' + esc(m.n) + '</b></td>' + ap.map((a) => '<td class="s5-dot">' + ((m.apl || []).indexOf(a[0]) >= 0 ? '<span title="Aplicación indicada">●</span>' : '') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' +
      '<div class="table-wrap" style="margin-top:14px"><table class="t"><thead><tr><th>Material</th><th>Print core</th><th>Adherencia</th><th>PVA</th><th>Breakaway</th><th>Secado</th></tr></thead><tbody>' +
      (D.materiales || []).map((m) => '<tr><td><b>' + esc(m.n) + '</b></td><td>' + esc(m.core) + '</td><td>' + esc(m.adh) + '</td><td>' + esc(m.pva) + '</td><td>' + esc(m.ba) + '</td><td>' + esc(m.secado) + '</td></tr>').join('') + '</tbody></table></div>' +
      '<p class="small muted">● = aplicación indicada en la documentación de UltiMaker del material. Una celda vacía no significa que el material no pueda usarse, sino que no es su aplicación principal.</p>';
  };
  W['selector-materiales'] = function (el, p) {
    const mats = D.materiales || [];
    let need = '', cores = { AA: true, BB: true, CC: false }, pva = false, cur = p && p.m && mats.some((m) => m.id === p.m) ? p.m : null;
    const coreOk = (m) => (/^\s*solo cc/i.test(m.core) || m.cc ? cores.CC : /\bAA\b/.test(m.core) ? cores.AA : /\bBB\b/.test(m.core) ? cores.BB : true);
    el.innerHTML = '<div class="card flat s5-sel"><div class="s5-sel-row"><b>1. ¿Qué necesita?</b>' + chips('msN', [['', 'Cualquier uso']].concat(apl().filter((a) => a[0] !== 'soporte').map((a) => [a[0], a[1]])), '') + '</div>' +
      '<div class="s5-sel-row"><b>2. Print cores disponibles</b><div class="chip-row" id="msC">' + ['AA', 'BB', 'CC'].map((k) => '<button class="chip" type="button" data-core="' + k + '" aria-pressed="' + cores[k] + '">' + k + '</button>').join('') + '</div></div>' +
      '<div class="s5-sel-row"><b>3. Soporte</b><label class="check"><input type="checkbox" id="msP"> Necesito soporte soluble en agua (PVA)</label></div></div>' +
      '<div class="mat-layout" style="margin-top:14px"><div class="mat-list" role="listbox" aria-label="Materiales" id="msL"></div><div id="msD"></div></div>';
    function draw() {
      const list = mats.filter((m) => m.id !== 'pva' && m.id !== 'breakaway' || need === '').filter((m) => (!need || (m.apl || []).indexOf(need) >= 0) && coreOk(m) && (!pva || /^s[ií]/i.test(m.pva)));
      if (!cur || !list.some((m) => m.id === cur)) cur = list[0] ? list[0].id : null;
      $('#msL', el).innerHTML = list.map((m) => '<button type="button" role="option" aria-selected="' + (m.id === cur) + '" class="' + (m.id === cur ? 'active' : '') + '" data-mat="' + m.id + '">' + esc(m.n) + '</button>').join('') || '<p class="small muted" style="padding:10px">Ningún material cumple los filtros. Active más print cores o quite un filtro.</p>';
      const m = mats.find((x) => x.id === cur);
      $('#msD', el).innerHTML = m ? matFicha(m) : '';
    }
    el.addEventListener('click', (e) => {
      const n = e.target.closest('#msN [data-v]'); if (n) { need = n.dataset.v; $$('#msN .chip', el).forEach((c) => c.setAttribute('aria-pressed', c === n)); draw(); return; }
      const c = e.target.closest('[data-core]'); if (c) { cores[c.dataset.core] = !cores[c.dataset.core]; c.setAttribute('aria-pressed', cores[c.dataset.core]); draw(); return; }
      const b = e.target.closest('[data-mat]'); if (b) { cur = b.dataset.mat; draw(); }
    });
    $('#msP', el).addEventListener('change', (e) => { pva = e.target.checked; draw(); });
    draw();
  };

  /* ======================= Plan de mantenimiento ======================= */
  W['plan-mantenimiento'] = function (el) {
    const fr = D.frecuencias || [], act = D.actividades || [];
    el.innerHTML = fr.map((f) => {
      const L = act.filter((a) => a.f === f.id); if (!L.length) return '';
      return '<h3 class="s5-h3">' + esc(f.t) + '</h3><div class="table-wrap"><table class="t"><thead><tr><th>Código</th><th>Actividad</th><th>Componente</th><th>Herramientas</th><th>Tiempo</th><th>Responsable</th><th>Origen</th><th>Procedimiento</th></tr></thead><tbody>' +
        L.map((a) => '<tr><td class="mono">' + esc(a.id) + '</td><td><b>' + esc(a.act) + '</b>' + (a.nota ? '<br><span class="small muted">' + esc(a.nota) + '</span>' : '') + (a.solo ? '<br><span class="badge amber">Solo con ' + esc(a.solo) + '</span>' : '') + '</td><td>' + esc(a.comp) + '</td><td>' + esc(a.herr) + '</td><td>' + esc(a.tiempo) + '</td><td>' + esc(a.resp) + '</td><td>' +
          (a.origen === 'oficial' ? '<span class="badge green">Oficial</span>' : '<span class="badge blue">Laboratorio</span>') + (a.fuente ? ' ' + ext(a.fuente, 'fuente') : '') + '</td><td>' + S5.secLink(a.proc) + '</td></tr>').join('') + '</tbody></table></div>';
    }).join('') + '<p class="small muted"><span class="badge green">Oficial</span> frecuencia publicada por UltiMaker. <span class="badge blue">Laboratorio</span> recomendación propia del laboratorio a partir de la documentación oficial.</p>';
  };

  /* ======================= Mantenimiento correctivo ======================= */
  W.correctivo = function (el, p) {
    const L = D.correctivo || [];
    let cat = '', niv = '', q = (p && p.q) || '', open = p && p.a;
    const cats = [...new Set(L.map((x) => x.cat))];
    el.innerHTML = '<div class="filters">' + search('crQ', 'Buscar por síntoma, causa o código', q) +
      '<select class="input" id="crC" aria-label="Categoría"><option value="">Todas las categorías</option>' + cats.map((c) => '<option>' + esc(c) + '</option>').join('') + '</select>' +
      '<select class="input" id="crN" aria-label="Nivel de intervención"><option value="">Todos los niveles</option><option>Operador</option><option>Técnico</option><option>Servicio técnico</option></select></div>' +
      '<p class="small muted" id="crK"></p><div id="crL" class="s5-acc"></div>';
    function draw() {
      const list = L.filter((x) => (!cat || x.cat === cat) && (!niv || x.nivel === niv) && (!q || match(q, [x.t, x.sintoma, x.causas.join(' '), x.proc, x.cat].join(' '))));
      $('#crK', el).textContent = list.length + ' de ' + L.length + ' problemas';
      $('#crL', el).innerHTML = list.map((x) => '<details class="card flat s5-item" id="av-' + x.id + '"' + (open === x.id ? ' open' : '') + '><summary><span class="s5-num">' + (L.indexOf(x) + 1) + '</span><b>' + esc(x.t) + '</b><span class="badge ' + (NIVEL[x.nivel] || 'gray') + '">' + esc(x.nivel) + '</span><span class="small muted">' + esc(x.cat) + ' · dificultad ' + esc(String(x.dif).toLowerCase()) + '</span></summary>' +
        kv([['Síntoma', esc(x.sintoma)], ['Causas posibles', '<ul>' + x.causas.map((c) => '<li>' + esc(c) + '</li>').join('') + '</ul>'], ['Herramientas', esc(x.herr)], ['Comprobaciones', '<ol>' + x.comprob.map((c) => '<li>' + esc(c) + '</li>').join('') + '</ol>'], ['Procedimiento', esc(x.proc)], ['Prueba final', esc(x.prueba)], ['Prevención', esc(x.prev)],
          ['Más información', secA(x.ref) + (x.kb ? ' · ' + ext('https://support.ultimaker.com/s/article/' + x.kb, 'artículo oficial') : '')]]) + '</details>').join('') || '<div class="empty-state">Sin resultados.</div>';
      if (open) { const o = document.getElementById('av-' + open); if (o) setTimeout(() => o.scrollIntoView({ block: 'center' }), 80); open = null; }
    }
    $('#crQ', el).addEventListener('input', (e) => { q = e.target.value; draw(); });
    $('#crC', el).addEventListener('change', (e) => { cat = e.target.value; draw(); });
    $('#crN', el).addEventListener('change', (e) => { niv = e.target.value; draw(); });
    draw();
  };

  /* ======================= Defectos de impresión ======================= */
  W.defectos = function (el, p) {
    const L = D.defectos || [];
    const cats = [...new Set(L.map((x) => x.cat))];
    let cat = '', q = '', open = p && p.d;
    el.innerHTML = '<div class="filters">' + chips('dfC', [['', 'Todos', L.length]].concat(cats.map((c) => [c, c, L.filter((x) => x.cat === c).length])), '') + search('dfQ', 'Buscar defecto o síntoma') + '</div>' +
      (S5.P('fig.e_def') ? '<details class="card flat" style="margin:10px 0"><summary>' + ic('image', 'sm') + ' Aspecto de los defectos más frecuentes (esquema)</summary><div data-gallery>' + S5.img('fig.e_def') + '</div></details>' : '') +
      '<div id="dfL" class="grid c2 s5-fichas"></div>';
    function card(d) {
      return '<article class="card s5-ficha s5-def" id="def-' + d.id + '"><div class="s5-ficha-h"><h3>' + esc(d.n) + '</h3><span class="badge ' + (d.origen === 'oficial' ? 'green' : 'gray') + '">' + (d.origen === 'oficial' ? 'UltiMaker' : 'Práctica general') + '</span></div>' +
        '<p class="small muted" style="margin-top:-4px">' + esc(d.cat) + '</p>' +
        (d.foto && S5.P(d.foto) ? '<div class="s5-ficha-img" data-gallery>' + S5.img(d.foto, { noCaption: true }) + '</div>' : '') +
        kv([['Síntoma', esc(d.sintoma)], ['Causas', '<ul>' + d.causas.map((c) => '<li>' + inl(c) + '</li>').join('') + '</ul>'], ['Solución', '<ol>' + d.solucion.map((c) => '<li>' + inl(c) + '</li>').join('') + '</ol>'], ['Prevención', esc(d.prevencion)], ['Ver', secA(d.ref) + (d.fuente ? ' · ' + ext(d.fuente[1], d.fuente[0]) : '')]]) + '</article>';
    }
    function draw() {
      const list = L.filter((d) => (!cat || d.cat === cat) && (!q || match(q, [d.n, d.sintoma, d.causas.join(' '), d.solucion.join(' '), d.cat].join(' '))));
      $('#dfL', el).innerHTML = list.map(card).join('') || '<div class="empty-state">Sin resultados.</div>';
      if (open) { const o = document.getElementById('def-' + open); if (o) { setTimeout(() => { o.scrollIntoView({ block: 'center' }); o.classList.add('s5-flash'); }, 80); } open = null; }
    }
    el.addEventListener('click', (e) => { const b = e.target.closest('#dfC [data-v]'); if (b) { cat = b.dataset.v; $$('#dfC .chip', el).forEach((c) => c.setAttribute('aria-pressed', c === b)); draw(); } });
    $('#dfQ', el).addEventListener('input', (e) => { q = e.target.value; draw(); });
    draw();
  };

  /* ======================= Códigos de error ======================= */
  W.errores = function (el, p) {
    const L = D.errores || [];
    let q = (p && p.q) || '', ret = false;
    el.innerHTML = '<div class="hms-box s5-errbox">' + ic('alert') + '<input id="erQ" type="search" inputmode="search" placeholder="Código (p. ej. 32 o ER32) o palabra del mensaje" aria-label="Buscar código de error" value="' + esc(q) + '"></div>' +
      '<label class="check" style="margin:8px 0"><input type="checkbox" id="erR"> Mostrar códigos retirados por UltiMaker</label><p class="small muted" id="erK"></p><div id="erL" class="s5-acc"></div>' +
      '<p class="small muted">Solo se incluyen códigos publicados por UltiMaker para la serie S. Si la pantalla muestra un código que no está en la lista, anote el texto exacto y consulte ' + S5.secLink('17.3') + '.</p>';
    function draw() {
      const qq = q.trim().replace(/^er\s*/i, '');
      const list = L.filter((x) => (ret || !x.retirado || (qq && /^\d+$/.test(qq))) && (!qq || (/^\d+$/.test(qq) ? x.c.replace(/\D/g, '') === qq || x.c.replace(/\D/g, '').indexOf(qq) === 0 : match(q, [x.c, x.msg, x.en, x.desc, x.causa, x.comp].join(' ')))));
      $('#erK', el).textContent = list.length + ' códigos';
      $('#erL', el).innerHTML = list.map((x) => '<details class="card flat s5-item" id="er-' + esc(x.c) + '"' + (list.length <= 2 ? ' open' : '') + '><summary><span class="badge ' + (x.g === 'Alta' ? 'red' : x.g === 'Media' ? 'amber' : 'gray') + ' mono">' + esc(x.c) + '</span><b>' + esc(x.msg) + '</b>' + (x.retirado ? '<span class="badge gray">Retirado</span>' : '') + '</summary>' +
        kv([['Mensaje (inglés)', '<i>' + esc(x.en) + '</i>'], ['Qué significa', esc(x.desc)], ['Causa probable', esc(x.causa)], ['Componente', esc(x.comp)], ['Comprobaciones', esc(x.check)], ['Solución', inl(x.sol)], ['Gravedad', esc(x.g)], ['¿Detener la impresora?', esc(x.parar)], ['Cuándo llamar a soporte', esc(x.soporte)], ['Fuente', ext(x.url, 'Artículo oficial de UltiMaker')]]) + '</details>').join('') || '<div class="empty-state">' + ic('search') + '<p>Ningún código coincide.</p></div>';
    }
    $('#erQ', el).addEventListener('input', (e) => { q = e.target.value; draw(); });
    $('#erR', el).addEventListener('change', (e) => { ret = e.target.checked; draw(); });
    draw();
  };

  /* ======================= Accesorios ======================= */
  W.accesorios = function (el, p) {
    const L = D.accesorios || [];
    const cats = [...new Set(L.map((x) => x.cat))].map((c) => [c, (L.find((x) => x.cat === c) || {}).catT || c]);
    const prios = [...new Set(L.map((x) => x.prio))].map((c) => [c, (L.find((x) => x.prio === c) || {}).prioT || c]);
    let cat = '', prio = '', q = (p && p.q) || '';
    const price = (x) => (x.precio && x.precio.amount != null ? '<b>' + esc(x.precio.currency) + ' ' + Number(x.precio.amount).toLocaleString('es-PA', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + '</b><br><span class="small muted">' + ext(x.precio.source_url, 'fuente') + ', consultado el ' + esc(S5.fmtShort(x.precio.checked)) + '</span>' : '<span class="badge gray">Precio no publicado</span>');
    el.innerHTML = '<div class="filters">' + search('acQ', 'Buscar accesorio, referencia o función', q) +
      '<select class="input" id="acC" aria-label="Categoría"><option value="">Todas las categorías</option>' + cats.map((c) => '<option value="' + esc(c[0]) + '">' + esc(c[1]) + '</option>').join('') + '</select>' +
      '<select class="input" id="acP" aria-label="Prioridad"><option value="">Todas las prioridades</option>' + prios.map((c) => '<option value="' + esc(c[0]) + '">' + esc(c[1]) + '</option>').join('') + '</select></div>' +
      '<p class="small muted" id="acK"></p><div id="acL" class="grid c2 s5-fichas"></div>' +
      '<div class="callout notice"><div class="ico">' + ic('info', 'sm') + '</div><div><b class="sig">INFORMACIÓN</b> <b>Precios y disponibilidad</b><p>Los precios cambian y varían según el país y el distribuidor; se muestran solo como referencia, con la fecha de consulta y sin impuestos ni envío. Para la compra institucional, solicite cotización al distribuidor autorizado de UltiMaker.</p></div></div>';
    function draw() {
      const list = L.filter((x) => (!cat || x.cat === cat) && (!prio || x.prio === prio) && (!q || match(q, [x.n, x.pn, x.funcion, x.compat, x.catT, x.prioT].join(' '))));
      $('#acK', el).textContent = list.length + ' de ' + L.length + ' productos';
      $('#acL', el).innerHTML = list.map((x) => '<article class="card s5-ficha s5-acc-card" id="acc-' + esc(x.id) + '"><div class="s5-ficha-h"><h3>' + esc(x.n) + '</h3></div>' +
        '<div class="row" style="margin:-4px 0 8px"><span class="badge blue">' + esc(x.catT) + '</span><span class="badge outline">' + esc(x.prioT) + '</span>' + (x.original ? '<span class="badge green">Original UltiMaker</span>' : '<span class="badge gray">Tercero</span>') + '</div>' +
        kv([['Fabricante', esc(x.fab)], ['Referencia', x.pn ? '<span class="mono">' + esc(x.pn) + '</span>' + (x.pnSrc ? ' · ' + ext(x.pnSrc, 'origen') : '') : '—'], ['Función', esc(x.funcion)], ['Beneficios', (x.beneficios || []).length ? '<ul>' + x.beneficios.map((b) => '<li>' + esc(b) + '</li>').join('') + '</ul>' : ''], ['Compatibilidad', esc(x.compat)], ['Características', (x.caract || []).length ? '<ul>' + x.caract.map((b) => '<li>' + esc(b) + '</li>').join('') + '</ul>' : ''], ['Instalación', esc(x.inst) + (x.dif ? ' <span class="small muted">(dificultad ' + esc(x.dif) + ')</span>' : '')], ['Precio de referencia', price(x)], ['Notas', esc(x.notas)]]) +
        '<div class="row">' + (x.buy ? '<a class="btn sm primary" href="' + esc(x.buy) + '" target="_blank" rel="noopener">' + ic('cart', 'sm') + 'Ver en tienda</a>' : '') + (x.doc ? '<a class="btn sm" href="' + esc(x.doc) + '" target="_blank" rel="noopener">' + ic('book', 'sm') + 'Documentación</a>' : '') + '</div></article>').join('') || '<div class="empty-state">Sin resultados.</div>';
    }
    $('#acQ', el).addEventListener('input', (e) => { q = e.target.value; draw(); });
    $('#acC', el).addEventListener('change', (e) => { cat = e.target.value; draw(); });
    $('#acP', el).addEventListener('change', (e) => { prio = e.target.value; draw(); });
    draw();
  };

  /* ======================= Vídeos ======================= */
  W.videos = function (el, p) {
    const L = D.videos || [];
    let of = '', lang = '', cap = '', q = '';
    const langs = [...new Set(L.map((v) => v.lang))];
    const caps = [...new Set(L.reduce((a, v) => a.concat(v.caps || []), []))].sort((a, b) => a - b);
    el.innerHTML = '<div class="filters">' + chips('vdO', [['', 'Todos', L.length], ['1', 'Oficiales UltiMaker', L.filter((v) => v.oficial).length], ['0', 'Complementarios', L.filter((v) => !v.oficial).length]], '') +
      '<select class="input" id="vdL" aria-label="Idioma"><option value="">Todos los idiomas</option>' + langs.map((x) => '<option>' + esc(x) + '</option>').join('') + '</select>' +
      '<select class="input" id="vdC" aria-label="Capítulo"><option value="">Todos los capítulos</option>' + caps.map((c) => '<option value="' + c + '">Cap. ' + c + ' · ' + esc((S5.chapterByNum[c] || {}).titulo || '') + '</option>').join('') + '</select>' + search('vdQ', 'Buscar vídeo') + '</div>' +
      '<p class="small muted">' + ic('info', 'sm') + ' Los vídeos se abren en YouTube y requieren internet. Si un vídeo complementario contradice el manual o la documentación oficial, siga la documentación oficial.</p><div class="vgrid" id="vdG"></div>';
    function draw() {
      const list = L.filter((v) => (of === '' || String(+v.oficial) === of) && (!lang || v.lang === lang) && (!cap || (v.caps || []).indexOf(+cap) >= 0) && (!q || match(q, [v.t, v.canal, v.tema, v.desc, v.nota].join(' '))));
      $('#vdG', el).innerHTML = list.map(S5.videoCard).join('') || '<div class="empty-state">Sin resultados.</div>';
    }
    el.addEventListener('click', (e) => { const b = e.target.closest('#vdO [data-v]'); if (b) { of = b.dataset.v; $$('#vdO .chip', el).forEach((c) => c.setAttribute('aria-pressed', c === b)); draw(); } });
    $('#vdL', el).addEventListener('change', (e) => { lang = e.target.value; draw(); });
    $('#vdC', el).addEventListener('change', (e) => { cap = e.target.value; draw(); });
    $('#vdQ', el).addEventListener('input', (e) => { q = e.target.value; draw(); });
    draw();
    if (p && p.v) { const c = document.getElementById('v-' + p.v); if (c) setTimeout(() => { c.scrollIntoView({ block: 'center' }); c.classList.add('flash'); }, 100); }
  };

  /* ======================= Glosario ======================= */
  W.glosario = function (el, p) {
    const L = D.glosario || [];
    let q = (p && p.q) || '';
    el.innerHTML = '<div class="filters">' + search('glQ', 'Buscar término en español o en inglés', q) + '</div><div class="table-wrap"><table class="t"><thead><tr><th>Término</th><th>En inglés</th><th>Definición</th></tr></thead><tbody id="glB"></tbody></table></div>';
    function draw() {
      $('#glB', el).innerHTML = L.filter((g) => !q || match(q, g.t + ' ' + g.en + ' ' + g.d)).map((g) => '<tr><td><b>' + esc(g.t) + '</b></td><td><i>' + esc(g.en) + '</i></td><td>' + esc(g.d) + '</td></tr>').join('') || '<tr><td colspan="3" class="muted">Sin resultados.</td></tr>';
    }
    $('#glQ', el).addEventListener('input', (e) => { q = e.target.value; draw(); });
    draw();
  };

  /* ======================= Referencias ======================= */
  W.referencias = function (el) {
    const L = D.referencias || [];
    let q = '';
    el.innerHTML = '<div class="filters">' + search('rfQ', 'Buscar referencia') + '</div><p class="small muted">Fecha de consulta de todos los enlaces: ' + esc(S5.fmtDate(D.fechaRef)) + '. Los artículos de soporte de UltiMaker están en inglés.</p><div id="rfL"></div>';
    function draw() {
      const list = L.filter((r) => !q || match(q, [r.t, r.autor, r.desc, r.cat].join(' ')));
      const cats = [...new Set(list.map((r) => r.cat))];
      $('#rfL', el).innerHTML = cats.map((c) => '<h3 class="s5-h3">' + esc(c) + '</h3><div class="table-wrap"><table class="t"><thead><tr><th>Título</th><th>Autor</th><th>Descripción</th><th>Enlace</th></tr></thead><tbody>' +
        list.filter((r) => r.cat === c).map((r) => '<tr><td>' + esc(r.t) + '</td><td>' + esc(r.autor) + '</td><td>' + esc(r.desc) + '</td><td>' + ext(r.url, 'abrir') + '</td></tr>').join('') + '</tbody></table></div>').join('') || '<div class="empty-state">Sin resultados.</div>';
    }
    $('#rfQ', el).addEventListener('input', (e) => { q = e.target.value; draw(); });
    draw();
  };

  /* ======================= Créditos de las imágenes ======================= */
  W.creditos = function (el) {
    const L = Object.values(D.photos || {});
    let q = '';
    el.innerHTML = '<div class="filters">' + search('crdQ', 'Buscar imagen o crédito') + '</div><div class="table-wrap"><table class="t"><thead><tr><th></th><th>Imagen</th><th>Tipo</th><th>Uso en el manual</th><th>Crédito</th><th>Origen</th></tr></thead><tbody id="crdB"></tbody></table></div>' +
      '<p class="small muted">Las imágenes oficiales © UltiMaker se reproducen con fines de formación interna. Antes de distribuir el manual fuera de la institución, solicite autorización a UltiMaker (apartado ' + S5.secLink('1.5') + ').</p>';
    function draw() {
      $('#crdB', el).innerHTML = L.filter((p) => !q || match(q, p.cap + ' ' + p.credito + ' ' + (p.figs || []).join(' '))).map((p) => '<tr><td style="width:72px"><img class="thumb s5-thumb" src="' + esc(p.src) + '" alt="" loading="lazy"></td><td>' + esc(p.cap) + '</td><td>' + esc((S5.TIPO_FOTO[p.tipo] || p.tipo).split(' (')[0]) + '</td><td>' + esc((p.figs || []).join(', ') || 'Portada / módulo') + '</td><td>' + esc(p.credito) + '</td><td>' + ext(p.url, 'origen') + '</td></tr>').join('');
    }
    $('#crdQ', el).addEventListener('input', (e) => { q = e.target.value; draw(); });
    draw();
  };

  /* ======================= Listas de comprobación ======================= */
  W.checklist = function (el, id) {
    const C = (D.checklists || []).find((c) => c.id === id);
    if (!C) { el.innerHTML = '<p class="small muted">Lista no disponible.</p>'; return; }
    const key = 'lista.' + id;
    function draw() {
      const st = S5.store.get(key, {}); const n = C.items.filter((x, i) => st[i]).length, tot = C.items.length;
      el.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:8px"><b>' + ic(C.icon || 'checkSq', 'sm') + ' ' + esc(el.dataset.title || C.t) + '</b><span class="small muted">' + n + ' / ' + tot + '</span></div><div class="meter" style="margin-bottom:12px"><i style="width:' + (n / tot * 100) + '%"></i></div>' +
        '<div class="s5-checklist">' + C.items.map((it, i) => '<label class="check s5-ck' + (st[i] ? ' on' : '') + '"><input type="checkbox" data-i="' + i + '"' + (st[i] ? ' checked' : '') + '> <span>' + inl(it) + '</span></label>').join('') + '</div>' +
        '<div class="row" style="margin-top:12px"><button class="btn sm" type="button" data-clear>' + ic('refresh', 'sm') + 'Reiniciar</button>' +
        (n === tot && S5.addLog ? '<button class="btn sm green" type="button" data-log>' + ic('clipboard', 'sm') + 'Anotar en el registro</button>' : '') +
        (n === tot ? '<span class="badge green">' + ic('check', 'sm') + ' Lista completa</span>' : '') + '</div>';
    }
    el.addEventListener('change', (e) => { const i = e.target.dataset.i; if (i == null) return; const st = S5.store.get(key, {}); if (e.target.checked) st[i] = 1; else delete st[i]; S5.store.set(key, st); draw(); });
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-clear]')) { S5.store.set(key, {}); draw(); }
      if (e.target.closest('[data-log]')) { S5.addLog({ tipo: /antes|durante|despues/.test(id) ? 'Impresión' : 'Preventivo', componente: 'General', descripcion: 'Lista de comprobación completada: ' + C.t, estado: 'Cerrado', observaciones: '' }); S5.store.set(key, {}); S5.toast('Anotado en el registro'); draw(); }
    });
    draw();
  };
})();
