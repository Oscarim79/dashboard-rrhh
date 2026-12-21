// Modelo de costo de rotación por tipo de tienda.
// Replica el Excel de referencia de Oscar (versión sin Telo, con Pauta en Redes,
// canal Internet vigente en ambos escenarios) más el tiempo del jefe de RRHH
// (acuerdo Oscar 2026-09-01: Q8,000 al 100% en reclutar, repartido entre las
// contrataciones del mes).
// Calibración de salarios (Oscar, 2026-09-08): el vendedor nuevo gana Q4,500 durante
// la curva; el vendedor promedio que sale (base de la indemnización) Q6,500; jefe de
// tienda Q8,000; coordinadora de RRHH (comodín que cubre plazas) Q4,500.
// Valores de control con ventas del modelo original (A=275000, B=160000):
//   renuncia A Q71,294 · renuncia B Q54,044 · despido A Q75,794 · despido B Q58,544
// `scripts/validar_modelo.mjs` además verifica los controles del Excel (2026-09-01)
// pasando los salarios de entonces. El Excel usa 4.33 semanas/mes (no 4.3333).

export const SEMANAS_MES = 4.33;

export const PARAMS_DEFECTO = {
  salarioNuevo: 4500,      // lo que gana el vendedor nuevo en sus primeros meses (curva)
  salarioVendedor: 6500,   // salario promedio del vendedor que sale (base de la indemnización)
  salarioJefe: 8000,
  salarioCoord: 4500,
  salarioJefeRRHH: 8000,
  pctJefeRRHH: 1,
  diasVacante: 30,
  factorImpacto: 0.15,
  mesesCurva: 3,
  prodCurva: 0.5,
  semanasJefe: 8,
  pctJefe: 0.6,
  semanasCoord: 8,
  pctCoord: 0.8,
  probCoord: 0.5,
  overtime: 1500,
  retrabajo: 500,
  // Gastos fijos de reclutamiento y contratación (Oscar, 2026-09-08: no se mueven en el Simulador)
  kit: 450,
  poligrafo: 3000,
  viaticos: 1500,
  pautaRedesMes: 5000,
  volanteoBimestre: 5000,
  radioBimestre: 2000,
  internetMes: 5000,
  contratacionesMes: 10,    // respaldo: en el sitio manda el promedio real de altas de 12 meses (meta.json → modeloCosto)
  isRenuncia: 2000,
  mesesServicio: 12,       // antigüedad del despedido, en meses (la indemnización es proporcional)
};

// Gastos de reclutamiento desde la pestaña PRESUPUESTO RRHH del sheet (Oscar, 2026-12-21). El pipeline publica en
// meta.json → modeloCosto el gasto DEL MES de cada uno (lo que dice la pestaña) y cada página lo aplica al cargar:
// pauta e internet tal cual; volanteo y radio ×2 (el modelo los pide por bimestre); kit, polígrafo y viáticos
// ÷ contrataciones del mes (el modelo los cobra por contratado; el polígrafo es para todos desde 2026-12-21).
// Los valores de PARAMS_DEFECTO quedan de respaldo si la pestaña no trae el dato (y de ancla del validador).
// contratacionesMes va primero: es el promedio real de altas de 12 meses (pestaña ALTAS) y el divisor de lo demás.
const GASTOS_DEL_SHEET = {
  contratacionesMes: ['contratacionesMes', (x) => x],
  pautaMes: ['pautaRedesMes', (x) => x],
  volanteoMes: ['volanteoBimestre', (x) => x * 2],
  radioMes: ['radioBimestre', (x) => x * 2],
  internetMes: ['internetMes', (x) => x],
  kitMes: ['kit', (x, p) => x / p.contratacionesMes],
  poligrafoMes: ['poligrafo', (x, p) => x / p.contratacionesMes],
  viaticosMes: ['viaticos', (x, p) => x / p.contratacionesMes],
};
export function aplicarGastosDelSheet(meta, p = PARAMS_DEFECTO) {
  const g = meta?.modeloCosto;
  if (!g) return;
  for (const [k, [param, conv]] of Object.entries(GASTOS_DEL_SHEET)) {
    if (typeof g[k] === 'number' && Number.isFinite(g[k]) && (k === 'contratacionesMes' ? g[k] > 0 : g[k] >= 0)) p[param] = Math.round(conv(g[k], p) * 100) / 100;
  }
}

