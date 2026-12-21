// Presupuesto de RRHH (Oscar, 2026-12-21): pestaña PRESUPUESTO RRHH del sheet de RRHH.
// Columnas: TIPO (FIJO / PROPUESTA / INVERSION) · RUBRO · CONCEPTO · CARGO A (RRHH, COMERCIAL, FINANZAS…) ·
// MONTO MENSUAL · MONTO ANUAL O UNICO · NOTA. Se detecta por encabezados, como las demás pestañas.
//
// Privacidad (el sitio es público): las filas del rubro PERSONAL / PLANILLA (sueldos del equipo de RRHH, que
// son pocas personas identificables por su puesto) se publican SOLO como un total por tipo y por área que paga,
// nunca fila por fila. La columna NOTA no se publica (puede traer nombres). Filas sin monto no se publican.

export const REQ_PRESUPUESTO = [['TIPO'], ['RUBRO'], ['CONCEPTO'], ['MONTO']];

const TIPOS = [
  { re: /^FIJ/, tipo: 'fijo' },
  { re: /^PROP/, tipo: 'propuesta' },
  { re: /^(INV|UNIC|PAGO UNICO)/, tipo: 'inversion' },
  { re: /^SUPUEST/, tipo: 'supuesto' }, // supuestos del presupuesto (Oscar, 2026-12-21): no son gasto, no salen como línea
];

// Filas SUPUESTO (Oscar, 2026-12-21: "que todo quede súper claro"): el número va en MONTO MENSUAL (o en la otra columna
// de monto). Se reconocen por el CONCEPTO y solo se publican números y nombres de marca conocidos (nunca el texto libre):
//   "Crecimiento de ingresos esperado (%)" → crecimientoPct (20, "20%" o 0.2)
//   "Tiendas nuevas Americana" / "Tiendas nuevas Abi Q" → tiendasNuevas [{ marca, n }]
//   "Contrataciones para abrir las tiendas nuevas (en el año)" → contratacionesApertura
//   "Reposición en las tiendas nuevas (en el año)" → contratacionesReposicion
//   "Contrataciones al mes (presupuesto)" → contrataciones (divisor del modelo de costo en vez del promedio real)
function leerSupuesto(conceptoN, crudo, supuestos) {
  const txt = String(crudo ?? '').trim();
  const v = monto(txt.replace(/%$/, ''));
  if (v == null) return false;
  if (/CRECIMIENTO/.test(conceptoN)) supuestos.crecimientoPct = /%$/.test(txt) || v > 1 ? v : Math.round(v * 1000) / 10;
  else if (/TIENDA/.test(conceptoN) && !/CONTRATAC|REPOSIC|ABRIR|APERTURA/.test(conceptoN)) {
    const marca = /\bABI/.test(conceptoN) ? 'Abi Q' : /AMERICANA|A2K/.test(conceptoN) ? 'Americana' : /FRIOTEC/.test(conceptoN) ? 'Friotec' : 'otras';
    (supuestos.tiendasNuevas ??= []).push({ marca, n: v });
  } else if (/ABRIR|APERTURA/.test(conceptoN)) supuestos.contratacionesApertura = v;
  else if (/REPOSIC/.test(conceptoN)) supuestos.contratacionesReposicion = v;
  else if (/CONTRATAC/.test(conceptoN)) supuestos.contrataciones = v;
  else return false;
  return true;
}

