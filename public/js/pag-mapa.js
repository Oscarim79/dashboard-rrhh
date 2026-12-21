// Página Mapa: Guatemala por departamentos, coloreada por supervisor de región, con una
// tienda por punto. Datos: public/geo/mapa-gt.json (contornos), data/tiendas.json (registro de
// tiendas: tipo, supervisor, ubicación), data/salidas.json (salidas del área Comercial en el
// período elegido) y data/vacantes.json (días reales de vacante para el costo).
// Al tocar un departamento, una tienda o un supervisor se muestra su ficha con números y, sobre
// todo, POR QUÉ se ha ido la gente (motivos). Extras: semáforo por tienda, línea de tiempo mes a
// mes, comparación del supervisor con sus pares, costo estimado, zoom y arrastre del mapa.
import { pintarPie, marcarNavActiva, fmtNum, salidasDe, vacantesDe, pintarSelectorDepto, pintarSelectorPeriodo,
  dimsSalidas, etiquetaPeriodo, aniosYMeses, aplicarDesglose, fmtYm, fmtYmCorto, COLOR_SUPERVISOR,
  vacantesEnPeriodo, agregarVacantes, diasCalibrados, MARCAS as MARCAS_GLOBAL, MARCAS_OCULTAS, MARCAS_SIN_COSTO, marcaActual, guardarMarca } from './comun.js';
import { costoMezcla, VENTAS_TIPO, PARAMS_DEFECTO, fmtQ, aplicarGastosDelSheet, explicarReclutamiento } from './modelo.js';

marcarNavActiva();
const [salidasTodo, meta, mapa, registro, vacantesTodo] = await Promise.all([
  fetch('data/salidas.json', { cache: 'no-cache' }).then((r) => r.json()),
  fetch('data/meta.json', { cache: 'no-cache' }).then((r) => r.json()),
  fetch('geo/mapa-gt.json', { cache: 'no-cache' }).then((r) => r.json()),
  fetch('data/tiendas.json', { cache: 'no-cache' }).then((r) => r.json()),
  fetch('data/vacantes.json', { cache: 'no-cache' }).then((r) => r.json()),
]);
aplicarGastosDelSheet(meta); // gastos de publicidad del modelo de costo, desde la pestaña PRESUPUESTO RRHH
const vacantes = vacantesDe(vacantesTodo, 'comercial');

// El mapa es de tiendas: siempre usa el área Comercial, sin importar el selector General/Comercial.
pintarSelectorDepto(() => {});
document.getElementById('alcance').innerHTML = 'Mostrando <b>las tiendas (área Comercial)</b>: el mapa no cambia con el selector General/Comercial.';

const SIN_SUP = 'Sin supervisor asignado';
const colorSup = (s) => COLOR_SUPERVISOR[s] ?? '#9AA5A0';
const SEMAFORO = { verde: '#0B7A55', ambar: '#D99A2B', rojo: '#A33B2E' };
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const nombreSub = (k) => aplicarDesglose({ [k]: 1 }, null).items[0]?.eti ?? k;
const pct = (v, n) => (n ? Math.round((v / n) * 100) : 0);
const plural = (n, uno, varios) => `${fmtNum(n)} ${n === 1 ? uno : varios}`;

const P = mapa.proyeccion;
const px = (lon) => (lon - P.lon0) * P.s;
const py = (lat) => (P.lat1 - lat) * P.s / P.cosMid;
const [, , W, H] = mapa.viewBox;

const todasTiendas = registro.tiendas.filter((t) => t.activa && !MARCAS_OCULTAS.includes(t.marca));
const ubicadasTodas = todasTiendas.filter((t) => t.lat != null);
const MARCAS = [...new Set(todasTiendas.map((t) => t.marca).filter(Boolean))].sort();
// Filtro por marca (Oscar, 2026-09-09): Abi Q y Friotec son otros negocios; sus costos y motivos
// no se mezclan con Americana. 'todas' = sin filtro. Las listas de abajo se recalculan al filtrar.
// Abi Q (Oscar, 2026-09-16) vuelve al mapa con sus salidas y motivos, pero sin costo estimado
// (MARCAS_SIN_COSTO: no hay modelo de costo propio); en las sumas cuenta como Q0.
// Ligado al filtro global del sitio (comun.js): aquí se guarda por su etiqueta ('Abi Q'), allá por clave ('abiq').
const claveMarca = (eti) => Object.entries(MARCAS_GLOBAL).find(([, e]) => e === eti)?.[0] ?? 'todas';
let marca = MARCAS_GLOBAL[marcaActual()] && marcaActual() !== 'todas' ? MARCAS_GLOBAL[marcaActual()] : 'todas';
let tiendas = todasTiendas, ubicadas = ubicadasTodas, porDepto = {}, supervisores = [];
function aplicarFiltroMarca() {
  tiendas = marca === 'todas' ? todasTiendas : todasTiendas.filter((t) => t.marca === marca);
  ubicadas = tiendas.filter((t) => t.lat != null);
  porDepto = {};
  for (const t of ubicadas) (porDepto[t.departamento] ??= []).push(t);
  supervisores = [...new Set(tiendas.map((t) => t.supervisor).filter(Boolean))].sort();
}
// Tiendas a pocos km entre sí (mismo pueblo, o la misma cabecera si no hay ubicación exacta) se encimarían:
// se reparten en un circulito alrededor de su punto medio. Desde 2026-11-11 casi todas traen su ubicación exacta
// (Directorio Unificado de Soporte Técnico), así que el grupo se arma por cercanía y no por coordenada idéntica,
// y cada tienda conserva su orientación real (la del norte queda arriba).
const JUNTAS = 12, RADIO = 13; // en unidades del mapa (1 km ≈ 2.2)
for (const t of ubicadasTodas) { t.x0 = px(t.lon); t.y0 = py(t.lat); }
const grupos = [];
for (const t of ubicadasTodas) {
  const cerca = grupos.filter((g) => g.some((o) => Math.hypot(o.x0 - t.x0, o.y0 - t.y0) < JUNTAS));
  const g = cerca.flat(); g.push(t);
  for (const c of cerca) grupos.splice(grupos.indexOf(c), 1);
  grupos.push(g);
}
for (const grupo of grupos) {
  const cx = grupo.reduce((s, t) => s + t.x0, 0) / grupo.length, cy = grupo.reduce((s, t) => s + t.y0, 0) / grupo.length;
  const real = grupo.map((t, i) => ({ t, i, ang: Math.hypot(t.x0 - cx, t.y0 - cy) > 0.5 ? Math.atan2(t.y0 - cy, t.x0 - cx) : null }));
  const conAng = real.some((r) => r.ang != null);
  if (conAng) real.sort((a, b) => (a.ang ?? 9) - (b.ang ?? 9) || a.i - b.i);
  const inicio = conAng ? real.find((r) => r.ang != null).ang : -Math.PI / 2;
  real.forEach(({ t }, k) => {
    const ang = inicio + (k / grupo.length) * Math.PI * 2, rad = grupo.length > 1 ? RADIO : 0;
    t.x = cx + Math.cos(ang) * rad; t.y = cy + Math.sin(ang) * rad;
  });
}
aplicarFiltroMarca();
const dominante = (lista) => {
  const c = {};
  for (const t of lista) if (t.supervisor) c[t.supervisor] = (c[t.supervisor] ?? 0) + 1;
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
};