// Explicación de dónde salen los gastos de reclutamiento del modelo (Oscar, 2026-12-21: "que todo quede súper claro").
// Una sola fuente para Resumen, Mapa, Simulador y Propuesta. mc = meta.json → modeloCosto. Devuelve HTML (solo cifras y
// nombres de marca: el pipeline no publica texto libre del sheet). largo = true añade el desglose y el costo por contratado.
const MESES_CORTOS = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'];
const mesCorto = (ym) => `${MESES_CORTOS[+ym.slice(5, 7) - 1]} ${ym.slice(0, 4)}`;
const fmtN = (n) => new Intl.NumberFormat('es-GT', { maximumFractionDigits: 1 }).format(n);
export function explicarReclutamiento(mc, { largo = false, p = PARAMS_DEFECTO } = {}) {
  if (!mc) return '';
  const per = mc.contratacionesPeriodo;
  const real = mc.contratacionesReal != null && per
    ? `${fmtN(mc.contratacionesReal)} al mes (${fmtN(per.altas)} contrataciones reales de ${mesCorto(per.desde)} a ${mesCorto(per.hasta)}, registro de altas de RRHH)`
    : null;
  const tiendas = mc.tiendasNuevas?.length
    ? (() => {
      const n = mc.tiendasNuevas.reduce((t, x) => t + x.n, 0);
      const det = mc.tiendasNuevas.map((x) => `${fmtN(x.n)} ${x.marca}`).join(' y ');
      return `${fmtN(n)} ${n === 1 ? 'tienda nueva' : 'tiendas nuevas'}${mc.tiendasNuevas.length > 1 || mc.tiendasNuevas[0].marca !== 'otras' ? ` (${det})` : ''}`;
    })()
    : null;
  const supuesto = mc.crecimientoPct != null || tiendas
    ? `un <b>crecimiento de ${mc.crecimientoPct != null ? `${fmtN(mc.crecimientoPct)}%` : 'la empresa'}${tiendas ? ` con ${tiendas}` : ''}</b>`
    : null;
  let txt;
  if (mc.contratacionesFuente === 'presupuesto') {
    const anual = (mc.contratacionesApertura ?? 0) + (mc.contratacionesReposicion ?? 0);
    const hayDesglose = mc.contratacionesApertura != null || mc.contratacionesReposicion != null;
    let porQue = '';
    if (real && hayDesglose) {
      const extraMes = anual / 12;
      const partes = [mc.contratacionesApertura != null ? `≈${fmtN(mc.contratacionesApertura)} para abrirlas` : '',
        mc.contratacionesReposicion != null ? `≈${fmtN(mc.contratacionesReposicion)} para reponer a quienes se vayan de ellas` : ''].filter(Boolean).join(' y ');
      const suma = mc.contratacionesReal + extraMes;
      porQue = `: el promedio real fue ${real}, y ${tiendas ? 'las tiendas nuevas' : 'el crecimiento'} ${tiendas ? 'suman' : 'suma'} ≈${fmtN(anual)} contrataciones en el año (${partes}), unas ${fmtN(extraMes)} más al mes` +
        (Math.abs(suma - mc.contratacionesMes) >= 0.05 ? `; ${fmtN(mc.contratacionesReal)} + ${fmtN(extraMes)} = ${fmtN(suma)}, redondeado a ${fmtN(mc.contratacionesMes)}.` : '.');
    } else if (real) {
      const extra = mc.contratacionesMes - mc.contratacionesReal;
      porQue = `: el promedio real fue ${real}${extra > 0 ? `, más unas ${fmtN(extra)} al mes por ${tiendas ? 'las tiendas nuevas' : 'el crecimiento'}` : ''}.`;
    } else porQue = '.';
    txt = `Los gastos de reclutamiento son los del presupuesto de RRHH${supuesto ? `, que supone ${supuesto}` : ''}. ` +
      `Para que el presupuesto tenga sentido, todo lo que depende de cuánta gente se contrata se calculó para <b>${fmtN(mc.contratacionesMes)} contrataciones al mes</b>${porQue}`;
  } else if (real) {
    txt = `Los gastos de reclutamiento son los del presupuesto de RRHH, repartidos entre <b>${real.replace(' al mes', ' contrataciones al mes')}</b>.${supuesto ? ` El presupuesto supone ${supuesto}.` : ''}`;
  } else return '';
  if (largo) {
    const c = fmtN(p.contratacionesMes);
    txt += ` Por eso cada contratado cuesta <b>polígrafo ${fmtQ(p.poligrafo)}</b> (lo pasan todos), <b>kit ${fmtQ(p.kit)}</b> y <b>viáticos ${fmtQ(p.viaticos)}</b> (gasto del mes ÷ ${c}); la publicidad y el tiempo del jefe de RRHH también se reparten entre ${c}.`;
  }
  return txt;
}

