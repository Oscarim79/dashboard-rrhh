// ═══════════════════════════════════════════════════════════════════════════
//  TCIs DE RRHH (Tareas Críticamente Importantes) — metas del trimestre y cálculo del avance
//  Oscar, 2026-12-22. Aquí se cambian metas, responsables y acciones. SOLO cargos, nunca nombres (sitio público).
//  Lo usan la página (pag-tcis.js) y el pipeline (scripts/lib/tcis.mjs).
//
//  Tipos de medida:
//   nivel   → cuánto se lleva en total al cierre del mes (banco de candidatos, tiendas con SSO, % de un plan)
//   pctMes  → porcentaje logrado CADA mes (llamadas, inducción)
//   tope    → máximo permitido en el trimestre; el ritmo es un tercio por mes (personas nuevas que salen antes de 90 días)
//   mediana → mediana del trimestre, menos es mejor (días para llenar una plaza)
//  fuente: 'auto' (sale del sheet de RRHH) o 'mano' (pestaña TCIs 2027, una vez al mes, por CÓDIGO)
// ═══════════════════════════════════════════════════════════════════════════
export const TRIMESTRE = { nombre: 'primer trimestre de 2027', desde: '2027-01-01', hasta: '2027-03-31', meses: ['2027-01', '2027-02', '2027-03'] };

export const CARGOS = {
  jefe: 'Jefe de RRHH',
  asistente: 'Asistente de RRHH',
  seguimiento: 'Asistente de seguimiento',
  nueva: 'Asistente nueva',
};