// ── encuadre: el mapa arranca recortado a la zona donde hay tiendas (así se ve más grande) ──
const MARGEN = 70;
const bb = ubicadasTodas.reduce((b, t) => ({ x0: Math.min(b.x0, t.x), y0: Math.min(b.y0, t.y), x1: Math.max(b.x1, t.x), y1: Math.max(b.y1, t.y) }), { x0: W, y0: H, x1: 0, y1: 0 });
const VISTA_INICIAL = { x: Math.max(0, bb.x0 - MARGEN), y: Math.max(0, bb.y0 - MARGEN), w: 0, h: 0 };
VISTA_INICIAL.w = Math.min(W, bb.x1 + MARGEN) - VISTA_INICIAL.x;
VISTA_INICIAL.h = Math.min(H, bb.y1 + MARGEN) - VISTA_INICIAL.y;
let vista = { ...VISTA_INICIAL };
const zoomActual = () => VISTA_INICIAL.w / vista.w;

// ── estado ──
let salidas = salidasDe(salidasTodo, 'comercial'); // se recalcula al cambiar la marca (bloque porMarca)
const hoyYm = salidas.generado.slice(0, 7);
const mesesConDato = Object.keys(salidas.porMes ?? {}).filter((ym) => ym <= hoyYm).sort();
let periodo = 'todo';           // selector global
let seleccion = null;           // {tipo:'sup'|'depto'|'tienda', clave}
let modoColor = 'supervisor';   // 'supervisor' | 'semaforo'
let modoTamano = 'salidas';     // 'salidas' | 'costo'
const anim = { activa: false, indice: 0, timer: null }; // línea de tiempo mes a mes
let D = null;                   // desglose de salidas del período (o del mes animado)

const periodoVigente = () => (anim.activa ? `m:${mesesConDato[anim.indice]}` : periodo);
const etiVigente = () => (anim.activa ? fmtYm(mesesConDato[anim.indice]) : etiquetaPeriodo(periodo, salidas.generado));