// Venta mensual representativa por tipo (punto medio de los rangos de Oscar,
// confirmado 2026-08-31): AA >1M · A 500k-1M · B 300-500k · C <300k. Editables en el Simulador.
export const VENTAS_TIPO = { AA: 1200000, A: 750000, B: 400000, C: 200000 };

export const ORDEN_TIPOS = ['AA', 'A', 'B', 'C'];

// Costo de una salida (una persona que se va y hay que reemplazar).
// ventas: venta mensual de la tienda · escenario: 'renuncia' | 'despido'
export function costoSalida(ventas, escenario, p = PARAMS_DEFECTO) {
  const iv = ventas * p.factorImpacto * (p.diasVacante / 30);
  const cp = p.salarioNuevo * p.mesesCurva * (1 - p.prodCurva);
  // Cobertura interna: mientras la plaza está vacía, el trabajo del vendedor lo tapan
  // dos personas que ya tienen sueldo. El jefe de tienda siempre (parte de su jornada);
  // la coordinadora de RRHH es el comodín que se manda a la tienda cuando se puede, por
  // eso su costo se multiplica por la fracción de vacantes en que sí va (probCoord).
  const jefe = (p.salarioJefe / SEMANAS_MES) * p.semanasJefe * p.pctJefe;
  const coord = (p.salarioCoord / SEMANAS_MES) * p.semanasCoord * p.pctCoord * p.probCoord;
  const atraccion =
    p.pautaRedesMes / p.contratacionesMes +
    p.volanteoBimestre / 2 / p.contratacionesMes +
    p.radioBimestre / 2 / p.contratacionesMes +
    p.internetMes / p.contratacionesMes;
  // El jefe de RRHH entrevista para TODAS las vacantes: su mes se reparte
  // entre las contrataciones del mes (como la publicidad), no por vacante.
  const rrhh = (p.salarioJefeRRHH * p.pctJefeRRHH) / p.contratacionesMes;
  // Despido: un salario por año de servicio, proporcional a los meses.
  const salida = escenario === 'despido' ? p.salarioVendedor * (p.mesesServicio / 12) : p.isRenuncia;

  const total = iv + cp + jefe + coord + p.overtime + p.retrabajo +
    p.kit + p.poligrafo + p.viaticos + atraccion + rrhh + salida;

  return {
    iv, cp, jefe, coord, atraccion, rrhh, salida, total,
    // Barra de composición del Resumen: 4 bloques que suman el total
    composicion: {
      productividad: iv + cp,                                              // ventas perdidas + curva
      cobertura: jefe + coord + p.overtime + p.retrabajo,                  // el equipo tapa el hueco
      reclutamiento: p.kit + p.poligrafo + p.viaticos + atraccion + rrhh,  // atraer y contratar
      salida,                                                              // finiquito / indemnización
    },
  };
}

// Costo ponderado por la mezcla renuncia/despido (fracciones que suman 1 sobre
// las salidas que sí cuestan; "otros" no entra al costo de rotación).
export function costoMezcla(ventas, pctRenuncia, pctDespido, p = PARAMS_DEFECTO) {
  const r = costoSalida(ventas, 'renuncia', p);
  const d = costoSalida(ventas, 'despido', p);
  return r.total * pctRenuncia + d.total * pctDespido;
}

export const fmtQ = (n) =>
  'Q' + new Intl.NumberFormat('es-GT', { maximumFractionDigits: 0 }).format(Math.round(n));

export const fmtPct = (x, dec = 1) =>
  new Intl.NumberFormat('es-GT', { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(x * 100) + '%';
