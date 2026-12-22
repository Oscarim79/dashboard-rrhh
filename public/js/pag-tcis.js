// Página TCIs: metas del trimestre de RRHH con avance mensual (Oscar, 2026-12-22). Definiciones y cálculo en tcis-datos.js;
// valores de cada mes en data/tcis.json (pipeline).
import { cargarDatos, pintarPie, marcarNavActiva, MES_LARGO } from './comun.js';
import { TRIMESTRE, CARGOS, REFERENCIA, calcularTCIs, mesesCerrados, mediana } from './tcis-datos.js';

marcarNavActiva();
const [{ meta }, datos] = await Promise.all([cargarDatos(), fetch('data/tcis.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : { valores: {} }))]);

// hoy en Guatemala (AAAA-MM-DD)
const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' });
const pct = (x) => Math.round(x * 100) + '%';
const num = (x) => x.toLocaleString('es-GT', { maximumFractionDigits: 1 });
const mes = (ym) => { const n = MES_LARGO[+ym.slice(5) - 1]; return n[0].toUpperCase() + n.slice(1); };
const sem = (s) => `<span class="sem ${s.clave}">${s.eti}</span>`;
const barra = (avance, ideal, s) => `<div class="riel ${s.clave}" role="img" aria-label="Avance ${pct(avance)}, ideal ${pct(ideal)}"><div style="width:${avance * 100}%"></div>${ideal > 0 ? `<i style="left:calc(${ideal * 100}% - 2px)"></i>` : ''}</div>`;

// lunes a viernes entre dos fechas, inclusive (como DIAS TRABAJABLES de la pestaña de Oscar)
function habiles(desde, hasta) {
  let n = 0;
  for (const d = new Date(desde + 'T00:00Z'); d <= new Date(hasta + 'T00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) if (d.getUTCDay() % 6) n++;
  return n;
}

const CLAVE = 'dashboard-rrhh:tcis-equipo';
let escenario = 'actual'; // la realidad de hoy; cambiar a 'propuesta' cuando se apruebe
try { if (localStorage.getItem(CLAVE) === 'propuesta') escenario = 'propuesta'; } catch { /* sin almacenamiento */ }

function celdaMes(m, ym) {
  const v = m.valores[ym], cerrado = mesesCerrados(hoy).includes(ym), empezado = hoy.slice(0, 7) >= ym;
  if (m.tipo === 'mediana') {
    if (!empezado) return '<b>—</b>';
    const x = mediana(v ?? []);
    return x == null ? '<br>Sin plazas cerradas' : `<b>${num(x)}</b>${cerrado ? '' : 'va el mes'}`;
  }
  if (v == null) return cerrado && m.fuente === 'mano' ? '<span class="falta">Falta anotar</span>' : '<b>—</b>';
  return `<b>${num(v)}${m.unidad === '%' ? '%' : ''}</b>${cerrado ? '' : 'va el mes'}`;
}

function pintarMedida(m, pausa) {
  const total = m.valor == null ? '—' : num(m.valor) + (m.unidad === '%' ? '%' : '');
  return `<div class="medida">
    <div class="medida-tit">${m.texto}</div>
    <div class="medida-meta">Meta: <b>${m.metaTxt}</b> · Punto de partida: ${m.base}</div>
    ${pausa ? '' : `<div class="meses">${TRIMESTRE.meses.map((ym) => `<div>${mes(ym)}${celdaMes(m, ym)}</div>`).join('')}<div>Trimestre<b>${total}</b></div></div>`}
  </div>`;
}

function pintar() {
  const r = calcularTCIs(datos.valores, hoy, escenario);
  const dias = habiles(TRIMESTRE.desde, TRIMESTRE.hasta);
  const van = hoy < TRIMESTRE.desde ? 0 : habiles(TRIMESTRE.desde, hoy > TRIMESTRE.hasta ? TRIMESTRE.hasta : hoy);
  const estado = hoy < TRIMESTRE.desde ? 'empieza el 1 de enero' : hoy > TRIMESTRE.hasta ? 'trimestre terminado' : `van ${van}, quedan ${dias - van}`;
  document.getElementById('kpis').innerHTML = `
    <div class="kpi"><div class="kpi-valor">${pct(r.avance)}</div><div class="kpi-eti">avance total de las TCIs</div><div class="kpi-nota">${sem(r.semaforo)}</div></div>
    <div class="kpi"><div class="kpi-valor">${pct(r.ideal)}</div><div class="kpi-eti">avance ideal</div><div class="kpi-nota">según los meses ya cerrados</div></div>
    <div class="kpi"><div class="kpi-valor">${dias}</div><div class="kpi-eti">días trabajables del trimestre</div><div class="kpi-nota">${estado}</div></div>`;

  document.querySelectorAll('#escenario button').forEach((b) => {
    const on = b.dataset.esc === escenario;
    b.classList.toggle('primario', on); b.setAttribute('aria-pressed', on);
  });
  document.getElementById('esc-nota').textContent = escenario === 'propuesta'
    ? 'La propuesta está pendiente de aprobación. Así quedaría el reparto con cuatro personas en RRHH.'
    : 'Así está el equipo hoy. Las llamadas de seguimiento y SSO quedan en pausa y no cuentan en el avance; la inducción la cubre la asistente.';
  document.getElementById('por-cargo').innerHTML = `<table><thead><tr><th>Responsable</th><th>Metas</th><th class="n">Avance</th></tr></thead><tbody>${
    r.porCargo.map((c) => `<tr><td><b>${CARGOS[c.cargo]}</b></td><td>${c.tcis.map((n) => `${n}. ${r.tcis.find((t) => t.n === n).titulo}`).join('<br>')}</td><td class="n">${c.pausa ? '' : `<b>${pct(c.avance)}</b><br>`}${sem(c.semaforo)}</td></tr>`).join('')}</tbody></table>`;

  document.getElementById('tcis').innerHTML = r.tcis.map((t) => `<article class="tarjeta tci">
    <div class="tci-cab"><div><h3>${t.n}. ${t.titulo}</h3><div class="tci-cargo">${CARGOS[t.cargo]}</div></div>
      <div class="tci-pct">${t.pausa ? '' : `<b>${pct(t.avance)}</b>`}${sem(t.semaforo)}</div></div>
    <p class="tci-porque">${t.porque}</p>
    ${t.pausa ? `<div class="espera-nota"><b>En pausa:</b> ${t.pausa}</div>` : barra(t.avance, r.ideal, t.semaforo)}
    ${t.medidas.map((m) => pintarMedida(m, t.pausa)).join('')}
    ${t.espera ? `<div class="espera-nota"><b>En espera:</b> ${t.espera}</div>` : ''}
    <details><summary>Qué hay que hacer</summary><ul>${t.acciones.map((a) => `<li>${a}</li>`).join('')}</ul></details>
  </article>`).join('');
}

// Bajas de la empresa: contexto, no entran en ningún avance
function pintarReferencia() {
  const cerrados = mesesCerrados(hoy);
  const fila = (x) => {
    const v = TRIMESTRE.meses.map((ym) => datos.valores?.[x.codigo]?.[ym] ?? null);
    const hay = cerrados.length ? cerrados.reduce((s, ym) => s + (datos.valores?.[x.codigo]?.[ym] ?? 0), 0) : null;
    return `<tr><td><b>${x.texto}</b></td>${v.map((n, i) => `<td class="n"><b>${n ?? '—'}</b><br><small>${x.antes[i]}</small></td>`).join('')}<td class="n"><b>${hay ?? '—'}</b><br><small>${x.antes.reduce((s, n) => s + n, 0)}</small></td></tr>`;
  };
  document.getElementById('referencia').innerHTML = `<table class="tabla-comp"><thead><tr><th></th>${TRIMESTRE.meses.map((ym) => `<th class="n">${mes(ym).slice(0, 3)}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>${REFERENCIA.map(fila).join('')}</tbody></table>`;
}
pintarReferencia();

document.querySelectorAll('#escenario button').forEach((b) => b.addEventListener('click', () => {
  escenario = b.dataset.esc;
  try { localStorage.setItem(CLAVE, escenario); } catch { /* sin almacenamiento */ }
  pintar();
}));
pintar();
pintarPie(meta);