// ── salidas, motivos y costo por tienda ──
// porAgencia (pipeline): por tienda, n / renuncia / despido / tempranas / motivos, según la columna
// agencia del registro de salidas. Las tiendas del registro de tiendas se buscan por su nombre.
const datosTienda = (nombre) => D.porAgencia?.[nombre] ?? null;
const bajasTienda = (nombre) => datosTienda(nombre)?.n ?? 0;
const bajasLista = (lista) => lista.reduce((s, t) => s + bajasTienda(t.nombre), 0);
const tipoEti = (t) => (t.tipo ? `tipo ${t.tipo}` : 'tipo por definir');
// suma de varias tiendas: n, renuncia, despido, tempranas y motivos
const sumarTiendas = (lista) => {
  const acc = { n: 0, renuncia: 0, despido: 0, tempranas: 0, motivos: {} };
  for (const t of lista) {
    const d = datosTienda(t.nombre); if (!d) continue;
    acc.n += d.n; acc.renuncia += d.renuncia; acc.despido += d.despido; acc.tempranas += d.tempranas;
    for (const [k, v] of Object.entries(d.motivos ?? {})) acc.motivos[k] = (acc.motivos[k] ?? 0) + v;
  }
  acc.motivos = Object.fromEntries(Object.entries(acc.motivos).sort((a, b) => b[1] - a[1]));
  return acc;
};
// Costo por salida según el tipo de tienda, ponderado con la mezcla renuncia/despido del período.
// Mismo cálculo que el Resumen: modelo del Simulador con los días reales de vacante del período
// (mediana del control de vacantes por tipo; si no hay dato, el supuesto del modelo). Tienda sin
// tipo se asume B, como en el Resumen.
let costoPorTipo = {}, diasPorTipo = {};
function calcularCostos() {
  const rd = (D.razon?.RENUNCIA ?? 0) + (D.razon?.DESPIDO ?? 0);
  const pR = rd ? (D.razon.RENUNCIA ?? 0) / rd : 0.85, pD = rd ? (D.razon.DESPIDO ?? 0) / rd : 0.15;
  const A = agregarVacantes(vacantesEnPeriodo(vacantes.filas, periodoVigente(), vacantes.generado));
  costoPorTipo = {}; diasPorTipo = {};
  for (const [tipo, v] of Object.entries(VENTAS_TIPO)) {
    const dias = diasCalibrados(A.diasCobertura, tipo).dias ?? PARAMS_DEFECTO.diasVacante;
    diasPorTipo[tipo] = dias;
    costoPorTipo[tipo] = costoMezcla(v, pR, pD, { ...PARAMS_DEFECTO, diasVacante: dias });
  }
}
const sinCosto = (t) => MARCAS_SIN_COSTO.includes(t.marca);
const costoTienda = (t) => (sinCosto(t) ? 0 : bajasTienda(t.nombre) * (costoPorTipo[t.tipo] ?? costoPorTipo.B));
const costoEti = (t) => (sinCosto(t) ? 'sin costear' : fmtQ(costoTienda(t)));
// Cifras de un supervisor: sin filtro, las del registro de salidas (columna supervisor); con filtro
// de marca, la suma de sus tiendas de esa marca (así Abi Q no se mezcla con Americana).
const statsSup = (sup) => {
  if (marca === 'todas') return D.porSupervisor?.[sup] ?? null;
  const lista = tiendas.filter((t) => (t.supervisor ?? null) === sup);
  const agg = sumarTiendas(lista);
  return agg.n ? agg : null;
};
const etiMarca = () => (marca === 'todas' ? '' : ` · ${marca}`);
const costoLista = (lista) => lista.reduce((s, t) => s + costoTienda(t), 0);

// ── semáforo: cada tienda frente al promedio de las tiendas de su mismo tipo en el período ──
let semaforo = {}; // nombre → {color, prom}
function calcularSemaforo() {
  semaforo = {};
  const grupos = {};
  for (const t of ubicadas) (grupos[t.tipo ?? 'B'] ??= []).push(t);
  for (const [, lista] of Object.entries(grupos)) {
    const prom = bajasLista(lista) / lista.length;
    for (const t of lista) {
      const b = bajasTienda(t.nombre);
      const color = !prom ? (b ? 'rojo' : 'verde') : b <= prom * 0.75 ? 'verde' : b >= prom * 1.25 ? 'rojo' : 'ambar';
      semaforo[t.nombre] = { color, prom, b };
    }
  }
}
const colorTienda = (t) => (modoColor === 'semaforo' ? SEMAFORO[semaforo[t.nombre]?.color ?? 'verde'] : colorSup(t.supervisor));

const viewBoxStr = () => `${vista.x.toFixed(1)} ${vista.y.toFixed(1)} ${vista.w.toFixed(1)} ${vista.h.toFixed(1)}`;

