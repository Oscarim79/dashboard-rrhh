// TCIs de RRHH (Oscar, 2026-12-22): arma public/data/tcis.json con los valores de cada mes del trimestre, por código de medida.
//  - Automáticas: salidas antes de 90 días (1C) y bajas (R1, solo como referencia) del registro de SALIDAS; días por plaza (3A) del control de VACANTES.
//  - A mano: pestaña TCIs 2027 (CODIGO · TCI · RESPONSABLE · MEDIDA · META · ENERO · FEBRERO · MARZO · COMENTARIO), opcional.
// Privacidad: de la pestaña SOLO se leen CODIGO y los números de los tres meses; responsable, textos y comentarios no se leen.
// La pestaña PRUEBA TCIs (metas personales de Oscar) no se lee nunca: no tiene estas columnas.
import { TRIMESTRE, TCIS } from '../../public/js/tcis-datos.js';

export const REQ_TCIS = [['CODIGO'], ['TCI'], ['MEDIDA'], ['ENERO'], ['FEBRERO'], ['MARZO']];
const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];

// "90%", 0.9 (celda con formato %) o 90 → 90 en porcentajes; en conteos, el número tal cual. Texto → null.
export function valorTCI(crudo, esPct) {
  if (crudo == null || String(crudo).trim() === '') return null;
  const txt = String(crudo).trim().replace(',', '.');
  if (!/^\d+(\.\d+)?\s*%?$/.test(txt)) return null;
  const v = parseFloat(txt);
  if (!esPct) return txt.endsWith('%') ? null : v;
  const p = !txt.endsWith('%') && v <= 1 ? v * 100 : v;
  return p > 100 ? null : Math.round(p * 10) / 10;
}

export function armarTCIs({ hoja, salidas, vacantes, hoyISO, norm, colIdx }) {
  const avisos = [], valores = {};
  const medidas = new Map(TCIS.flatMap((t) => t.medidas).map((m) => [m.codigo, m]));
  const empezados = TRIMESTRE.meses.filter((ym) => ym <= hoyISO.slice(0, 7));
  valores['R1'] = {}; valores['3A'] = {}; valores['1C'] = {};
  for (const ym of empezados) {
    const delMes = salidas.filter((r) => r.ym === ym);
    valores['R1'][ym] = delMes.length;
    valores['1C'][ym] = delMes.filter((r) => r.diasLab != null && r.diasLab <= 90).length;
    valores['3A'][ym] = vacantes.filter((v) => v.estatus === 'CERRADA' && v.cierre?.slice(0, 7) === ym && v.dias != null && v.dias >= 0).map((v) => v.dias).sort((a, b) => a - b);
  }
  if (hoja) {
    const iCod = colIdx(hoja.headers, 'CODIGO');
    const cols = TRIMESTRE.meses.map((ym) => [ym, colIdx(hoja.headers, MESES[+ym.slice(5) - 1])]);
    let raros = 0;
    for (const f of hoja.filas) {
      const m = medidas.get(norm(f[iCod]));
      if (!m || m.fuente !== 'mano') continue;
      for (const [ym, i] of cols) {
        const crudo = f[i];
        if (crudo == null || String(crudo).trim() === '') continue;
        const v = valorTCI(crudo, m.unidad === '%');
        if (v == null) raros++; else (valores[m.codigo] ??= {})[ym] = v;
      }
    }
    if (raros) avisos.push({ tipo: 'aviso', n: raros, mensaje: `${raros} casillas de la pestaña de TCIs no son un número (o pasan de 100%); no se cuentan.` });
  } else {
    avisos.push({ tipo: 'info', mensaje: 'No hay pestaña TCIs 2027 (busqué columnas CODIGO, TCI, MEDIDA, ENERO, FEBRERO y MARZO); en la página TCIs las medidas a mano salen sin registrar.' });
  }
  return { valores, avisos, pestana: !!hoja };
}
