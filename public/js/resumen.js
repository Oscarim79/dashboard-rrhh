// Página Resumen (CEO): solo lectura. Costo de rotación del período, costo por salida
// por tipo con barra de composición, y hallazgos generados de los datos.
// Todo se pinta con pintar(depto, periodo) y se redibuja al cambiar los selectores
// General / Comercial y de período (pedidos del CEO, 2026-09-07).
import { costoSalida, PARAMS_DEFECTO, VENTAS_TIPO, ORDEN_TIPOS, fmtQ, explicarReclutamiento } from './modelo.js';
import { columnasPareadas, leyenda, anchoDe } from './graficas.js';
import { cargarDatos, pintarPie, marcarNavActiva, fmtNum, fmtFecha, diasCalibrados,
  pintarSelectorDepto, vacantesDe, salidasDe, etiquetaDepto, notaAlcance,
  pintarSelectorPeriodo, vacantesEnPeriodo, agregarVacantes, dimsSalidas, etiquetaPeriodo, rangoPeriodo, aniosYMeses, MES_CORTO, fmtYm, aplicarDesglose, COLOR_SUPERVISOR, marcaActual, etiquetaMarca, MARCAS_SIN_COSTO, MARCAS_OCULTAS,
  mesesDelPeriodo, activarDetalles, MES_LARGO } from './comun.js';

marcarNavActiva();
const datos = await cargarDatos();
// De dónde salen los gastos de reclutamiento del costo por salida (presupuesto de RRHH y su supuesto de crecimiento)
{
  const nota = explicarReclutamiento(datos.meta.modeloCosto, { largo: true });
  const el = document.getElementById('nota-reclutamiento');
  if (nota && el) { el.innerHTML = nota + ' Detalle en el <a href="./simulador.html">Simulador</a>.'; el.hidden = false; }
}
const salidasTodo = await fetch('data/salidas.json', { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : null)).catch(() => null);
// equipo activo de hoy (BASE DE DATOS GENERAL, solo conteos); si falta, la sección no se muestra
const estabilidad = await fetch('data/estabilidad.json', { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : null)).catch(() => null);
// tiendas activas por marca (conteo de la pestaña de tiendas del sheet); si falta, la sección no se muestra
const tiendasReg = await fetch('data/tiendas.json', { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : null)).catch(() => null);
const { rotacion, meta } = datos;

const NOMBRE_TIPO = {
  AA: 'Tienda AA · ventas arriba de Q1M/mes',
  A: 'Tienda A · Q500k–Q1M/mes',
  B: 'Tienda B · Q300k–500k/mes',
  C: 'Tienda C · abajo de Q300k/mes',
  NT: 'Oficinas, CEDI y regiones · sin ventas perdidas',
};
const NOMBRE_CORTO = { AA: 'tipo AA', A: 'tipo A', B: 'tipo B', C: 'tipo C', NT: 'de oficinas, CEDI y regiones' };
const kpi = (valor, eti, nota, clase = '', tam = '') =>
  `<div class="kpi"><div class="kpi-valor ${clase} ${tam}">${valor}</div><div class="kpi-eti">${eti}</div>${nota ? `<div class="kpi-nota">${nota}</div>` : ''}</div>`;
// grupos de puesto del equipo activo (estabilidad.json → porGrupoPuesto; regla en scripts/lib/estabilidad.mjs)
const GRUPOS_PUESTO = [['vendedores', 'vendedores'], ['jefesTienda', 'jefes de tienda'], ['supervisores', 'supervisores'], ['administrativo', 'administrativo']];
// Puestos que necesitan explicación en el plegable. Jefe rotativo (Oscar, 2026-10-12): el comodín, de RRHH o de
// Comercial, que cubre la plaza que alguien dejó; no es jefe fijo de una tienda, así que cuenta en administrativo.
const NOTA_PUESTO = { 'JEFE ROTATIVO': 'comodín que cubre plazas vacantes; no es jefe fijo de una tienda' };