// Escala: cuántas unidades del mapa caben en un píxel de pantalla. Con ella las etiquetas y los
// puntos miden lo mismo en píxeles en el teléfono y en el escritorio (si no, en el teléfono salían
// diminutos porque el mapa se dibuja a 876 unidades en 320 px).
const escalaPx = () => { const w = document.getElementById('mapa').clientWidth || 700; return vista.w / w; };
function pintarMapa() {
  const etiP = etiVigente();
  const k = escalaPx();
  const fuenteEti = (13 * k).toFixed(1), rBase = 5.5 * k, rExtra = 13 * k, trazo = (1.6 * k).toFixed(2);
  document.getElementById('periodo-eval').textContent = anim.activa ? `Reproduciendo: ${etiP}.` : `Salidas del período: ${etiP}.`;
  const sel = seleccion;
  const apagadoSup = (s) => sel?.tipo === 'sup' && s !== sel.clave;
  let s = `<svg viewBox="${viewBoxStr()}" class="mapa-svg" role="img" aria-label="Mapa de Guatemala por regiones">`;
  s += '<g class="deptos">';
  for (const d of mapa.departamentos) {
    const lista = porDepto[d.nombre] ?? [];
    const dom = dominante(lista);
    const activo = sel?.tipo === 'depto' && sel.clave === d.nombre;
    const apagado = sel?.tipo === 'sup' && !lista.some((t) => t.supervisor === sel.clave);
    const relleno = modoColor === 'semaforo' ? (lista.length ? '#D9D6CE' : '#ECEAE4') : (dom ? colorSup(dom) : '#ECEAE4');
    s += `<path d="${d.d}" data-depto="${esc(d.nombre)}" fill="${relleno}" fill-opacity="${lista.length && modoColor !== 'semaforo' ? (apagado ? 0.15 : 0.55) : 1}" stroke="#fff" stroke-width="${trazo}" class="depto${activo ? ' activo' : ''}${lista.length ? ' con-tiendas' : ''}"><title>${esc(d.nombre)}${lista.length ? `: ${lista.length} ${lista.length === 1 ? 'tienda' : 'tiendas'}` : ''}</title></path>`;
  }
  s += '</g><g class="etiquetas">';
  for (const d of mapa.departamentos) if (porDepto[d.nombre]) s += `<text x="${d.cx}" y="${d.cy}" text-anchor="middle" font-size="${fuenteEti}" font-weight="700" fill="#17251F" fill-opacity="0.75" pointer-events="none">${esc(d.nombre)}</text>`;
  s += '</g><g class="tiendas">';
  const medida = (t) => (modoTamano === 'costo' ? costoTienda(t) : bajasTienda(t.nombre));
  const maxM = Math.max(1, ...ubicadas.map(medida));
  for (const t of ubicadas) {
    const b = bajasTienda(t.nombre);
    const r = rBase + Math.sqrt(medida(t) / maxM) * rExtra;
    const activo = sel?.tipo === 'tienda' && sel.clave === t.nombre;
    const sem = semaforo[t.nombre];
    s += `<circle cx="${t.x.toFixed(1)}" cy="${t.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${colorTienda(t)}" fill-opacity="${apagadoSup(t.supervisor) ? 0.25 : 0.92}" stroke="${activo ? '#17251F' : '#fff'}" stroke-width="${((activo ? 3.2 : 1.6) * k).toFixed(2)}" data-tienda="${esc(t.nombre)}" class="tienda"><title>${esc(t.nombre)} (${tipoEti(t)}) · ${t.supervisor ?? SIN_SUP} · ${plural(b, 'salida', 'salidas')} en ${etiP} · ${costoEti(t)}${sem ? ` · semáforo ${sem.color} (promedio de su tipo: ${sem.prom.toFixed(1)})` : ''}</title></circle>`;
  }
  s += '</g></svg>';
  document.getElementById('mapa').innerHTML = s;
  activarZoomArrastre(document.querySelector('.mapa-svg'));
  document.getElementById('zoom-eti').textContent = zoomActual() > 1.05 ? `${zoomActual().toFixed(1)}×` : '';

  // leyenda: por supervisor (chips que seleccionan) o semáforo (solo informativo)
  const leyenda = document.getElementById('leyenda');
  if (modoColor === 'semaforo') {
    const n = { verde: 0, ambar: 0, rojo: 0 };
    for (const t of ubicadas) n[semaforo[t.nombre]?.color ?? 'verde']++;
    leyenda.innerHTML = [['verde', 'Por debajo del promedio de su tipo'], ['ambar', 'Cerca del promedio'], ['rojo', 'Por encima del promedio']]
      .map(([c, eti]) => `<span class="chip-sup chip-info" style="--c:${SEMAFORO[c]}"><i></i><b>${n[c]} ${n[c] === 1 ? 'tienda' : 'tiendas'}</b><span>${eti}</span></span>`).join('')
      + `<span class="leyenda-nota">Cada tienda se compara con el promedio de salidas de las tiendas de su mismo tipo (AA, A, B, C) en ${etiP}: verde si tiene 25% menos o mejor, rojo si tiene 25% más o peor.</span>`;
  } else {
    leyenda.innerHTML = [...supervisores, null].map((sup) => {
      const lista = tiendas.filter((t) => (t.supervisor ?? null) === sup);
      if (!lista.length) return '';
      const activo = sel?.tipo === 'sup' && sel.clave === sup;
      return `<button type="button" class="chip-sup${activo ? ' activo' : ''}" data-sup="${esc(sup ?? '')}" style="--c:${colorSup(sup)}"><i></i><b>${esc(sup ?? SIN_SUP)}</b><span>${lista.length} ${lista.length === 1 ? 'tienda' : 'tiendas'} · ${fmtNum(statsSup(sup)?.n ?? bajasLista(lista))} salidas</span></button>`;
    }).join('');
  }
  // controles de vista
  document.querySelectorAll('[data-modo-color]').forEach((b) => b.classList.toggle('primario', b.dataset.modoColor === modoColor));
  document.querySelectorAll('[data-modo-tamano]').forEach((b) => b.classList.toggle('primario', b.dataset.modoTamano === modoTamano));
  const cm = document.getElementById('ctrl-marca');
  cm.hidden = MARCAS.length < 2; // con una sola marca activa no hay nada que filtrar
  if (!cm.querySelector('[data-marca]')) cm.insertAdjacentHTML('beforeend', ['todas', ...MARCAS].map((m) => `<button type="button" data-marca="${esc(m)}">${m === 'todas' ? 'Todas' : esc(m)}</button>`).join(''));
  cm.querySelectorAll('[data-marca]').forEach((b) => b.classList.toggle('primario', b.dataset.marca === marca));
  const btn = document.getElementById('anim-play');
  btn.textContent = anim.activa && anim.timer ? '⏸ Pausar' : '▶ Reproducir mes a mes';
  const sl = document.getElementById('anim-mes');
  sl.max = String(Math.max(0, mesesConDato.length - 1));
  sl.value = String(anim.indice);
  document.getElementById('anim-eti').textContent = mesesConDato.length ? (anim.activa ? fmtYm(mesesConDato[anim.indice]) : `${fmtYmCorto(mesesConDato[0])} → ${fmtYmCorto(mesesConDato.at(-1))}`) : '';
}

