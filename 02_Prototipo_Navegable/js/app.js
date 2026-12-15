/* =====================================================================
   Manual interactivo UltiMaker S5 — núcleo de la aplicación
   Utilidades, almacenamiento local, imágenes y visor, tema, barra lateral,
   enrutador por hash, vistas (inicio, capítulos, índice, marcadores,
   biblioteca multimedia, acerca de) y procedimientos paso a paso.
   No se comunica con la impresora ni con servicios externos.
   Datos: data/chapters.js, data/modules.js, data/search-index.js
   (generados por 01_Manual_PDF/Fuente_Editable/generar.js).
   ===================================================================== */
(function () {
  'use strict';
  const S5 = window.S5 = window.S5 || {};
  const D = S5.data || {};
  /* Ruta relativa del PDF según la versión indicada en config.json (Fuente_Editable). */
  S5.PDF = '../01_Manual_PDF/Manual_Ultimaker_S5_V' + ((D.meta && D.meta.version) || '1.0') + '.pdf';
  const CH = S5.chapters || [];
  S5.W = S5.W || {};

  /* ---------- Utilidades ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const ic = (n, c) => (S5.icon ? S5.icon(n, c) : '');
  Object.assign(S5, { $, $$, esc, norm, ic });

  /* Texto con **negrita** y [enlace](url) de los datos */
  S5.inl = function (s) {
    let t = esc(s);
    t = t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    t = t.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    return t;
  };

  /* ---------- Almacenamiento local (tolerante a fallos) ---------- */
  const mem = {};
  S5.store = {
    get(k, d) {
      try { const v = localStorage.getItem('s5.' + k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); }
      catch (e) { return k in mem ? mem[k] : d; }
    },
    set(k, v) {
      mem[k] = v;
      try { localStorage.setItem('s5.' + k, JSON.stringify(v)); return true; } catch (e) { return false; }
    },
    del(k) { delete mem[k]; try { localStorage.removeItem('s5.' + k); } catch (e) { /* sin almacenamiento */ } }
  };

  /* ---------- Fechas, descargas y CSV ---------- */
  const pad = (n) => (n < 10 ? '0' : '') + n;
  S5.today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  S5.parseDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  S5.isoDate = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  S5.addDays = (s, n) => { const d = S5.parseDate(s); if (!d) return ''; d.setDate(d.getDate() + n); return S5.isoDate(d); };
  S5.daysBetween = (a, b) => { const x = S5.parseDate(a), y = S5.parseDate(b); return x && y ? Math.round((y - x) / 86400000) : null; };
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  S5.MESES = MESES;
  S5.fmtDate = (s) => { const d = S5.parseDate(s); return d ? d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear() : (s || ''); };
  S5.fmtShort = (s) => { const d = S5.parseDate(s); return d ? pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() : (s || ''); };

  S5.download = function (name, content, mime) {
    const blob = new Blob([content], { type: (mime || 'text/plain') + ';charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  };
  S5.toCSV = function (rows) {
    const q = (v) => { const s = String(v == null ? '' : v); return /[",\n;\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    return '﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n');
  };
  S5.parseCSV = function (text) {
    const rows = []; let row = [], cur = '', q = false;
    text = String(text).replace(/^﻿/, '');
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ',' || c === ';') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c !== '\r') cur += c;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows.filter((r) => r.some((x) => x.trim() !== ''));
  };
  S5.readFile = function (input, cb) {
    const f = input.files && input.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { try { cb(rd.result, f.name); } catch (err) { window.alert('No se pudo importar el archivo: ' + err.message); } input.value = ''; };
    rd.readAsText(f);
  };
  S5.uid = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* ---------- Avisos y ventanas ---------- */
  S5.toast = function (msg) {
    let z = $('.toast-zone');
    if (!z) { z = document.createElement('div'); z.className = 'toast-zone'; z.setAttribute('role', 'status'); document.body.appendChild(z); }
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = ic('check', 'sm') + '<span>' + esc(msg) + '</span>';
    z.appendChild(t); setTimeout(() => t.remove(), 2800);
  };
  S5.modal = function (o) {
    const prev = document.activeElement;
    const bd = document.createElement('div'); bd.className = 'modal-backdrop';
    bd.innerHTML = '<div class="modal ' + (o.size || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(o.title || '') + '">' +
      (o.raw ? o.body : '<div class="modal-head"><h2>' + esc(o.title || '') + '</h2><button class="icon-btn" type="button" data-close aria-label="Cerrar">' + ic('x') + '</button></div><div class="modal-body">' + o.body + '</div>') + '</div>';
    const close = () => { bd.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); if (o.onClose) o.onClose(); };
    const onKey = (e) => { if (e.key === 'Escape' && document.body.lastElementChild === bd) close(); };
    bd.addEventListener('mousedown', (e) => { if (e.target === bd) close(); });
    bd.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', onKey);
    bd.s5close = close;
    document.body.appendChild(bd);
    const f = bd.querySelector('input:not([type=hidden]), select, textarea, button:not([data-close])') || bd.querySelector('button');
    if (f && !o.noFocus) setTimeout(() => f.focus(), 30);
    return { el: bd, close };
  };

  /* ---------- Imágenes ---------- */
  S5.P = (k) => (D.photos || {})[k];
  const TIPO_FOTO = { oficial: 'Imagen oficial de UltiMaker', foto: 'Fotografía de referencia (licencia libre)', captura: 'Captura de pantalla de UltiMaker Cura 5.1.0', esquema: 'Esquema explicativo (no es una fotografía)' };
  S5.TIPO_FOTO = TIPO_FOTO;
  S5.img = function (k, o) {
    o = o || {};
    const p = S5.P(k);
    if (!p) return '<figure class="photo-slot none"><div class="ph-frame"><div class="ph-placeholder">' + ic('image', 'lg') + '<span>Sin imagen</span></div></div></figure>';
    return '<figure class="photo-slot loaded' + (p.tipo === 'captura' ? ' s5-screen' : '') + (o.cls ? ' ' + o.cls : '') + '" data-key="' + esc(k) + '"><div class="ph-frame' + (o.ratio ? ' ' + o.ratio : '') + '">' +
      '<img src="' + esc(p.src) + '" alt="' + esc(p.cap) + '" loading="lazy" decoding="async" data-key="' + esc(k) + '"></div>' +
      (o.noCaption ? '' : '<figcaption>' + (o.fig && p.figs && p.figs.length ? '<b>' + esc(p.figs[0]) + '.</b> ' : '') + esc(p.cap) + (o.noCredit ? '' : ' <span class="src">' + esc(p.credito) + '</span>') + '</figcaption>') + '</figure>';
  };
  S5.thumb = (k, alt) => { const p = S5.P(k); return p ? '<img src="' + esc(p.src) + '" alt="' + esc(alt == null ? p.cap : alt) + '" loading="lazy" decoding="async">' : ''; };

  /* Visor de imágenes a pantalla completa (zoom, flechas, deslizar) */
  S5.lightbox = function (keys, start) {
    keys = keys.filter((k) => S5.P(k)); if (!keys.length) return;
    let i = Math.max(0, Math.min(start || 0, keys.length - 1)), zoom = false;
    const prev = document.activeElement;
    const bd = document.createElement('div'); bd.className = 'lightbox'; bd.setAttribute('role', 'dialog'); bd.setAttribute('aria-modal', 'true'); bd.setAttribute('aria-label', 'Imagen ampliada');
    function draw() {
      const p = S5.P(keys[i]);
      bd.innerHTML = '<div class="lb-top"><span class="lb-count">' + (keys.length > 1 ? (i + 1) + ' / ' + keys.length : '') + '</span><span class="lb-title">' + esc((p.figs && p.figs[0] ? p.figs[0] + '. ' : '') + p.cap) + '</span>' +
        '<button class="lb-btn" type="button" data-lb="zoom" aria-label="Acercar o alejar" title="Acercar o alejar">' + ic(zoom ? 'minus' : 'plus') + '</button>' +
        '<button class="lb-btn" type="button" data-lb="close" aria-label="Cerrar (Esc)" title="Cerrar (Esc)">' + ic('x') + '</button></div>' +
        '<div class="lb-stage' + (zoom ? ' zoom' : '') + '"><img src="' + esc(p.src) + '" alt="' + esc(p.cap) + '" data-lb="zoom"></div>' +
        (keys.length > 1 ? '<button class="lb-nav prev" type="button" data-lb="prev" aria-label="Imagen anterior">' + ic('chevL') + '</button><button class="lb-nav next" type="button" data-lb="next" aria-label="Imagen siguiente">' + ic('chevR') + '</button>' : '') +
        '<div class="lb-cap">' + esc(TIPO_FOTO[p.tipo] || '') + ' · <span class="src">' + esc(p.credito) + '</span></div>';
    }
    const close = () => { bd.remove(); document.removeEventListener('keydown', onKey); document.body.classList.remove('lb-open'); if (prev && prev.focus) prev.focus(); };
    const move = (d) => { i = (i + d + keys.length) % keys.length; zoom = false; draw(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') move(1); else if (e.key === 'ArrowLeft') move(-1); };
    bd.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lb]');
      if (!b) { if (e.target === bd || e.target.classList.contains('lb-stage')) close(); return; }
      const a = b.dataset.lb;
      if (a === 'close') close(); else if (a === 'prev') move(-1); else if (a === 'next') move(1);
      else if (a === 'zoom') { zoom = !zoom; draw(); }
    });
    let x0 = null;
    bd.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    bd.addEventListener('touchend', (e) => { if (x0 == null || zoom) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1); x0 = null; });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(bd); document.body.classList.add('lb-open'); draw();
    const c = bd.querySelector('[data-lb="close"]'); if (c) c.focus();
  };

  /* ---------- Código QR (local, sin servicios externos) ---------- */
  S5.qr = function (text, size) {
    if (typeof window.qrcode !== 'function' || !text) return '';
    try {
      const q = window.qrcode(0, 'M'); q.addData(text); q.make();
      return '<span class="qr" style="width:' + (size || 120) + 'px;height:' + (size || 120) + 'px">' + q.createSvgTag({ cellSize: 4, margin: 16, scalable: true, alt: 'Código QR', title: 'Código QR' }) + '</span>';
    } catch (e) { return ''; }
  };
  /* QR del manual: solo si config.json tiene url_publicada; nunca se inventa una dirección */
  S5.qrManual = function (size) {
    const url = (D.meta || {}).url;
    return url ? '<a class="s5-qr-link" href="' + esc(url) + '" aria-label="Abrir manual en línea">' +
      S5.qr(url, size || 120) + '<span>Abrir manual en línea</span></a>' : '<div class="s5-qr-ph" style="width:' + (size || 120) + 'px;height:' + (size || 120) + 'px"><span>Espacio reservado para el código QR</span></div>';
  };
  S5.qrModal = function (url, title, sub) {
    S5.modal({ title: title || 'Código QR', body: '<div class="qr-big">' + S5.qr(url, 240) + '<p><b>Escanee con la cámara del teléfono</b></p><p class="small muted">' + esc(sub || 'Abre el vídeo en el teléfono. Requiere internet en el teléfono.') + '</p></div>' });
  };

  /* ---------- Capítulos, apartados y procedimientos ---------- */
  S5.chapterByNum = {};
  CH.forEach((c) => { S5.chapterByNum[c.n] = c; });
  S5.partOf = (n) => (D.parts || []).find((p) => p.caps.indexOf(+n) >= 0);
  S5.secTitle = function (id) {
    const c = S5.chapterByNum[parseInt(id, 10)]; if (!c) return String(id);
    const s = c.secs.find((x) => x.id === String(id));
    return s ? s.id + ' ' + s.t : c.n + '. ' + c.titulo;
  };
  S5.secLink = (id, label) => '<a class="xref" href="#/cap/' + parseInt(id, 10) + (String(id).indexOf('.') > 0 ? '/' + id : '') + '">' + esc(label || id) + '</a>';
  S5.videosForChapter = (n) => (D.videos || []).filter((v) => (v.caps || []).indexOf(+n) >= 0);
  S5.photosForChapter = (n) => Object.values(D.photos || {}).filter((p) => (p.figs || []).some((f) => parseInt(f.replace(/\D+/, ''), 10) === +n));
  S5.cleanTitle = (t) => String(t || '').replace(/\|\s*\|/g, '|').replace(/\s{2,}/g, ' ').trim();

  /* ---------- Marcadores y lectura ---------- */
  S5.isBookmarked = (id) => S5.store.get('marcadores', []).some((b) => b.id === String(id));
  S5.toggleBookmark = function (id) {
    id = String(id);
    let b = S5.store.get('marcadores', []);
    if (b.some((x) => x.id === id)) { b = b.filter((x) => x.id !== id); S5.toast('Marcador eliminado'); }
    else { b.unshift({ id: id, fecha: S5.today() }); S5.toast('Marcador agregado'); }
    S5.store.set('marcadores', b); S5.renderSidebar(); return S5.isBookmarked(id);
  };
  S5.markRead = function (n) { const r = S5.store.get('leidos', {}); if (!r[n]) { r[n] = S5.today(); S5.store.set('leidos', r); S5.renderSidebar(); } };

  /* ---------- Tema claro / oscuro ---------- */
  function effectiveTheme() {
    const t = S5.store.get('tema', null);
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme() {
    const t = S5.store.get('tema', null);
    if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme');
    const b = $('#themeBtn');
    if (b) { const d = effectiveTheme() === 'dark'; b.innerHTML = ic(d ? 'sun' : 'moon'); b.setAttribute('aria-label', d ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'); b.title = b.getAttribute('aria-label'); }
  }
  S5.toggleTheme = function () { S5.store.set('tema', effectiveTheme() === 'dark' ? 'light' : 'dark'); applyTheme(); };

  /* ---------- Herramientas (rutas de módulo) ---------- */
  S5.TOOLS = [
    { href: '#/componentes', icon: 'target', t: 'Visor de componentes', d: 'Puntos interactivos sobre la S5' },
    { href: '#/diagnostico', icon: 'pulse', t: 'Asistente de diagnóstico', d: '10 árboles de decisión' },
    { href: '#/mantenimiento', icon: 'calendar', t: 'Calendario de mantenimiento', d: 'Estados, historial y exportación' },
    { href: '#/registro', icon: 'clipboard', t: 'Registro de mantenimiento', d: 'Altas, búsqueda, CSV y JSON' },
    { href: '#/listas', icon: 'checkSq', t: 'Listas de comprobación', d: 'Antes, durante y después de imprimir' },
    { href: '#/averias', icon: 'wrench', t: 'Mantenimiento correctivo', d: 'Problemas, causas y solución' },
    { href: '#/defectos', icon: 'grid', t: 'Defectos de impresión', d: 'Biblioteca por categoría' },
    { href: '#/errores', icon: 'alert', t: 'Códigos de error', d: 'Lista oficial con buscador' },
    { href: '#/materiales', icon: 'spool', t: 'Selector de materiales', d: 'Fichas y matriz comparativa' },
    { href: '#/accesorios', icon: 'cart', t: 'Accesorios y repuestos', d: 'Catálogo con precios verificados' },
    { href: '#/calculadora', icon: 'calc', t: 'Calculadora de costo', d: 'Estimación de energía y material' },
    { href: '#/videos', icon: 'video', t: 'Biblioteca de vídeos', d: 'Oficiales y complementarios' },
    { href: '#/multimedia', icon: 'image', t: 'Biblioteca multimedia', d: 'Imágenes, esquemas y capturas' },
    { href: '#/glosario', icon: 'book', t: 'Glosario', d: 'Términos en español e inglés' }
  ];

  /* ---------- Barra lateral ---------- */
  S5.renderSidebar = function () {
    const sb = $('#sidebar'); if (!sb) return;
    const leidos = S5.store.get('leidos', {});
    const marks = S5.store.get('marcadores', []).map((b) => b.id);
    const saved = S5.store.get('gruposCerrados', {});
    const curCap = +((location.hash.match(/^#\/cap\/(\d+)/) || [])[1] || 0);
    const DEF = { herr: true };
    (D.parts || []).forEach((pt) => { DEF['p' + pt.id] = pt.caps.indexOf(curCap) < 0; });
    const collapsed = {};
    Object.keys(DEF).concat(Object.keys(saved)).forEach((k) => { collapsed[k] = k in saved ? saved[k] : DEF[k]; });
    (D.parts || []).forEach((pt) => { if (pt.caps.indexOf(curCap) >= 0) collapsed['p' + pt.id] = false; });
    const cur = location.hash.split('?')[0] || '#/';
    const link = (href, num, label, extra) => '<li><a class="side-link' + (cur === href || (href !== '#/' && cur.indexOf(href + '/') === 0) ? ' active' : '') + '" href="' + href + '">' + num + '<span>' + esc(label) + '</span>' + (extra || '') + '</a></li>';
    const nIc = (n) => '<span class="num">' + ic(n, 'sm') + '</span>';
    let html = '<div class="side-filter">' + ic('search', 'sm') + '<input id="sideFilter" type="search" placeholder="Filtrar capítulos y herramientas" aria-label="Filtrar capítulos y herramientas"></div>';
    html += group('nav', 'Navegación', [
      link('#/', nIc('home'), 'Inicio'),
      link('#/indice', nIc('list'), 'Índice completo'),
      link('#/marcadores', nIc('bookmark'), 'Marcadores', marks.length ? '<span class="badge" style="margin-left:auto">' + marks.length + '</span>' : ''),
      link('#/acerca', nIc('info'), 'Acerca del manual')
    ].join(''));
    (D.parts || []).forEach((pt) => {
      html += group('p' + pt.id, 'Parte ' + pt.id + ' · ' + pt.titulo, pt.caps.map((n) => {
        const c = S5.chapterByNum[n]; if (!c) return '';
        const dot = '<span class="dot ' + (marks.indexOf(String(n)) >= 0 ? 'mark' : leidos[n] ? 'read' : '') + '"' + (leidos[n] ? ' title="Visitado"' : '') + '></span>';
        return link('#/cap/' + n, '<span class="num">' + n + '</span>', c.titulo, dot);
      }).join(''));
    });
    html += group('herr', 'Herramientas interactivas', S5.TOOLS.map((t) => link(t.href, nIc(t.icon), t.t)).join(''));
    sb.innerHTML = html;
    function group(id, title, inner) {
      return '<div class="side-group' + (collapsed[id] ? ' collapsed' : '') + '" data-g="' + id + '"><button type="button" aria-expanded="' + !collapsed[id] + '">' + esc(title) + ic('chevD', 'sm') + '</button><ul>' + inner + '</ul></div>';
    }
  };
  function bindSidebar() {
    const sb = $('#sidebar');
    sb.addEventListener('click', (e) => {
      const g = e.target.closest('.side-group > button');
      if (g) {
        const box = g.parentElement; box.classList.toggle('collapsed');
        const c = S5.store.get('gruposCerrados', {}); c[box.dataset.g] = box.classList.contains('collapsed'); S5.store.set('gruposCerrados', c);
        g.setAttribute('aria-expanded', !box.classList.contains('collapsed'));
      }
      if (e.target.closest('.side-link')) document.body.classList.remove('nav-open');
    });
    sb.addEventListener('input', (e) => {
      if (e.target.id !== 'sideFilter') return;
      const q = norm(e.target.value.trim());
      $$('.side-link', sb).forEach((a) => { a.parentElement.style.display = !q || norm(a.textContent).indexOf(q) >= 0 ? '' : 'none'; });
      $$('.side-group', sb).forEach((g) => { if (q) g.classList.remove('collapsed'); });
    });
  }

  /* ---------- Enrutador ---------- */
  S5.routes = [];
  S5.route = (re, fn) => S5.routes.push([re, fn]);
  S5.setHash = (h) => { try { history.replaceState(null, '', location.href.split('#')[0] + h); } catch (e) { /* sin historial */ } };
  S5.params = () => { const q = location.hash.split('?')[1] || ''; const o = {}; q.split('&').forEach((kv) => { const i = kv.indexOf('='); const k = i < 0 ? kv : kv.slice(0, i); if (k) o[decodeURIComponent(k)] = decodeURIComponent((i < 0 ? '' : kv.slice(i + 1)).replace(/\+/g, ' ')); }); return o; };
  function render() {
    const path = (location.hash.slice(1) || '/').split('?')[0];
    const old = $('#main'); const main = old.cloneNode(false); old.replaceWith(main);
    let found = false;
    for (const [re, fn] of S5.routes) {
      const m = path.match(re);
      if (m) {
        found = true;
        try { fn(main, m); } catch (err) { if (window.console) console.error(err); main.innerHTML = '<div class="page"><div class="callout danger"><div class="ico">' + ic('alert', 'sm') + '</div><div><b class="sig">ERROR</b><p>No se pudo mostrar esta sección: ' + esc(err.message) + '</p></div></div></div>'; }
        break;
      }
    }
    if (!found) main.innerHTML = '<div class="page"><div class="empty-state">' + ic('help') + '<h2>Página no encontrada</h2><p><a href="#/">Volver al inicio</a></p></div></div>';
    const M = D.meta || {};
    main.insertAdjacentHTML('beforeend', '<footer class="footer"><span>' + esc(M.titulo || 'ULTIMAKER S5') + ' · ' + esc(M.subtitulo || '') + ' · Versión ' + esc(M.version || '') + ' (' + esc(S5.fmtDate(M.fecha)) + ')</span><span>' + esc(M.org || '') + ' · ' + esc(M.div || '') + ' · ' + esc(M.lab || '') + '. Herramienta de consulta: no controla la impresora. Imágenes oficiales © UltiMaker, usadas con fines de formación interna.</span></footer>');
    S5.renderSidebar();
    S5.enhance(main);
    const sec = path.match(/^\/cap\/\d+\/([\d.]+)$/);
    const pr = S5.params().p;
    if (pr) { const el = document.getElementById(pr); if (el) setTimeout(() => { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('s5-flash'); }, 120); }
    else if (sec && !main.querySelector('.sec-nav')) { const el = document.getElementById('s-' + sec[1]); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
    else window.scrollTo(0, 0);
    const rp = $('#readProgress'); if (rp) rp.style.width = '0';
    const h1 = main.querySelector('h1');
    document.title = (h1 ? h1.textContent.trim() + ' · ' : '') + 'Manual UltiMaker S5';
    if (h1) h1.setAttribute('tabindex', '-1');
  }
  S5.render = render;

  /* Activa módulos, listas de comprobación y procedimientos dentro de un bloque */
  S5.enhance = function (root) {
    $$('[data-mod]', root).forEach((el) => {
      if (el.dataset.ready) return; el.dataset.ready = '1';
      const fn = S5.W[el.dataset.mod];
      if (fn) { try { fn(el, S5.params()); } catch (err) { if (window.console) console.error(err); el.innerHTML = '<p class="small muted">No se pudo cargar el módulo.</p>'; } }
      else el.innerHTML = '<p class="small muted">Módulo «' + esc(el.dataset.mod) + '» no disponible.</p>';
    });
    $$('[data-check]', root).forEach((el) => { if (!el.dataset.ready && S5.W.checklist) { el.dataset.ready = '1'; S5.W.checklist(el, el.dataset.check); } });
  };

  /* ---------- Vistas: piezas comunes ---------- */
  const page = (inner, wide) => '<div class="page' + (wide ? ' wide' : '') + '">' + inner + '</div>';
  const crumb = (items) => '<nav class="breadcrumb" aria-label="Ruta de navegación"><a href="#/">' + ic('home', 'sm') + ' Inicio</a>' +
    items.map((x) => ic('chevR', 'sm') + (x[1] ? '<a href="' + x[1] + '">' + esc(x[0]) + '</a>' : '<span>' + esc(x[0]) + '</span>')).join('') + '</nav>';
  const head = (eyebrow, title, lead) => '<div class="eyebrow">' + eyebrow + '</div><h1>' + esc(title) + '</h1>' + (lead ? '<p class="lead">' + lead + '</p>' : '');
  Object.assign(S5, { page, crumb, head });

  const icard = (o) => '<a class="icard" href="' + o.href + '"><span class="icard-img">' + (S5.thumb(o.foto, '') || '<span class="icard-ico">' + ic(o.icon || 'book', 'lg') + '</span>') +
    (o.tag ? '<span class="icard-tag' + (o.tagCls ? ' ' + o.tagCls : '') + '">' + esc(o.tag) + '</span>' : '') + '</span><span class="icard-body"><b>' + esc(o.t) + '</b>' + (o.d ? '<span>' + esc(o.d) + '</span>' : '') + '</span></a>';
  S5.icard = icard;
  S5.videoCard = (v) => '<article class="vcard" id="v-' + esc(v.id) + '"><a class="vthumb s5-vthumb" href="' + esc(v.url) + '" target="_blank" rel="noopener" title="Abrir en YouTube (requiere internet)"><span class="s5-vch">' + esc(v.canal) + '</span><span class="play">' + ic('play') + '</span><span class="dur">' + esc(v.dur) + '</span></a>' +
    '<div class="vc-body"><div class="row"><span class="badge ' + (v.oficial ? 'green' : 'gray') + '">' + (v.oficial ? 'Oficial UltiMaker' : 'Complementario') + '</span><span class="badge outline">' + esc(v.lang) + '</span></div><h3>' + esc(S5.cleanTitle(v.t)) + '</h3><p class="small muted">' + esc(v.tema) + '</p>' +
    (v.nota ? '<p class="small">' + esc(v.nota) + '</p>' : '') +
    '<div class="row"><a class="btn sm primary" href="' + esc(v.url) + '" target="_blank" rel="noopener">' + ic('play', 'sm') + 'Ver vídeo</a><button class="btn sm" type="button" data-qr-video="' + esc(v.id) + '">' + ic('qr', 'sm') + 'En el teléfono</button></div>' +
    '<div class="small muted vc-caps">' + (v.caps || []).map((c) => S5.chapterByNum[c] ? '<a href="#/cap/' + c + '">Cap. ' + c + '</a>' : '').join(' · ') + '</div></div></article>';

  /* ============================== INICIO ============================== */
  S5.route(/^\/$/, (main) => {
    const M = D.meta || {};
    const last = S5.store.get('ultimo', null), lastCh = last && S5.chapterByNum[last];
    const segs = [
      { id: 'empezar', t: 'Empezar', icon: 'box', cards: [
        { href: '#/cap/1', foto: 'web.laboratorio', t: 'Introducción', d: 'Alcance, versiones R1 y R2 y fuentes' },
        { href: '#/cap/4', foto: 'um.printcore_1', t: 'Seguridad', d: 'Avisos, riesgos y bloqueo para mantenimiento' },
        { href: '#/componentes', foto: 'web.producto', t: 'Conozca la S5', d: 'Visor de componentes con puntos activos' },
        { href: '#/cap/5', foto: 'um.contenido_caja', t: 'Instalación', d: 'Desembalaje, montaje y primer encendido' },
        { href: '#/cap/6', foto: 'um.pantalla_limpiar', t: 'Pantalla táctil', d: 'Menús y controles manuales' }] },
      { id: 'imprimir', t: 'Imprimir', icon: 'printer', cards: [
        { href: '#/cap/7', foto: 'um.bobina_2', t: 'Cargar filamento', d: 'Carga, descarga y guía visual' },
        { href: '#/cap/12', foto: 'fig.c_main', t: 'UltiMaker Cura', d: 'Tutorial completo con capturas' },
        { href: '#/cap/13', foto: 'um.retirar_pieza', t: 'Proceso de impresión', d: 'Listas antes, durante y después' },
        { href: '#/materiales', foto: 'um.bolsa_material_1', t: 'Elegir el material', d: 'Selector, fichas y matriz' },
        { href: '#/calculadora', icon: 'calc', t: 'Costo de una impresión', d: 'Estimación con sus datos' }] },
      { id: 'mantener', t: 'Mantener', icon: 'wrench', cards: [
        { href: '#/mantenimiento', icon: 'calendar', t: 'Calendario', d: 'Qué toca y cuándo' },
        { href: '#/cap/15', foto: 'um.vidrio_lavar', t: 'Mantenimiento preventivo', d: 'Procedimientos y lubricantes' },
        { href: '#/cap/8', foto: 'um.alimentador_abierto', t: 'Alimentadores', d: 'Tensión, limpieza y engrase' },
        { href: '#/cap/10', foto: 'um.pull_1', t: 'Print cores', d: 'Hot pull y cold pull' },
        { href: '#/registro', icon: 'clipboard', t: 'Registro', d: 'Anotar y exportar' }] },
      { id: 'resolver', t: 'Resolver problemas', icon: 'pulse', cards: [
        { href: '#/diagnostico', icon: 'pulse', t: 'Diagnóstico guiado', d: 'Preguntas de sí/no' },
        { href: '#/errores', icon: 'alert', t: 'Códigos de error', d: 'Buscador de códigos ER' },
        { href: '#/defectos', foto: 'um.def_deformacion', t: 'Defectos de impresión', d: 'Síntomas, causas y solución' },
        { href: '#/averias', icon: 'wrench', t: 'Averías', d: 'Mantenimiento correctivo' },
        { href: '#/cap/17/17.3', icon: 'phone', t: 'Contactar con soporte', d: 'Qué datos preparar' }] }
    ];
    segs.forEach((s) => { s.cards = s.cards.map((c) => (c.foto && !S5.P(c.foto) ? Object.assign({}, c, { foto: null }) : c)); });
    let segAct = S5.store.get('segInicio', 'empezar'); if (!segs.some((s) => s.id === segAct)) segAct = 'empezar';
    const st = S5.maint ? S5.maint.counts() : null;
    const regs = S5.store.get('registro', []);
    const vids = (D.videos || []).filter((v) => v.oficial).concat((D.videos || []).filter((v) => !v.oficial)).slice(0, 6);
    main.innerHTML = page(
      '<section class="hero"><div class="hero-copy"><div class="inst"><img class="inst-logo-img" src="assets/icons/logo-acp-blanco.png" alt="Canal de Panamá"><div class="inst-txt"><b>' + esc(M.div) + '</b>' + esc(M.lab) + '</div></div>' +
      '<div class="eyebrow">Manual interactivo · Versión ' + esc(M.version) + '</div><h1>' + esc(M.titulo) + '</h1>' +
      '<p>' + esc(M.subtitulo) + '. Operación, cuidado y diagnóstico de la impresora 3D del laboratorio, con fuentes oficiales de UltiMaker.</p>' +
      '<div class="hero-actions"><a class="btn primary lg" href="#/' + (lastCh ? 'cap/' + last : 'cap/1') + '">' + ic('play', 'sm') + (lastCh ? 'Continuar: cap. ' + last : 'Empezar a leer') + '</a>' +
      '<a class="btn glass lg" href="' + S5.PDF + '" target="_blank" rel="noopener">' + ic('download', 'sm') + 'Manual en PDF</a></div></div>' +
      '<div class="hero-media">' + S5.img('web.producto', { noCaption: true }) + '</div></section>' +
      '<section class="ask-box"><div class="ask-head"><span class="ask-ico">' + ic('search') + '</span><div><b>¿Qué necesita hacer o qué le pasa a la impresora?</b><span>Busque en todo el manual: capítulos, procedimientos, códigos de error, defectos, componentes y materiales.</span></div></div>' +
      '<form class="ask-form" id="homeSearch" role="search"><div class="ask-in">' + ic('search', 'sm') + '<input type="search" name="q" placeholder="Ej.: ER32, cambiar print core, hilos, alimentador…" aria-label="Buscar en el manual" autocomplete="off"></div><button class="btn primary" type="submit">' + ic('search', 'sm') + '<span>Buscar</span></button></form>' +
      '<div class="ask-sug">' + ['ER32', 'cambiar material', 'nivelación manual', 'filamento mordido', 'hot pull', 'deformación', 'PVA'].map((s) => '<button class="chip" type="button" data-sug="' + esc(s) + '">' + esc(s) + '</button>').join('') + '</div></section>' +
      '<section class="seg-wrap"><div class="segmented" role="tablist" aria-label="Temas">' + segs.map((s) => '<button type="button" role="tab" data-seg="' + s.id + '" aria-selected="' + (s.id === segAct) + '">' + ic(s.icon, 'sm') + '<span>' + esc(s.t) + '</span></button>').join('') + '</div>' +
      segs.map((s) => '<div class="seg-panel" data-seg-panel="' + s.id + '"' + (s.id === segAct ? '' : ' hidden') + '><div class="icards">' + s.cards.map(icard).join('') + '</div></div>').join('') + '</section>' +
      '<div class="section-head"><h2>' + ic('toolbox') + ' Herramientas interactivas</h2></div>' +
      '<div class="grid c4 s5-tools">' + S5.TOOLS.map((t) => '<a class="tile" href="' + t.href + '"><span class="t-ico">' + ic(t.icon) + '</span><b>' + esc(t.t) + '</b><span>' + esc(t.d) + '</span></a>').join('') + '</div>' +
      (vids.length ? '<div class="section-head"><h2>' + ic('video') + ' Vídeos</h2><a class="btn sm ghost" href="#/videos">Ver los ' + D.videos.length + ' vídeos' + ic('arrowR', 'sm') + '</a></div><div class="hscroll vids">' + vids.map(S5.videoCard).join('') + '</div>' : '') +
      '<div class="grid c2 home-status">' +
      '<a class="card link" href="#/mantenimiento"><div class="row" style="justify-content:space-between"><h3 style="margin:0">' + ic('calendar', 'sm') + ' Estado del mantenimiento</h3>' + ic('chevR', 'sm') + '</div><div class="legend" style="margin-top:12px">' +
      (st ? [['red', 'vencida', 'Vencidas'], ['yellow', 'proxima', 'Próximas'], ['green', 'completada', 'Al día'], ['gray', 'pendiente', 'Sin registrar']].map((x) => '<span><span class="status-dot st-' + x[0] + '"></span>' + st[x[1]] + ' ' + x[2] + '</span>').join('') : '') + '</div><p class="small muted" style="margin:10px 0 0">Datos guardados solo en este navegador.</p></a>' +
      '<a class="card link" href="#/registro"><div class="row" style="justify-content:space-between"><h3 style="margin:0">' + ic('clipboard', 'sm') + ' Registro del equipo</h3>' + ic('chevR', 'sm') + '</div><p class="small" style="margin:12px 0 0">Entradas registradas: <b>' + regs.length + '</b>' + (regs.length ? ' · última: ' + esc(S5.fmtShort(regs.map((r) => r.fecha).sort().pop())) : '') + '</p><p class="small muted" style="margin:6px 0 0">Exporte una copia JSON con regularidad: los datos no se sincronizan entre ordenadores.</p></a></div>' +
      '<details class="parts-acc"><summary>' + ic('list', 'sm') + 'Contenido completo del manual (' + CH.length + ' capítulos)</summary><div class="parts">' +
      (D.parts || []).map((p) => '<a class="part-row" href="#/cap/' + p.caps[0] + '"><span class="roman">' + p.id + '</span><div><b>' + esc(p.titulo) + '</b><div class="chs">' + p.caps.filter((n) => S5.chapterByNum[n]).map((n) => '<span class="badge">' + n + '. ' + esc(S5.chapterByNum[n].titulo) + '</span>').join('') + '</div></div>' + ic('chevR') + '</a>').join('') + '</div></details>', true);
    main.addEventListener('click', (e) => {
      const b = e.target.closest('[data-seg]');
      if (b) {
        S5.store.set('segInicio', b.dataset.seg);
        $$('[data-seg]', main).forEach((x) => x.setAttribute('aria-selected', x === b));
        $$('[data-seg-panel]', main).forEach((p) => { p.hidden = p.dataset.segPanel !== b.dataset.seg; });
        return;
      }
      const sg = e.target.closest('[data-sug]'); if (sg && S5.openSearch) S5.openSearch(sg.dataset.sug);
    });
    $('#homeSearch', main).addEventListener('submit', (e) => { e.preventDefault(); if (S5.openSearch) S5.openSearch(e.target.q.value.trim()); });
  });

  /* ============================== CAPÍTULO ============================== */
  S5.route(/^\/cap\/(\d+)(?:\/([\d.]+))?$/, (main, m) => {
    const n = +m[1], c = S5.chapterByNum[n];
    if (!c) { main.innerHTML = page('<div class="empty-state">' + ic('help') + '<h2>Capítulo no encontrado</h2><p><a href="#/indice">Ver índice</a></p></div>'); return; }
    S5.store.set('ultimo', n);
    const pt = S5.partOf(n) || { id: '', titulo: '', caps: [n] }, prev = S5.chapterByNum[n - 1], next = S5.chapterByNum[n + 1];
    const vids = S5.videosForChapter(n), fotos = S5.photosForChapter(n);
    const pr = S5.params().p;
    let cur = m[2] && c.secs.some((s) => s.id === m[2]) ? m[2] : c.secs[0].id;
    if (pr) { const own = c.secs.find((s) => s.html.indexOf('id="' + pr + '"') >= 0); if (own) cur = own.id; }
    let all = S5.store.get('verTodo', false);
    const bm = (id) => '<button class="icon-btn" type="button" data-bm="' + id + '" aria-pressed="' + S5.isBookmarked(id) + '" aria-label="Agregar o quitar marcador" title="Agregar o quitar marcador">' + ic(S5.isBookmarked(id) ? 'bookmarkFill' : 'bookmark', 'sm') + '</button>';
    const tabs = [['contenido', 'Contenido', 'book', c.secs.length], ['videos', 'Vídeos', 'video', vids.length], ['imagenes', 'Imágenes', 'image', fotos.length]].filter((t) => t[0] === 'contenido' || t[3]);
    main.innerHTML = page(
      crumb([['Parte ' + pt.id + ' · ' + pt.titulo, '#/cap/' + pt.caps[0]], ['Capítulo ' + n, null]]) +
      '<header class="ch-hero"><div class="ch-hero-txt"><div class="ch-num">' + n + '</div><div><div class="eyebrow">' + ic(c.icon || 'book', 'sm') + 'Parte ' + esc(pt.id) + ' · ' + esc(pt.titulo) + '</div><h1>' + esc(c.titulo) + '</h1><p class="lead">' + esc(c.resumen) + '</p>' +
      '<div class="ch-meta"><span class="badge blue">Nivel: ' + esc(c.nivel) + '</span><span class="badge outline">' + c.secs.length + ' apartados</span></div>' +
      '<div class="ch-actions"><button class="btn sm" type="button" data-bm="' + n + '" aria-pressed="' + S5.isBookmarked(n) + '">' + ic(S5.isBookmarked(n) ? 'bookmarkFill' : 'bookmark', 'sm') + (S5.isBookmarked(n) ? 'Quitar marcador' : 'Marcar capítulo') + '</button>' +
      '<button class="btn sm" type="button" data-print>' + ic('printer', 'sm') + 'Imprimir capítulo</button>' +
      '<a class="btn sm ghost" href="' + S5.PDF + '" target="_blank" rel="noopener">' + ic('file', 'sm') + 'PDF</a></div></div></div>' +
      '<div class="ch-hero-img" data-gallery>' + S5.img(c.portada, { noCaption: true }) + '</div></header>' +
      '<div class="ch-tabs segmented" role="tablist" aria-label="Partes del capítulo">' + tabs.map((t, i) => '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (i === 0) + '">' + ic(t[2], 'sm') + '<span>' + t[1] + '</span><span class="cnt">' + t[3] + '</span></button>').join('') + '</div>' +
      '<div data-panel="contenido"><div class="ch-body"><nav class="sec-nav" aria-label="Apartados del capítulo"><ol>' +
      c.secs.map((s) => '<li><button type="button" data-sec-go="' + s.id + '"><span class="sn">' + s.id + '</span><span class="st">' + esc(s.t) + '</span></button></li>').join('') + '</ol>' +
      '<button class="btn sm ghost" type="button" data-all></button></nav><div class="sec-stage">' +
      c.secs.map((s) => '<section class="sec" id="s-' + s.id + '" data-sec="' + s.id + '"><div class="sec-head"><span class="n">' + s.id + '</span><h2>' + esc(s.t) + '</h2>' + bm(s.id) + '</div><div class="s5-body">' + s.html + '</div></section>').join('') +
      '<nav class="sec-pager" aria-label="Apartados"></nav></div></div></div>' +
      (vids.length ? '<div data-panel="videos" hidden><p class="small muted">' + ic('info', 'sm') + ' Los vídeos se abren en YouTube y requieren internet. Si la red no lo permite, use «En el teléfono» y escanee el código QR.</p><div class="vgrid">' + vids.map(S5.videoCard).join('') + '</div></div>' : '') +
      (fotos.length ? '<div data-panel="imagenes" hidden><div class="photo-grid big s5-gal c3" data-gallery>' + fotos.map((p) => S5.img(p.k, { fig: true })).join('') + '</div></div>' : '') +
      '<nav class="pager" aria-label="Capítulos">' + (prev ? '<a href="#/cap/' + prev.n + '"><small>' + ic('chevL', 'sm') + 'Anterior</small><b>' + prev.n + '. ' + esc(prev.titulo) + '</b></a>' : '<span class="empty"></span>') +
      (next ? '<a class="next" href="#/cap/' + next.n + '"><small>Siguiente' + ic('chevR', 'sm') + '</small><b>' + next.n + '. ' + esc(next.titulo) + '</b></a>' : '<span class="empty"></span>') + '</nav>');
    const ids = c.secs.map((s) => s.id);
    function showSec(id, scroll) {
      cur = id;
      $$('.sec', main).forEach((s) => { s.hidden = !all && s.dataset.sec !== id; });
      $$('.sec-nav [data-sec-go]', main).forEach((b) => b.classList.toggle('active', b.dataset.secGo === id));
      const k = ids.indexOf(id), pg = $('.sec-pager', main), P = c.secs[k - 1], N = c.secs[k + 1];
      pg.innerHTML = all ? '' : (P ? '<button class="btn" type="button" data-sec-go="' + P.id + '">' + ic('chevL', 'sm') + P.id + ' ' + esc(P.t) + '</button>' : '<span></span>') + (N ? '<button class="btn primary" type="button" data-sec-go="' + N.id + '">' + N.id + ' ' + esc(N.t) + ic('chevR', 'sm') + '</button>' : '<span></span>');
      $('[data-all]', main).innerHTML = ic('list', 'sm') + (all ? 'Ver un apartado a la vez' : 'Ver todo el capítulo');
      if (scroll) {
        const target = all ? document.getElementById('s-' + id) : $('.ch-tabs', main);
        if (target) target.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
    }
    showSec(cur, false);
    if (m[2] && !pr) setTimeout(() => { const t = all ? document.getElementById('s-' + cur) : $('.ch-tabs', main); if (t) t.scrollIntoView({ block: 'start' }); }, 80);
    main.addEventListener('click', (e) => {
      const g = e.target.closest('[data-sec-go]');
      if (g) { showSec(g.dataset.secGo, true); S5.setHash('#/cap/' + n + '/' + g.dataset.secGo); return; }
      if (e.target.closest('[data-all]')) { all = !all; S5.store.set('verTodo', all); showSec(cur, false); return; }
      if (e.target.closest('[data-print]')) { const was = all; all = true; showSec(cur, false); setTimeout(() => { window.print(); all = was; showSec(cur, false); }, 60); return; }
      const t = e.target.closest('[data-tab]');
      if (t) { $$('[data-tab]', main).forEach((x) => x.setAttribute('aria-selected', x === t)); $$('[data-panel]', main).forEach((p) => { p.hidden = p.dataset.panel !== t.dataset.tab; }); return; }
      const b = e.target.closest('[data-bm]');
      if (b) {
        const on = S5.toggleBookmark(b.dataset.bm);
        $$('[data-bm="' + b.dataset.bm + '"]', main).forEach((x) => {
          x.setAttribute('aria-pressed', on);
          x.innerHTML = x.classList.contains('btn') ? ic(on ? 'bookmarkFill' : 'bookmark', 'sm') + (on ? 'Quitar marcador' : 'Marcar capítulo') : ic(on ? 'bookmarkFill' : 'bookmark', 'sm');
        });
        return;
      }
      /* Enlace interno a otro apartado del mismo capítulo: cambiar de apartado sin recargar */
      const a = e.target.closest('a.xref[href^="#/cap/' + n + '/"]');
      if (a) { const id = a.getAttribute('href').split('/')[3].split('?')[0]; if (ids.indexOf(id) >= 0 && !a.getAttribute('href').includes('?')) { e.preventDefault(); showSec(id, true); S5.setHash('#/cap/' + n + '/' + id); } }
    });
    setTimeout(() => { const d = document.documentElement; if (d.scrollHeight <= d.clientHeight + 40) S5.markRead(n); }, 300);
  });

  /* =============================== ÍNDICE =============================== */
  S5.route(/^\/indice$/, (main) => {
    const total = CH.reduce((a, c) => a + c.secs.length, 0);
    main.innerHTML = page(crumb([['Índice completo', null]]) + head(ic('list', 'sm') + 'Estructura', 'Índice completo del manual', (D.parts || []).length + ' partes · ' + CH.length + ' capítulos · ' + total + ' apartados.') +
      '<div class="row" style="justify-content:flex-end;margin:14px 0"><button class="btn sm" type="button" data-open-all>' + ic('chevD', 'sm') + 'Expandir o contraer todo</button><a class="btn sm ghost" href="' + S5.PDF + '" target="_blank" rel="noopener">' + ic('file', 'sm') + 'Abrir el PDF</a></div>' +
      (D.parts || []).map((p) => '<h2 style="margin-top:28px">Parte ' + p.id + ' · ' + esc(p.titulo) + '</h2>' + p.caps.map((n) => {
        const c = S5.chapterByNum[n];
        return '<details class="card flat idx-ch"><summary><span class="badge blue">' + n + '</span> <b>' + esc(c.titulo) + '</b> <span class="small muted">· ' + c.secs.length + ' apartados</span></summary>' +
          '<ul class="small" style="margin:10px 0">' + c.secs.map((s) => '<li><a href="#/cap/' + n + '/' + s.id + '"><b>' + s.id + '</b> ' + esc(s.t) + '</a></li>').join('') + '</ul>' +
          '<a class="btn sm" href="#/cap/' + n + '">Abrir capítulo ' + ic('arrowR', 'sm') + '</a></details>';
      }).join('')).join(''));
    main.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-all]')) { const any = $$('details', main).some((d) => !d.open); $$('details', main).forEach((d) => { d.open = any; }); }
    });
  });

  /* ============================= MARCADORES ============================= */
  S5.route(/^\/marcadores$/, (main) => {
    function draw() {
      const b = S5.store.get('marcadores', []);
      main.innerHTML = page(crumb([['Marcadores', null]]) + head(ic('bookmark', 'sm') + 'Lectura', 'Marcadores', 'Capítulos y apartados marcados en este navegador.') +
        (b.length ? '<div class="card flat" style="margin-top:16px">' + b.map((x) => '<div class="act-row"><span>' + ic('bookmarkFill', 'sm') + '</span><div class="info"><a href="#/cap/' + parseInt(x.id, 10) + (x.id.indexOf('.') > 0 ? '/' + x.id : '') + '"><b>' + esc(S5.secTitle(x.id)) + '</b></a><small>Agregado el ' + esc(S5.fmtDate(x.fecha)) + '</small></div><div class="when"><button class="btn sm ghost" type="button" data-rm="' + esc(x.id) + '">' + ic('trash', 'sm') + 'Quitar</button></div></div>').join('') + '</div>'
          : '<div class="empty-state">' + ic('bookmark') + '<p>Aún no hay marcadores. Use el icono de marcador en cada capítulo o apartado.</p></div>'));
      S5.enhance(main);
    }
    main.addEventListener('click', (e) => { const r = e.target.closest('[data-rm]'); if (r) { S5.toggleBookmark(r.dataset.rm); draw(); } });
    draw();
  });

  /* ========================== RUTAS DE MÓDULOS ========================== */
  const MODS = {
    componentes: ['target', 'Capítulo 3', 'Visor interactivo de componentes', 'Seleccione un punto sobre la imagen o un nombre de la lista para ver la ubicación, la función, la importancia, los problemas frecuentes y el mantenimiento de cada componente.', ['componentes', 'fichas-componentes']],
    materiales: ['spool', 'Capítulo 14', 'Selector de materiales', 'Filtre por aplicación y por los print cores disponibles. Las fichas y la matriz proceden de la documentación de UltiMaker.', ['selector-materiales', 'fichas-materiales', 'matriz-materiales', 'fichas-printcores']],
    mantenimiento: ['calendar', 'Capítulo 16', 'Calendario de mantenimiento', 'Cada actividad con su última y próxima fecha, estado, responsable, notas e historial.', ['calendario', 'plan-mantenimiento']],
    registro: ['clipboard', 'Capítulo 25', 'Registro de mantenimiento', 'Altas, ediciones y bajas con confirmación; búsqueda, filtros, próximas tareas, exportación e importación.', ['registro']],
    averias: ['wrench', 'Capítulo 17', 'Mantenimiento correctivo', 'Problemas de la S5 con síntoma, causas, comprobaciones, solución, prueba final y nivel de intervención.', ['correctivo']],
    defectos: ['grid', 'Capítulo 18', 'Biblioteca de defectos de impresión', 'Filtre por categoría o escriba el síntoma. Cada ficha indica si procede de UltiMaker o de la práctica general.', ['defectos']],
    errores: ['alert', 'Capítulo 20', 'Códigos de error', 'Lista de códigos publicada por UltiMaker para la serie S. Escriba el número (p. ej. 32) o una palabra del mensaje.', ['errores']],
    accesorios: ['cart', 'Capítulo 22', 'Accesorios y repuestos', 'Productos reales con referencia, compatibilidad y precio consultado (o «Precio no publicado»).', ['accesorios']],
    videos: ['video', 'Capítulo 26', 'Biblioteca de vídeos', 'Vídeos oficiales de UltiMaker y complementarios verificados. Requieren internet.', ['videos']],
    glosario: ['book', 'Capítulo 27', 'Glosario', 'Términos del manual con su equivalente en inglés.', ['glosario']],
    calculadora: ['calc', 'Herramienta', 'Calculadora de costo de impresión', 'Estimación con los datos que usted introduce. No es una medición.', ['calculadora']],
    listas: ['checkSq', 'Capítulos 7, 8, 10, 13 y 16', 'Listas de comprobación', 'Marque cada punto; el avance se guarda en este navegador.', ['listas']]
  };
  Object.keys(MODS).forEach((id) => {
    const x = MODS[id];
    S5.route(new RegExp('^/' + id + '$'), (main) => {
      main.innerHTML = page(crumb([[x[2], null]]) + head(ic(x[0], 'sm') + x[1], x[2], x[3]) +
        x[4].map((m, i) => (i ? '<div class="section-head"><h2>' + esc(SUBT[m] || '') + '</h2></div>' : '') + '<div class="s5-modfull" data-mod="' + m + '"></div>').join(''), true);
    });
  });
  const SUBT = { 'fichas-componentes': 'Fichas de componentes', 'fichas-materiales': 'Fichas de materiales', 'matriz-materiales': 'Matriz comparativa', 'fichas-printcores': 'Print cores', 'plan-mantenimiento': 'Plan completo de mantenimiento preventivo' };

  /* Listas de comprobación: todas en una página */
  S5.W.listas = function (el) {
    el.innerHTML = '<div class="grid c2 s5-lists">' + (D.checklists || []).map((c) => '<div class="module-embed s5-checkwrap"><div class="s5-check" data-check="' + esc(c.id) + '"></div></div>').join('') + '</div>';
    S5.enhance(el);
  };

  /* ======================= BIBLIOTECA MULTIMEDIA ======================= */
  S5.route(/^\/multimedia$/, (main) => {
    const all = Object.values(D.photos || {});
    let tipo = '', q = '';
    main.innerHTML = page(crumb([['Biblioteca multimedia', null]]) + head(ic('image', 'sm') + 'Recursos', 'Biblioteca multimedia', all.length + ' imágenes del manual con su origen y crédito, ' + (D.pendientes || []).length + ' fotografías pendientes del laboratorio y ' + (D.videos || []).length + ' vídeos.') +
      '<div class="filters"><div class="chip-row" id="mmT">' + [['', 'Todas']].concat(Object.keys(TIPO_FOTO).map((k) => [k, TIPO_FOTO[k].split(' (')[0]])).map((t) => '<button class="chip" type="button" data-t="' + t[0] + '" aria-pressed="' + (t[0] === '') + '">' + esc(t[1]) + ' <span class="small muted">' + (t[0] ? all.filter((p) => p.tipo === t[0]).length : all.length) + '</span></button>').join('') + '</div>' +
      '<label class="field-inline">' + ic('search', 'sm') + '<input id="mmQ" type="search" placeholder="Buscar por descripción o figura" aria-label="Buscar imágenes"></label></div>' +
      '<p class="small muted" id="mmN"></p><div class="photo-grid big s5-gal c4" id="mmG" data-gallery></div>' +
      '<div class="section-head"><h2>' + ic('camera') + ' Fotografías pendientes del laboratorio</h2></div>' +
      '<p class="small">Espacios reservados para fotos propias de la S5 del laboratorio. Guarde cada foto como <span class="mono">03_Recursos_Visuales/Fotografias/Laboratorio/FP-nn.jpg</span> y siga la Guía de actualización.</p>' +
      '<div class="table-wrap"><table class="t"><thead><tr><th>Código</th><th>Apartado</th><th>Qué fotografiar</th><th>Encuadre</th></tr></thead><tbody>' +
      (D.pendientes || []).map((p) => '<tr><td class="mono"><b>' + esc(p.code) + '</b></td><td>' + S5.secLink(p.sec) + '</td><td>' + esc(p.what) + '</td><td>' + esc(p.frame) + '</td></tr>').join('') + '</tbody></table></div>' +
      '<div class="section-head"><h2>' + ic('video') + ' Vídeos</h2><a class="btn sm ghost" href="#/videos">Abrir la biblioteca de vídeos' + ic('arrowR', 'sm') + '</a></div>', true);
    function draw() {
      const nq = norm(q);
      const list = all.filter((p) => (!tipo || p.tipo === tipo) && (!nq || norm(p.cap + ' ' + (p.figs || []).join(' ') + ' ' + p.credito).indexOf(nq) >= 0));
      $('#mmN', main).textContent = list.length + ' imágenes';
      $('#mmG', main).innerHTML = list.map((p) => S5.img(p.k, { fig: true })).join('') || '<div class="empty-state">Sin resultados.</div>';
    }
    main.addEventListener('click', (e) => { const t = e.target.closest('[data-t]'); if (t) { tipo = t.dataset.t; $$('#mmT .chip', main).forEach((c) => c.setAttribute('aria-pressed', c === t)); draw(); } });
    $('#mmQ', main).addEventListener('input', (e) => { q = e.target.value; draw(); });
    draw();
  });

  /* =============================== ACERCA =============================== */
  S5.route(/^\/acerca$/, (main) => {
    const M = D.meta || {};
    main.innerHTML = page(crumb([['Acerca del manual', null]]) + head(ic('info', 'sm') + 'Documento', 'Acerca del manual', esc(M.subtitulo)) +
      '<div class="grid c2" style="margin-top:16px;align-items:start"><div class="card"><dl class="kv">' +
      [['Título', M.titulo], ['Subtítulo', M.subtitulo], ['Organización', M.org], ['Dependencia', M.div + ' · ' + M.lab], ['Elaborado por', M.autor], ['Versión', M.version], ['Fecha', S5.fmtDate(M.fecha)], ['Idioma', 'Español'], ['Clasificación', 'Uso interno']].map((kv) => '<div><dt>' + kv[0] + '</dt><dd>' + esc(kv[1]) + '</dd></div>').join('') + '</dl></div>' +
      '<div class="card"><h3 style="margin-top:0">Formatos</h3><p class="small">El mismo contenido técnico está disponible como PDF para imprimir y como este manual interactivo.</p><a class="btn primary" href="' + S5.PDF + '" target="_blank" rel="noopener">' + ic('file', 'sm') + 'Abrir el PDF</a>' +
      '<h3>Código QR</h3><div class="s5-qr-box">' + S5.qrManual(140) + '</div></div></div>' +
      '<div class="callout notice" style="margin-top:18px"><div class="ico">' + ic('info', 'sm') + '</div><div><b class="sig">INFORMACIÓN</b> <b>Dónde se guardan sus datos</b><p>Marcadores, listas de comprobación, calendario y registro se guardan en el almacenamiento local de este navegador (localStorage). No se sincronizan entre ordenadores ni entre navegadores. Use Exportar e Importar para hacer copias o pasarlos a otro equipo.</p></div></div>' +
      '<div class="callout caution"><div class="ico">' + ic('shield', 'sm') + '</div><div><b class="sig">PRECAUCIÓN</b> <b>Derechos de las imágenes</b><p>Las imágenes oficiales © UltiMaker se usan con fines de formación interna. Antes de distribuir el manual fuera de la institución o de publicarlo en Internet, solicite autorización a UltiMaker o sustituya esas imágenes por fotografías propias (apartado ' + S5.secLink('1.5') + ').</p></div></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn" type="button" data-backup>' + ic('download', 'sm') + 'Copia de todos mis datos (JSON)</button><label class="btn">' + ic('upload', 'sm') + 'Restaurar copia<input type="file" accept="application/json,.json" data-restore hidden></label></div>');
    main.addEventListener('click', (e) => {
      if (!e.target.closest('[data-backup]')) return;
      const out = {};
      try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf('s5.') === 0) out[k.slice(3)] = JSON.parse(localStorage.getItem(k)); } } catch (err) { /* sin almacenamiento */ }
      S5.download('manual_s5_datos_' + S5.today() + '.json', JSON.stringify({ app: 'manual-s5', version: 1, exportado: new Date().toISOString(), datos: out }, null, 2), 'application/json');
    });
    main.addEventListener('change', (e) => {
      if (!e.target.matches('[data-restore]')) return;
      S5.readFile(e.target, (txt) => {
        const d = JSON.parse(txt); if (!d || d.app !== 'manual-s5' || !d.datos) throw new Error('El archivo no es una copia del manual S5.');
        if (!window.confirm('¿Restaurar la copia? Se reemplazarán los datos actuales de este navegador con los del archivo.')) return;
        Object.keys(d.datos).forEach((k) => S5.store.set(k, d.datos[k]));
        S5.toast('Copia restaurada'); render();
      });
    });
  });

  /* ======================= PROCEDIMIENTO PASO A PASO ======================= */
  S5.stepper = function (id) {
    const P = (D.procs || {})[id]; if (!P) return;
    let i = -1;
    const m = S5.modal({ title: P.num + ' · ' + P.title, size: 'lg', body: '<div class="s5-stp"></div>' });
    const box = $('.s5-stp', m.el);
    function draw() {
      const tot = P.steps.length;
      const dots = '<div class="gp-dots">' + P.steps.map((s, k) => '<button type="button" data-k="' + k + '" class="' + (k < i ? 'done' : '') + (k === i ? ' active' : '') + '" aria-label="Paso ' + (k + 1) + '">' + (k + 1) + '</button>').join('') + '</div>';
      let body;
      if (i < 0) {
        body = '<dl class="kv s5-proc-meta">' + [['Cuándo', P.when], ['Herramientas y materiales', P.tools], ['Antes de empezar', P.pre]].filter((x) => x[1]).map((x) => '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl>' +
          '<p class="small muted">' + tot + ' pasos. Lea los avisos del apartado ' + S5.secLink(P.sec) + ' antes de empezar.</p>';
      } else if (i >= tot) {
        body = '<div class="gp-ok">' + ic('check', 'lg') + '<h3>Procedimiento terminado</h3></div>' +
          (P.result ? '<div class="s5-res ok">' + ic('check', 'sm') + '<div><b>Resultado esperado:</b> ' + esc(P.result) + '</div></div>' : '') +
          (P.ifnot ? '<div class="s5-res no">' + ic('alert', 'sm') + '<div><b>Si no se obtiene:</b> ' + esc(P.ifnot) + '</div></div>' : '') +
          (S5.addLog ? '<button class="btn green" type="button" data-log>' + ic('clipboard', 'sm') + 'Anotar en el registro</button>' : '');
      } else {
        body = '<div class="s5-stp-step"><span class="big-n">' + (i + 1) + '</span><div class="s5-stp-txt">' + P.steps[i] + '</div></div>';
      }
      box.innerHTML = '<div class="gp-progress"><div class="gp-bar"><i style="width:' + (Math.max(0, Math.min(i, tot)) / tot * 100) + '%"></i></div><span class="gp-count">' + (i < 0 ? 'Preparación' : i >= tot ? 'Terminado' : 'Paso ' + (i + 1) + ' de ' + tot) + '</span></div>' + dots +
        '<div class="s5-stp-body">' + body + '</div>' +
        '<div class="gp-actions"><button class="btn" type="button" data-prev' + (i < 0 ? ' disabled' : '') + '>' + ic('chevL', 'sm') + 'Anterior</button>' +
        (i >= tot ? '<button class="btn primary" type="button" data-close>Cerrar</button>' : '<button class="btn primary" type="button" data-next>' + (i < 0 ? 'Empezar' : i === tot - 1 ? 'Terminar' : 'Siguiente') + ic('chevR', 'sm') + '</button>') + '</div>';
    }
    box.addEventListener('click', (e) => {
      if (e.target.closest('[data-next]')) { i++; draw(); }
      else if (e.target.closest('[data-prev]')) { i = Math.max(-1, i - 1); draw(); }
      else if (e.target.closest('[data-k]')) { i = +e.target.closest('[data-k]').dataset.k; draw(); }
      else if (e.target.closest('[data-log]')) { S5.addLog({ tipo: 'Preventivo', componente: 'General', descripcion: P.num + ': ' + P.title, estado: 'Cerrado', observaciones: 'Registrado desde el procedimiento paso a paso (apartado ' + P.sec + ').' }); S5.toast('Anotado en el registro'); m.close(); }
      else if (e.target.closest('a')) { m.close(); }
    });
    m.el.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight' && i < P.steps.length) { i++; draw(); } else if (e.key === 'ArrowLeft' && i > -1) { i--; draw(); }
    });
    draw();
  };

  /* ---------- Inicio de la aplicación ---------- */
  function init() {
    applyTheme();
    bindSidebar();
    $('#themeBtn').addEventListener('click', S5.toggleTheme);
    const sbtn = $('#searchBtn'); if (sbtn) sbtn.addEventListener('click', () => S5.openSearch && S5.openSearch());
    $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
    $('#scrim').addEventListener('click', () => document.body.classList.remove('nav-open'));
    document.addEventListener('keydown', (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '') || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (S5.openSearch) S5.openSearch(); }
      else if (e.key === '/' && !typing && !$('.modal-backdrop') && S5.openSearch) { e.preventDefault(); S5.openSearch(); }
    });
    document.addEventListener('click', (e) => {
      const st = e.target.closest('[data-stepper]'); if (st) { e.preventDefault(); S5.stepper(st.dataset.stepper); return; }
      const qv = e.target.closest('[data-qr-video]');
      if (qv) { const v = (D.videos || []).find((x) => x.id === qv.dataset.qrVideo); if (v) S5.qrModal(v.url, S5.cleanTitle(v.t)); return; }
      const img = e.target.closest('.photo-slot.loaded .ph-frame > img');
      if (img && !img.closest('a, button, .no-zoom, .viewer-stage, .lightbox, .icard')) {
        const scope = img.closest('[data-gallery]') || img.closest('.photo-grid') || img.closest('.photo-slot');
        const keys = []; $$('.photo-slot.loaded img[data-key]', scope).forEach((x) => { if (keys.indexOf(x.dataset.key) < 0) keys.push(x.dataset.key); });
        S5.lightbox(keys, keys.indexOf(img.dataset.key));
      }
    });
    window.addEventListener('scroll', () => {
      const h = document.documentElement; const max = h.scrollHeight - h.clientHeight;
      const p = max > 0 ? Math.min(1, h.scrollTop / max) : 0; const rp = $('#readProgress'); if (rp) rp.style.width = (p * 100) + '%';
      const m = location.hash.match(/^#\/cap\/(\d+)/); if (m && p > 0.9) S5.markRead(m[1]);
    }, { passive: true });
    window.addEventListener('hashchange', () => { document.querySelectorAll('.modal-backdrop').forEach((m) => (m.s5close ? m.s5close() : m.remove())); render(); });
    if (window.matchMedia) { const mq = window.matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', applyTheme); }
    render();
  }
  document.addEventListener('DOMContentLoaded', init);
})();