function pintar(depto, periodo) {
  // Cómo se llaman las salidas fuera de tienda según el alcance: en Comercial solo pueden ser
  // puestos comerciales en CEDI o regiones; en General también entran las oficinas.
  const esCom = depto === 'comercial';
  const NT_ETI = esCom ? 'fuera de tienda (CEDI y regiones)' : 'de oficinas, CEDI y regiones';
  NOMBRE_TIPO.NT = esCom ? 'Puestos comerciales fuera de tienda (CEDI y regiones) · sin ventas perdidas' : 'Oficinas, CEDI y regiones · sin ventas perdidas';
  NOMBRE_CORTO.NT = NT_ETI;
  const vacantes = vacantesDe(datos.vacantes, depto);
  const salidas = salidasDe(salidasTodo, depto);
  const generado = vacantes.generado;
  const filasP = vacantesEnPeriodo(vacantes.filas, periodo, generado);
  const A = agregarVacantes(filasP); // días de vacante, plazas abiertas (control de vacantes)
  const D = dimsSalidas(salidas, periodo); // salidas del período (registro de SALIDAS)
  // Decisión de Oscar (2026-09-07): las salidas que se costean salen del registro de SALIDAS
  // (completo), no del control de vacantes (solo las plazas que se abrieron). Los días de
  // vacante siguen saliendo del control de vacantes.
  const salidasPorTipo = D.porTipoTienda ?? {};
  const rdS = (D.razon?.RENUNCIA ?? 0) + (D.razon?.DESPIDO ?? 0);
  const mezcla = { pctRenuncia: rdS ? (D.razon.RENUNCIA ?? 0) / rdS : null, pctDespido: rdS ? (D.razon.DESPIDO ?? 0) / rdS : null };
  const etiP = etiquetaPeriodo(periodo, generado);
  const rango = rangoPeriodo(periodo, generado);
  document.getElementById('alcance').innerHTML = notaAlcance(depto);
  document.getElementById('sub-titulo').textContent =
    `Resumen ejecutivo · ${etiquetaDepto(depto)} · ${etiP} · calibrado con los datos reales de vacantes`;
  document.getElementById('h-costo').textContent = `Costo de rotación · ${etiP}`;

  // ── tarjetas por región / supervisor (Oscar, 2026-09-09) ──
  // tarjetas para los supervisores con al menos 3 salidas; los demás se resumen en una línea
  const todosSups = Object.entries(D.porSupervisor ?? {}).filter(([, s]) => s.n);
  const sups = todosSups.filter(([, s]) => s.n >= 3).slice(0, 8);
  const otrosSups = todosSups.filter(([n]) => !sups.some(([m]) => m === n));
  const plural = (n, uno, varios) => `${fmtNum(n)} ${n === 1 ? uno : varios}`;
  document.getElementById('h-regiones').textContent = `Por región · supervisor · ${etiP}`;
  document.getElementById('tarjetas-sup').innerHTML = sups.length ? sups.map(([nombre, s]) => {
    const top = Object.entries(s.motivos ?? {})[0];
    const pTemp = s.n ? Math.round((s.tempranas / s.n) * 100) : 0;
    return `<a class="tarjeta tarjeta-sup" href="./mapa.html#sup=${encodeURIComponent(nombre)}" style="--c:${COLOR_SUPERVISOR[nombre] ?? '#9AA5A0'}">
      <div class="tsup-nombre"><i></i>${nombre}</div>
      <div class="tsup-cifras"><b>${fmtNum(s.n)}</b> salidas · <b class="${pTemp >= 50 ? 'rojo' : ''}">${pTemp}%</b> antes de 6 meses</div>
      <div class="tsup-det">${plural(s.renuncia, 'renuncia', 'renuncias')} · ${plural(s.despido, 'despido', 'despidos')}${top ? ` · motivo principal: ${aplicarDesglose({ [top[0]]: 1 }, null).items[0]?.eti ?? top[0]} (${top[1]})` : ''}</div>
      <div class="tsup-link">Ver en el mapa →</div>
    </a>`;
  }).join('') + (otrosSups.length ? `<p class="sub tsup-otros">Con menos de 3 salidas en el período: ${otrosSups.map(([n, s]) => `${n} (${s.n})`).join(', ')}.</p>` : '') : '<p class="sub">Sin salidas con supervisor registrado en este período.</p>';

  // ── costo del período ──────────────────────────────────────────────────────
  // salidas reales del período (vacantes solicitadas en el período) × costo por salida
  // con días reales del período, por tipo.
  let costoAnual = 0, salidasCosteadas = 0, salidasSinTipo = 0;
  const detallePorTipo = [];
  const costoTipo = {}; // costo por salida de cada tipo (también para el supuesto de abajo)
  for (const tipo of ORDEN_TIPOS) {
    const cal = diasCalibrados(A.diasCobertura, tipo);
    const dias = cal.dias ?? PARAMS_DEFECTO.diasVacante;
    const p = { ...PARAMS_DEFECTO, diasVacante: dias };
    const cR = costoSalida(VENTAS_TIPO[tipo], 'renuncia', p);
    const cD = costoSalida(VENTAS_TIPO[tipo], 'despido', p);
    costoTipo[tipo] = { cR, cD };
    const s = salidasPorTipo[tipo];
    if (!s || (!s.renuncia && !s.despido)) continue;
    const anual = s.renuncia * cR.total + s.despido * cD.total;
    costoAnual += anual;
    salidasCosteadas += s.renuncia + s.despido;
    detallePorTipo.push({ tipo, salidas: s, cR, cD, anual, cal: { dias, fuente: cal.dias == null ? 'supuesto del modelo, sin vacantes cerradas en el período' : cal.fuente } });
  }
  const st = salidasPorTipo['sin tipo'];
  if (st) salidasSinTipo = st.renuncia + st.despido;
  // Oficinas, CEDI y regiones (pedido de Oscar 2026-09-07): se costean con el mismo modelo
  // pero SIN ventas perdidas (no hay piso de venta): curva de aprendizaje, tiempo de jefatura
  // y RRHH, gastos de contratación y finiquito/indemnización, con la mediana global de días.
  const noTienda = salidasPorTipo['no tienda'];
  const salidasNoTienda = noTienda ? noTienda.renuncia + noTienda.despido : 0;
  if (salidasNoTienda) {
    const dias = A.diasCobertura.global.mediana ?? PARAMS_DEFECTO.diasVacante;
    const p = { ...PARAMS_DEFECTO, diasVacante: dias };
    const cR = costoSalida(0, 'renuncia', p), cD = costoSalida(0, 'despido', p);
    costoTipo.NT = { cR, cD };
    const anual = noTienda.renuncia * cR.total + noTienda.despido * cD.total;
    costoAnual += anual;
    salidasCosteadas += salidasNoTienda;
    detallePorTipo.push({ tipo: 'NT', salidas: noTienda, cR, cD, anual, cal: { dias, fuente: A.diasCobertura.global.mediana != null ? `mediana de ${A.diasCobertura.global.n} vacantes cerradas (todas)` : 'supuesto del modelo' } });
  }
  // Marcas sin modelo de costo propio (Oscar, 2026-09-16: Abi Q): sus renuncias y despidos cuentan
  // como salidas (y en el % de plantilla reemplazada) pero no se multiplican por ningún costo.
  const sc = salidasPorTipo['sin costo'];
  const salidasSinCosto = sc ? sc.renuncia + sc.despido : 0;
  const ETI_SIN_COSTO = MARCAS_SIN_COSTO.join(' y ');
  // todo el alcance es de una marca sin costo (p. ej. marca Abi Q elegida): no se enseña ningún quetzal
  const soloSinCosto = salidasSinCosto > 0 && !salidasCosteadas && !salidasSinTipo;
  const salidasOtras = Object.values(salidasPorTipo).reduce((s, v) => s + (v.otros ?? 0), 0); // no confirmados, vacacionistas, sin razón
  // de qué lugares vienen las salidas sin tipo (registro de SALIDAS: tienda sin clasificar o
  // nombre de agencia que no está en config/tiendas.json)
  const origenSinTipo = Object.entries(D.sinTipoOrigen ?? {}).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ×${n}`).join(' · ');

  // ── Lo esencial en 6 cifras (lo primero que ve Gerencia) ───────────────────
  // Calculadas en vivo de los JSON publicados — nunca escritas a mano — y cada
  // tarjeta dice qué período cubre. Va en try/catch: si algo falta, el resto se pinta igual.
  try {
    const tiles = [];

    // 1. qué parte de la plantilla se reemplazó en el período (salidas con vacante / colaboradores al cierre)
    const areaRot = depto === 'comercial' ? 'AREA COMERCIAL' : 'TOTAL EMPRESA';
    const hastaYm = rango.hasta ? rango.hasta.slice(0, 7) : null;
    const cierre = rotacion.acumulado
      .filter((r) => r.area === areaRot && r.fin != null && (!hastaYm || `${r.anio}-${String(r.mesNum).padStart(2, '0')}` <= hastaYm))
      .sort((a, b) => a.anio - b.anio || a.mesNum - b.mesNum).at(-1);
    const salidas12 = salidasCosteadas + salidasSinTipo + salidasSinCosto; // salidasCosteadas ya incluye las 'no tienda'
    const serieMarca = marcaActual() !== 'todas' ? (rotacion.calculado?.series?.[marcaActual()] ?? []).filter((r) => !r.parcial && (!hastaYm || r.ym <= hastaYm)) : [];
    const cierreMarca = serieMarca.at(-1);
    if (marcaActual() !== 'todas') {
      // con una marca elegida, la plantilla sale del indicador calculado por el dashboard (ALTAS + BASE DE DATOS GENERAL)
      if (cierreMarca && cierreMarca.fin > 0 && salidas12 > 0) {
        const pct = Math.round((salidas12 / cierreMarca.fin) * 100);
        tiles.push(kpi(`${pct}%`, `de la plantilla de ${etiquetaMarca()} se reemplazó · ${etiP}`,
          `${fmtNum(salidas12)} renuncias y despidos (registro de salidas) · ${fmtNum(cierreMarca.fin)} colaboradores al cierre de ${MES_CORTO[cierreMarca.mesNum - 1]} ${cierreMarca.anio} (plantilla calculada por el dashboard)`, pct >= 50 ? 'rojo' : ''));
      } else if (salidas12 > 0) tiles.push(kpi(fmtNum(salidas12), `renuncias y despidos en ${etiquetaMarca()} · ${etiP}`, 'sin % de plantilla: no hay indicador calculado para esta marca'));
    } else if (cierre && cierre.fin > 0 && salidas12 > 0) {
      const pct = Math.round((salidas12 / cierre.fin) * 100);
      tiles.push(kpi(`${pct}%`, `de la plantilla ${esCom ? 'comercial' : 'de toda la empresa'} se reemplazó · ${etiP}`,
        `${fmtNum(salidas12)} renuncias y despidos (registro de salidas) · ${fmtNum(cierre.fin)} colaboradores al cierre de ${MES_CORTO[cierre.mesNum - 1]} ${cierre.anio}`,
        pct >= 50 ? 'rojo' : ''));
    }

    // 2. salidas tempranas y antigüedad mediana (registro de salidas, mismo período)
    if (D.n) {
      const TEMPRANOS = ['MENOS 1 MES', 'DE 1 A 2 MESES', 'DE 2 A 4 MESES', 'DE 4 A 6 MESES'];
      const temp = TEMPRANOS.reduce((s, k) => s + (D.rango[k] ?? 0), 0);
      const pct = Math.round((temp / D.n) * 100);
      const meses = D.diasLab.mediana != null ? (D.diasLab.mediana / 30.4).toFixed(1) : null;
      tiles.push(kpi(`${pct}%`, 'se va antes de cumplir 6 meses',
        `antigüedad mediana al salir: ${meses ?? '—'} meses · ${fmtNum(D.n)} salidas, ${etiP}`,
        pct >= 50 ? 'rojo' : ''));
    }

    // 3. cuánto cuesta cada salida (renuncia; rango tienda B → A, con días reales); no aplica a una
    // marca sin modelo de costo
    if (!soloSinCosto) {
      const cB = costoTipo.B.cR.total, cA = costoTipo.A.cR.total;
      const mil = (v) => fmtNum(Math.round(v / 1000));
      tiles.push(kpi(`Q${mil(cB)}–${mil(cA)} mil`, 'cuesta cada salida (renuncia, tienda B a tienda A)',
        'con días de vacante reales · detalle por tipo más abajo', '', 'medio'));
    }

    // 4. lo que ya cuestan las plazas abiertas hoy (no depende del período)
    const abiertasTodas = vacantes.filas.filter((r) => r.estatus === 'ABIERTA');
    const abiertas = abiertasTodas.filter((r) => !MARCAS_SIN_COSTO.includes(r.empresa ?? r.marca));
    const abiertasSinCosto = abiertasTodas.length - abiertas.length;
    if (abiertas.length) {
      const costoAbiertas = abiertas.reduce((s, r) => s + (costoTipo[r.tipo] ?? costoTipo.B).cR.total, 0);
      tiles.push(kpi(fmtQ(costoAbiertas), `ya cuestan las ${fmtNum(abiertas.length)} plazas abiertas hoy`,
        `costo de renuncia por tipo de tienda; sin tipo se asume tipo B · no depende del período${abiertasSinCosto ? ` · sin contar ${fmtNum(abiertasSinCosto)} de ${ETI_SIN_COSTO} (sin modelo de costo)` : ''}`, 'ambar', 'medio'));
    }

    // 5. días para cubrir una vacante
    const g = A.diasCobertura.global;
    if (g.mediana != null) {
      tiles.push(kpi(`${g.mediana} / ${g.promedio} días`, 'mediana / promedio para cubrir una vacante',
        `${g.n === 1 ? '1 vacante cerrada' : `${fmtNum(g.n)} vacantes cerradas`} con dato · ${etiP}`, '', 'medio'));
    }

    // 6. renuncias vs despidos (registro de salidas)
    if (mezcla.pctRenuncia != null) {
      tiles.push(kpi(`${Math.round(mezcla.pctRenuncia * 100)}%`, 'de las salidas son renuncias, no despidos',
        `${fmtNum(rdS)} renuncias y despidos · ${etiP}`));
    }

    document.getElementById('cifras-clave').innerHTML = tiles.join('');
  } catch (e) {
    console.warn('Cifras clave no disponibles:', e);
    document.getElementById('cifras-clave').innerHTML = '';
  }

  // ── Equipo activo hoy (Oscar, 2026-10-12): cuántos colaboradores activos hay y cuántos son vendedores,
  // jefes de tienda, supervisores y administrativo (todos los demás puestos). Sale de la BASE DE DATOS
  // GENERAL (solo conteos, estabilidad.json). Es una foto de hoy: no depende del período. Alcance como el
  // resto de la página: marca elegida > Comercial > toda la empresa.
  try {
    const marca = marcaActual();
    const E = estabilidad?.alcances?.[marca !== 'todas' ? marca : esCom ? 'comercial' : 'total'];
    const T = estabilidad?.alcances?.total, C = estabilidad?.alcances?.comercial;
    document.getElementById('sec-equipo').hidden = !E?.n;
    if (E?.n) {
      const G = E.porGrupoPuesto;
      const pct = (v) => `${Math.round((v / E.n) * 100)}%`;
      const nomPuesto = (p) => (p.charAt(0) + p.slice(1).toLowerCase()).replace(/\b(rrhh|cedi|it)\b/g, (m) => m.toUpperCase());
      const deQuien = marca !== 'todas' ? `marca ${etiquetaMarca()}` : esCom ? 'departamento Comercial' : 'toda la empresa';
      const contexto = marca === 'todas' && !esCom
        ? (C?.n ? `${fmtNum(C.n)} en el departamento Comercial y ${fmtNum(E.n - C.n)} en las demás áreas` : '')
        : (T?.n ? `de ${fmtNum(T.n)} en toda la empresa` : '');
      const notaTotal = [contexto, G?.sinPuesto ? `${fmtNum(G.sinPuesto)} sin puesto anotado en la base` : ''].filter(Boolean).join(' · ');
      const total = `<div class="kpi" style="margin-bottom:10px"><div class="kpi-valor grande">${fmtNum(E.n)}</div>
        <div class="kpi-eti">colaboradores activos · <b>${deQuien}</b></div>${notaTotal ? `<div class="kpi-nota">${notaTotal}</div>` : ''}</div>`;
      const tiles = [];
      if (G) {
        for (const [k, eti] of GRUPOS_PUESTO) {
          const puestos = Object.entries(G[k].puestos);
          tiles.push(kpi(fmtNum(G[k].n), eti, k === 'administrativo'
            ? `${pct(G[k].n)} · todos los demás puestos${puestos.length ? `: ${puestos.slice(0, 3).map(([p, n]) => `${nomPuesto(p).toLowerCase()} (${fmtNum(n)})`).join(', ')}${puestos.length > 3 ? ` y ${puestos.length - 3} puestos más` : ''}` : ''}`
            : `${pct(G[k].n)} del equipo`));
        }
      }
      document.getElementById('equipo').innerHTML = total + (tiles.length ? `<div class="kpis">${tiles.join('')}</div>` : '');
      document.getElementById('equipo-sub').textContent = `Foto al ${fmtFecha(estabilidad.fecha)}: quienes tienen fecha de alta y no de salida en la base de datos general de RRHH. No depende del período elegido.`
        + (G ? '' : ' La base todavía no trae el puesto de cada colaborador; en cuanto lo traiga, aquí se separan vendedores, jefes de tienda, supervisores y administrativo.');
      const det = document.getElementById('equipo-puestos');
      det.hidden = !G;
      if (G) det.innerHTML = `<summary>¿Qué puestos entran en cada grupo?</summary>
        <ul>${GRUPOS_PUESTO.map(([k, eti]) => `<li><b>${eti.charAt(0).toUpperCase() + eti.slice(1)}:</b> ${Object.entries(G[k].puestos).map(([p, n]) => `${nomPuesto(p)} (${fmtNum(n)}${NOTA_PUESTO[p] ? `: ${NOTA_PUESTO[p]}` : ''})`).join(' · ') || 'ninguno'}</li>`).join('')}</ul>
        <p style="margin:6px 0 0">El grupo sale del puesto anotado en la base: vendedores y asesores de venta; jefes o encargados de agencia o tienda; supervisores de las tiendas; y administrativo es todo lo demás (oficinas, CEDI, cobros, logística, asistentes y apoyo de tienda).</p>`;
    }
  } catch (e) {
    console.warn('Equipo activo no disponible:', e);
    document.getElementById('sec-equipo').hidden = true;
  }

  // ── Tiendas activas por marca (Oscar, 2026-10-12): de la pestaña de tiendas del sheet de RRHH (tiendas.json →
  // conteo). Foto de hoy, no depende del período; todas las tiendas son de Comercial, así que General y
  // Comercial muestran lo mismo. Con una marca elegida, solo esa marca. Las marcas ocultas no se muestran.
  try {
    const PM = Object.entries(tiendasReg?.conteo?.porMarca ?? {}).filter(([m, v]) => !MARCAS_OCULTAS.includes(m) && v.activas > 0);
    const marca = marcaActual();
    const visibles = marca === 'todas' ? PM : PM.filter(([m]) => m === etiquetaMarca());
    document.getElementById('sec-tiendas').hidden = !visibles.length;
    if (visibles.length) {
      const total = PM.reduce((s, [, v]) => s + v.activas, 0);
      const porTipo = (v) => ['AA', 'A', 'B', 'C'].filter((t) => v.porTipo[t]).map((t) => `${t} ${fmtNum(v.porTipo[t])}`)
        .concat(v.porTipo['por definir'] ? [`${fmtNum(v.porTipo['por definir'])} por definir`] : []).join(' · ');
      const cabeza = marca === 'todas' && PM.length > 1 ? `<div class="kpi" style="margin-bottom:10px"><div class="kpi-valor grande">${fmtNum(total)}</div>
        <div class="kpi-eti">tiendas activas · <b>todas las marcas</b></div></div>` : '';
      const tiles = visibles.map(([m, v]) => kpi(fmtNum(v.activas), `tiendas ${m}`, `por tipo: ${porTipo(v)}${marca !== 'todas' && PM.length > 1 ? ` · de ${fmtNum(total)} tiendas en total` : ''}`));
      document.getElementById('tiendas-marca').innerHTML = cabeza + `<div class="kpis">${tiles.join('')}</div>`;
      const c = tiendasReg.conteo;
      const cerradas = visibles.reduce((s, [, v]) => s + v.cerradas, 0);
      document.getElementById('tiendas-sub').textContent = `${c.fuente === 'sheet' ? `Según la pestaña de tiendas del archivo de RRHH, al ${fmtFecha(c.fecha)}` : `Según el registro de tiendas del dashboard (actualizado el ${fmtFecha(c.fecha)})`}: tiendas con estado "Activa"${cerradas ? ` (no se ${cerradas === 1 ? 'cuenta 1 cerrada' : `cuentan ${fmtNum(cerradas)} cerradas`})` : ''}. Tipo por venta mensual: AA arriba de Q1M, A de Q500k a Q1M, B de Q300k a Q500k, C abajo de Q300k. No depende del período elegido.`;
    }
  } catch (e) {
    console.warn('Tiendas por marca no disponibles:', e);
    document.getElementById('sec-tiendas').hidden = true;
  }

  // ── SUPUESTO: reparto de las salidas sin clasificar (pedido de Oscar 2026-09-01)
  // No hay dato de tipo para estas tiendas; se estima con un reparto EDITABLE y
  // claramente rotulado como supuesto. Por defecto: 80% tipo B y el resto C.
  let supuesto = null;
  const pctRenST = st && salidasSinTipo ? st.renuncia / salidasSinTipo : 0;
  if (salidasSinTipo) {
    const b = Math.round(salidasSinTipo * 0.8);
    supuesto = { AA: 0, A: 0, B: b, C: salidasSinTipo - b };
  }
  const costoSupuesto = () => ORDEN_TIPOS.reduce((s, t) =>
    s + (supuesto[t] || 0) * (pctRenST * costoTipo[t].cR.total + (1 - pctRenST) * costoTipo[t].cD.total), 0);

  // ── KPIs ───────────────────────────────────────────────────────────────────
  const medianaDias = A.diasCobertura.global.mediana;
  function pintarKpis() {
    const extra = supuesto ? costoSupuesto() : 0;
    const enTiendas = salidasCosteadas - salidasNoTienda;
    document.getElementById('kpis').innerHTML = `
    <div class="kpi" style="grid-column: 1 / -1;">
      <div class="kpi-valor grande">${soloSinCosto ? 'Sin costear' : fmtQ(costoAnual + extra)}</div>
      <div class="kpi-eti">costo de rotación · <b>${etiquetaDepto(depto)}</b> · ${etiP}</div>
      ${soloSinCosto ? '' : `<div class="kpi-nota">Suma de <b>${fmtNum(salidasCosteadas + salidasSinTipo)}</b> renuncias y despidos según el registro de salidas: ${fmtNum(enTiendas)} en tiendas clasificadas${salidasNoTienda ? `, ${fmtNum(salidasNoTienda)} ${NT_ETI}` : ''}${supuesto ? `, ${fmtNum(salidasSinTipo)} en tiendas sin clasificar (estimadas por supuesto)` : ''}.${!esCom && salidasNoTienda ? ' Las salidas en tiendas son las mismas que en Comercial: todas las tiendas pertenecen a ese departamento; la diferencia está en las de oficinas, CEDI y regiones.' : ''}</div>`}
      ${supuesto ? `<div class="kpi-nota">Incluye <b>${fmtQ(extra)}</b> estimados con un <b>SUPUESTO</b> sobre ${salidasSinTipo === 1 ? 'la salida' : `las ${fmtNum(salidasSinTipo)} salidas`} en tiendas sin clasificar — el reparto se ajusta en la tarjeta de abajo.</div>` : ''}
      ${salidasNoTienda ? `<div class="kpi-nota">${salidasNoTienda === 1 ? `La salida ${NT_ETI} se costea` : `Las ${fmtNum(salidasNoTienda)} salidas ${NT_ETI} se costean`} <b>sin ventas perdidas</b> (no hay piso de venta): solo curva de aprendizaje, tiempo de jefatura y RRHH, gastos de contratación y finiquito o indemnización. Ver su tarjeta más abajo.</div>` : ''}
      ${salidasSinCosto ? `<div class="kpi-nota">${salidasSinCosto === 1 ? `1 salida de <b>${ETI_SIN_COSTO}</b> no se costea` : `<b>${fmtNum(salidasSinCosto)}</b> salidas de <b>${ETI_SIN_COSTO}</b> no se costean`} todavía: no hay modelo de costo propio para esa marca (salarios y ventas de sus tiendas). Sí cuentan en las salidas, la rotación y las vacantes.</div>` : ''}
      ${salidasOtras ? `<div class="kpi-nota">${salidasOtras === 1 ? '1 salida más no se costea' : `${fmtNum(salidasOtras)} salidas más no se costean`} por no ser renuncia ni despido (no confirmados, vacacionistas o sin razón registrada).</div>` : ''}
      ${!salidasCosteadas && !salidasSinTipo && !salidasSinCosto ? '<div class="kpi-nota">No hay renuncias ni despidos registrados en este período y alcance.</div>' : ''}
    </div>
    <div class="kpi">
      <div class="kpi-valor">${medianaDias ?? '—'} días</div>
      <div class="kpi-eti">tarda en cubrirse la vacante típica (mediana real, ${etiP})</div>
      <div class="kpi-nota">${A.diasCobertura.global.promedio != null ? `Promedio: ${A.diasCobertura.global.promedio} días — sube por unos pocos casos largos.` : 'Sin vacantes cerradas con dato en el período.'}</div>
    </div>
    <div class="kpi">
      <div class="kpi-valor"><span class="verde">${Math.round((mezcla.pctRenuncia ?? 0) * 100)}%</span> · <span class="ambar">${Math.round((mezcla.pctDespido ?? 0) * 100)}%</span></div>
      <div class="kpi-eti"><span class="verde">renuncias</span> vs <span class="ambar">despidos</span> (registro de salidas, ${etiP})</div>
    </div>
    <div class="kpi">
      <div class="kpi-valor">${fmtNum(vacantes.filas.filter((r) => r.estatus === 'ABIERTA').length)}</div>
      <div class="kpi-eti">vacantes abiertas hoy</div>
    </div>`;
  }
  pintarKpis();

  // ── tarjeta del supuesto (solo si hay salidas sin clasificar) ──────────────
  const card = document.getElementById('supuesto-sintipo');
  card.hidden = !supuesto;
  if (supuesto) {
    card.innerHTML = `
      <h3>⚠️ Supuesto: ${salidasSinTipo === 1 ? 'la salida' : `las ${fmtNum(salidasSinTipo)} salidas`} en tiendas sin clasificar</h3>
      <p style="font-size:13.5px; margin-bottom:4px">Estas salidas ocurrieron en tiendas que aún no tienen
        tipo asignado (AA/A/B/C) o cuyo nombre en el registro de salidas no está en el archivo de tiendas, así que su costo no sale de datos: <b>lo que sigue es UN SUPUESTO editable</b>.
        Reparte ${salidasSinTipo === 1 ? 'esa salida' : `las ${fmtNum(salidasSinTipo)} salidas`} entre los tipos; por defecto asumimos 80% tipo B y el resto C.</p>
      <div class="sup-inputs">
        ${ORDEN_TIPOS.map((t) => `<label>${t}
          <input type="number" inputmode="numeric" id="sup-${t}" min="0" max="${salidasSinTipo}" step="1" value="${supuesto[t]}">
        </label>`).join('')}
      </div>
      <p id="sup-aviso" style="font-size:13px; font-weight:600; color:var(--rojo); margin:4px 0"></p>
      <p style="font-size:13.5px">Costo estimado con este supuesto: <b class="num" id="sup-total"></b>
        <span style="color:var(--tinta-suave)">(usando la mezcla real de esas salidas: ${fmtNum(st.renuncia)} renuncias y ${fmtNum(st.despido)} despidos)</span></p>
      ${origenSinTipo ? `<p style="font-size:13px; margin-top:6px"><b>De dónde vienen:</b> ${origenSinTipo}.</p>` : ''}
      <p class="pie">Este supuesto desaparece solo cuando las tiendas se clasifiquen en el archivo de tiendas — ahí el costo pasa a ser dato, no estimación.</p>`;
    const pintarSupuesto = () => {
      const suma = ORDEN_TIPOS.reduce((s, t) => s + (supuesto[t] || 0), 0);
      document.getElementById('sup-aviso').textContent =
        suma === salidasSinTipo ? '' : `Ojo: estás repartiendo ${fmtNum(suma)} salidas y son ${fmtNum(salidasSinTipo)}.`;
      document.getElementById('sup-total').textContent = fmtQ(costoSupuesto());
      pintarKpis();
    };
    for (const t of ORDEN_TIPOS) {
      document.getElementById(`sup-${t}`).oninput = (e) => {
        supuesto[t] = Math.max(0, Math.floor(+e.target.value || 0));
        pintarSupuesto();
      };
    }
    pintarSupuesto();
  }

  // ── tarjetas por tipo con barra de composición ─────────────────────────────
  function barraComposicion(c, escenario) {
    const t = c.total;
    const seg = (v, clase, titulo) =>
      `<div class="${clase}" style="width:${(v / t) * 100}%" title="${titulo}: ${fmtQ(v)}"></div>`;
    return `<div class="comp">
      ${seg(c.composicion.productividad, 'c-prod', 'Productividad perdida')}
      ${seg(c.composicion.cobertura, 'c-cob', 'Cobertura interna')}
      ${seg(c.composicion.reclutamiento, 'c-rec', 'Reclutamiento')}
      ${seg(c.composicion.salida, escenario === 'renuncia' ? 'c-sal-r' : 'c-sal-d', 'Costo de salida')}
    </div>`;
  }
  document.getElementById('tarjetas-tipo').innerHTML = detallePorTipo.length ? detallePorTipo.map((d) => `
    <div class="tarjeta">
      <h3>${NOMBRE_TIPO[d.tipo]}</h3>
      ${d.tipo === 'NT' ? `<p class="sub" style="margin-bottom:8px">${esCom ? 'Bajas de puestos comerciales fuera de tienda (CEDI y regiones).' : 'Bajas en oficinas, CEDI y regiones.'} Mismo modelo, pero sin ventas perdidas porque no hay piso de venta; el resto (curva de aprendizaje, jefatura y RRHH, contratación, finiquito o indemnización) aplica igual.</p>` : ''}
      <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px;">
        <span><span class="pill verde">Renuncia</span> <span class="una-salida">cada una cuesta</span></span>
        <b class="num" style="font-size:20px">${fmtQ(d.cR.total)}</b>
      </div>
      ${barraComposicion(d.cR, 'renuncia')}
      <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin-top:10px;">
        <span><span class="pill ambar">Despido</span> <span class="una-salida">cada uno cuesta</span></span>
        <b class="num" style="font-size:20px">${fmtQ(d.cD.total)}</b>
      </div>
      ${barraComposicion(d.cD, 'despido')}
      <div class="leyenda">
        <span><i style="background:#46615A"></i>Productividad perdida</span>
        <span><i style="background:#C9CFC9"></i>Cobertura interna</span>
        <span><i style="background:#8FA69B"></i>Reclutamiento</span>
        <span><i style="background:#0B7A55"></i>Finiquito (renuncia)</span>
        <span><i style="background:#B5741A"></i>Indemnización (despido)</span>
      </div>
      <div class="anual">
        <div class="anual-eti">Acumulado de este tipo · ${etiP} (volumen × costo)</div>
        <div><b class="num anual-num">${fmtQ(d.anual)}</b>
          <span class="anual-det">= ${fmtNum(d.salidas.renuncia)} ${d.salidas.renuncia === 1 ? 'renuncia' : 'renuncias'} + ${fmtNum(d.salidas.despido)} ${d.salidas.despido === 1 ? 'despido' : 'despidos'} (registro de salidas)</span></div>
        <div class="anual-det">Días de vacante usados: ${d.cal.dias} (${d.cal.fuente}).</div>
      </div>
    </div>`).join('')
    : `<p class="sub">No hubo salidas en tiendas clasificadas en ${etiP} con este alcance.</p>`;

  // ── hallazgos generados de los datos ───────────────────────────────────────
  const hallazgos = [];

  // 1. días reales vs supuesto del modelo
  const promedioDias = A.diasCobertura.global.promedio;
  if (medianaDias != null && medianaDias < PARAMS_DEFECTO.diasVacante) {
    hallazgos.push(`Una vacante típica se cubre en <b>${medianaDias} días</b> (mediana real, ${etiP}; el promedio es ${promedioDias} porque algunos casos largos lo suben). Está por debajo de los 30 días que asumía el modelo — este resumen ya usa los días reales.`);
  } else if (medianaDias != null && medianaDias > PARAMS_DEFECTO.diasVacante) {
    hallazgos.push(`Las vacantes tardan <b>${medianaDias} días</b> (mediana real, ${etiP}; promedio ${promedioDias}) en cubrirse, por encima del supuesto de 30 días del modelo: el costo real es mayor que el teórico.`);
  }

  // 2. mezcla renuncia/despido (registro de salidas)
  if (mezcla.pctRenuncia != null) {
    const extraDespido = detallePorTipo.length
      ? detallePorTipo[0].cD.total - detallePorTipo[0].cR.total : null;
    hallazgos.push(`De cada 100 salidas, <b>${Math.round(mezcla.pctRenuncia * 100)} son renuncias</b> y <b>${Math.round(mezcla.pctDespido * 100)} despidos</b> (${etiP}).${extraDespido ? ` Cada despido cuesta <b>${fmtQ(extraDespido)}</b> más que una renuncia (indemnización), pero el grueso del costo viene del volumen de renuncias.` : ''}`);
  }

  // 3. dónde se concentran las salidas
  const topTipo = [...detallePorTipo].sort((a, b) => b.anual - a.anual)[0];
  if (topTipo && costoAnual > 0) {
    hallazgos.push(`Las ${topTipo.tipo === 'NT' ? `salidas <b>${NT_ETI}</b>` : `tiendas <b>${NOMBRE_CORTO[topTipo.tipo]}</b>`} concentran la mayor parte del costo: <b>${fmtQ(topTipo.anual)}</b> en ${etiP} (${Math.round((topTipo.anual / costoAnual) * 100)}% del total costeado), entre volumen de salidas y ventas en riesgo.`);
  }

  // 4. (si aplica) salidas sin clasificar
  if (salidasSinTipo && salidasSinTipo >= salidasCosteadas * 0.25) {
    hallazgos.push(`Hay <b>${fmtNum(salidasSinTipo)} salidas</b> en tiendas todavía sin tipo${origenSinTipo ? ` (${origenSinTipo})` : ''}. Su costo se estima con un <b>supuesto ajustable</b> (arriba); clasificarlas en el archivo de tiendas reemplaza el supuesto por el dato real.`);
  }

  // ── bajas vs. plazas cerradas por mes (Oscar, 2026-12-21) ──
  try { pintarBajasVsCierres(vacantes, salidas, periodo, etiP); } catch (e) { console.warn('Bajas vs. plazas cerradas no disponible:', e); }

  document.getElementById('hallazgos').innerHTML = hallazgos.length
    ? hallazgos.slice(0, 4).map((h) => `<div class="hallazgo">${h}</div>`).join('')
    : `<p class="sub">Sin hallazgos para ${etiP} con este alcance.</p>`;

  // (Los avisos de calidad de datos siguen generándose en meta.json y en el log del
  // pipeline, pero por decisión de Oscar (2026-09-03) ya no se muestran en el sitio.)

  // ── De dónde salen los datos (la primera pregunta de Gerencia) ────────────
  // Conteos en vivo de meta.json y de los agregados; el texto describe el origen
  // y qué se excluye. Nunca incluye el enlace ni el ID del sheet.
  try {
    const f = new Date(meta.generado);
    const fecha = `${f.toLocaleDateString('es-GT', { day: 'numeric', month: 'long', year: 'numeric' })} a las ${f.toLocaleTimeString('es-GT', { hour: '2-digit', minute: '2-digit' })}`;
    const g = datos.vacantes.agregados.diasCobertura.global;
    const deptos = datos.vacantes.departamentos ?? {};
    const nComercial = deptos.COMERCIAL ?? 0;
    document.getElementById('fuente-datos').innerHTML = `
      <p style="font-size:13.5px; margin-bottom:8px">Todo lo que muestra este tablero sale de los <b>registros propios de RRHH</b>
        en su archivo de Google Sheets. Se leen automáticamente, se agregan y se publican sin ningún dato personal.
        Última lectura: <b>${fecha}</b></p>
      <ul style="font-size:13.5px; line-height:1.55; padding-left:18px; margin:0">
        <li><b>Registro de salidas</b> (${fmtNum(salidasTodo?.total?.n ?? 0)} bajas): es la base para <b>contar</b> las salidas que se costean
          (renuncias y despidos por tipo de tienda, según la agencia de cada baja), la mezcla renuncias/despidos y la antigüedad al salir. Solo conteos agregados.</li>
        <li><b>Control de vacantes</b> (${fmtNum(meta.filasVacantes)} registros): fecha de solicitud y de cierre → <b>días de cobertura</b>
          (${fmtNum(g.n)} cerradas con dato en todo el registro), con los que se calibra el costo por salida; estatus → abiertas hoy.
          No se usa para contar salidas porque solo registra las plazas que se abrieron.</li>
        <li><b>Selector General / Comercial</b>: el registro de salidas y el indicador de rotación traen el área de cada fila y se
          filtran directo. El control de vacantes <b>no trae departamento</b>: se deduce del puesto (asesores, jefes de agencia,
          asistentes y servicios varios de tienda = Comercial; cobros, auditoría, contabilidad, logística y mercadeo = otros),
          igual que lo registra RRHH en las salidas. Con esa regla ${fmtNum(nComercial)} de ${fmtNum(meta.filasVacantes)} vacantes son comerciales.</li>
        <li><b>Selector de período</b>: una vacante pertenece al período por su fecha de solicitud; una salida, por su fecha de baja;
          la rotación, por el mes del indicador. "Año a la fecha" es el año en curso hasta la última lectura. Las plazas abiertas hoy
          no dependen del período.</li>
        <li><b>Base de datos general</b>${estabilidad?.alcances?.total ? ` (${fmtNum(estabilidad.alcances.total.n)} colaboradores activos hoy)` : ''}: se cuenta quién sigue activo (fecha de alta sin
          fecha de salida) por marca, departamento y puesto → <b>equipo activo hoy</b> (vendedores, jefes de tienda, supervisores y
          administrativo) y antigüedad del equipo. Solo conteos.</li>
        <li><b>Indicador de rotación mensual</b> (${fmtNum(meta.filasRotacionAcumulada)} filas): colaboradores al inicio y cierre de cada mes
          y % de rotación acumulada — de ahí sale la plantilla con la que se compara (total empresa o área comercial, según el selector).</li>
        <li><b>Privacidad</b>: del registro de salidas jamás se publican filas individuales ni nombres; los valores con menos de 3 casos
          se agrupan en "otros" dentro de cada período.</li>
        <li><b>Tipo de tienda (AA / A / B / C)</b>: archivo de clasificación de tiendas de RRHH; las ventas por tipo son puntos medios
          del rango de cada tipo y se pueden cambiar en el Simulador. Las <b>tiendas activas por marca</b> se cuentan de la pestaña
          de tiendas del archivo de RRHH (estado "Activa").</li>
        <li><b>Costo por salida</b>: modelo "Costo de rotación por tipo de tienda" (ago 2025) implementado en el Simulador — ventas
          perdidas, curva de aprendizaje, tiempo de jefatura y RRHH, publicidad y finiquito/indemnización — con los días de vacante
          reales. Sus valores de control se verifican en cada publicación. Las salidas de oficinas, CEDI y regiones se costean con el
          mismo modelo pero sin ventas perdidas.</li>
        ${explicarReclutamiento(meta.modeloCosto) ? `<li><b>Gastos de reclutamiento</b> (publicidad, polígrafo, kit, viáticos): pestaña de presupuesto del archivo de RRHH. ${explicarReclutamiento(meta.modeloCosto, { largo: true })}</li>` : ''}
        <li><b>Actualización</b>: automática cada hora, de 6:00 a 20:00 (Guatemala), y en cada publicación. Antes de publicar corre una
          verificación anti-fugas: si detecta un dato personal, no publica nada.</li>
      </ul>
      <p class="pie">De las pestañas de altas y de la base de datos general solo se cuenta (altas por mes, activos, antigüedad, puesto):
        jamás se lee nombre, DPI, teléfono ni sueldo. Las pestañas se
        reconocen por sus encabezados, no por su nombre ni posición, así que mover o renombrar hojas no rompe el tablero.</p>`;
  } catch (e) {
    console.warn('Fuente de datos no disponible:', e);
  }
}

// ── Bajas vs. plazas cerradas por mes (Oscar, 2026-12-21) ─────────────────────
// Bajas: registro de SALIDAS por mes de la baja (salidas.json → porMes, ya con el alcance elegido).
// Plazas cerradas: control de VACANTES con estatus CERRADA, por el mes en que se cerraron: la fecha de
// cierre registrada o, si falta, la fecha de solicitud + sus "días transcurridos" registrados. Las que no
// tienen ni lo uno ni lo otro no se pueden ubicar en un mes y quedan fuera. Debajo de cada mes va la mediana
// de días que tardaron en cerrarse las plazas cerradas ese mes. El período elige qué meses se ven
// (mesesDelPeriodo), no qué vacantes: una plaza pedida antes del período y cerrada dentro sí cuenta.
const sumarDias = (iso, d) => { const t = new Date(iso + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + d); return t.toISOString().slice(0, 10); };
const mesCierre = (r) => (r.cierre ?? (r.solicitud && r.dias != null && r.dias >= 0 ? sumarDias(r.solicitud, r.dias) : null))?.slice(0, 7) ?? null;
const mediana = (a) => { const x = [...a].sort((p, q) => p - q); return x.length ? (x.length % 2 ? x[(x.length - 1) / 2] : Math.round((x[x.length / 2 - 1] + x[x.length / 2]) / 2)) : null; };
const COLOR_BAJAS = '#8A5A9E', COLOR_CERRADAS = '#0B7A55'; // par validado (daltonismo y visión normal)
let ultimoBvC = null; // para redibujar al cambiar el ancho de la pantalla
function pintarBajasVsCierres(vacantes, salidas, periodo, etiP) {
  ultimoBvC = [vacantes, salidas, periodo, etiP];
  const generado = vacantes.generado;
  const hoy = generado.slice(0, 7);
  const cierres = {};
  for (const r of vacantes.filas) {
    if (r.estatus !== 'CERRADA') continue;
    const ym = mesCierre(r);
    if (!ym || ym > hoy) continue;
    (cierres[ym] ??= []).push(r.dias != null && r.dias >= 0 ? r.dias : null);
  }
  const bajas = salidas?.porMes ?? {};
  // todos los meses seguidos desde el primero con dato hasta hoy (un mes sin nada sale en cero)
  const primero = [...Object.keys(bajas), ...Object.keys(cierres)].sort()[0];
  const meses = [];
  const ymDe = (y, m) => `${y}-${String(m).padStart(2, '0')}`;
  if (primero) for (let [y, m] = primero.split('-').map(Number); ymDe(y, m) <= hoy; m === 12 ? (y++, m = 1) : m++) meses.push(ymDe(y, m));
  const visibles = mesesDelPeriodo(periodo, meses, generado);
  const mesSel = periodo.startsWith('m:') ? periodo.slice(2) : null;
  const el = document.getElementById('bvc-grafica');
  document.getElementById('h-bvc').textContent = `Bajas vs. plazas cerradas por mes · ${etiP}`;
  if (!visibles.length) { el.innerHTML = `<p class="sub">Sin datos para ${etiP} con este alcance.</p>`; document.getElementById('bvc-resumen').innerHTML = ''; return; }
  const plural = (n, uno, varios) => `${fmtNum(n)} ${n === 1 ? uno : varios}`;
  const items = visibles.map((ym) => {
    const [y, m] = ym.split('-');
    const nB = bajas[ym] ?? 0, lista = cierres[ym] ?? [], dias = lista.filter((d) => d != null);
    const med = mediana(dias);
    const detDias = dias.length > 1
      ? ` La mitad se cerró en ${plural(med, 'día', 'días')} o menos (la más rápida, ${plural(Math.min(...dias), 'día', 'días')}; la más lenta, ${plural(Math.max(...dias), 'día', 'días')}).`
      : dias.length ? ` Tardó ${plural(med, 'día', 'días')} en cerrarse.` : '';
    return {
      eti: MES_CORTO[+m - 1], anio: y, a: nB, b: lista.length, fila: med == null ? null : String(med),
      tenue: !!mesSel && ym !== mesSel,
      titulo: `${MES_LARGO[+m - 1]} ${y}:`,
      detalle: `${plural(nB, 'baja', 'bajas')} · ${plural(lista.length, 'plaza cerrada', 'plazas cerradas')}.${detDias}`,
    };
  });
  el.innerHTML = leyenda([{ eti: 'Bajas del mes', color: COLOR_BAJAS }, { eti: 'Plazas cerradas en el mes', color: COLOR_CERRADAS }])
    + columnasPareadas(items, { ancho: anchoDe(el), colorA: COLOR_BAJAS, colorB: COLOR_CERRADAS, etiFila: 'días' });
  // resumen del tramo que se ve (o del mes elegido)
  const tramo = mesSel ? [mesSel] : visibles;
  const totB = tramo.reduce((s, ym) => s + (bajas[ym] ?? 0), 0);
  const listas = tramo.flatMap((ym) => cierres[ym] ?? []);
  const medT = mediana(listas.filter((d) => d != null));
  const quien = mesSel ? `En ${fmtYm(mesSel)}` : `De ${fmtYm(visibles[0])} a ${fmtYm(visibles.at(-1))}`;
  document.getElementById('bvc-resumen').innerHTML = `${quien}: <b>${plural(totB, 'baja', 'bajas')}</b> y <b>${plural(listas.length, 'plaza cerrada', 'plazas cerradas')}</b>`
    + (medT != null ? `; la mitad de esas plazas tardó <b>${plural(medT, 'día', 'días')}</b> o menos en cerrarse.` : '.')
    + (mesSel ? ' Los meses anteriores se ven en claro como contexto.' : '');
}
let tBvC = null;
window.addEventListener('resize', () => { clearTimeout(tBvC); tBvC = setTimeout(() => ultimoBvC && pintarBajasVsCierres(...ultimoBvC), 150); });

// ── selectores globales ──────────────────────────────────────────────────────
let depto = pintarSelectorDepto((d) => { depto = d; pintar(depto, periodo); });
// desde cuándo hay datos en cada fuente (el Resumen mezcla las tres)
const hoyYm = datos.vacantes.generado.slice(0, 7);
const primerMes = (arr) => arr.filter(Boolean).sort()[0];
const desdeSal = primerMes(Object.keys(salidasTodo?.porMes ?? {}));
const desdeVac = primerMes(datos.vacantes.filas.map((f) => f.solicitud?.slice(0, 7)));
const desdeRot = primerMes(rotacion.acumulado.map((r) => `${r.anio}-${String(r.mesNum).padStart(2, '0')}`));
const notaRegistro = `"Todo el registro" cubre hasta ${fmtYm(hoyYm)}: registro de salidas desde ${desdeSal ? fmtYm(desdeSal) : '—'}, control de vacantes desde ${desdeVac ? fmtYm(desdeVac) : '—'} e indicador de rotación desde ${desdeRot ? fmtYm(desdeRot) : '—'}.`;
let periodo = pintarSelectorPeriodo(
  { ...aniosYMeses({ vacantes: datos.vacantes, salidas: salidasTodo, rotacion }), generado: datos.vacantes.generado, notaRegistro },
  (p) => { periodo = p; pintar(depto, periodo); });
pintar(depto, periodo);
pintarPie(meta);
activarDetalles();