// ── zoom (+ / − / ⟲, rueda con Ctrl, pellizco) y arrastre del mapa ──
function aplicarVista() {
  const svg = document.querySelector('.mapa-svg');
  if (svg) { svg.setAttribute('viewBox', viewBoxStr()); svg.style.touchAction = zoomActual() > 1.05 ? 'none' : 'pan-y'; }
  document.getElementById('zoom-eti').textContent = zoomActual() > 1.05 ? `${zoomActual().toFixed(1)}×` : '';
}
function zoom(factor, cx = vista.x + vista.w / 2, cy = vista.y + vista.h / 2) {
  const nw = Math.min(W, Math.max(VISTA_INICIAL.w / 8, vista.w / factor)), nh = nw * (VISTA_INICIAL.h / VISTA_INICIAL.w);
  const kx = (cx - vista.x) / vista.w, ky = (cy - vista.y) / vista.h;
  vista = { x: cx - kx * nw, y: cy - ky * nh, w: nw, h: nh };
  limitarVista(); pintarMapa();
}
function limitarVista() {
  vista.x = Math.min(Math.max(vista.x, -vista.w * 0.3), W - vista.w * 0.7);
  vista.y = Math.min(Math.max(vista.y, -vista.h * 0.3), H - vista.h * 0.7);
}
let arrastrando = false; // para no abrir una ficha al soltar tras arrastrar
function activarZoomArrastre(svg) {
  if (!svg) return;
  svg.style.touchAction = zoomActual() > 1.05 ? 'none' : 'pan-y';
  const punteros = new Map();
  let inicio = null, distIni = null, vistaIni = null, movido = 0;
  const aUnidades = (dx, dy) => { const r = svg.getBoundingClientRect(); return [dx * vista.w / r.width, dy * vista.h / r.height]; };
  svg.addEventListener('pointerdown', (e) => {
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    svg.setPointerCapture(e.pointerId);
    if (punteros.size === 1) { inicio = { x: e.clientX, y: e.clientY }; vistaIni = { ...vista }; movido = 0; }
    if (punteros.size === 2) { const [a, b] = [...punteros.values()]; distIni = Math.hypot(a.x - b.x, a.y - b.y); vistaIni = { ...vista }; }
  });
  svg.addEventListener('pointermove', (e) => {
    if (!punteros.has(e.pointerId)) return;
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 2 && distIni) {
      const [a, b] = [...punteros.values()];
      const f = Math.hypot(a.x - b.x, a.y - b.y) / distIni;
      const nw = Math.min(W, Math.max(VISTA_INICIAL.w / 8, vistaIni.w / f)), nh = nw * (VISTA_INICIAL.h / VISTA_INICIAL.w);
      vista = { x: vistaIni.x + (vistaIni.w - nw) / 2, y: vistaIni.y + (vistaIni.h - nh) / 2, w: nw, h: nh };
      limitarVista(); aplicarVista(); movido = 99;
    } else if (punteros.size === 1 && inicio && (e.pointerType !== 'touch' || zoomActual() > 1.05)) {
      const [dx, dy] = aUnidades(e.clientX - inicio.x, e.clientY - inicio.y);
      movido = Math.max(movido, Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y));
      vista = { ...vista, x: vistaIni.x - dx, y: vistaIni.y - dy };
      limitarVista(); aplicarVista();
    }
  });
  const soltar = (e) => { punteros.delete(e.pointerId); if (!punteros.size) { inicio = null; distIni = null; arrastrando = movido > 6; if (movido > 6) pintarMapa(); setTimeout(() => { arrastrando = false; }, 0); } };
  svg.addEventListener('pointerup', soltar); svg.addEventListener('pointercancel', soltar);
  svg.addEventListener('wheel', (e) => { if (!e.ctrlKey) return; e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.25 : 0.8, vista.x + (e.clientX - r.left) / r.width * vista.w, vista.y + (e.clientY - r.top) / r.height * vista.h); }, { passive: false });
}

// ── fichas ──
const semaforoEti = (t) => { const s = semaforo[t.nombre]; return s ? `<i class="punto" style="background:${SEMAFORO[s.color]}" title="Semáforo ${s.color}: promedio de su tipo ${s.prom.toFixed(1)}"></i>` : ''; };
function listaTiendas(lista) {
  const orden = [...lista].sort((a, b) => bajasTienda(b.nombre) - bajasTienda(a.nombre) || a.nombre.localeCompare(b.nombre));
  return `<table class="tabla-mapa"><thead><tr><th>Tienda</th><th>Tipo</th><th class="n">Salidas</th><th class="n">Costo est.</th></tr></thead><tbody>${orden.map((t) => `<tr><td><button type="button" class="enlace" data-ir-tienda="${esc(t.nombre)}"><i class="punto" style="background:${colorSup(t.supervisor)}"></i>${esc(t.nombre)}</button> ${semaforoEti(t)}</td><td>${t.tipo ?? '—'}</td><td class="n">${fmtNum(bajasTienda(t.nombre))}</td><td class="n">${sinCosto(t) ? '<span class="pct">sin costear</span>' : fmtQ(costoTienda(t))}</td></tr>`).join('')}</tbody></table>`;
}
// "Por qué se ha ido la gente": barras de motivos (todos los que haya, de mayor a menor)
function motivosHtml(motivos, total, titulo = 'Por qué se ha ido la gente') {
  const items = Object.entries(motivos ?? {}).filter(([k]) => !k.startsWith('('));
  if (!items.length) return `<p class="sub">Sin motivos registrados en este período.</p>`;
  const max = items[0][1];
  return `<h4>${titulo}</h4><div class="motivos">${items.map(([k, v]) => `<div class="mot"><span>${esc(nombreSub(k))}</span><i><b style="width:${Math.max(4, (v / max) * 100)}%"></b></i><em>${fmtNum(v)}<small>${pct(v, total)}%</small></em></div>`).join('')}</div>`;
}
const notaCosto = () => `<p class="pie">Costo estimado = salidas × costo por salida de su tipo, con el mismo modelo que el Resumen (días reales de vacante del período: ${Object.entries(diasPorTipo).map(([t, d]) => `${t} ${Math.round(d)} d`).join(' · ')}; mezcla renuncia/despido del período). Es una estimación para comparar, no un dato contable. ${explicarReclutamiento(meta.modeloCosto)}${tiendas.some(sinCosto) ? ` Las tiendas ${MARCAS_SIN_COSTO.join(' y ')} no se costean todavía (falta su modelo de costo) y cuentan como Q0 en las sumas.` : ''}</p>`;
const kpisRD = (d, etiP) => `<div class="kpis kpis-panel">
    <div class="kpi"><div class="kpi-valor">${fmtNum(d.n)}</div><div class="kpi-eti">salidas · ${etiP}</div></div>
    <div class="kpi"><div class="kpi-valor">${fmtNum(d.renuncia)}</div><div class="kpi-eti">renuncias · ${fmtNum(d.despido)} despidos</div></div>
    <div class="kpi"><div class="kpi-valor ${d.n && d.tempranas / d.n >= 0.5 ? 'rojo' : ''}">${pct(d.tempranas, d.n)}%</div><div class="kpi-eti">se fue antes de 6 meses (${fmtNum(d.tempranas)})</div></div>
  </div>`;