// `sin` = lo que cambia con el equipo actual (propuesta sin aprobar): otro responsable, otra meta, o `pausa` con el motivo
// (una TCI en pausa se muestra pero no cuenta en ningún promedio).
export const TCIS = [
  {
    n: 1, titulo: 'Mejores candidatos, y que se queden', cargo: 'jefe',
    porque: 'Escoger bien es lo primero para que la persona nueva se quede. Con candidatos ya entrevistados, una renuncia no empieza de cero. Y cuando se confirme una tienda nueva, ya hay con quién empezar.',
    medidas: [
      { codigo: '1A', texto: 'Candidatos entrevistados y aprobados, listos para una plaza', tipo: 'nivel', meta: 15, unidad: '', metaTxt: '15 (3 por cada una de las 5 regiones)', base: 'Sin medición todavía', fuente: 'mano' },
      { codigo: '1B', texto: 'Plan de apertura listo para usar', tipo: 'nivel', meta: 100, unidad: '%', metaTxt: '100%', base: 'Sin medición todavía', fuente: 'mano' },
      { codigo: '1C', texto: 'Personas nuevas que salieron antes de 90 días', tipo: 'tope', meta: 12, unidad: '', metaTxt: 'máximo 12 en el trimestre', base: '15 de enero a marzo de 2026', fuente: 'auto' },
    ],
    acciones: ['Buscar y entrevistar candidatos aunque no haya plaza abierta en la región.', 'Revisar cada mes quién sigue disponible y reponer a los que ya no.', 'Dejar escrito el plan de apertura: cuánta gente lleva una tienda, qué pasos siguen y cuántos días toma cada uno.', 'Revisar cada salida antes de 90 días: qué se vio en la entrevista, cómo fue su inducción y qué cambiar en la siguiente contratación.'],
    espera: 'Contratar para las tiendas nuevas queda en espera: empieza cuando Gerencia confirme fecha y lugar de cada una. No cuenta en el avance.',
  },
  {
    n: 2, titulo: 'Saber por qué se van y avisar a tiempo', cargo: 'jefe',
    porque: 'RRHH no decide quién renuncia ni a quién se despide. Lo que sí le toca es averiguar la causa, avisar pronto y sentar a Comercial a resolverla.',
    medidas: [
      { codigo: '2A', texto: 'Renuncias con entrevista de salida hecha', tipo: 'pctMes', meta: 90, unidad: '%', metaTxt: '90% cada mes', base: 'Sin medición todavía', fuente: 'mano' },
      { codigo: '2B', texto: 'Reportes de rotación entregados a Gerencia y Comercial en los primeros 5 días hábiles del mes', tipo: 'nivel', meta: 3, unidad: '', metaTxt: '3, uno por mes', base: 'Sin medición todavía', fuente: 'mano' },
      { codigo: '2C', texto: 'Tiendas en alerta revisadas con Comercial', tipo: 'pctMes', meta: 100, unidad: '%', metaTxt: '100% cada mes', base: 'Sin medición todavía', fuente: 'mano' },
    ],
    acciones: ['Hacer la entrevista de salida antes del último día y anotar el motivo.', 'Entregar el reporte con tienda, motivo y supervisor de cada grupo de bajas.', 'Tienda en alerta: tres salidas o más en seis meses. Revisarla con el supervisor y dejar escrito qué se hará, quién y para cuándo.'],
  },
  {
    n: 3, titulo: 'Plazas llenas rápido y nuevos en regla', cargo: 'asistente',
    porque: 'Cada día con la plaza vacía es venta que se pierde. Y quien entra debe tener su contrato y su acceso a la capacitación desde el inicio.',
    medidas: [
      { codigo: '3A', texto: 'Días para llenar una plaza (mediana)', tipo: 'mediana', meta: 15, unidad: ' días', metaTxt: '15 días o menos', base: '18 días en 2026; 24 de julio a diciembre', fuente: 'auto' },
      { codigo: '3B', texto: 'Personas nuevas con su contrato al día', tipo: 'pctMes', meta: 100, unidad: '%', metaTxt: '100% cada mes', base: 'Sin medición todavía', fuente: 'mano' },
      { codigo: '3C', texto: 'Personas nuevas con usuario de TalentCards asignado', tipo: 'pctMes', meta: 100, unidad: '%', metaTxt: '100% cada mes', base: 'Sin medición todavía', fuente: 'mano' },
    ],
    acciones: ['Filtrar los CV de cada plaza en los primeros 5 días hábiles.', 'Programar entrevista y polígrafo en la misma semana.', 'Anotar siempre la fecha de solicitud y la de cierre: sin ellas la plaza no cuenta.', 'Preparar y firmar el contrato de cada persona nueva, y revisar al cierre del mes que no falte ninguno.', 'Crear el usuario de TalentCards de cada persona nueva cuando entra.'],
  },
  {
    n: 4, titulo: 'Acompañar al nuevo y tener SSO al día', cargo: 'seguimiento',
    porque: 'Una llamada a tiempo permite resolver un problema antes de que la persona decida irse. Y las tiendas deben cumplir lo que exige el IGSS.',
    medidas: [
      { codigo: '4A', texto: 'Llamadas de seguimiento hechas a tiempo (15 días, un mes y tres meses)', tipo: 'pctMes', meta: 90, unidad: '%', metaTxt: '90% cada mes', base: '24 nuevos con seguimiento registrado en 2026', fuente: 'mano' },
      { codigo: '4B', texto: 'Tiendas con SSO al día', tipo: 'nivel', meta: 16, unidad: '', metaTxt: '16 de las 49', base: 'Sin medición todavía', fuente: 'mano' },
    ],
    acciones: ['Registrar a cada nuevo en el control de integración el día que entra.', 'Hacer las tres llamadas y anotarlas el mismo día.', 'Avisar al supervisor y al jefe de RRHH cuando un nuevo dé señales de irse.', 'Visitar entre 5 y 6 tiendas al mes para dejar completo su SSO y guardar el comprobante.'],
    sin: { pausa: 'Empieza cuando la persona encargada regrese al departamento. Mientras tanto no cuenta en el avance.' },
  },
  {
    n: 5, titulo: 'Nadie empieza sin inducción', cargo: 'nueva',
    porque: 'Todos reciben lo mismo al entrar, sin depender de quién esté disponible ese día.',
    medidas: [
      { codigo: '5A', texto: 'Personas nuevas con la inducción completa', tipo: 'pctMes', meta: 100, unidad: '%', metaTxt: '100% cada mes', base: 'Sin medición todavía', fuente: 'mano' },
    ],
    acciones: ['Verificar que cada nuevo termine la inducción antes de quedarse en su tienda.', 'Guardar la constancia de cada persona.'],
    sin: { cargo: 'asistente' },
  },
];

// Bajas de la empresa: SOLO contexto, nunca califican a RRHH (Oscar, 2026-12-22: "nosotros no somos quienes despiden o
// renuncian"). Salen solas del registro de SALIDAS; `antes` = los mismos meses de 2026.
export const REFERENCIA = [
  { codigo: 'R1', texto: 'Bajas en toda la empresa', antes: [15, 19, 12] },
];

// TCIs según el escenario: 'propuesta' (4 personas) o 'actual' (sin la propuesta aprobada)
export function tcisDe(escenario) {
  if (escenario !== 'actual') return TCIS;
  return TCIS.map((t) => (!t.sin ? t : { ...t, cargo: t.sin.cargo ?? t.cargo, pausa: t.sin.pausa ?? null, medidas: t.medidas.map((m) => ({ ...m, ...(t.sin.metas?.[m.codigo] ?? {}) })) }));
}

