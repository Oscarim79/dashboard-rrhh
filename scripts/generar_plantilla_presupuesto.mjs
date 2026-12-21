// Genera la plantilla de la pestaña PRESUPUESTO RRHH y, con --prueba, un libro de prueba (sheet real + pestaña con montos ficticios).
import XLSX from 'xlsx';
import { readFileSync } from 'node:fs';

const [, , salida, prueba, sheetReal] = process.argv;
const H = ['TIPO', 'RUBRO', 'CONCEPTO', 'CARGO A', 'MONTO MENSUAL', 'MONTO ANUAL O UNICO', 'NOTA'];
const F = (r, c, cargo = 'RRHH', m = null, a = null, nota = '') => ['FIJO', r, c, cargo, m, a, nota];
const P = (r, c, cargo, m = null, a = null, nota = '') => ['PROPUESTA', r, c, cargo, m, a, nota];
const I = (r, c, cargo, a = null, nota = '') => ['INVERSION', r, c, cargo, null, a, nota];
// Supuestos del presupuesto (Oscar, 2026-12-21): no son gasto; el número va en MONTO MENSUAL. Ver scripts/lib/presupuesto.mjs.
const S = (c, v, nota) => ['SUPUESTO', 'Supuestos del presupuesto', c, '', v, null, nota];
const R = 'Presupuesto con 20 contrataciones al mes (ver SUPUESTOS arriba)';

