/* =====================================================================
   Manual interactivo UltiMaker S5 — calculadora de costo de impresión
   ESTIMACIÓN con los datos que introduce el usuario. El manual no fija
   un consumo medio: la ficha técnica solo indica la potencia máxima
   (capítulo 2). Mida el consumo real con un medidor de energía o use el
   dato de la instalación, y la tarifa vigente de su contrato eléctrico.
   ===================================================================== */
(function () {
  'use strict';
  const S5 = window.S5, W = S5.W, esc = S5.esc, ic = S5.ic, $ = S5.$;
  const num = (v) => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) || n < 0 ? null : n; };
  const money = (v, cur) => (v == null ? '—' : esc(cur || '') + ' ' + v.toLocaleString('es-PA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

  W.calculadora = function (el) {
    const st = S5.store.get('calc', { h: '', min: '', w: '', tarifa: '', g: '', kg: '', otros: '', mon: 'B/.' });
    const F = [
      ['h', 'Duración: horas', 'number', 'Tiempo que indica Cura o la pantalla', '1'],
      ['min', 'Duración: minutos', 'number', '', '1'],
      ['w', 'Potencia media de la impresora (W)', 'number', 'Dato medido o de su instalación', 'any'],
      ['tarifa', 'Tarifa eléctrica (por kWh)', 'number', 'Según su contrato eléctrico', 'any'],
      ['g', 'Material usado (g)', 'number', 'Peso que indica Cura (ambos extrusores)', 'any'],
      ['kg', 'Precio del material (por kg)', 'number', 'Precio de compra de la bobina por kg', 'any'],
      ['otros', 'Otros costos (opcional)', 'number', 'Adhesivo, soporte PVA aparte, etc.', 'any']
    ];
    el.innerHTML = '<div class="callout caution"><div class="ico">' + ic('calc', 'sm') + '</div><div><b class="sig">PRECAUCIÓN</b> <b>Es una estimación</b><p>El resultado depende de los datos que usted introduce. La ficha técnica de la S5 solo indica la potencia <b>máxima</b> (apartado ' + S5.secLink('2.1') + '); el consumo real durante una impresión es variable y normalmente menor. Para un valor fiable, mida el consumo con un medidor de energía y use la tarifa vigente de su contrato.</p></div></div>' +
      '<div class="grid c2 s5-calc" style="align-items:start"><form class="card form-grid" id="cF" autocomplete="off">' +
      F.map((f) => '<label class="field">' + esc(f[1]) + '<input class="input" type="' + f[2] + '" min="0" step="' + f[4] + '" name="' + f[0] + '" value="' + esc(st[f[0]]) + '" placeholder="' + esc(f[3]) + '"></label>').join('') +
      '<label class="field">Moneda<input class="input" name="mon" value="' + esc(st.mon) + '" maxlength="6"></label>' +
      '<div class="row" style="grid-column:1/-1"><button class="btn sm ghost" type="button" data-reset>' + ic('refresh', 'sm') + 'Limpiar</button></div></form>' +
      '<div class="card s5-calc-res" aria-live="polite" id="cR"></div></div>';
    function calc() {
      const f = $('#cF', el), v = {}; ['h', 'min', 'w', 'tarifa', 'g', 'kg', 'otros', 'mon'].forEach((k) => { v[k] = f[k].value; });
      S5.store.set('calc', v);
      const horas = (num(v.h) || 0) + (num(v.min) || 0) / 60;
      const w = num(v.w), t = num(v.tarifa), g = num(v.g), kg = num(v.kg), o = num(v.otros) || 0;
      const kwh = horas && w != null ? (w * horas) / 1000 : null;
      const cE = kwh != null && t != null ? kwh * t : null;
      const cM = g != null && kg != null ? (g / 1000) * kg : null;
      const tot = cE != null || cM != null ? (cE || 0) + (cM || 0) + o : null;
      const falta = [];
      if (!horas) falta.push('la duración');
      if (w == null) falta.push('la potencia media');
      if (t == null) falta.push('la tarifa');
      if (g == null || kg == null) falta.push('el material y su precio');
      $('#cR', el).innerHTML = '<div class="eyebrow">' + ic('calc', 'sm') + 'Estimación</div>' +
        '<dl class="kv"><div><dt>Duración</dt><dd>' + (horas ? horas.toLocaleString('es-PA', { maximumFractionDigits: 2 }) + ' h' : '—') + '</dd></div>' +
        '<div><dt>Energía estimada</dt><dd>' + (kwh != null ? kwh.toLocaleString('es-PA', { maximumFractionDigits: 3 }) + ' kWh' : '—') + '</dd></div>' +
        '<div><dt>Costo de energía</dt><dd>' + money(cE, v.mon) + '</dd></div><div><dt>Costo de material</dt><dd>' + money(cM, v.mon) + '</dd></div>' +
        '<div><dt>Otros</dt><dd>' + money(o, v.mon) + '</dd></div></dl>' +
        '<div class="s5-calc-tot"><span>Costo total estimado</span><b>' + money(tot, v.mon) + '</b></div>' +
        (falta.length ? '<p class="small muted">Para completar el cálculo falta: ' + falta.join(', ') + '.</p>' : '') +
        '<p class="small muted">Fórmulas: energía (kWh) = potencia (W) × horas ÷ 1000; costo de energía = kWh × tarifa; material = gramos ÷ 1000 × precio por kg. No incluye mano de obra, desgaste de piezas ni amortización del equipo.</p>';
    }
    $('#cF', el).addEventListener('input', calc);
    el.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) { $$reset(); } });
    function $$reset() { const f = $('#cF', el); ['h', 'min', 'w', 'tarifa', 'g', 'kg', 'otros'].forEach((k) => { f[k].value = ''; }); calc(); }
    calc();
  };
})();