const finDeMes = (ym) => { const [y, m] = ym.split('-').map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); };
export const mesesCerrados = (hoyISO) => TRIMESTRE.meses.filter((ym) => hoyISO > finDeMes(ym));

export function mediana(nums) {
  const a = [...nums].sort((x, y) => x - y), k = a.length >> 1;
  return !a.length ? null : a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2;
}

// Avance de una medida (0 a 1) y su valor del trimestre. `valores` = { 'YYYY-MM': número } y, en 'mediana',
// { 'YYYY-MM': [días de cada plaza] }. Las automáticas solo cuentan meses cerrados; las de a mano, lo que se haya anotado.
export function avanceMedida(m, valores = {}, hoyISO) {
  const cerrados = mesesCerrados(hoyISO);
  const total = TRIMESTRE.meses.length;
  const conDato = TRIMESTRE.meses.filter((ym) => valores[ym] != null);
  const faltan = m.fuente === 'mano' ? cerrados.filter((ym) => valores[ym] == null) : [];
  let valor = null, avance = 0;
  if (m.tipo === 'nivel') {
    valor = conDato.length ? valores[conDato.at(-1)] : null;
    avance = valor == null ? 0 : valor / m.meta;
  } else if (m.tipo === 'pctMes') {
    valor = conDato.length ? conDato.reduce((s, ym) => s + valores[ym], 0) / conDato.length : null;
    avance = conDato.reduce((s, ym) => s + Math.min(1, valores[ym] / m.meta), 0) / total;
  } else if (cerrados.length) {
    // tope y mediana: el tiempo avanza solo; cuánto se acredita depende de si se cumple el ritmo.
    // Ir mejor que el ritmo suma hasta 25% más, para que se note en el semáforo.
    const ritmo = m.tipo === 'tope' ? (m.meta * cerrados.length) / total : m.meta;
    if (m.tipo === 'tope') valor = cerrados.reduce((s, ym) => s + (valores[ym] ?? 0), 0);
    else valor = mediana(cerrados.flatMap((ym) => valores[ym] ?? []));
    const factor = valor == null ? 0 : valor <= 0 ? 1.25 : Math.min(1.25, ritmo / valor);
    avance = (cerrados.length / total) * factor;
  }
  return { valor, avance: Math.max(0, Math.min(1, avance)), faltan };
}

// Semáforo con el mismo rango de la pestaña de TCIs de Oscar: ideal ± 5 puntos.
export function semaforo(avance, ideal) {
  const d = Math.round((avance - ideal) * 1000) / 10;
  if (ideal === 0 && avance === 0) return { clave: 'espera', eti: 'Por empezar' };
  if (avance >= 0.9995 || d >= 5) return { clave: 'excelente', eti: 'Excelente' };
  if (d >= 0) return { clave: 'bien', eti: 'Bien' };
  if (d >= -5) return { clave: 'cuidado', eti: 'Cuidado' };
  return { clave: 'mal', eti: 'Mal' };
}

export function calcularTCIs(datos, hoyISO, escenario) {
  const ideal = mesesCerrados(hoyISO).length / TRIMESTRE.meses.length;
  const prom = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
  const PAUSA = { clave: 'espera', eti: 'En pausa' };
  const tcis = tcisDe(escenario).map((t) => {
    const medidas = t.medidas.map((m) => ({ ...m, valores: datos?.[m.codigo] ?? {}, ...avanceMedida(m, datos?.[m.codigo], hoyISO) }));
    const avance = prom(medidas.map((m) => m.avance));
    return { ...t, medidas, avance, semaforo: t.pausa ? PAUSA : semaforo(avance, ideal) };
  });
  const avance = prom(tcis.filter((t) => !t.pausa).map((t) => t.avance));
  const porCargo = Object.keys(CARGOS).map((c) => {
    const suyas = tcis.filter((t) => t.cargo === c);
    if (!suyas.length) return null;
    const activas = suyas.filter((t) => !t.pausa);
    const a = prom(activas.map((t) => t.avance));
    return { cargo: c, tcis: suyas.map((t) => t.n), avance: a, pausa: !activas.length, semaforo: activas.length ? semaforo(a, ideal) : PAUSA };
  }).filter(Boolean);
  return { ideal, avance, semaforo: semaforo(avance, ideal), tcis, porCargo };
}