const filas = [
  S('Crecimiento de ingresos esperado (%)', 20, 'Meta de crecimiento para el año del presupuesto. Todo el presupuesto se armó bajo este supuesto.'),
  S('Tiendas nuevas Americana', 9, 'Tiendas que abren en el año (parte del crecimiento).'),
  S('Tiendas nuevas Abi Q', 1, 'Tiendas que abren en el año (parte del crecimiento).'),
  S('Contrataciones para abrir las tiendas nuevas (en el año)', 32, 'Personal por tienda según el personal activo de hoy: ≈3.3 en Americana (2.4 asesores + 1 jefe) × 9 = 30, y ≈2.2 en Abi Q × 1 = 2.'),
  S('Reposición en las tiendas nuevas (en el año)', 12, 'Hoy se contrata ≈0.75 personas por puesto al año para reponer a quienes se van; las tiendas abren repartidas en el año (≈ medio año): 32 × 0.75 × 0.5 ≈ 12.'),
  S('Contrataciones al mes (presupuesto)', 20, 'Base de todo lo que depende de cuánta gente se contrata. 16.6 al mes reales (199 de dic. 2025 a nov. 2026, pestaña ALTAS) + (32 + 12) ÷ 12 = 3.7 → 20.3, redondeado a 20. El tablero divide entre este número el polígrafo, kit, viáticos, la publicidad y el tiempo del jefe de RRHH.'),
  F('Personal de RRHH', 'Salario base del jefe de RRHH', 'RRHH', null, null, 'Un renglón por puesto. En el sitio sale SOLO el total del rubro, nunca cada salario. Si la planilla la carga Finanzas, poner FINANZAS en CARGO A.'),
  F('Personal de RRHH', 'Salario base de la coordinadora de RRHH'),
  F('Personal de RRHH', 'Salario base de la asistente de RRHH'),
  F('Personal de RRHH', 'Variables del jefe de RRHH (bono extra)', 'RRHH', null, null, 'No afecta aguinaldo, Bono 14 ni indemnización. Si cambia cada mes, poner el promedio.'),
  F('Personal de RRHH', 'Variables de la coordinadora de RRHH (bono extra)'),
  F('Personal de RRHH', 'Variables de la asistente de RRHH (bono extra)'),
  F('Personal de RRHH', 'Bonificación incentivo', 'RRHH', null, null, 'Q250 al mes por persona'),
  F('Personal de RRHH', 'Aguinaldo y Bono 14', 'RRHH', null, null, 'Solo sobre el salario base: 2 salarios base al año por persona (÷ 12 si se pone mensual)'),
  F('Personal de RRHH', 'Vacaciones e indemnización (provisión)', 'RRHH', null, null, 'Solo sobre el salario base: indemnización ≈ 8.33%'),
  F('Personal de RRHH', 'Cuotas patronales IGSS, IRTRA e INTECAP', 'RRHH', null, null, '12.67%; confirmar con Finanzas si se calcula también sobre las variables'),
  F('Personal de RRHH', 'Viáticos, combustible y teléfono del equipo'),
  F('Reclutamiento y selección', 'Pauta en redes sociales', 'RRHH', 5000, null, 'Gasto fijo del mes. El tablero lo reparte entre las 20 contrataciones al mes del presupuesto (ver SUPUESTOS).'),
  F('Reclutamiento y selección', 'Volanteo', 'RRHH', 2500, null, 'Q5,000 cada dos meses. El tablero lo reparte entre las 20 contrataciones al mes del presupuesto (ver SUPUESTOS).'),
  F('Reclutamiento y selección', 'Radio', 'RRHH', 1000, null, 'Q2,000 cada dos meses. El tablero lo reparte entre las 20 contrataciones al mes del presupuesto (ver SUPUESTOS).'),
  F('Reclutamiento y selección', 'Internet', 'RRHH', 5000, null, 'Gasto fijo del mes. El tablero lo reparte entre las 20 contrataciones al mes del presupuesto (ver SUPUESTOS).'),
  F('Reclutamiento y selección', 'Portales de empleo'),
  F('Reclutamiento y selección', 'Pruebas psicométricas'),
  F('Reclutamiento y selección', 'Polígrafo', 'RRHH', 60000, null, `${R}: 20 × Q3,000 = Q60,000. Todos los contratados pasan polígrafo (desde dic. 2026). El tablero lo divide entre 20 → Q3,000 por contratado.`),
  F('Reclutamiento y selección', 'Exámenes médicos de ingreso'),
  F('Reclutamiento y selección', 'Kit de ingreso (uniforme, gafete)', 'RRHH', 9000, null, `${R}: 20 × Q450 = Q9,000. El tablero lo divide entre 20 → Q450 por contratado.`),
  F('Reclutamiento y selección', 'Viáticos de reclutamiento', 'RRHH', 30000, null, `${R}: 20 × Q1,500 = Q30,000. El tablero lo divide entre 20 → Q1,500 por contratado.`),
  F('Inducción y capacitación', 'Capacitaciones externas e INTECAP'),
  F('Inducción y capacitación', 'Materiales de capacitación'),
  F('Inducción y capacitación', 'Capacitaciones obligatorias (SSO, VIH)'),
  F('Salud y seguridad ocupacional', 'Botiquines, extintores y señalización'),
  F('Salud y seguridad ocupacional', 'Exámenes médicos ocupacionales'),
  F('Salud y seguridad ocupacional', 'Comité de SSO'),
  F('Bienestar y clima', 'Actividades (aniversario, fin de año, fechas especiales)'),
  F('Bienestar y clima', 'Reconocimientos al personal'),
  F('Salidas de personal', 'Indemnizaciones y finiquitos', '', null, null, 'Poner el área que lo paga (a veces es la del colaborador o Finanzas)'),
  F('Salidas de personal', 'Asesoría legal laboral'),
  F('Sistemas y herramientas', 'Sistema de planilla y expedientes'),
  F('Sistemas y herramientas', 'Licencias (correo, almacenamiento, formularios)'),
  F('Sistemas y herramientas', 'Equipo de cómputo y teléfonos'),
  F('Cumplimiento y trámites', 'Ministerio de Trabajo, IGSS e informe del empleador'),
  F('Imprevistos', 'Reserva para imprevistos', 'RRHH', null, null, 'Sugerido: 5% del total fijo'),
  P('Cobertura de plazas', '2 comodines: salario y prestaciones', 'COMERCIAL', 12600, null, '2 × Q4,500 × 1.4 (plazas extra)'),
  P('Cobertura de plazas', 'Viáticos de los 2 comodines', 'COMERCIAL', 2000, null, 'Q1,000 al mes cada uno'),
  P('Capacitación en tienda', 'Bono de los 5 capacitadores por región', 'COMERCIAL', 2500, null, 'Q500 al mes cada uno, sin prestaciones'),
  P('Capacitación en tienda', 'Traslado de los nuevos a su semana de capacitación', 'RRHH', 5362.5, null, 'Q75 al día × 6 días × 143 nuevos al año'),
  P('Inducción automatizada', 'TalentCards', 'RRHH', 1732.5, null, 'US$225 al mes a Q7.70. El tiempo de quien la opera ya está en la planilla.'),
  P('Métrica de cultura', 'Encuesta trimestral (formularios gratuitos)', 'RRHH', 0, null, 'Sin costo en efectivo'),
  P('Garantía de entrada por región', 'Diferencia de garantía por región (sugerencia)', 'COMERCIAL', null, null, 'Monto por definir con Gerencia'),
  I('Salud y seguridad ocupacional', 'Implementación del programa de SSO', 'RRHH', 202595, 'Pago único, presupuesto del documento de SSO'),
];

const ws = XLSX.utils.aoa_to_sheet([H, ...filas]);
ws['!cols'] = [{ wch: 11 }, { wch: 30 }, { wch: 52 }, { wch: 12 }, { wch: 15 }, { wch: 20 }, { wch: 60 }];
const libro = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(libro, ws, 'PRESUPUESTO RRHH');
XLSX.writeFile(libro, salida);
console.log('plantilla:', salida, filas.length, 'filas');

if (prueba) {
  // montos ficticios para el personal, para probar que se agrupen en un total
  const conMontos = filas.map((f) => (f[1] === 'Personal de RRHH' && /^(Salario|Variables)/.test(f[2]) ? [...f.slice(0, 4), 9999, null, f[6]] : f));
  conMontos.push(['FIJO', '', 'Licencias extra de sueldo', 'Finanzas', 100, null, '']);
  conMontos.push(['', 'Otros', 'fila sin tipo', 'RRHH', 50, null, '']);
  conMontos.push(['TOTAL', '', 'TOTAL', '', 99999, null, '']);
  const real = XLSX.read(readFileSync(sheetReal));
  XLSX.utils.book_append_sheet(real, XLSX.utils.aoa_to_sheet([H, ...conMontos]), 'PRESUPUESTO RRHH');
  XLSX.writeFile(real, prueba);
  console.log('libro de prueba:', prueba);
}
