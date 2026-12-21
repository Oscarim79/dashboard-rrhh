// Propuesta a Gerencia: capacitación y retención. Página de acceso abierto (sin
// contraseña, decisión del CEO 2026-09-07). Solo cargos, nunca nombres.
// Las cifras vivas salen de los JSON del tablero (alcance: departamento Comercial);
// el reparto de motivos que RRHH carga a mano vive en propuesta-datos.js.
// Costos e inversión: solo en la sección "Presupuesto de RRHH" (Oscar, 2026-12-21), que sale de la pestaña
// PRESUPUESTO RRHH del sheet (presupuesto.json); la planilla del equipo de RRHH va solo como total.
import { DATOS } from './propuesta-datos.js';
import { PARAMS_DEFECTO, aplicarGastosDelSheet, explicarReclutamiento } from './modelo.js';
import { fmtNum, salidasDe, aplicarDesglose, SIN_DETALLE, marcarNavActiva, MES_LARGO,
  pintarSelectorPeriodo, dimsSalidas, etiquetaPeriodo, aniosYMeses } from './comun.js';

marcarNavActiva();

const q = (id) => document.getElementById(id);
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

// ── modo "solo capacitador" (para mostrar esa parte al gerente comercial) ─────
const solo = new URLSearchParams(location.search).get('solo');
if (solo === 'capacitador') document.body.classList.add('solo-capacitador');