function pintarPanel() {
  const etiP = etiVigente();
  const el = document.getElementById('panel');
  const cerrar = '<button type="button" class="cerrar" id="panel-cerrar" aria-label="Volver al resumen">✕</button>';
  if (!seleccion) {
    const aggGen = sumarTiendas(tiendas);
    const motivosGen = marca === 'todas' ? D.subMotivo : aggGen.motivos;
    const nGen = marca === 'todas' ? D.n : aggGen.n;
    el.innerHTML = `<h3>Todas las regiones${etiMarca()} · ${etiP}</h3>
      <p class="sub">${tiendas.length} tiendas activas${marca === 'todas' ? '' : ` de ${marca}`}, ${plural(supervisores.length, 'supervisor', 'supervisores')} de región. Toca un supervisor, un departamento o un punto del mapa para ver sus números y por qué se ha ido su gente.</p>
      <table class="tabla-mapa"><thead><tr><th>Supervisor</th><th class="n">Tiendas</th><th class="n">Salidas</th><th class="n">&lt; 6 m</th><th class="n">Costo est.</th></tr></thead><tbody>${[...supervisores, null].map((sup) => {
        const lista = tiendas.filter((t) => (t.supervisor ?? null) === sup); if (!lista.length) return '';
        const ps = statsSup(sup);
        return `<tr><td><button type="button" class="enlace" data-ir-sup="${esc(sup ?? '')}"><i class="punto" style="background:${colorSup(sup)}"></i>${esc(sup ?? SIN_SUP)}</button></td><td class="n">${lista.length}</td><td class="n">${fmtNum(ps?.n ?? bajasLista(lista))}</td><td class="n">${ps ? `${pct(ps.tempranas, ps.n)}%` : '—'}</td><td class="n">${fmtQ(costoLista(lista))}</td></tr>`;
      }).join('')}</tbody></table>
      ${motivosHtml(motivosGen, nGen, `Por qué se ha ido la gente · ${marca === 'todas' ? 'todas las tiendas' : `tiendas ${marca}`} · ${etiP}`)}
      <p class="pie">${marca === 'todas' ? '"Salidas" y "&lt; 6 m" por supervisor vienen del registro de salidas (columna supervisor); "Tiendas" y el costo, del registro de tiendas (salidas por agencia). Pueden no cuadrar exactamente porque una salida se cuenta por su supervisor, no por la tienda.' : `Con el filtro de marca, todas las cifras son la suma de las tiendas ${marca} de cada supervisor (columna agencia del registro de salidas).`}</p>${notaCosto()}`;
  } else if (seleccion.tipo === 'sup') {
    const sup = seleccion.clave || null;
    const lista = tiendas.filter((t) => (t.supervisor ?? null) === sup);
    const ps = statsSup(sup);
    const deptos = [...new Set(lista.map((t) => t.departamento).filter(Boolean))].sort();
    // comparación con los otros supervisores de región (promedio simple de los que tienen salidas)
    const pares = supervisores.filter((s) => s !== sup).map((s) => statsSup(s)).filter((p) => p?.n);
    const promN = pares.length ? pares.reduce((a, p) => a + p.n, 0) / pares.length : null;
    const promT = pares.length ? pares.reduce((a, p) => a + pct(p.tempranas, p.n), 0) / pares.length : null;
    const promR = pares.length ? pares.reduce((a, p) => a + pct(p.renuncia, p.n), 0) / pares.length : null;
    // neutro: la proporción de renuncias no es "mejor" ni "peor" por sí sola (menos renuncias = más despidos)
    const comparar = (v, prom, { inverso = false, unidad = '', neutro = false } = {}) => {
      if (prom == null || v == null) return '';
      const d = Math.round(v - prom); if (!d) return '<span class="delta igual">= promedio</span>';
      const clase = neutro ? 'igual' : ((inverso ? d < 0 : d > 0) ? 'mas' : 'menos');
      return `<span class="delta ${clase}">${d > 0 ? '+' : '−'}${Math.abs(d)}${unidad} vs. promedio</span>`;
    };
    el.innerHTML = `${cerrar}<h3><i class="punto grande" style="background:${colorSup(sup)}"></i>${esc(sup ?? SIN_SUP)}${etiMarca()}</h3>
      <p class="sub">${lista.length} tiendas${marca === 'todas' ? '' : ` ${marca}`} en ${deptos.length ? deptos.join(', ') : 'ubicación por definir'}.${marca === 'todas' ? '' : ' Cifras sumadas de esas tiendas.'}</p>
      ${ps ? `<div class="kpis kpis-panel">
        <div class="kpi"><div class="kpi-valor">${fmtNum(ps.n)}</div><div class="kpi-eti">salidas · ${etiP}</div><div class="kpi-nota">${comparar(ps.n, promN)}</div></div>
        <div class="kpi"><div class="kpi-valor">${pct(ps.renuncia, ps.n)}%</div><div class="kpi-eti">renuncias (${fmtNum(ps.renuncia)}) · despidos ${fmtNum(ps.despido)}</div><div class="kpi-nota">${comparar(pct(ps.renuncia, ps.n), promR, { unidad: ' pts', neutro: true })}</div></div>
        <div class="kpi"><div class="kpi-valor ${ps.n && ps.tempranas / ps.n >= 0.5 ? 'rojo' : ''}">${pct(ps.tempranas, ps.n)}%</div><div class="kpi-eti">se va antes de 6 meses (${fmtNum(ps.tempranas)})</div><div class="kpi-nota">${comparar(pct(ps.tempranas, ps.n), promT, { unidad: ' pts' })}</div></div>
        <div class="kpi"><div class="kpi-valor medio">${fmtQ(costoLista(lista))}</div><div class="kpi-eti">costo estimado de la rotación de sus tiendas</div></div>
      </div>
      ${pares.length ? `<p class="pie">"Promedio" = los otros ${pares.length} supervisores de región en ${etiP}: ${Math.round(promN)} salidas, ${Math.round(promR)}% renuncias, ${Math.round(promT)}% antes de 6 meses. Naranja = peor que el promedio; verde = mejor.</p>` : ''}
      ${motivosHtml(ps.motivos, ps.n, `Por qué se ha ido su gente · ${etiP}`)}` : `<p class="sub">Sin salidas registradas con este supervisor en ${etiP}.</p>`}
      <h4>Sus tiendas</h4>${listaTiendas(lista)}${notaCosto()}`;
  } else if (seleccion.tipo === 'depto') {
    const lista = porDepto[seleccion.clave] ?? [];
    const sups = [...new Set(lista.map((t) => t.supervisor ?? null))];
    const agg = sumarTiendas(lista);
    el.innerHTML = `${cerrar}<h3>${esc(seleccion.clave)}${etiMarca()}</h3>
      <p class="sub">${plural(lista.length, 'tienda', 'tiendas')} · costo estimado ${fmtQ(costoLista(lista))} · ${sups.length === 1 ? 'supervisor' : `${sups.length} supervisores`}: ${sups.map((s) => `<button type="button" class="enlace" data-ir-sup="${esc(s ?? '')}"><i class="punto" style="background:${colorSup(s)}"></i>${esc(s ?? SIN_SUP)}</button>`).join(', ')}.</p>
      ${kpisRD(agg, etiP)}
      ${motivosHtml(agg.motivos, agg.n, `Por qué se ha ido la gente en ${esc(seleccion.clave)} · ${etiP}`)}
      <h4>Tiendas</h4>${lista.length ? listaTiendas(lista) : '<p class="sub">Sin tiendas en este departamento.</p>'}${notaCosto()}`;
  } else {
    const t = tiendas.find((x) => x.nombre === seleccion.clave);
    const d = datosTienda(t.nombre) ?? { n: 0, renuncia: 0, despido: 0, tempranas: 0, motivos: {} };
    const sem = semaforo[t.nombre];
    el.innerHTML = `${cerrar}<h3><i class="punto grande" style="background:${colorSup(t.supervisor)}"></i>${esc(t.nombre)}</h3>
      <p class="sub">${esc(t.marca)} · ${tipoEti(t)} · ${esc(t.municipio ?? '—')}${t.departamento ? `, <button type="button" class="enlace" data-ir-depto="${esc(t.departamento)}">${esc(t.departamento)}</button>` : ''} · supervisor <button type="button" class="enlace" data-ir-sup="${esc(t.supervisor ?? '')}">${esc(t.supervisor ?? SIN_SUP)}</button>.</p>
      ${kpisRD(d, etiP)}
      <div class="kpis kpis-panel">
        ${sinCosto(t)
          ? `<div class="kpi"><div class="kpi-valor medio">Sin costear</div><div class="kpi-eti">costo estimado de su rotación</div><div class="kpi-nota">${esc(t.marca)} no tiene todavía modelo de costo propio (salarios y ventas de sus tiendas)</div></div>`
          : `<div class="kpi"><div class="kpi-valor medio">${fmtQ(costoTienda(t))}</div><div class="kpi-eti">costo estimado de su rotación</div><div class="kpi-nota">${fmtQ(costoPorTipo[t.tipo] ?? costoPorTipo.B)} por salida (${tipoEti(t)}${t.tipo ? '' : ', se asume B'})</div></div>`}
        ${sem ? `<div class="kpi"><div class="kpi-valor medio" style="color:${SEMAFORO[sem.color]}">${sem.color === 'verde' ? 'Mejor' : sem.color === 'rojo' ? 'Peor' : 'Igual'}</div><div class="kpi-eti">que el promedio de las tiendas tipo ${t.tipo ?? 'B'} (${sem.prom.toFixed(1)} salidas)</div></div>` : ''}
      </div>
      ${motivosHtml(d.motivos, d.n, `Por qué se ha ido la gente de ${esc(t.nombre)} · ${etiP}`)}
      ${t.observacion ? `<p class="pie">Nota del registro de tiendas: ${esc(t.observacion)}</p>` : ''}
      <p class="pie">Salidas y motivos de esta tienda según la columna agencia del registro de salidas de RRHH.</p>${notaCosto()}`;
  }
}

