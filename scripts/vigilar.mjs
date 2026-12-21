// Vigilante del sheet (Oscar, 2026-12-21: "asegúrate que siempre se revise si hay algún dato nuevo").
// GitHub no respeta el horario "cada hora" de actualizar.yml: en la práctica corría unas 4 veces al día y con
// horas de retraso. Este script corre dentro de UNA corrida larga de GitHub Actions (vigilar-sheet.yml) y,
// cada CADA_MIN minutos, descarga el sheet, regenera los JSON y los compara con los que están publicados en
// el sitio. Si algo cambió, dispara actualizar.yml (que publica). Si nada cambió, no hace nada.
// Fuera del horario de trabajo de Guatemala (6:00–21:00) no revisa.
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const CADA_MIN = Number(process.env.CADA_MIN ?? 15);
const DURACION_MIN = Number(process.env.DURACION_MIN ?? 330); // GitHub corta los trabajos a las 6 h
const HORA_INI = 6, HORA_FIN = 21; // hora de Guatemala (UTC-6, sin horario de verano)
const repo = process.env.GITHUB_REPOSITORY ?? 'Oscarim79/dashboard-rrhh';
const [dueno, nombre] = repo.split('/');
const SITIO = `https://${dueno.toLowerCase()}.github.io/${nombre}/data/`;
const DATA = path.join(process.cwd(), 'public', 'data');

const horaGT = () => (new Date().getUTCHours() + 24 - 6) % 24;
const dormir = (min) => new Promise((r) => setTimeout(r, min * 60_000));
// para comparar se quita la fecha de generación (cambia en cada corrida aunque los datos sean iguales)
const sinFecha = (v) => (Array.isArray(v) ? v.map(sinFecha)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'generado').map(([k, x]) => [k, sinFecha(x)]))
    : v);
const firma = (json) => JSON.stringify(sinFecha(json));

async function publicado(archivo) {
  const r = await fetch(`${SITIO}${archivo}?v=${Date.now()}`, { cache: 'no-store' });
  return r.ok ? r.json() : null;
}

async function revisar() {
  const p = spawnSync('node', ['scripts/actualizar_datos.mjs'], { encoding: 'utf8', env: process.env });
  if (p.status !== 0) {
    console.log(`::warning title=No se pudo leer el sheet::${(p.stderr || p.stdout).trim().split('\n').slice(-3).join(' | ')}`);
    return null;
  }
  const distintos = [];
  for (const archivo of readdirSync(DATA).filter((f) => f.endsWith('.json'))) {
    const local = JSON.parse(readFileSync(path.join(DATA, archivo), 'utf8'));
    const enLinea = await publicado(archivo).catch(() => null);
    if (!enLinea || firma(local) !== firma(enLinea)) distintos.push(archivo);
  }
  return distintos;
}

const fin = Date.now() + DURACION_MIN * 60_000;
let ultimoDisparo = 0;
while (Date.now() < fin) {
  const h = horaGT();
  if (h >= HORA_INI && h < HORA_FIN) {
    const distintos = await revisar();
    const stamp = new Date().toISOString().slice(11, 16);
    if (distintos?.length) {
      // tras disparar se espera a que la publicación termine (~2 min) antes de volver a comparar
      if (Date.now() - ultimoDisparo < 10 * 60_000) {
        console.log(`${stamp} UTC · cambios en ${distintos.join(', ')}, pero la publicación anterior aún no termina`);
      } else {
        console.log(`${stamp} UTC · datos nuevos en ${distintos.join(', ')} → se publica`);
        // SIN_PUBLICAR=1: prueba local, solo dice qué haría
        const g = process.env.SIN_PUBLICAR ? { status: 0 } : spawnSync('gh', ['workflow', 'run', 'actualizar.yml', '--repo', repo], { encoding: 'utf8' });
        if (g.status !== 0) console.log(`::warning title=No se pudo publicar::${(g.stderr || g.stdout).trim()}`);
        else ultimoDisparo = Date.now();
      }
    } else if (distintos) {
      console.log(`${stamp} UTC · sin cambios`);
    }
  } else {
    console.log('Fuera del horario de trabajo (6:00–21:00 Guatemala): no se revisa.');
    break;
  }
  if (Date.now() + CADA_MIN * 60_000 >= fin) break;
  await dormir(CADA_MIN);
}
console.log('Fin de la vigilancia de esta corrida.');