// "Q5,000.00", "5000", 5000 → 5000; vacío o texto → null
export function monto(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const s = String(v).replace(/[Qq\s,]/g, '').replace(/^GTQ/i, '');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

function cargoDe(v, norm) {
  const n = norm(v);
  if (!n || n.includes('RRHH') || n.includes('RECURSOS HUMANOS') || n === 'RH') return 'RRHH';
  if (n.includes('COMERCIAL')) return 'Comercial';
  if (n.includes('FINANZ')) return 'Finanzas';
  return String(v).trim().toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
}

// Gastos de reclutamiento que también usa el modelo de costo del tablero (Oscar, 2026-12-21: "conéctalo al sheet").
// Solo filas FIJO de la pestaña, fuera del rubro de personal; se suman si hay varias. Se publican como gasto del mes
// (lo que trae la pestaña) y el sitio los convierte a lo que pide el modelo (public/js/modelo.js → aplicarGastosDelSheet):
// volanteo y radio por bimestre (×2); kit, polígrafo y viáticos por contratado (÷ contrataciones del mes).
// Los salarios del equipo de RRHH (jefe, coordinadora) NO se conectan: publicarlos expondría el sueldo de personas
// identificables; el modelo sigue con los valores de su código.
const GASTOS_MODELO = [
  { re: /\bPAUTA\b/, clave: 'pautaMes' },
  { re: /\bVOLANTE/, clave: 'volanteoMes' },
  { re: /\bRADIO\b/, clave: 'radioMes' },
  { re: /^INTERNET\b/, clave: 'internetMes' },
  { re: /\bKIT\b/, clave: 'kitMes' },
  { re: /\bPOLIGRAF/, clave: 'poligrafoMes' },
  { re: /\bVIATICO/, clave: 'viaticosMes', rubro: /RECLUT/ }, // los viáticos del equipo van en el rubro de personal
];

const esPersonal = (rubroN) => rubroN.startsWith('PERSONAL') || /\b(PLANILLA|SALARIOS?|SUELDOS?)\b/.test(rubroN);
// Nombre del total de personal. El equipo actual va siempre como "Planilla del equipo"; en PROPUESTA (Oscar, 2026-12-21:
// asistente nueva de RRHH) dice que es plaza nueva y qué incluye de verdad, según las filas que traigan monto.
// Nunca se copia el texto de la pestaña.
function etiquetaPersonal({ tipo, conceptos }) {
  if (tipo !== 'propuesta') return 'Planilla del equipo (salario base, variables, prestaciones y cuotas patronales)';
  const partes = [[/SALARIO/, 'salario base'], [/VARIABLE|BONO EXTRA/, 'variables'], [/AGUINALDO|BONO 14/, 'aguinaldo y Bono 14'],
    [/CUOTA|IGSS/, 'cuotas patronales'], [/VIATICO/, 'viáticos']].filter(([re]) => conceptos.some((c) => re.test(c))).map(([, t]) => t);
  const quien = conceptos.every((c) => /ASISTENTE/.test(c)) ? 'Asistente nueva de RRHH' : 'Personal nuevo de RRHH';
  return partes.length ? `${quien} (${partes.join(', ')})` : quien;
}
const redondear = (x) => (x == null ? null : Math.round(x * 100) / 100);

/**
 * @param hoja resultado de detectar(wb, REQ_PRESUPUESTO): { nombre, filas, headers }
 * @returns { json, avisos, modelo, supuestos } — json es null si no hay hoja o no queda ninguna fila con monto;
 *   modelo = gasto del mes por clave de GASTOS_MODELO, solo las que la pestaña traiga con monto (puede venir vacío).
 */
export function leerPresupuesto({ hoja, norm, colIdx }) {
  const avisos = [];
  const modelo = {};
  const supuestos = {};
  if (!hoja) return { json: null, avisos, modelo, supuestos };
  const h = hoja.headers;
  const c = {
    tipo: colIdx(h, 'TIPO'),
    rubro: colIdx(h, 'RUBRO'),
    concepto: colIdx(h, 'CONCEPTO'),
    cargo: [colIdx(h, 'CARGO'), colIdx(h, 'PAGA'), colIdx(h, 'AREA')].find((i) => i >= 0) ?? -1,
    mensual: colIdx(h, 'MONTO', 'MENSUAL'),
    anual: [colIdx(h, 'MONTO', 'ANUAL'), colIdx(h, 'MONTO', 'UNICO')].find((i) => i >= 0) ?? -1,
  };
  if (c.mensual < 0 && c.anual < 0) c.anual = colIdx(h, 'MONTO');

  const lineas = [];
  const personal = new Map(); // `${tipo}|${cargo}` → { mensual, anual }
  let sinMonto = 0, sinTipo = 0, supuestoRaro = 0;
  let rubroActual = null;
  for (const f of hoja.filas) {
    const tipoN = norm(f[c.tipo]);
    const t = TIPOS.find((x) => x.re.test(tipoN));
    // el rubro puede venir solo en la primera fila de su grupo (celdas combinadas o en blanco debajo)
    const rubro = f[c.rubro] != null && String(f[c.rubro]).trim() ? String(f[c.rubro]).trim() : rubroActual;
    rubroActual = rubro;
    const concepto = f[c.concepto] != null ? String(f[c.concepto]).trim() : '';
    if (!concepto && !rubro) continue;
    if (/^(SUB)?TOTAL\b/.test(norm(concepto)) || /^(SUB)?TOTAL\b/.test(norm(rubro))) continue; // filas de total que arme RRHH
    if (!t) { sinTipo++; continue; }
    if (t.tipo === 'supuesto') {
      const crudo = [c.mensual, c.anual].filter((i) => i >= 0).map((i) => f[i]).find((x) => x != null && String(x).trim() !== '');
      if (crudo != null && !leerSupuesto(norm(concepto), crudo, supuestos)) supuestoRaro++;
      continue;
    }
    const m = c.mensual >= 0 ? monto(f[c.mensual]) : null;
    const a = c.anual >= 0 ? monto(f[c.anual]) : null;
    if (m == null && a == null) { sinMonto++; continue; }
    const cargo = c.cargo >= 0 ? cargoDe(f[c.cargo], norm) : 'RRHH';
    // inversión = pago único: manda la columna anual/única; si solo hay mensual, ese es el pago
    const mensual = t.tipo === 'inversion' ? null : (m ?? a / 12);
    const anual = t.tipo === 'inversion' ? (a ?? m) : (a ?? m * 12);
    if (t.tipo === 'fijo' && mensual != null && !esPersonal(norm(rubro))) {
      const g = GASTOS_MODELO.find((x) => x.re.test(norm(concepto)) && (!x.rubro || x.rubro.test(norm(rubro))));
      if (g) modelo[g.clave] = redondear((modelo[g.clave] ?? 0) + mensual);
    }
    if (esPersonal(norm(rubro))) {
      const k = `${t.tipo}|${cargo}`;
      const acc = personal.get(k) ?? { tipo: t.tipo, cargo, mensual: 0, anual: 0, n: 0, conceptos: [] };
      acc.mensual += mensual ?? 0; acc.anual += anual; acc.n++; acc.conceptos.push(norm(concepto));
      personal.set(k, acc);
      continue;
    }
    // "sueldo" es término vetado en la salida (anti-fugas de datos individuales); en un presupuesto es un rubro
    // Igual "correo" (p. ej. "Licencias (correo, almacenamiento…)"): es un servicio, no el correo de una persona.
    const limpio = (s) => s.replace(/\bsueldos\b/gi, 'salarios').replace(/\bsueldo\b/gi, 'salario')
      .replace(/\b(correos?|e-?mails?)( electr[oó]nicos?)?\b/gi, 'cuentas de trabajo');
    lineas.push({ tipo: t.tipo, rubro: limpio(rubro ?? 'Otros'), concepto: limpio(concepto || rubro), cargo, mensual: redondear(mensual), anual: redondear(anual) });
  }
  for (const p of personal.values()) {
    lineas.unshift({ tipo: p.tipo, rubro: 'Personal de RRHH', concepto: etiquetaPersonal(p),
      cargo: p.cargo, mensual: p.tipo === 'inversion' ? null : redondear(p.mensual), anual: redondear(p.anual), agrupado: true });
  }
  if (sinTipo) avisos.push({ tipo: 'aviso', n: sinTipo, mensaje: `${sinTipo} filas de la pestaña de presupuesto no dicen si son FIJO, PROPUESTA o INVERSION; no se publican.` });
  if (supuestoRaro) avisos.push({ tipo: 'aviso', n: supuestoRaro, mensaje: `${supuestoRaro} filas SUPUESTO de la pestaña de presupuesto no se reconocieron (el concepto debe hablar de crecimiento, tiendas nuevas o contrataciones, y el valor ser un número); no se usan.` });
  if (sinMonto) avisos.push({ tipo: 'info', n: sinMonto, mensaje: `${sinMonto} rubros de la pestaña de presupuesto todavía no tienen monto; no se publican hasta que lo tengan.` });
  if (!lineas.length) return { json: null, avisos, modelo, supuestos };
  return { json: { pestana: hoja.nombre, lineas }, avisos, modelo, supuestos };
}
