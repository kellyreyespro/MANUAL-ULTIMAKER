/* =====================================================================
   Manual interactivo UltiMaker S5 — asistente de diagnóstico
   10 árboles de decisión (data/modules.js → S5.data.arboles).
   Las respuestas las da el operador observando el equipo: el asistente
   no se conecta a la impresora.
   ===================================================================== */
(function () {
  'use strict';
  const S5 = window.S5, D = S5.data || {}, W = S5.W, esc = S5.esc, ic = S5.ic, $ = S5.$;
  const NIVEL = { Operador: ['green', 'Lo resuelve el operador'], 'Técnico': ['blue', 'Requiere un técnico del laboratorio'], 'Servicio técnico': ['amber', 'Requiere el servicio técnico'] };
  const T = () => D.arboles || [];

  /* Lista de árboles (pantalla inicial) */
  function home(el) {
    el.innerHTML = '<p class="small muted">' + ic('info', 'sm') + ' Elija el síntoma. Cada respuesta lleva a la siguiente pregunta hasta una conclusión con la acción y el apartado del manual. Si ve humo, olor a quemado o chispas, siga primero ' + S5.secLink('4.7', 'Emergencias (4.7)') + '.</p>' +
      '<div class="grid c3 s5-diag-grid">' + T().map((t) => {
        const fins = Object.values(t.nodes).filter((n) => n.fin).length;
        return '<a class="tile" href="#/diagnostico/' + esc(t.id) + '"><span class="t-ico">' + ic(t.icon || 'pulse') + '</span><b>' + esc(t.t) + '</b><span>' + esc(t.nodes[t.start].q) + '</span><span class="small muted">' + fins + ' conclusiones posibles</span></a>';
      }).join('') + '</div>' +
      '<div class="row" style="margin-top:14px"><a class="btn" href="#/errores">' + ic('alert', 'sm') + 'Buscar un código de error</a><a class="btn" href="#/defectos">' + ic('grid', 'sm') + 'Comparar con la biblioteca de defectos</a><a class="btn" href="#/averias">' + ic('wrench', 'sm') + 'Ver todas las averías</a></div>';
  }

  /* Recorrido de un árbol */
  function wizard(el, id) {
    const t = T().find((x) => x.id === id);
    if (!t) { el.innerHTML = '<div class="empty-state">' + ic('help') + '<p>Árbol no encontrado. <a href="#/diagnostico">Ver todos</a></p></div>'; return; }
    let path = [{ node: t.start, ans: null }];
    function draw() {
      const curId = path[path.length - 1].node, n = t.nodes[curId];
      const trail = '<div class="wiz-trail">' + path.slice(0, -1).map((p, i) => '<span>' + (i + 1) + '. ' + esc(t.nodes[p.node].q) + ' → <b>' + esc(path[i + 1].ans) + '</b></span>').join('') + '</div>';
      let body;
      if (!n) body = '<div class="callout danger"><div class="ico">' + ic('alert', 'sm') + '</div><div><p>Paso no definido.</p></div></div>';
      else if (n.fin) {
        const nv = NIVEL[n.nivel] || ['gray', n.nivel];
        body = '<div class="wiz-result ' + (n.nivel === 'Servicio técnico' ? 'escalate' : n.nivel === 'Técnico' ? 'stop' : 'ok') + '"><div class="eyebrow">' + ic('target', 'sm') + 'Conclusión</div><h2>' + esc(n.fin) + '</h2><p>' + S5.inl(n.accion) + '</p>' +
          '<div class="row"><span class="badge ' + nv[0] + '">' + esc(n.nivel) + '</span><span class="small muted">' + esc(nv[1]) + '</span></div>' +
          '<div class="row" style="margin-top:12px">' + (n.ref ? '<a class="btn primary" href="#/cap/' + parseInt(n.ref, 10) + (String(n.ref).indexOf('.') > 0 ? '/' + n.ref : '') + '">' + ic('book', 'sm') + 'Ir al apartado ' + esc(n.ref) + '</a>' : '') +
          (S5.addLog ? '<button class="btn" type="button" data-log>' + ic('clipboard', 'sm') + 'Anotar en el registro</button>' : '') + '</div></div>';
      } else {
        body = '<div class="wiz-q"><span class="small muted">Pregunta ' + path.length + '</span><h2>' + esc(n.q) + '</h2></div><div class="wiz-opts">' +
          n.opts.map((o, i) => '<button class="wiz-opt" type="button" data-opt="' + i + '">' + ic('chevR', 'sm') + '<span>' + esc(o.t) + '</span></button>').join('') + '</div>';
      }
      el.innerHTML = '<div class="wizard card"><div class="row" style="justify-content:space-between"><div class="eyebrow">' + ic(t.icon || 'pulse', 'sm') + esc(t.t) + '</div><div class="row">' +
        (path.length > 1 ? '<button class="btn sm" type="button" data-back>' + ic('arrowL', 'sm') + 'Atrás</button>' : '') + '<button class="btn sm ghost" type="button" data-restart>' + ic('refresh', 'sm') + 'Empezar de nuevo</button></div></div>' +
        (path.length > 1 ? trail : '') + body + '</div>';
      const f = el.querySelector('.wiz-opt, .wiz-result .btn'); if (f && path.length > 1) f.focus({ preventScroll: true });
    }
    el.addEventListener('click', (e) => {
      const o = e.target.closest('[data-opt]');
      if (o) { const n = t.nodes[path[path.length - 1].node]; const op = n.opts[+o.dataset.opt]; path.push({ node: op.go, ans: op.t }); draw(); return; }
      if (e.target.closest('[data-back]')) { path.pop(); draw(); return; }
      if (e.target.closest('[data-restart]')) { path = [{ node: t.start, ans: null }]; draw(); return; }
      if (e.target.closest('[data-log]')) {
        const n = t.nodes[path[path.length - 1].node];
        S5.addLog({ tipo: 'Incidencia / fallo', componente: 'General', descripcion: 'Diagnóstico «' + t.t + '»: ' + n.fin, estado: 'Abierto', observaciones: path.slice(1).map((p, i) => t.nodes[path[i].node].q + ' → ' + p.ans).join(' | ') + ' | Acción: ' + n.accion });
        S5.toast('Anotado en el registro como incidencia abierta');
      }
    });
    draw();
  }

  /* Módulo incrustado en el capítulo 19 y en la ruta #/diagnostico */
  W.diagnostico = function (el, p) {
    if (p && p.t) return wizard(el, p.t);
    home(el);
  };
  S5.route(/^\/diagnostico$/, (main) => {
    main.innerHTML = S5.page(S5.crumb([['Diagnóstico', null]]) + S5.head(ic('pulse', 'sm') + 'Capítulo 19', '¿Qué le pasa a la impresora?', 'Asistente de diagnóstico con ' + T().length + ' árboles de decisión. Funciona sin conexión y no se conecta a la impresora.') + '<div id="dg" style="margin-top:16px"></div>', true);
    home($('#dg', main));
  });
  S5.route(/^\/diagnostico\/([\w-]+)$/, (main, m) => {
    const t = T().find((x) => x.id === m[1]);
    main.innerHTML = S5.page(S5.crumb([['Diagnóstico', '#/diagnostico'], [t ? t.t : m[1], null]]) + S5.head(ic('pulse', 'sm') + 'Asistente de diagnóstico', t ? t.t : 'Diagnóstico', 'Responda observando el equipo. Puede volver atrás en cualquier momento.') + '<div id="dg" style="margin-top:16px"></div>', true);
    wizard($('#dg', main), m[1]);
  });
})();