// ── datos vivos del tablero ───────────────────────────────────────────────────
const carga = (f) => fetch(`data/${f}`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const [salidasTodo, rotacion, meta] = await Promise.all([carga('salidas.json'), carga('rotacion.json'), carga('meta.json')]);
aplicarGastosDelSheet(meta); // gastos de reclutamiento del modelo de costo (para explicar el presupuesto por contratado)
// La propuesta es del Comercial completo: no aplica el filtro global de marca.
const salidas = salidasTodo ? { ...salidasTodo, ...(salidasTodo.porDepartamento?.comercial ?? {}) } : null;
const DOC = DATOS.documento;

// ── 1.4 permanencia (Comercial, cifras vivas) ─────────────────────────────────
try {
  if (salidas?.total?.n) {
    const D = salidas.total, U = salidas.ult12m;
    const meses = (d) => (d.diasLab.mediana != null ? (d.diasLab.mediana / 30.4).toFixed(1) : '—');
    const TEMP = ['MENOS 1 MES', 'DE 1 A 2 MESES', 'DE 2 A 4 MESES', 'DE 4 A 6 MESES'];
    const temp = TEMP.reduce((s, k) => s + (D.rango[k] ?? 0), 0);
    const generalMeses = salidasTodo.total ? (salidasTodo.total.diasLab.mediana / 30.4).toFixed(1) : null;
    q('permanencia').innerHTML = `
      <div class="kpi"><div class="kpi-valor">${meses(D)} meses</div><div class="kpi-eti">permanencia mediana al salir (Comercial, todo el registro: ${fmtNum(D.n)} salidas)</div>
        ${generalMeses ? `<div class="kpi-nota">Toda la empresa: ${generalMeses} meses (${fmtNum(salidasTodo.total.n)} salidas)</div>` : ''}</div>
      <div class="kpi"><div class="kpi-valor ${pct(temp, D.n) >= 50 ? 'rojo' : ''}">${pct(temp, D.n)}%</div><div class="kpi-eti">se va antes de cumplir 6 meses</div></div>
      <div class="kpi"><div class="kpi-valor">${meses(U)} meses</div><div class="kpi-eti">permanencia mediana, últimos 12 meses (${fmtNum(U.n)} salidas)</div></div>`;
  }
} catch (e) { console.warn('permanencia', e); }

// ── 1.4 motivos de salida: TODAS las salidas del departamento Comercial (renuncias
// y despidos), tal como las registra RRHH en el Sheet; cada motivo por separado.
// Selector de período propio (pedido del CEO): todo · 12 meses · año · mes ────────
try {
  const pintarRazones = (p) => {
    const D = dimsSalidas(salidas, p);
    const etiP = etiquetaPeriodo(p, salidas.generado);
    // el reparto manual de "voluntarias" (si lo hubiera) solo aplica a todo el registro
    const des = aplicarDesglose(D.subMotivo ?? {}, p === 'todo' ? DATOS.desgloseVoluntaria : null);
    const total = des.items.reduce((s, i) => s + i.valor, 0);
    const max = Math.max(...des.items.map((i) => i.valor), 1);
    q('razones-titulo').textContent = `Por qué se van (cada motivo por separado) · ${etiP}`;
    q('razones-meta').textContent = total
      ? `Salidas del departamento Comercial, ${etiP} (${fmtNum(total)} con motivo, renuncias y despidos), según el registro de salidas de RRHH. Motivos con menos de 3 casos en el período van en "Otros".`
      : `Sin salidas comerciales con motivo registrado en ${etiP}.`;
    q('razones-nota').textContent = des.notaAgrupaciones;
    q('razones').innerHTML = des.items.map((i) => `
      <div class="razon">
        <div class="razon-eti">${i.eti}</div>
        <div class="razon-barra"><div style="width:${(i.valor / max) * 100}%; ${i.eti === SIN_DETALLE ? 'background:#C9CFC9' : ''}"></div></div>
        <div class="razon-val">${fmtNum(i.valor)} · ${pct(i.valor, total)}%</div>
      </div>`).join('');
  };
  if (salidas?.total) {
    const inicial = pintarSelectorPeriodo(
      { ...aniosYMeses({ salidas }), generado: salidas.generado, contenedor: q('razones-periodo'), guardar: false, inicial: 'todo', marca: false },
      pintarRazones);
    pintarRazones(inicial);
  }
} catch (e) { console.warn('motivos', e); }

// ── Propuesta 4: cultura. Salidas comerciales cuyo motivo es clima laboral, mal ambiente,
// mal trato o mala actitud (registro de salidas, cifras vivas; todo el registro y 12 meses) ──
try {
  const CULTURA = ['CLIMA LABORAL', 'MAL AMBIENTE', 'MAL TRATO', 'MALA ACTITUD'];
  const cuenta = (d) => CULTURA.reduce((s, k) => s + (d?.subMotivo?.[k] ?? 0), 0);
  if (salidas?.total?.n) {
    const T = salidas.total, U = salidas.ult12m ?? { n: 0, subMotivo: {} };
    const cT = cuenta(T), cU = cuenta(U);
    const sU = (U.subMotivo?.SALARIO ?? 0) + (U.subMotivo?.['POR SALARIO'] ?? 0);
    const vsSalario = sU ? (cU > sU ? `más que las ${fmtNum(sU)} que se fueron por salario` : `frente a ${fmtNum(sU)} que se fueron por salario`) : '';
    q('cultura-cifras').innerHTML = `
      <div><div class="cifra">${fmtNum(cT)} de ${fmtNum(T.n)}</div>salidas comerciales de todo el registro (${pct(cT, T.n)}%) se fueron por clima laboral, mal trato o mala actitud</div>
      <div><div class="cifra">${fmtNum(cU)} de ${fmtNum(U.n)}</div>en los últimos 12 meses (${pct(cU, U.n)}%)${vsSalario ? `, ${vsSalario}` : ''}</div>
      <div><div class="cifra">0</div>indicadores del área comercial miden hoy el ambiente de una tienda</div>`;
  }
} catch (e) { console.warn('cultura', e); }

// ── Conclusión: una sola línea con cifras vivas (Comercial, últimos 12 meses) ──
try {
  if (salidas?.ult12m?.n) {
    const U = salidas.ult12m;
    const TEMP = ['MENOS 1 MES', 'DE 1 A 2 MESES', 'DE 2 A 4 MESES', 'DE 4 A 6 MESES'];
    const temp = TEMP.reduce((s, k) => s + (U.rango[k] ?? 0), 0);
    const sal = (U.subMotivo?.SALARIO ?? 0) + (U.subMotivo?.['POR SALARIO'] ?? 0);
    const cli = ['CLIMA LABORAL', 'MAL AMBIENTE', 'MAL TRATO', 'MALA ACTITUD'].reduce((s, k) => s + (U.subMotivo?.[k] ?? 0), 0);
    q('conclusion-dato').innerHTML = `En los últimos 12 meses, <b>${pct(sal + cli, U.n)}%</b> de las salidas comerciales fue por salario (${pct(sal, U.n)}%) o por clima y actitud (${pct(cli, U.n)}%), y <b>${pct(temp, U.n)}%</b> ocurrió antes de los seis meses. La propuesta se dirige a eso:`;
  }
} catch (e) { console.warn('conclusion', e); }

// ── 5. SSO (cifras del informe, en propuesta-datos.js → documento) ────────────
try {
  q('sso').innerHTML = `
    <div class="cifras3 dos">
      <div><div class="cifra">${DOC.ssoTiendasCumplen} de ${DOC.tiendas}</div>tiendas cumplen todos los requisitos de SSO: en cualquier inspección de MINTRAB o IGSS hay hallazgos</div>
      <div><div class="cifra">${DOC.ssoSinVIH} de ${DOC.tiendas}</div>tiendas sin la capacitación anual de VIH, obligatoria para todo el personal</div>
    </div>
    <p>Fallas por requisito: señalización de punto de reunión 100%, botiquín 98%, plan de evacuación 95%, cinta antideslizante 91%, monitores 44%, plan de riesgos 35%, extintores 14%. Frio Tec y las tiendas Abi Q no tienen ninguna implementación.</p>
    <p><b>La rotación borra las capacitaciones:</b> tiendas que cumplían en junio ya aparecen sin la capacitación en el seguimiento de septiembre porque la gente capacitada se fue. Ese costo de repetir capacitaciones aún no está en el modelo de costo.</p>`;
} catch (e) { console.warn('sso', e); }

// ── 6. tamaño de RRHH frente al sector (plantilla viva del indicador de rotación) ──
// Oscar, 2026-12-21: por las tiendas nuevas, la propuesta suma una asistente (personasNuevasRRHH = 1). Aun así
// el área sigue por debajo del mínimo del sector; lo compensa que Comercial absorbe comodines y
// capacitador y que la inducción se automatiza.
try {
  const cierre = (rotacion?.acumulado ?? []).filter((r) => r.area === 'TOTAL EMPRESA' && r.fin != null).sort((a, b) => a.anio - b.anio || a.mesNum - b.mesNum).at(-1);
  const plantilla = cierre?.fin;
  const [bMin, bMax] = DOC.benchmarkRango;
  const nProp = DOC.personasRRHH + DOC.personasNuevasRRHH;
  const hoyRatio = plantilla ? (DOC.personasRRHH / plantilla) * 100 : null;
  const conRatio = plantilla ? (nProp / plantilla) * 100 : null;
  const debajo = conRatio != null && conRatio < bMin;
  q('benchmark').innerHTML = `
    <div class="cifras3">
      <div><div class="cifra">${hoyRatio != null ? hoyRatio.toFixed(1) : '—'}</div>personas de RRHH por cada 100 colaboradores hoy (${DOC.personasRRHH} personas${plantilla ? ` para ${fmtNum(plantilla)} colaboradores al cierre de ${MES_LARGO[cierre.mesNum - 1]} ${cierre.anio}` : ''})</div>
      <div><div class="cifra">${bMin}–${bMax}</div>rango de referencia del sector (SHRM, ADP, Indeed); las empresas con alta rotación están en la parte alta</div>
      <div><div class="cifra">${conRatio != null ? conRatio.toFixed(1) : '—'}</div>con la propuesta (${nProp} personas, ${DOC.personasNuevasRRHH ? `${DOC.personasNuevasRRHH} ${DOC.personasNuevasRRHH === 1 ? 'nueva' : 'nuevas'}` : 'sin plazas nuevas'}): ${debajo ? 'sigue por debajo del mínimo del sector' : 'dentro del rango, no arriba'}. Los comodines y capacitadores son gente de Comercial</div>
    </div>
    <p>Las cadenas grandes del país separan reclutamiento de generalista de RRHH, y la más parecida en tamaño se apoya en un RRHH corporativo. ${debajo ? 'Aun con la asistente nueva, el área queda por debajo del tamaño normal de una operación como la nuestra, y lo compensa con funciones que asume Comercial y con la inducción automatizada. Por eso importa que esas funciones tengan tiempo real.' : 'La propuesta no infla el área; la lleva al tamaño normal de una operación como la nuestra.'}</p>`;
  if (plantilla && conRatio != null) {
    q('alt-ratio').innerHTML = `RRHH abre <b>una sola plaza nueva</b>, una asistente: pasa de ${DOC.personasRRHH} a ${nProp} personas para ${fmtNum(plantilla)} colaboradores (${conRatio.toFixed(1)} por cada 100). ${debajo ? 'Todavía queda por debajo del' : 'Queda en el'} mínimo del sector (${bMin}); lo compensa que Comercial absorbe comodines y capacitador.`;
  }

  // Alerta del inicio (Oscar, 2026-12-21): las tiendas nuevas y las personas para abrirlas salen de los
  // SUPUESTOS del presupuesto (meta.json → modeloCosto). Si faltan, o si RRHH ya no queda bajo el mínimo, no se muestra.
  const mc = meta?.modeloCosto;
  const nuevas = mc?.tiendasNuevas ?? [];
  const nTiendas = nuevas.reduce((s, t) => s + t.n, 0);
  const abrir = mc?.contratacionesApertura;
  if (plantilla && nTiendas && abrir) {
    const futura = plantilla + abrir;
    const futRatio = (DOC.personasRRHH / futura) * 100;
    if (futRatio < bMin && hoyRatio < bMin) {
      const dec = hoyRatio.toFixed(1) === futRatio.toFixed(1) ? 2 : 1;
      const propFut = (nProp / futura) * 100;
      const conAsistente = DOC.personasNuevasRRHH ? `<p><b>Por eso la propuesta suma una asistente:</b> con ${nProp} personas y las tiendas nuevas quedaría en <b>${propFut.toFixed(dec)}</b>, ${propFut > hoyRatio ? 'mejor que hoy' : 'igual o menos que hoy'}${propFut < bMin ? ', aunque todavía por debajo del mínimo' : ''}.</p>` : '';
      // va al inicio de la página y también en el punto 6 (Oscar, 2026-12-21)
      const alerta = (h) => `
        <div class="alerta-banda"><span aria-hidden="true">⚠</span> Alerta</div>
        <div class="alerta-cuerpo">
          <${h}>Vienen ${nTiendas} tiendas nuevas y RRHH ya está por debajo del mínimo del sector. Con ellas quedará aún más abajo.</${h}>
          <div class="alerta-cifras">
            <div><b>${bMin.toFixed(1)}</b>mínimo del sector</div>
            <div><b>${hoyRatio.toFixed(dec)}</b>RRHH hoy</div>
            <div class="peor"><b>${futRatio.toFixed(dec)}</b>con las ${nTiendas} tiendas nuevas</div>
          </div>
          <p>Personas de RRHH por cada 100 colaboradores. Abrir ${nTiendas} tiendas (${nuevas.map((t) => `${t.n} de ${t.marca}`).join(' y ')}) suma unas <b>${fmtNum(abrir)} personas</b>: la empresa pasaría de ${fmtNum(plantilla)} a unos ${fmtNum(futura)} colaboradores. El ${futRatio.toFixed(dec)} es si RRHH sigue con las <b>mismas ${DOC.personasRRHH} personas</b>.</p>
          ${conAsistente}
          <p class="pie">Colaboradores al cierre de ${MES_LARGO[cierre.mesNum - 1]} de ${cierre.anio}. Las tiendas y las personas para abrirlas son los supuestos del presupuesto de RRHH. Referencia del sector: ${bMin} a ${bMax} (SHRM, ADP, Indeed).</p>
        </div>`;
      for (const [id, h] of [['alerta-rrhh', 'h2'], ['alerta-rrhh-6', 'h4']]) {
        q(id).innerHTML = alerta(h);
        q(id).hidden = false;
      }
    }
  }
} catch (e) { console.warn('benchmark', e); }

// ── presupuesto de RRHH (pestaña PRESUPUESTO RRHH del sheet) ─────────────────
try {
  const ppto = await carga('presupuesto.json');
  const L = ppto?.lineas;
  if (L?.length) {
    const Q = (n) => `Q${fmtNum(Math.round(n))}`;
    const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const de = (tipo) => L.filter((l) => l.tipo === tipo);
    const suma = (ls, campo = 'anual') => ls.reduce((s, l) => s + (l[campo] ?? 0), 0);
    const rrhh = (ls) => ls.filter((l) => l.cargo === 'RRHH');
    const otras = (ls) => ls.filter((l) => l.cargo !== 'RRHH');
    const porArea = (ls) => {
      const m = {};
      for (const l of otras(ls)) m[l.cargo] = (m[l.cargo] ?? 0) + l.anual;
      return Object.entries(m).sort((a, b) => b[1] - a[1]);
    };
    const fijo = de('fijo'), prop = de('propuesta'), inv = de('inversion');
    const fijoR = suma(rrhh(fijo)), propR = suma(rrhh(prop)), invR = suma(rrhh(inv));
    const areasTxt = (ls) => porArea(ls).map(([a, v]) => `${Q(v)} ${esc(a)}`).join(' · ');

    q('ppto-lead').innerHTML = fijo.length && prop.length
      ? `El presupuesto fijo de RRHH es de <b>${Q(fijoR)} al año</b>; con la propuesta sube a <b>${Q(fijoR + propR)}</b>. ${otras(prop).length ? `Además, la propuesta le cuesta ${porArea(prop).map(([a, v]) => `${Q(v)} a ${esc(a)}`).join(' y ')} al año.` : ''}`
      : 'Costos del departamento y de la propuesta, por rubro y por área que los paga.';

    const kpis = [];
    if (fijo.length) kpis.push(`<div class="kpi"><div class="kpi-valor">${Q(fijoR)}</div><div class="kpi-eti">costo fijo de RRHH al año (${Q(suma(rrhh(fijo), 'mensual'))} al mes)</div>${otras(fijo).length ? `<div class="kpi-nota">Aparte, a cargo de otras áreas: ${areasTxt(fijo)}</div>` : ''}</div>`);
    if (prop.length) kpis.push(`<div class="kpi"><div class="kpi-valor">${Q(suma(prop))}</div><div class="kpi-eti">al año suma la propuesta</div><div class="kpi-nota">${[propR ? `${Q(propR)} RRHH` : '', areasTxt(prop)].filter(Boolean).join(' · ')}</div></div>`);
    if (inv.length) kpis.push(`<div class="kpi"><div class="kpi-valor">${Q(suma(inv))}</div><div class="kpi-eti">inversión de una sola vez</div>${invR !== suma(inv) ? `<div class="kpi-nota">${[invR ? `${Q(invR)} RRHH` : '', areasTxt(inv)].filter(Boolean).join(' · ')}</div>` : ''}</div>`);
    q('ppto-kpis').innerHTML = kpis.join('');
    // Supuestos del presupuesto (Oscar, 2026-12-21): crecimiento, tiendas nuevas y contrataciones al mes, bien a la vista
    const mc = meta?.modeloCosto;
    const expl = explicarReclutamiento(mc, { largo: true });
    q('ppto-supuestos').innerHTML = expl
      ? `<h3>Supuestos de este presupuesto</h3><p>${expl}</p>
         <p class="pie">Los montos de reclutamiento de la tabla son gasto del mes: polígrafo, kit y viáticos = ${PARAMS_DEFECTO.contratacionesMes.toLocaleString('es-GT')} contrataciones × su costo por contratado. Los mismos montos alimentan el costo de cada salida del Resumen, el Mapa y el Simulador.</p>`
      : '';
    q('ppto-supuestos').hidden = !expl;

    // polígrafo, kit y viáticos: cuánto sale por contratado (monto del mes ÷ contrataciones del presupuesto)
    const UNIT = [[/POL[IÍ]GRAF/i, 'poligrafo'], [/\bKIT\b/i, 'kit'], [/VI[AÁ]TICO/i, 'viaticos', /RECLUT/i]];
    const porContratado = (l) => {
      if (l.tipo !== 'fijo' || l.mensual == null || mc?.contratacionesMes == null) return '';
      const u = UNIT.find(([re, , rub]) => re.test(l.concepto) && (!rub || rub.test(l.rubro)));
      return u ? `<div class="ppto-unidad">${Q(PARAMS_DEFECTO[u[1]])} por contratado × ${mc.contratacionesMes.toLocaleString('es-GT')} al mes${u[1] === 'poligrafo' ? ' (lo pasan todos)' : ''}</div>` : '';
    };
    const tabla = (titulo, ls, unico) => {
      if (!ls.length) return '';
      const rubros = [...new Set(ls.map((l) => l.rubro))];
      const filas = rubros.map((r) => {
        const del = ls.filter((l) => l.rubro === r);
        return `<tr class="rubro"><td colspan="${unico ? 3 : 4}">${esc(r)}</td></tr>` + del.map((l) => `
          <tr class="concepto${l.cargo === 'RRHH' ? '' : ' otra'}"><td>${esc(l.concepto)}${porContratado(l)}</td>
          <td>${l.cargo === 'RRHH' ? 'RRHH' : `<span class="cargo-otra">${esc(l.cargo)}</span>`}</td>
          ${unico ? '' : `<td class="n col-mes">${l.mensual != null ? Q(l.mensual) : '—'}</td>`}
          <td class="n">${Q(l.anual)}</td></tr>`).join('');
      }).join('');
      const tot = (eti, v) => `<tr class="total"><td colspan="2">${eti}</td>${unico ? '' : `<td class="n col-mes">${Q(v / 12)}</td>`}<td class="n">${Q(v)}</td></tr>`;
      const totR = suma(rrhh(ls)), totO = suma(otras(ls));
      return `<h3>${titulo}</h3><div class="tabla-scroll"><table class="ppto">
        <thead><tr><th>Concepto</th><th>Lo paga</th>${unico ? '' : '<th class="n col-mes">Al mes</th>'}<th class="n">${unico ? 'Monto' : 'Al año'}</th></tr></thead>
        <tbody>${filas}${totR ? tot('Total RRHH', totR) : ''}${totO ? tot('Total otras áreas', totO) : ''}</tbody></table></div>`;
    };
    q('ppto-tablas').innerHTML =
      tabla('Costos fijos del departamento', fijo) +
      tabla('Lo que suma la propuesta', prop) +
      tabla('Inversiones de una sola vez', inv, true) +
      (fijo.some((l) => l.agrupado) ? '<p class="pie" style="margin-top:8px">La planilla del equipo de RRHH se muestra como un solo total.</p>' : '');
    q('presupuesto').hidden = false;
  }
} catch (e) { console.warn('presupuesto', e); }

// ── pie ───────────────────────────────────────────────────────────────────────
try {
  const g = new Date(meta?.generado ?? salidasTodo?.generado);
  q('pie-datos').textContent = `Cifras del tablero actualizadas el ${g.toLocaleDateString('es-GT', { day: 'numeric', month: 'long', year: 'numeric' })}. Alcance: departamento Comercial. Sin datos personales: solo cargos y conteos agregados.`;
} catch { /* sin meta */ }