function seleccionar(sel) {
  seleccion = sel;
  pintarMapa();
  pintarPanel();
  if (sel && window.innerWidth < 900) document.getElementById('panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function refrescar() {
  aplicarFiltroMarca();
  salidas = salidasDe(salidasTodo, 'comercial');
  if (seleccion?.tipo === 'tienda' && !tiendas.some((t) => t.nombre === seleccion.clave)) seleccion = null;
  if (seleccion?.tipo === 'sup' && seleccion.clave && !supervisores.includes(seleccion.clave)) seleccion = null;
  D = dimsSalidas(salidas, periodoVigente());
  calcularCostos();
  calcularSemaforo();
  pintarMapa();
  pintarPanel();
}

// ── línea de tiempo ──
function pasoAnim() {
  anim.indice = (anim.indice + 1) % mesesConDato.length;
  refrescar();
  if (anim.indice === mesesConDato.length - 1) detenerAnim(false); // se queda en el último mes
}
function iniciarAnim() {
  if (!mesesConDato.length) return;
  anim.activa = true;
  if (anim.indice >= mesesConDato.length - 1) anim.indice = 0;
  refrescar();
  anim.timer = setInterval(pasoAnim, 900);
}
function detenerAnim(volver = true) {
  clearInterval(anim.timer); anim.timer = null;
  if (volver) { anim.activa = false; anim.indice = 0; }
  refrescar();
}

document.addEventListener('click', (e) => {
  if (arrastrando) return;
  const t = e.target.closest('[data-tienda]'); if (t) return seleccionar({ tipo: 'tienda', clave: t.dataset.tienda });
  const d = e.target.closest('[data-depto]'); if (d) return seleccionar((porDepto[d.dataset.depto] ?? []).length ? { tipo: 'depto', clave: d.dataset.depto } : null);
  const s = e.target.closest('[data-sup]'); if (s) return seleccionar(seleccion?.tipo === 'sup' && seleccion.clave === (s.dataset.sup || null) ? null : { tipo: 'sup', clave: s.dataset.sup || null });
  const is = e.target.closest('[data-ir-sup]'); if (is) return seleccionar({ tipo: 'sup', clave: is.dataset.irSup || null });
  const id = e.target.closest('[data-ir-depto]'); if (id) return seleccionar({ tipo: 'depto', clave: id.dataset.irDepto });
  const it = e.target.closest('[data-ir-tienda]'); if (it) return seleccionar({ tipo: 'tienda', clave: it.dataset.irTienda });
  if (e.target.closest('#panel-cerrar')) return seleccionar(null);
  const mc = e.target.closest('[data-modo-color]'); if (mc) { modoColor = mc.dataset.modoColor; if (modoColor === 'semaforo' && seleccion?.tipo === 'sup') seleccion = null; return refrescar(); }
  const mt = e.target.closest('[data-modo-tamano]'); if (mt) { modoTamano = mt.dataset.modoTamano; return refrescar(); }
  const mm = e.target.closest('[data-marca]'); if (mm) { marca = mm.dataset.marca; guardarMarca(claveMarca(marca)); return refrescar(); }
  if (e.target.closest('#anim-play')) return anim.timer ? detenerAnim(false) : iniciarAnim();
  if (e.target.closest('#anim-stop')) return detenerAnim(true);
  if (e.target.closest('#zoom-mas')) return zoom(1.5);
  if (e.target.closest('#zoom-menos')) return zoom(1 / 1.5);
  if (e.target.closest('#zoom-inicio')) { vista = { ...VISTA_INICIAL }; return pintarMapa(); }
  if (e.target.closest('#zoom-todo')) { vista = { x: 0, y: 0, w: W, h: H }; return pintarMapa(); }
});
document.getElementById('anim-mes').addEventListener('input', (e) => {
  clearInterval(anim.timer); anim.timer = null;
  anim.activa = true; anim.indice = +e.target.value;
  refrescar();
});

periodo = pintarSelectorPeriodo({ ...aniosYMeses({ salidas: salidasTodo }), generado: salidasTodo.generado, marca: false }, (p) => { periodo = p; if (anim.activa) detenerAnim(true); else refrescar(); });
// #sup=Nombre (desde las tarjetas del Resumen) preselecciona un supervisor. Va en el # y no en ?
// porque algunos servidores recortan la parte "?" al redirigir.
const supUrl = new URLSearchParams(location.hash.replace(/^#/, '')).get('sup') ?? new URLSearchParams(location.search).get('sup');
if (supUrl && supervisores.includes(supUrl)) seleccion = { tipo: 'sup', clave: supUrl };
refrescar();
pintarPie(meta);
// al girar el teléfono o cambiar el ancho, se redibuja con los tamaños correctos
let tRedibujo = null;
window.addEventListener('resize', () => { clearTimeout(tRedibujo); tRedibujo = setTimeout(pintarMapa, 150); });
