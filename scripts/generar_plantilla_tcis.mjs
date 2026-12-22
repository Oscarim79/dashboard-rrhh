// Genera plantillas/TCIs 2027.xlsx: la pestaña que RRHH llena una vez al mes (Oscar, 2026-12-22). Sale de public/js/tcis-datos.js.
// Uso: node scripts/generar_plantilla_tcis.mjs [salida.xlsx]
import XLSX from 'xlsx';
import { TCIS, CARGOS } from '../public/js/tcis-datos.js';

const salida = process.argv[2] ?? 'plantillas/TCIs 2027.xlsx';
const AYUDA = {
  '1A': 'Total de candidatos listos al cierre del mes (no solo los nuevos).',
  '1B': 'Qué tanto del plan está escrito al cierre del mes, de 0 a 100.',
  '3B': 'Nuevos del mes con contrato al día ÷ nuevos del mes, de 0 a 100.',
  '3C': 'Nuevos del mes con usuario de TalentCards ÷ nuevos del mes, de 0 a 100.',
  '2A': 'Renuncias con entrevista de salida ÷ renuncias del mes, de 0 a 100. Sin renuncias en el mes: 100.',
  '2B': 'Total de reportes entregados a tiempo en el trimestre (enero 1, febrero 2, marzo 3).',
  '2C': 'Tiendas en alerta revisadas con Comercial ÷ tiendas en alerta (3 o más salidas en 6 meses), de 0 a 100. Sin tiendas en alerta: 100.',
  '4A': 'Llamadas hechas a tiempo ÷ llamadas que tocaban en el mes, de 0 a 100.',
  '5A': 'Nuevos con inducción completa ÷ nuevos del mes, de 0 a 100.',
  '4B': 'Total de tiendas al día al cierre del mes (no solo las del mes).',
};
const filas = [['CODIGO', 'TCI', 'RESPONSABLE', 'MEDIDA', 'META', 'ENERO', 'FEBRERO', 'MARZO', 'COMENTARIO']];
for (const t of TCIS) for (const m of t.medidas) {
  const auto = m.fuente === 'auto' ? 'automático' : null;
  filas.push([m.codigo, `${t.n}. ${t.titulo}`, CARGOS[t.cargo], m.texto, m.metaTxt, auto, auto, auto, AYUDA[m.codigo] ?? 'Lo calcula el tablero; no se llena.']);
}
const ws = XLSX.utils.aoa_to_sheet(filas);
ws['!cols'] = [8, 38, 24, 58, 36, 12, 12, 12, 62].map((wch) => ({ wch }));
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, 'TCIs 2027');
XLSX.writeFile(wb, salida);
console.log(`${salida}: ${filas.length - 1} medidas`);
