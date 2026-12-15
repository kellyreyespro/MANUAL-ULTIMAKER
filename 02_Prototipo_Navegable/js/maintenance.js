/* =====================================================================
   Manual interactivo UltiMaker S5 — calendario y registro de mantenimiento
   Datos guardados en el almacenamiento local del navegador (localStorage):
     s5.mant      historial de cada actividad del calendario
     s5.horas     horas de impresión acumuladas (las lee el usuario en la impresora)
     s5.registro  registro de mantenimiento, incidencias e intervenciones
     s5.equipo    ficha del equipo
   No se sincronizan entre ordenadores ni entre navegadores: use Exportar / Importar.
   ===================================================================== */
(function () {
  'use strict';
  const S5 = window.S5, D = S5.data || {}, W = S5.W, esc = S5.esc, ic = S5.ic, norm = S5.norm, $ = S5.$, $$ = S5.$$;
  const ACT = D.actividades || [], FR = D.frecuencias || [];
  const frOf = (a) => FR.find((f) => f.id === a.f) || { t: a.f, dias: 0 };
  const ESTADO = {
    vencida: { t: 'Vencida', cls: 'red', dot: 'st-red' },
    proxima: { t: 'Próxima', cls: 'amber', dot: 'st-yellow' },
    completada: { t: 'Completada', cls: 'green', dot: 'st-green' },
    pendiente: { t: 'Pendiente', cls: 'gray', dot: 'st-gray' },
    evento: { t: 'Según la situación', cls: 'outline', dot: 'st-gray' }
  };
  const NOSYNC = '<div class="callout notice s5-nosync"><div class="ico">' + ic('info', 'sm') + '</div><div><b class="sig">INFORMACIÓN</b> <b>Dónde se guardan los datos</b><p>El calendario y el registro se guardan en el almacenamiento local de este navegador (localStorage). <b>No se sincronizan</b> entre ordenadores ni entre navegadores. Para compartirlos o hacer una copia de seguridad, use <b>Exportar</b> y, en el otro equipo, <b>Importar</b>. Borrar los datos del navegador elimina el historial.</p></div></div>';

  /* ---------------- Estado de cada actividad ---------------- */
  const mant = () => S5.store.get('mant', {});
  const horasAct = () => { const h = S5.store.get('horas', ''); return h === '' || h == null || isNaN(+h) ? null : +h; };
  function lastOf(a) { const h = ((mant()[a.id] || {}).hist || []).slice().sort((x, y) => (x.fecha < y.fecha ? 1 : -1)); return h[0] || null; }
  function status(a) {
    const f = frOf(a), last = lastOf(a), hLim = a.h || f.h || 0, today = S5.today(), H = horasAct();
    let st = 'pendiente', next = '', nextH = null;
    if (!f.dias && !hLim) return { st: last ? 'evento' : 'evento', last, next: '', nextH: null };
    if (!last) return { st: 'pendiente', last: null, next: '', nextH: null };
    if (f.dias) {
      next = S5.addDays(last.fecha, f.dias);
      const diff = S5.daysBetween(today, next);
      const margen = Math.max(3, Math.round(f.dias * 0.15));
      st = diff < 0 ? 'vencida' : diff <= margen ? 'proxima' : 'completada';
    } else st = 'completada';
    if (hLim && last.horas !== '' && last.horas != null && !isNaN(+last.horas)) {
      nextH = +last.horas + hLim;
      if (H != null) {
        if (H >= nextH) st = 'vencida';
        else if (H >= +last.horas + hLim * 0.85 && st === 'completada') st = 'proxima';
      }
    }
    return { st, last, next, nextH };
  }
  S5.maint = {
    status,
    counts() { const c = { vencida: 0, proxima: 0, completada: 0, pendiente: 0, evento: 0 }; ACT.forEach((a) => { c[status(a).st]++; }); return c; }
  };

  /* ---------------- Registro: alta rápida desde otros módulos ---------------- */
  const REG_TIPOS = ['Preventivo', 'Correctivo', 'Calibración', 'Incidencia / fallo', 'Cambio de material', 'Cambio de print core', 'Impresión', 'Otro'];
  const REG_ESTADOS = ['Abierto', 'En curso', 'Cerrado'];
  const comps = () => ['General'].concat((D.componentes || []).map((c) => c.nombre)).concat([...new Set(ACT.map((a) => a.comp))]).filter((v, i, arr) => arr.indexOf(v) === i);
  const regs = () => S5.store.get('registro', []);
  const saveRegs = (r) => S5.store.set('registro', r);
  S5.addLog = function (o) {
    const r = Object.assign({ id: S5.uid(), fecha: S5.today(), tipo: 'Otro', componente: 'General', actividad: '', descripcion: '', responsable: S5.store.get('ultimoResp', ''), horas: S5.store.get('horas', ''), repuestos: '', estado: 'Cerrado', proxima: '', proximaAccion: '', observaciones: '', creado: new Date().toISOString() }, o);
    const L = regs(); L.push(r); saveRegs(L); return r;
  };

  /* ================================ CALENDARIO ================================ */
  W.calendario = function (el, p) {
    let fF = '', fC = '', fE = '', q = '', vista = S5.store.get('vistaCal', 'lista'), mes = S5.today().slice(0, 7), focus = p && p.a;
    const compsAct = [...new Set(ACT.map((a) => a.comp))].sort();
    function row(a) {
      const s = status(a), E = ESTADO[s.st], f = frOf(a), info = mant()[a.id] || {};
      return '<div class="act-row s5-act" id="act-' + esc(a.id) + '"' + (focus === a.id ? ' data-focus' : '') + '><span class="status-dot ' + E.dot + '" title="' + E.t + '"></span>' +
        '<div class="info"><b>' + esc(a.act) + '</b><small><span class="badge ' + E.cls + '">' + E.t + '</span> ' + (a.origen === 'oficial' ? '<span class="badge green">Oficial</span>' : '<span class="badge blue">Laboratorio</span>') +
        ' <span class="mono">' + esc(a.id) + '</span> · ' + esc(a.comp) + ' · ' + esc(f.t) + (a.h ? ' · cada ' + a.h + ' h' : '') + ' · ' + S5.secLink(a.proc, 'Apartado ' + a.proc) + (a.solo ? ' · <span class="badge amber">Solo con ' + esc(a.solo) + '</span>' : '') + '</small>' +
        (info.notas ? '<small class="s5-note">' + ic('edit', 'sm') + ' ' + esc(info.notas) + '</small>' : '') + '</div>' +
        '<div class="when">' + (s.last ? 'Última: <b>' + esc(S5.fmtShort(s.last.fecha)) + '</b>' + (s.last.resp ? ' · ' + esc(s.last.resp) : '') + (s.last.horas !== '' && s.last.horas != null ? ' · ' + esc(s.last.horas) + ' h' : '') + '<br>' : 'Sin registros<br>') +
        (s.next ? 'Próxima: <b>' + esc(S5.fmtShort(s.next)) + '</b>' + (s.nextH ? ' o ' + s.nextH + ' h' : '') + '<br>' : s.nextH ? 'Próxima: a las <b>' + s.nextH + ' h</b><br>' : '') +
        (info.resp ? 'Responsable: ' + esc(info.resp) + '<br>' : '') +
        '<div class="row" style="margin-top:6px;justify-content:flex-end"><button class="btn sm primary" type="button" data-done="' + esc(a.id) + '">' + ic('check', 'sm') + 'Hecho</button><button class="btn sm" type="button" data-hist="' + esc(a.id) + '">' + ic('clock', 'sm') + 'Historial</button><button class="btn sm ghost" type="button" data-notes="' + esc(a.id) + '" aria-label="Responsable y notas">' + ic('edit', 'sm') + '</button></div></div></div>';
    }
    function month() {
      const [y, mo] = mes.split('-').map(Number);
      const first = new Date(y, mo - 1, 1), days = new Date(y, mo, 0).getDate(), off = (first.getDay() + 6) % 7;
      const due = {}, done = {};
      ACT.forEach((a) => {
        const s = status(a); if (s.next && s.next.slice(0, 7) === mes) (due[s.next] = due[s.next] || []).push(a);
        ((mant()[a.id] || {}).hist || []).forEach((h) => { if (h.fecha.slice(0, 7) === mes) (done[h.fecha] = done[h.fecha] || []).push(a); });
      });
      const venc = ACT.filter((a) => status(a).st === 'vencida');
      let cells = '';
      for (let i = 0; i < off; i++) cells += '<div class="s5-day empty"></div>';
      for (let d = 1; d <= days; d++) {
        const k = mes + '-' + (d < 10 ? '0' : '') + d;
        cells += '<div class="s5-day' + (k === S5.today() ? ' today' : '') + '"><span class="s5-dn">' + d + '</span>' +
          (done[k] || []).map((a) => '<button type="button" class="s5-ev done" data-hist="' + esc(a.id) + '" title="Hecho: ' + esc(a.act) + '">' + ic('check', 'sm') + esc(a.id) + '</button>').join('') +
          (due[k] || []).map((a) => '<button type="button" class="s5-ev ' + status(a).st + '" data-done="' + esc(a.id) + '" title="Previsto: ' + esc(a.act) + '">' + esc(a.id) + '</button>').join('') + '</div>';
      }
      return (venc.length ? '<div class="callout danger" style="margin-bottom:12px"><div class="ico">' + ic('alert', 'sm') + '</div><div><b class="sig">VENCIDAS</b><p>' + venc.map((a) => '<b>' + esc(a.id) + '</b> ' + esc(a.act)).join(' · ') + '</p></div></div>' : '') +
        '<div class="row" style="justify-content:space-between;margin-bottom:8px"><button class="btn sm" type="button" data-mes="-1">' + ic('chevL', 'sm') + 'Anterior</button><b>' + S5.MESES[mo - 1].replace(/^./, (c) => c.toUpperCase()) + ' de ' + y + '</b><button class="btn sm" type="button" data-mes="1">Siguiente' + ic('chevR', 'sm') + '</button></div>' +
        '<div class="s5-cal"><div class="s5-dh">lun</div><div class="s5-dh">mar</div><div class="s5-dh">mié</div><div class="s5-dh">jue</div><div class="s5-dh">vie</div><div class="s5-dh">sáb</div><div class="s5-dh">dom</div>' + cells + '</div>' +
        '<p class="small muted" style="margin-top:8px">En cada día: ' + ic('check', 'sm') + ' tareas hechas y códigos de las tareas previstas (el color indica su estado). Pulse un código para registrarlo. Las tareas por evento o por horas sin fecha no aparecen en el mes.</p>';
    }
    function draw() {
      const c = S5.maint.counts();
      const list = ACT.filter((a) => (!fF || a.f === fF) && (!fC || a.comp === fC) && (!fE || status(a).st === fE) && (!q || norm(a.act + ' ' + a.comp + ' ' + a.id).indexOf(norm(q)) >= 0));
      el.innerHTML = NOSYNC +
        '<div class="grid c4 s5-stats">' + ['vencida', 'proxima', 'completada', 'pendiente'].map((k) => '<button type="button" class="card flat s5-stat' + (fE === k ? ' on' : '') + '" data-est="' + k + '"><div class="row"><span class="status-dot ' + ESTADO[k].dot + '"></span><span class="small muted">' + ESTADO[k].t + (k === 'pendiente' ? ' (sin registro)' : '') + '</span></div><div class="stat"><b>' + c[k] + '</b></div></button>').join('') + '</div>' +
        '<div class="card flat s5-toolbar"><label class="field">Horas de impresión acumuladas<input class="input" id="calH" type="number" min="0" step="1" value="' + esc(S5.store.get('horas', '')) + '" placeholder="Ej.: 1250" title="Dato de la pantalla: Preferencias → Mantenimiento → Acerca de esta impresora"></label>' +
        '<label class="field">Frecuencia<select class="input" id="calF"><option value="">Todas</option>' + FR.map((f) => '<option value="' + f.id + '"' + (fF === f.id ? ' selected' : '') + '>' + esc(f.t) + '</option>').join('') + '</select></label>' +
        '<label class="field">Componente<select class="input" id="calC"><option value="">Todos</option>' + compsAct.map((x) => '<option' + (fC === x ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label>' +
        '<label class="field">Estado<select class="input" id="calE"><option value="">Todos</option>' + Object.keys(ESTADO).map((k) => '<option value="' + k + '"' + (fE === k ? ' selected' : '') + '>' + ESTADO[k].t + '</option>').join('') + '</select></label>' +
        '<label class="field">Buscar<input class="input" id="calQ" type="search" value="' + esc(q) + '" placeholder="Actividad o código"></label></div>' +
        '<div class="row s5-actions"><div class="segmented sm" role="tablist"><button type="button" data-vista="lista" aria-selected="' + (vista === 'lista') + '">' + ic('list', 'sm') + '<span>Lista</span></button><button type="button" data-vista="mes" aria-selected="' + (vista === 'mes') + '">' + ic('calendar', 'sm') + '<span>Mes</span></button></div>' +
        '<span class="spacer"></span><button class="btn sm" type="button" data-exp-csv>' + ic('download', 'sm') + 'Exportar CSV</button><button class="btn sm" type="button" data-exp-json>' + ic('download', 'sm') + 'Exportar JSON</button><label class="btn sm">' + ic('upload', 'sm') + 'Importar JSON<input type="file" accept="application/json,.json" data-imp hidden></label></div>' +
        (vista === 'mes' ? month() : FR.map((f) => { const L = list.filter((a) => a.f === f.id); return L.length ? '<h3 class="s5-h3">' + esc(f.t) + '</h3>' + L.map(row).join('') : ''; }).join('') || '<div class="empty-state">' + ic('filter') + '<p>Ninguna actividad con estos filtros.</p></div>');
      if (focus) { const f = document.getElementById('act-' + focus); if (f) setTimeout(() => { f.scrollIntoView({ block: 'center' }); f.classList.add('s5-flash'); }, 80); focus = null; }
    }
    function doneForm(id) {
      const a = ACT.find((x) => x.id === id); if (!a) return;
      const info = mant()[id] || {};
      const m = S5.modal({ title: 'Registrar: ' + a.act, body: '<form class="form-grid" id="fDone"><label class="field">Fecha<input class="input" type="date" name="fecha" required value="' + S5.today() + '"></label>' +
        '<label class="field">Horas de impresión<input class="input" type="number" min="0" step="1" name="horas" value="' + esc(S5.store.get('horas', '')) + '"></label>' +
        '<label class="field" style="grid-column:1/-1">Responsable<input class="input" name="resp" required value="' + esc(info.resp || S5.store.get('ultimoResp', '')) + '"></label>' +
        '<label class="field" style="grid-column:1/-1">Notas<textarea class="input" name="notas" placeholder="Observaciones, repuestos, resultado"></textarea></label>' +
        '<label class="check" style="grid-column:1/-1"><input type="checkbox" name="reg" checked> Anotar también en el registro de mantenimiento</label>' +
        '<p class="small muted" style="grid-column:1/-1">Procedimiento: ' + S5.secLink(a.proc, 'apartado ' + a.proc) + ' · ' + esc(a.herr) + ' · ' + esc(a.tiempo) + '</p>' +
        '<div class="row" style="grid-column:1/-1;justify-content:flex-end"><button type="button" class="btn ghost" data-close>Cancelar</button><button class="btn primary" type="submit">' + ic('check', 'sm') + 'Guardar</button></div></form>' });
      $('#fDone', m.el).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target, M = mant(), x = M[id] || (M[id] = {}); x.hist = x.hist || [];
        const h = { id: S5.uid(), fecha: f.fecha.value, horas: f.horas.value, resp: f.resp.value.trim(), notas: f.notas.value.trim() };
        x.hist.push(h); S5.store.set('mant', M);
        S5.store.set('ultimoResp', h.resp);
        if (h.horas !== '' && (horasAct() == null || +h.horas > horasAct())) S5.store.set('horas', h.horas);
        if (f.reg.checked) S5.addLog({ fecha: h.fecha, tipo: 'Preventivo', componente: a.comp, actividad: a.id, descripcion: a.id + ' · ' + a.act, responsable: h.resp, horas: h.horas, estado: 'Cerrado', observaciones: h.notas, calId: h.id });
        m.close(); S5.toast('Actividad registrada'); draw();
      });
    }
    function histModal(id) {
      const a = ACT.find((x) => x.id === id); if (!a) return;
      const m = S5.modal({ title: 'Historial: ' + a.act, size: 'lg', body: '<div id="hBox"></div>' });
      function dh() {
        const H = ((mant()[id] || {}).hist || []).slice().sort((x, y) => (x.fecha < y.fecha ? 1 : -1));
        $('#hBox', m.el).innerHTML = H.length ? '<div class="table-wrap"><table class="t"><thead><tr><th>Fecha</th><th>Horas</th><th>Responsable</th><th>Notas</th><th></th></tr></thead><tbody>' +
          H.map((h) => '<tr><td class="mono">' + esc(S5.fmtShort(h.fecha)) + '</td><td>' + esc(h.horas) + '</td><td>' + esc(h.resp) + '</td><td>' + esc(h.notas) + '</td><td><button class="icon-btn" type="button" data-delh="' + esc(h.id) + '" aria-label="Eliminar">' + ic('trash', 'sm') + '</button></td></tr>').join('') + '</tbody></table></div>'
          : '<div class="empty-state">' + ic('clock') + '<p>Sin registros para esta actividad.</p></div>';
      }
      m.el.addEventListener('click', (e) => {
        const d = e.target.closest('[data-delh]'); if (!d) return;
        if (!window.confirm('¿Eliminar este registro del historial de la actividad? (La entrada del registro de mantenimiento, si existe, no se borra.)')) return;
        const M = mant(); M[id].hist = M[id].hist.filter((h) => h.id !== d.dataset.delh); S5.store.set('mant', M); dh(); draw();
      });
      dh();
    }
    function notesModal(id) {
      const a = ACT.find((x) => x.id === id); if (!a) return;
      const info = mant()[id] || {};
      const m = S5.modal({ title: 'Responsable y notas: ' + a.id, body: '<form class="form-grid" id="fN"><label class="field" style="grid-column:1/-1">Responsable habitual<input class="input" name="resp" value="' + esc(info.resp || '') + '"></label><label class="field" style="grid-column:1/-1">Notas de la actividad<textarea class="input" name="notas">' + esc(info.notas || '') + '</textarea></label><div class="row" style="grid-column:1/-1;justify-content:flex-end"><button type="button" class="btn ghost" data-close>Cancelar</button><button class="btn primary" type="submit">Guardar</button></div></form>' });
      $('#fN', m.el).addEventListener('submit', (e) => { e.preventDefault(); const M = mant(), x = M[id] || (M[id] = {}); x.resp = e.target.resp.value.trim(); x.notas = e.target.notas.value.trim(); S5.store.set('mant', M); m.close(); draw(); });
    }
    el.addEventListener('click', (e) => {
      const t = e.target;
      const d = t.closest('[data-done]'); if (d) return doneForm(d.dataset.done);
      const h = t.closest('[data-hist]'); if (h) return histModal(h.dataset.hist);
      const n = t.closest('[data-notes]'); if (n) return notesModal(n.dataset.notes);
      const st = t.closest('[data-est]'); if (st) { fE = fE === st.dataset.est ? '' : st.dataset.est; vista = 'lista'; draw(); return; }
      const v = t.closest('[data-vista]'); if (v) { vista = v.dataset.vista; S5.store.set('vistaCal', vista); draw(); return; }
      const mm = t.closest('[data-mes]'); if (mm) { const [y, mo] = mes.split('-').map(Number); const dt = new Date(y, mo - 1 + +mm.dataset.mes, 1); mes = dt.getFullYear() + '-' + (dt.getMonth() < 9 ? '0' : '') + (dt.getMonth() + 1); draw(); return; }
      if (t.closest('[data-exp-json]')) { S5.download('calendario_mantenimiento_S5_' + S5.today() + '.json', JSON.stringify({ app: 'manual-s5', tipo: 'calendario', version: 1, exportado: new Date().toISOString(), horas: S5.store.get('horas', ''), mant: mant() }, null, 2), 'application/json'); return; }
      if (t.closest('[data-exp-csv]')) {
        S5.download('calendario_mantenimiento_S5_' + S5.today() + '.csv', S5.toCSV([['Código', 'Actividad', 'Componente', 'Frecuencia', 'Origen', 'Estado', 'Última', 'Horas última', 'Responsable última', 'Próxima', 'Próxima (horas)', 'Responsable habitual', 'Notas', 'Apartado']].concat(ACT.map((a) => {
          const s = status(a), i = mant()[a.id] || {};
          return [a.id, a.act, a.comp, frOf(a).t, a.origen === 'oficial' ? 'Oficial' : 'Laboratorio', ESTADO[s.st].t, s.last ? s.last.fecha : '', s.last ? s.last.horas : '', s.last ? s.last.resp : '', s.next, s.nextH || '', i.resp || '', i.notas || '', a.proc];
        }))), 'text/csv');
      }
    });
    el.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'calH') { S5.store.set('horas', t.value); draw(); }
      else if (t.id === 'calF') { fF = t.value; draw(); }
      else if (t.id === 'calC') { fC = t.value; draw(); }
      else if (t.id === 'calE') { fE = t.value; draw(); }
      else if (t.matches('[data-imp]')) {
        S5.readFile(t, (txt) => {
          const dd = JSON.parse(txt); if (!dd || !dd.mant || typeof dd.mant !== 'object') throw new Error('El archivo no contiene datos del calendario («mant»).');
          const M = mant(); let n = 0;
          Object.keys(dd.mant).forEach((k) => {
            const src = dd.mant[k] || {}, dst = M[k] || (M[k] = {}); dst.hist = dst.hist || [];
            const ids = new Set(dst.hist.map((h) => h.id));
            (src.hist || []).forEach((h) => { if (h && h.fecha && !ids.has(h.id)) { dst.hist.push(Object.assign({ id: S5.uid() }, h)); n++; } });
            if (src.resp && !dst.resp) dst.resp = src.resp; if (src.notas && !dst.notas) dst.notas = src.notas;
          });
          S5.store.set('mant', M); if (dd.horas && horasAct() == null) S5.store.set('horas', dd.horas);
          S5.toast(n + ' registros importados'); draw();
        });
      }
    });
    el.addEventListener('input', (e) => { if (e.target.id === 'calQ') { q = e.target.value; const pos = e.target.selectionStart; draw(); const i = $('#calQ', el); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (err) { /* */ } } } });
    draw();
  };

  /* ================================ REGISTRO ================================ */
  const CAMPOS = [['fecha', 'Fecha'], ['tipo', 'Tipo'], ['componente', 'Componente'], ['actividad', 'Código de actividad'], ['descripcion', 'Descripción'], ['responsable', 'Responsable'], ['horas', 'Horas de impresión'], ['repuestos', 'Repuestos y materiales'], ['estado', 'Estado'], ['proxima', 'Próxima fecha'], ['proximaAccion', 'Próxima acción'], ['observaciones', 'Observaciones'], ['id', 'ID']];
  const EQUIPO = [['ident', 'Equipo / identificador interno'], ['modelo', 'Modelo'], ['serie', 'Número de serie'], ['revision', 'Revisión (R1 / R2)'], ['alimentador', 'Tipo de alimentador (moleteado grueso / fino)'], ['firmware', 'Versión de firmware y fecha'], ['cura', 'Versión de Cura en uso'], ['accesorios', 'Accesorios instalados (Air Manager, Material Station)'], ['instalacion', 'Fecha de instalación'], ['ubicacion', 'Ubicación'], ['responsable', 'Responsable / suplente']];
  const estBadge = (e) => '<span class="badge ' + (e === 'Cerrado' ? 'green' : e === 'En curso' ? 'amber' : 'red') + '">' + esc(e) + '</span>';
  function upcoming() {
    const today = S5.today(), lim = S5.addDays(today, 30), out = [];
    ACT.forEach((a) => { const s = status(a); if (s.st === 'vencida' || (s.next && s.next <= lim)) out.push({ fecha: s.next || today, t: a.id + ' · ' + a.act, est: s.st, href: '#/mantenimiento?a=' + a.id }); });
    regs().forEach((r) => { if (r.proxima && r.estado !== 'Cerrado' || (r.proxima && r.proxima >= today)) out.push({ fecha: r.proxima, t: (r.proximaAccion || r.descripcion), est: r.proxima < today ? 'vencida' : 'proxima', reg: r.id }); });
    return out.sort((a, b) => (a.fecha < b.fecha ? -1 : 1)).slice(0, 10);
  }
  W.registro = function (el) {
    let q = '', fT = '', fC = '', fE = '', orden = 'desc';
    function draw() {
      const L = regs();
      const list = L.filter((r) => (!fT || r.tipo === fT) && (!fC || r.componente === fC) && (!fE || r.estado === fE) && (!q || CAMPOS.some((c) => norm(r[c[0]]).indexOf(norm(q)) >= 0)))
        .sort((a, b) => ((a.fecha || '') < (b.fecha || '') ? 1 : -1) * (orden === 'desc' ? 1 : -1));
      const up = upcoming();
      const compsUsed = [...new Set(L.map((r) => r.componente).filter(Boolean))].sort();
      el.innerHTML = NOSYNC +
        '<div class="row s5-actions"><button class="btn primary" type="button" data-new>' + ic('plus', 'sm') + 'Nueva entrada</button><button class="btn" type="button" data-equipo>' + ic('printer', 'sm') + 'Ficha del equipo</button>' +
        '<span class="spacer"></span><button class="btn sm" type="button" data-exp-csv>' + ic('download', 'sm') + 'Exportar CSV</button><button class="btn sm" type="button" data-exp-json>' + ic('download', 'sm') + 'Exportar JSON</button>' +
        '<label class="btn sm">' + ic('upload', 'sm') + 'Importar (JSON o CSV)<input type="file" accept=".json,.csv,application/json,text/csv" data-imp hidden></label><button class="btn sm" type="button" data-print>' + ic('printer', 'sm') + 'Versión imprimible</button>' +
        (L.length ? '<button class="btn sm ghost" type="button" data-clear>' + ic('trash', 'sm') + 'Borrar todo</button>' : '') + '</div>' +
        '<div class="grid c2 s5-reg-top"><div class="card flat"><h3 style="margin-top:0">' + ic('clock', 'sm') + ' Próximas tareas (30 días y vencidas)</h3>' +
        (up.length ? '<ul class="s5-up">' + up.map((u) => '<li><span class="status-dot ' + (ESTADO[u.est] || ESTADO.pendiente).dot + '"></span><span class="mono">' + esc(S5.fmtShort(u.fecha)) + '</span> ' + (u.href ? '<a href="' + u.href + '">' + esc(u.t) + '</a>' : '<a href="#" data-edit="' + esc(u.reg) + '">' + esc(u.t) + '</a>') + '</li>').join('') + '</ul>' : '<p class="small muted">No hay tareas en los próximos 30 días. Las actividades sin registro previo figuran como «Pendiente» en el ' + '<a href="#/mantenimiento">calendario</a>.</p>') + '</div>' +
        '<div class="card flat"><h3 style="margin-top:0">' + ic('clipboard', 'sm') + ' Resumen</h3><p class="small">Entradas: <b>' + L.length + '</b> · Abiertas: <b>' + L.filter((r) => r.estado === 'Abierto').length + '</b> · En curso: <b>' + L.filter((r) => r.estado === 'En curso').length + '</b> · Cerradas: <b>' + L.filter((r) => r.estado === 'Cerrado').length + '</b></p>' +
        '<p class="small muted">Horas de impresión anotadas: ' + esc(S5.store.get('horas', '') || '—') + '</p></div></div>' +
        '<div class="filters"><label class="field-inline">' + ic('search', 'sm') + '<input id="rgQ" type="search" placeholder="Buscar en el registro" aria-label="Buscar en el registro" value="' + esc(q) + '"></label>' +
        '<select class="input" id="rgT" aria-label="Tipo"><option value="">Todos los tipos</option>' + REG_TIPOS.map((t) => '<option' + (fT === t ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select>' +
        '<select class="input" id="rgC" aria-label="Componente"><option value="">Todos los componentes</option>' + compsUsed.map((t) => '<option' + (fC === t ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select>' +
        '<select class="input" id="rgE" aria-label="Estado"><option value="">Todos los estados</option>' + REG_ESTADOS.map((t) => '<option' + (fE === t ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></div>' +
        '<p class="small muted">' + list.length + ' de ' + L.length + ' entradas</p>' +
        (list.length ? '<div class="table-wrap"><table class="t s5-regt"><thead><tr><th><button class="s5-sort" type="button" data-sort>Fecha ' + ic(orden === 'desc' ? 'chevD' : 'chevR', 'sm') + '</button></th><th>Tipo</th><th>Componente</th><th>Descripción</th><th>Responsable</th><th>Horas</th><th>Estado</th><th>Próximo</th><th></th></tr></thead><tbody>' +
          list.map((r) => '<tr><td class="mono">' + esc(S5.fmtShort(r.fecha)) + '</td><td>' + esc(r.tipo) + '</td><td>' + esc(r.componente) + '</td><td><b>' + esc(r.descripcion) + '</b>' + (r.repuestos ? '<br><span class="small muted">Repuestos: ' + esc(r.repuestos) + '</span>' : '') + (r.observaciones ? '<br><span class="small muted">' + esc(r.observaciones) + '</span>' : '') + '</td><td>' + esc(r.responsable) + '</td><td>' + esc(r.horas) + '</td><td>' + estBadge(r.estado) + '</td><td>' + (r.proxima ? '<span class="mono">' + esc(S5.fmtShort(r.proxima)) + '</span>' + (r.proximaAccion ? '<br><span class="small">' + esc(r.proximaAccion) + '</span>' : '') : '') + '</td>' +
            '<td class="s5-rowbtn"><button class="icon-btn" type="button" data-edit="' + esc(r.id) + '" aria-label="Editar" title="Editar">' + ic('edit', 'sm') + '</button><button class="icon-btn" type="button" data-del="' + esc(r.id) + '" aria-label="Eliminar" title="Eliminar">' + ic('trash', 'sm') + '</button></td></tr>').join('') + '</tbody></table></div>'
          : '<div class="empty-state">' + ic('clipboard') + '<p>' + (L.length ? 'Ninguna entrada coincide con los filtros.' : 'Aún no hay entradas. Use «Nueva entrada» o registre una actividad desde el calendario.') + '</p></div>');
    }
    function form(id) {
      const r = id ? regs().find((x) => x.id === id) : null;
      const v = r || { fecha: S5.today(), tipo: 'Preventivo', componente: 'General', estado: 'Cerrado', responsable: S5.store.get('ultimoResp', ''), horas: S5.store.get('horas', '') };
      const opt = (arr, cur) => arr.map((t) => '<option' + (t === cur ? ' selected' : '') + '>' + esc(t) + '</option>').join('');
      const cs = comps(); if (v.componente && cs.indexOf(v.componente) < 0) cs.push(v.componente);
      const m = S5.modal({ title: r ? 'Editar entrada' : 'Nueva entrada del registro', size: 'lg', body: '<form class="form-grid" id="fReg">' +
        '<label class="field">Fecha<input class="input" type="date" name="fecha" required value="' + esc(v.fecha) + '"></label>' +
        '<label class="field">Tipo<select class="input" name="tipo">' + opt(REG_TIPOS, v.tipo) + '</select></label>' +
        '<label class="field">Componente<select class="input" name="componente">' + opt(cs, v.componente) + '</select></label>' +
        '<label class="field">Código de actividad (opcional)<select class="input" name="actividad"><option value="">—</option>' + ACT.map((a) => '<option value="' + esc(a.id) + '"' + (a.id === v.actividad ? ' selected' : '') + '>' + esc(a.id + ' · ' + a.act.slice(0, 60)) + '</option>').join('') + '</select></label>' +
        '<label class="field" style="grid-column:1/-1">Descripción<input class="input" name="descripcion" required value="' + esc(v.descripcion || '') + '" placeholder="Qué se hizo o qué ocurrió"></label>' +
        '<label class="field">Responsable<input class="input" name="responsable" required value="' + esc(v.responsable || '') + '"></label>' +
        '<label class="field">Horas de impresión<input class="input" type="number" min="0" step="1" name="horas" value="' + esc(v.horas || '') + '"></label>' +
        '<label class="field" style="grid-column:1/-1">Repuestos y materiales<input class="input" name="repuestos" value="' + esc(v.repuestos || '') + '"></label>' +
        '<label class="field">Estado<select class="input" name="estado">' + opt(REG_ESTADOS, v.estado) + '</select></label>' +
        '<label class="field">Próxima fecha<input class="input" type="date" name="proxima" value="' + esc(v.proxima || '') + '"></label>' +
        '<label class="field" style="grid-column:1/-1">Próxima acción<input class="input" name="proximaAccion" value="' + esc(v.proximaAccion || '') + '"></label>' +
        '<label class="field" style="grid-column:1/-1">Observaciones<textarea class="input" name="observaciones">' + esc(v.observaciones || '') + '</textarea></label>' +
        '<div class="row" style="grid-column:1/-1;justify-content:flex-end"><button type="button" class="btn ghost" data-close>Cancelar</button><button class="btn primary" type="submit">' + ic('check', 'sm') + 'Guardar</button></div></form>' });
      $('#fReg', m.el).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = new FormData(e.target), o = {}; f.forEach((val, k) => { o[k] = String(val).trim(); });
        const L = regs();
        if (r) { const i = L.findIndex((x) => x.id === r.id); L[i] = Object.assign({}, L[i], o, { modificado: new Date().toISOString() }); }
        else L.push(Object.assign({ id: S5.uid(), creado: new Date().toISOString() }, o));
        saveRegs(L); S5.store.set('ultimoResp', o.responsable);
        if (o.horas !== '' && (horasAct() == null || +o.horas > horasAct())) S5.store.set('horas', o.horas);
        m.close(); S5.toast(r ? 'Entrada actualizada' : 'Entrada guardada'); draw();
      });
    }
    function equipoForm() {
      const eq = S5.store.get('equipo', { modelo: 'UltiMaker S5' });
      const m = S5.modal({ title: 'Ficha del equipo', size: 'lg', body: '<form class="form-grid" id="fEq">' + EQUIPO.map((x) => '<label class="field"' + (x[0] === 'accesorios' || x[0] === 'responsable' ? ' style="grid-column:1/-1"' : '') + '>' + esc(x[1]) + '<input class="input" name="' + x[0] + '" value="' + esc(eq[x[0]] || '') + '"></label>').join('') +
        '<p class="small muted" style="grid-column:1/-1">La revisión (R1/R2), el número de serie y el tipo de alimentador se identifican como se explica en el apartado ' + S5.secLink('1.4') + '.</p>' +
        '<div class="row" style="grid-column:1/-1;justify-content:flex-end"><button type="button" class="btn ghost" data-close>Cancelar</button><button class="btn primary" type="submit">Guardar</button></div></form>' });
      $('#fEq', m.el).addEventListener('submit', (e) => { e.preventDefault(); const o = {}; new FormData(e.target).forEach((v, k) => { o[k] = String(v).trim(); }); S5.store.set('equipo', o); m.close(); S5.toast('Ficha guardada'); });
    }
    function printable() {
      const L = regs().slice().sort((a, b) => (a.fecha < b.fecha ? -1 : 1)), eq = S5.store.get('equipo', {}), M = D.meta || {};
      const html = '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Registro de mantenimiento · UltiMaker S5</title><style>body{font:10pt "Segoe UI",Arial,sans-serif;color:#1a1e23;margin:18mm}h1{font-size:16pt;margin:0 0 2pt;color:#0b3a66}h2{font-size:12pt;color:#0b3a66;margin:14pt 0 6pt}p{margin:0 0 6pt}table{border-collapse:collapse;width:100%}th,td{border:.6pt solid #c9cfd7;padding:3pt 5pt;text-align:left;vertical-align:top;font-size:8.5pt}th{background:#0b3a66;color:#fff}.k{background:#eef3f8;font-weight:600;width:40%}.pie{margin-top:14pt;font-size:8pt;color:#555}@page{size:letter landscape;margin:12mm}</style></head><body>' +
        '<h1>Registro de mantenimiento · UltiMaker S5</h1><p>' + esc(M.org) + ' · ' + esc(M.div) + ' · ' + esc(M.lab) + ' · Impreso el ' + esc(S5.fmtDate(S5.today())) + '</p>' +
        '<h2>Ficha del equipo</h2><table>' + EQUIPO.map((x) => '<tr><td class="k">' + esc(x[1]) + '</td><td>' + esc(eq[x[0]] || (x[0] === 'modelo' ? 'UltiMaker S5' : '')) + '</td></tr>').join('') + '</table>' +
        '<h2>Entradas (' + L.length + ')</h2><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Componente</th><th>Descripción</th><th>Responsable</th><th>Horas</th><th>Repuestos</th><th>Estado</th><th>Próximo</th><th>Observaciones</th><th>Firma</th></tr></thead><tbody>' +
        L.map((r) => '<tr><td>' + esc(S5.fmtShort(r.fecha)) + '</td><td>' + esc(r.tipo) + '</td><td>' + esc(r.componente) + '</td><td>' + esc(r.descripcion) + '</td><td>' + esc(r.responsable) + '</td><td>' + esc(r.horas) + '</td><td>' + esc(r.repuestos) + '</td><td>' + esc(r.estado) + '</td><td>' + esc(S5.fmtShort(r.proxima)) + (r.proximaAccion ? ' ' + esc(r.proximaAccion) : '') + '</td><td>' + esc(r.observaciones) + '</td><td></td></tr>').join('') +
        (L.length ? '' : '<tr><td colspan="11">Sin entradas.</td></tr>') + '</tbody></table><p class="pie">Generado desde el manual interactivo (datos del navegador de este equipo; no se sincronizan entre ordenadores).</p></body></html>';
      const w = window.open('', '_blank');
      if (!w) { window.alert('El navegador bloqueó la ventana. Permita las ventanas emergentes para este archivo e inténtelo de nuevo.'); return; }
      w.document.open(); w.document.write(html); w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
    }
    function importText(txt, name) {
      let incoming = [];
      if (/\.csv$/i.test(name) || /^﻿?\s*[^{[]/.test(txt)) {
        const rows = S5.parseCSV(txt); if (!rows.length) throw new Error('CSV vacío.');
        const hdr = rows[0].map((h) => h.trim()), map = hdr.map((h) => { const c = CAMPOS.find((x) => norm(x[1]) === norm(h) || x[0] === h); return c ? c[0] : null; });
        if (map.filter(Boolean).length < 3) throw new Error('Las columnas del CSV no coinciden con las del registro. Exporte primero un CSV para ver el formato.');
        incoming = rows.slice(1).map((r) => { const o = {}; map.forEach((k, i) => { if (k) o[k] = (r[i] || '').trim(); }); if (/^\d{2}\/\d{2}\/\d{4}$/.test(o.fecha || '')) { const p = o.fecha.split('/'); o.fecha = p[2] + '-' + p[1] + '-' + p[0]; } return o; });
      } else {
        const d = JSON.parse(txt); incoming = Array.isArray(d) ? d : d && Array.isArray(d.registro) ? d.registro : null;
        if (!incoming) throw new Error('El archivo no contiene un arreglo «registro».');
        if (d.equipo && !Object.keys(S5.store.get('equipo', {})).length) S5.store.set('equipo', d.equipo);
      }
      const L = regs(), ids = new Set(L.map((r) => r.id)); let n = 0;
      incoming.forEach((r) => { if (!r || !r.fecha || !r.descripcion) return; if (r.id && ids.has(r.id)) return; L.push(Object.assign({ id: r.id || S5.uid(), tipo: 'Otro', componente: 'General', estado: 'Cerrado' }, r)); n++; });
      saveRegs(L); S5.toast(n + ' entradas importadas'); draw();
    }
    el.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('[data-new]')) return form(null);
      if (t.closest('[data-equipo]')) return equipoForm();
      const ed = t.closest('[data-edit]'); if (ed) { e.preventDefault(); return form(ed.dataset.edit); }
      const dl = t.closest('[data-del]');
      if (dl) { const r = regs().find((x) => x.id === dl.dataset.del); if (r && window.confirm('¿Eliminar la entrada del ' + S5.fmtShort(r.fecha) + ' «' + r.descripcion + '»? Esta acción no se puede deshacer.')) { saveRegs(regs().filter((x) => x.id !== r.id)); S5.toast('Entrada eliminada'); draw(); } return; }
      if (t.closest('[data-sort]')) { orden = orden === 'desc' ? 'asc' : 'desc'; draw(); return; }
      if (t.closest('[data-clear]')) { if (window.confirm('¿Borrar TODAS las entradas del registro de este navegador? Exporte antes una copia JSON si la necesita.')) { saveRegs([]); draw(); } return; }
      if (t.closest('[data-print]')) return printable();
      if (t.closest('[data-exp-json]')) { S5.download('registro_mantenimiento_S5_' + S5.today() + '.json', JSON.stringify({ app: 'manual-s5', tipo: 'registro', version: 1, exportado: new Date().toISOString(), equipo: S5.store.get('equipo', {}), registro: regs() }, null, 2), 'application/json'); return; }
      if (t.closest('[data-exp-csv]')) { S5.download('registro_mantenimiento_S5_' + S5.today() + '.csv', S5.toCSV([CAMPOS.map((c) => c[1])].concat(regs().map((r) => CAMPOS.map((c) => r[c[0]] || '')))), 'text/csv'); }
    });
    el.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'rgT') { fT = t.value; draw(); } else if (t.id === 'rgC') { fC = t.value; draw(); } else if (t.id === 'rgE') { fE = t.value; draw(); }
      else if (t.matches('[data-imp]')) S5.readFile(t, importText);
    });
    el.addEventListener('input', (e) => { if (e.target.id === 'rgQ') { q = e.target.value; const pos = e.target.selectionStart; draw(); const i = $('#rgQ', el); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (err) { /* */ } } } });
    draw();
  };
})();
