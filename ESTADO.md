# Estado del proyecto — Dashboard RRHH

## ▶️ QUÉ SIGUE (al cierre del 2026-12-22)

1. **Al cerrar enero de 2027:** RRHH anota ENERO en la pestaña TCIs 2027; revisar que la página muestre el primer avance.
2. **Cuando regrese la asistente de seguimiento:** quitar la pausa de la meta 4 (`sin.pausa` en tcis-datos.js) y, en el
   control de integración, cambiar las llamadas de 20/40/60 días a 15 días, un mes y tres meses (lo decide Oscar).
3. **Cuando Gerencia apruebe la propuesta:** que la página TCIs abra en "Con la propuesta aprobada" (`escenario` en pag-tcis.js).
4. **Cuando haya fecha y lugar de las tiendas nuevas:** revisar la meta 1 y el SSO de la 4.
5. Presupuesto en el sheet (Oscar): cuotas patronales de la asistente nueva; opcional, el costo anual de mantenimiento de SSO.

## ✅ HECHO Y PUBLICADO 2026-12-22: página TCIs, metas de RRHH enero–marzo 2027 (Oscar)

- Página nueva `tcis.html` (última del menú): 5 metas, responsable, resultado de cada mes, avance contra el ideal y
  semáforo Mal/Cuidado/Bien/Excelente (ideal ± 5 puntos, como la pestaña PRUEBA TCIs).
- Metas: 1 banco de 15 candidatos (3 por región), plan de apertura y máximo 12 salidas antes de 90 días (jefe) · 2 entrevista de salida en 90% de las renuncias,
  reporte de rotación en los primeros 5 días hábiles y tiendas en alerta (3+ salidas en 6 meses) revisadas con Comercial (jefe) ·
  3 mediana de 15 días por plaza (18 en 2026, 24 de julio a diciembre), 100% de los nuevos con contrato al día y con usuario de
  TalentCards (asistente) · 4 llamadas a los 15 días, un mes y tres meses (90%) y SSO en 16 de 49 tiendas (asistente de
  seguimiento) · 5 inducción 100% (asistente nueva).
- **Las bajas de la empresa NO son meta (Oscar, 2026-12-22): RRHH no es quien renuncia ni quien despide.** Van al final de la
  página como contexto, comparadas con 2026. Nota resaltada al inicio (pedida por Oscar): RRHH no se mide por rotación; sí por
  la estabilidad de la persona nueva. Esa estabilidad SÍ es meta (decisión final de Oscar): máximo 12 salidas antes de 90
  días en el trimestre, medida 1C, a cargo del jefe.
- **La meta 4 está EN PAUSA** hasta que esa persona regrese al departamento: se muestra y no cuenta. La página abre en "Con el
  equipo actual"; la 5 la cubre la asistente. Cuando regrese: quitar `sin.pausa` en tcis-datos.js y ajustar la meta a los meses
  que queden del trimestre.
- Por confirmar: el control de integración del sheet tiene columnas de llamada a 20, 40 y 60 días; Oscar indicó 15 días, un
  mes y tres meses. No se cambió el sheet.
- **Tiendas nuevas (Oscar, 2026-12-22): sin fecha ni lugar no se puede contratar.** Quedan "en espera", no cuentan en el
  avance; se quitó la meta de 60 contrataciones. Cuando haya fechas, revisar la meta 1 y el SSO de la 4.
- Probado con una copia del sheet simulando ene–mar 2026 (con y sin la pestaña), en teléfono y escritorio, sin errores.
- Pestaña **TCIs 2027** creada por Claude en el sheet de Gestión (12 medidas, junto a CONTROL DE VACANTES); el pipeline la lee.
  RRHH anota ENERO, FEBRERO y MARZO al cierre de cada mes; no cambiar la columna CODIGO ni los encabezados. Las filas
  "automático" (1C y 3A) no se llenan. La página lo explica al final, en "Cómo se llena".

## ✅ HECHO Y PUBLICADO 2026-12-21: asistente nueva de RRHH en la propuesta (Oscar)

- Oscar agregó en PRESUPUESTO RRHH (TIPO PROPUESTA, rubro Personal de RRHH) una asistente más
  (total Q60,000 al año; el desglose del salario está solo en el sheet). Propuesta: Q289,356 → Q349,356 al año (RRHH Q144,156 ·
  Comercial Q205,200). RRHH con propuesta: Q1,823,357 al año.
- Página: `personasNuevasRRHH: 1` (propuesta-datos.js); con 4 personas = 1.4 por cada 100 hoy y 1.3 con las 10 tiendas
  (mínimo 1.5). Se cambiaron los textos que decían "sin plazas nuevas en RRHH".
- Pendiente de Oscar: faltan las cuotas patronales de esa plaza en el sheet (12.67% del salario base;
  sin eso el total queda algo corto), que sí están en la planilla del equipo actual.

## ✅ HECHO Y PUBLICADO 2026-12-21: alerta de RRHH en la Propuesta (Oscar)

- Recuadro rojo al inicio de propuesta.html (`#alerta-rrhh`) y en el punto 6 (`#alerta-rrhh-6`): con las 10 tiendas nuevas, RRHH pasa de 1.1 a 1.0 personas por cada 100
  colaboradores (mínimo del sector 1.5). Cálculo: 3 ÷ (276 al cierre de noviembre + 32 para abrir las tiendas).
- Se calcula solo en propuesta.js (bloque benchmark): plantilla del indicador de rotación + SUPUESTOS del presupuesto en
  meta.json. Se oculta si faltan los supuestos o si RRHH ya no queda bajo el mínimo, y en `?solo=capacitador`.

## ✅ HECHO Y PUBLICADO 2026-12-21: revisión del presupuesto lleno + SSO por tienda (Oscar)

- Oscar llenó la pestaña PRESUPUESTO RRHH; revisión de Claude: aguinaldo/Bono 14 estaba en MONTO MENSUAL (×12 de más),
  IGSS con un número que no cuadraba, TalentCards duplicada en FIJO y PROPUESTA. Oscar lo corrigió: fijo Q1,697,201,
  propuesta Q289,356 (TalentCards ya es gasto fijo, Q1,755/mes).
- **"correo" congelaba el sitio:** la fila "Licencias (correo, …)" disparaba el anti-fugas del presupuesto y el aviso
  citaba el texto, lo que abortaba el anti-fugas general (2 corridas fallidas). Arreglado (commit cff0196): el concepto se
  publica como "cuentas de trabajo" y el aviso ya no cita el texto.
- **SSO (Claude lo escribió en el sheet):** el monto de la asistente (Q202,595, sin desglose) es pago único para dejar
  las 49 tiendas actuales (44 Americana + 5 Abi Q) con lo que exige el IGSS → INVERSION "SSO de las 49 tiendas actuales".
  Nueva fila INVERSION "SSO de las 10 tiendas nuevas" = `=F33/49*10` ≈ Q41,346 (≈Q4,135 por tienda). Nueva fila FIJO
  "Mantenimiento anual de SSO" SIN monto (no se publica) hasta que la asistente dé el costo anual. Inversión total Q243,941.
- Pendiente de Oscar (opcional): costo anual de mantenimiento SSO; filas en Q0 (psicométricas, exámenes médicos) dejarlas
  vacías para que no salgan; capacitaciones de Zacapa están en el rubro "Bienestar y clima"; enlace del sheet a "Lector".

## ✅ HECHO Y PUBLICADO 2026-12-21: presupuesto con crecimiento de 20% y 10 tiendas nuevas

- Oscar: el presupuesto supone **crecimiento de 20% con 10 tiendas nuevas (9 Americana, 1 Abi Q)** y quiere que eso
  quede súper claro en el sheet y en el tablero, con cuántas contrataciones se usan y en base a qué.
- Cálculo acordado: **20 contrataciones al mes** = 16.6 reales (199 de dic. 2025 a nov. 2026, pestaña ALTAS) + tiendas
  nuevas ≈44 en el año (≈32 para abrirlas: 3.3 personas por tienda Americana × 9 + 2.2 en Abi Q; ≈12 de reposición:
  0.75 contrataciones por puesto al año × medio año) ÷ 12 = 3.7 → 20.3, redondeado a 20. Montos del mes: **polígrafo
  Q60,000 (todos), kit Q9,000, viáticos Q30,000** (= 20 × Q3,000 / Q450 / Q1,500).
- Tablero: filas TIPO **SUPUESTO** en la pestaña → el modelo divide entre las 20 contrataciones del presupuesto y las
  cuatro páginas muestran la misma explicación (Resumen, Mapa, Simulador, Propuesta con tarjeta "Supuestos de este
  presupuesto" y "Q por contratado × 20" en polígrafo/kit/viáticos). La Propuesta ya no dice "RRHH cuesta hoy" sino
  "El presupuesto fijo de RRHH es de…".
- Probado con una copia del sheet con esas filas (XLSX_LOCAL): las 4 páginas sin errores; con el sheet real (aún sin
  filas SUPUESTO) el tablero sigue con el promedio real 16.6. Validador: 8 controles cuadran.
- **Sheet cargado por Claude (2026-12-21, sesión de Oscar en el navegador):** filas 46–51 TIPO SUPUESTO (20%, 9, 1, 32,
  12, 20 con sus notas en NOTA) y filas 19/21/22 polígrafo/kit/viáticos = 60,000 / 9,000 / 30,000 con notas nuevas.
  `npm run actualizar` lo lee: contratacionesMes 20 (fuente 'presupuesto'), Q3,000 / Q450 / Q1,500 por contratado,
  anti-fugas limpio. Publicado (commit 115579e); verificado en vivo: meta.json con 20 / 'presupuesto' y la Propuesta
  muestra la tarjeta de supuestos y "Q3,000 por contratado × 20 al mes".
- **Seguridad (avisado a Oscar 2026-12-21):** el sheet de RRHH se puede editar con solo tener el enlace, sin cuenta.
  Recomendado: enlace en "Lector" y editores por correo. El pipeline solo descarga, no se rompe. Lo cambia Oscar.

## ✅ HECHO Y PUBLICADO 2026-12-21: contrataciones al mes = promedio real de altas, toda la empresa (Oscar)

- El modelo dividía la publicidad, el tiempo del jefe de RRHH y el gasto mensual de kit/polígrafo/viáticos entre
  **10 contrataciones fijas**. Ahora usa el **promedio real de altas de los últimos 12 meses de toda la empresa**
  (pestaña ALTAS; hoy 199 altas dic 2025–nov 2026 → **16.6 al mes**), recalculado en cada actualización. Oscar eligió
  toda la empresa (no solo Comercial, 11.9) porque la pauta sirve a todas las áreas. No se usa el control de VACANTES
  (8.4/mes): registra solo una parte de las plazas.
- Efecto hoy (con internet ya en Q1,500 en el sheet): publicidad por contratado Q1,000 → Q602 y jefe de RRHH Q800 →
  Q482, ≈ **Q716 menos por salida** en Resumen, Mapa y Simulador.
- Kit, polígrafo y viáticos de reclutamiento: en la pestaña va el **gasto real del mes** (ya no "× 10"); siguen vacíos.
- Probado: pipeline real, validador (8 controles cuadran; fija el 10) y Simulador/Mapa/Resumen sin errores.

## ✅ HECHO Y PUBLICADO 2026-12-21: el modelo de costo toma los gastos de reclutamiento de la pestaña PRESUPUESTO RRHH (Oscar)

- Oscar pidió que, al cambiar una cifra en el presupuesto, cambie también en el modelo de costo. Ahora **pauta,
  volanteo, radio, internet, kit de ingreso, polígrafo y viáticos de reclutamiento** se editan solo en la pestaña
  PRESUPUESTO RRHH (filas FIJO, monto del mes): en la siguiente actualización cambian el Simulador, el costo del Resumen
  y el del Mapa. Kit, polígrafo y viáticos se escriben como gasto del mes y el tablero los divide entre 10 contrataciones
  para tener el costo por contratado. Si una fila queda sin monto, se usa el valor de siempre.
- **No conectados a propósito:** salarios del jefe y la coordinadora de RRHH (privacidad: sueldos de personas
  identificables en un sitio público). Si cambian, se ajustan a mano en public/js/modelo.js.
- **Polígrafo para todos los contratados** (Oscar, 2026-12-21). El modelo ya lo cobraba en cada contratación (Q3,000),
  así que el costo no cambia; se actualizaron la nota de la plantilla y las etiquetas del Simulador.
- **PENDIENTE (Oscar):** en la pestaña del sheet, poner el gasto REAL del mes a Kit, Polígrafo y Viáticos de
  reclutamiento (referencia con 16.6 contrataciones: ≈ Q7,470 · Q49,800 · Q24,900), y cambiar la nota del polígrafo
  ("que lo requiera" → todos). Hoy están vacías y el modelo usa los valores del código.
- Probado: pipeline real (hoy la pestaña solo trae pauta, volanteo, radio e internet, con los mismos montos de siempre),
  la plantilla (los viáticos del equipo de RRHH no se confunden con los de reclutamiento) y en el navegador con
  polígrafo Q36,000/mes y kit Q5,000/mes a mano → Q3,600 y Q500 por contratado en Simulador y Mapa, sin errores.
  Validador: los 8 controles cuadran. Detalle técnico en CLAUDE.md ("Gastos de reclutamiento desde el sheet").

## 🟡 HECHO 2026-12-21 (falta que RRHH llene la pestaña): presupuesto de RRHH en la página Propuesta (Oscar)

- **Evaluación de costo e impacto de la propuesta** (documento privado, NO está en el sitio):
  https://claude.ai/artifact/3hP8kNNC3mJ9cSSzvDYnJa — costo Q297,015/año (Comercial Q205,200: 2 comodines extra +
  bono capacitadores sin prestaciones; RRHH Q91,815: traslado Q75/día, TalentCards US$225/mes, 17 h/mes de operación
  según 8.5 plazas cerradas/mes en 2026). Ahorro Q0.9–2.3 M/año, se paga con 4 salidas evitadas. Metas con
  referencias externas (BLS EE. UU. 46%, Sueldos.com Guatemala 22% operativo, Fountain, Yoobic).
- **Presupuesto en el sitio:** nueva pestaña opcional **PRESUPUESTO RRHH** del sheet (TIPO FIJO/PROPUESTA/INVERSION ·
  RUBRO · CONCEPTO · CARGO A · MONTO MENSUAL · MONTO ANUAL O UNICO · NOTA). `scripts/lib/presupuesto.mjs` →
  `public/data/presupuesto.json` → sección "Presupuesto de RRHH" al final de Propuesta (oculta mientras no haya montos).
  Plantilla: `node scripts/generar_plantilla_presupuesto.mjs "plantillas/PRESUPUESTO RRHH.xlsx"` (xlsx gitignoreado),
  se importa al sheet como pestaña nueva. **Ya está en el sheet real** (2026-12-21: 12 líneas con monto, 24 rubros vacíos).
- **PENDIENTE (Oscar):** importar la plantilla al sheet y llenar los montos; decidir si la planilla de RRHH la carga
  Finanzas (CARGO A = FINANZAS → se muestra aparte y no suma al presupuesto de RRHH).

## ✅ HECHO 2026-12-21: faltaba noviembre en Rotación y el sitio no se actualizaba cada hora (Oscar)

- **Causa de los datos faltantes:** en la pestaña INDICADOR ROTACION noviembre está escrito **"NOVIEMBRFE"** (2024, 2025
  y 2026) y el pipeline solo aceptaba meses exactos: esas filas se descartaban y el acumulado llegaba a octubre 2026.
  También se descartaban las filas "ENE-JUL" … "ENE-DIC" del área comercial de 2024 (acumulados de enero a ese mes).
  Ahora `mesDe` las lee (64 de 64 filas). El sitio muestra noviembre 2026 (Comercial 67.8%, total 58.4%) y Comercial
  2024 de julio a diciembre (cierre 98.3%).
- **PENDIENTE (RRHH, opcional):** corregir "NOVIEMBRFE" → "NOVIEMBRE" en la pestaña INDICADOR ROTACION. Ya no es
  necesario para el sitio, pero el log lo sigue avisando.
- Aviso nuevo en el pipeline: si una pestaña de rotación se queda atrás del último mes cerrado de SALIDAS, sale en el
  log, en meta.json y como advertencia amarilla en la corrida de GitHub Actions.
- **Frecuencia:** las corridas "cada hora" de actualizar.yml en realidad eran ~4 al día (12 en 3 días), algunas de
  madrugada. Nuevo vigilante `vigilar-sheet.yml` + `scripts/vigilar.mjs`: revisa el sheet cada 15 min de 6:00 a 21:00
  y publica solo si algo cambió. El horario viejo de actualizar.yml queda como respaldo.
- Revisadas las demás pestañas: la rotación mensual (DATA INDICADOR ROTACION), SALIDAS, ALTAS, vacantes e integración
  ya llegaban al día; ALTAS escribe los meses en inglés pero el pipeline usa su fecha, no el mes.

## ✅ HECHO Y PUBLICADO 2026-12-21: "Bajas vs. plazas cerradas por mes" en el Resumen (pedido de Oscar)

- Gráfica nueva en el Resumen, antes de "Hallazgos": por cada mes, dos columnas — **bajas del mes** (morado #8A5A9E,
  registro de SALIDAS, `salidas.json → porMes` con el alcance elegido) y **plazas cerradas en el mes** (verde, control
  de VACANTES con estatus CERRADA). Debajo de cada mes, la fila "días": la **mediana de días que tardaron en cerrarse**
  las plazas cerradas ese mes. Al tocar un mes sale el detalle (bajas, plazas cerradas, la más rápida y la más lenta).
  Abajo, una línea resumen del tramo que se ve.
- Mes de cierre: la fecha de cierre registrada; si falta, fecha de solicitud + "días transcurridos" registrados (así
  entran las plazas de 2025 que solo traen días). Las CERRADAS sin fecha ni días (75) no se pueden ubicar y no salen.
- Responde a General/Comercial, marca y período (`mesesDelPeriodo`: 12m = 13 meses, todo = últimos 18, mes suelto =
  12 meses con los anteriores en claro). El período elige qué meses se ven, no qué vacantes.
- Código: `pintarBajasVsCierres` en `public/js/resumen.js` y `columnasPareadas` en `public/js/graficas.js`. Colores
  validados para daltonismo con la skill dataviz (el verde con el gris-verde de siempre no se distinguía).
- Ojo con lo que muestra: casi todos los meses hay **más bajas que plazas cerradas** (últimos 12 meses Comercial: 122
  bajas vs 77 plazas cerradas) porque no toda baja abre una plaza en el control de vacantes. Noviembre 2026 sale con
  19 bajas y 0 plazas cerradas en Comercial: o no se ha registrado el cierre o siguen abiertas.

## ✅ HECHO 2026-11-11: directorio unificado de tiendas (Soporte Técnico) → coordenadas exactas y Abi Q Zona 10

- Oscar pasó el enlace de un archivo "con información actualizada de las tiendas, con tiendas nuevas". Es el
  **"Directorio Unificado Corporación Americana.xlsx"** (carpeta Soporte Técnico de otra cuenta de Google de Oscar,
  sincronizada en `H:\Mi unidad\Soporte Técnico\`; no está compartido con enlace, el pipeline no puede descargarlo).
  Trae región, tienda, departamento, dirección, coordenadas de Google Maps / Waze y horario, y además correo, teléfono
  y nombre del encargado: eso último no se usa ni se copió a ningún lado. (Ojo: en `J:\Mi unidad\RRHH\COLABORADORES\` hay otro
  archivo parecido, "DIRECTORIO DE TIENDAS 4 SOCIEDAD NOV 2026.xlsx": 43 tiendas Americana + 2 Friotec, todas ya
  registradas, sin coordenadas; no es el del enlace.)
- Se importó UNA vez a `config/tiendas.json` (no se agregó al pipeline):
  - **Coordenadas exactas de 32 tiendas** (antes: cabecera del municipio, INE), validadas a ≤ 6 km de la cabecera y en
    el mismo departamento. Descartadas porque Maps ubicaba otro lugar: Concepción Las Minas (traía el mismo punto que
    Pradera Chiquimula), Asunción Mita (a 19 km, cerca de Jutiapa) y Santa Lucía Cotzumalguapa (a 6 km). Sin coordenadas
    en el directorio (siguen en la cabecera): Tactic, Sanarate, Amates, Santa Catarina Mita, San Luis Petén, Friotec ×2,
    Abi Q Cayalá, Chimaltenango, Jalpatagua, San Pedro Pinula, Santa Elena Petén y Santa Cruz.
  - Alias nuevos: TAC TIC, CENTRAL QUEZALTEPEQUE, AMATES IZABAL, FRIOTEC CHIQUIMULA, FRIOTEC PUERTO BARRIOS.
  - **Abi Q Zona 10** (atrás del Hotel Westin Camino Real) es la única tienda nueva. Decisión de Oscar: **reemplaza a
    Oakland Mall** (cerró o se mudó). Oakland queda `activa: false` con sus alias, así su historial de salidas,
    vacantes y altas sigue contando como Oakland. Zona 10 va sin tipo en el JSON: lo toma de la pestaña TIENDAS.
- Mapa (`public/js/pag-mapa.js`): las tiendas a menos de ~5 km entre sí se reparten en un circulito alrededor de su
  punto medio, conservando su orientación real (antes solo las de coordenada idéntica). Medido: 5 pares de puntos
  encimados contra 8 antes. Controles del modelo de costo: cuadran.
- **PENDIENTE (Oscar / RRHH): en la pestaña TIENDAS del sheet de RRHH, cambiar la fila "Oakland Mall" por "Zona 10"**
  (misma marca ABIQ; tipo A si se mantiene el de Oakland). La pestaña solo tiene #, Tienda, Tipo y Marca (no hay columna
  Estado), así que basta con renombrar la fila. Mientras no se haga, el sitio sigue mostrando Oakland Mall activa y
  Zona 10 no sale (el log y meta.json avisan "Tiendas activas en config/tiendas.json que no están en la pestaña
  TIENDAS: Abi Q Zona 10"). Simulado con la pestaña ya corregida: Zona 10 activa, tipo A, en el mapa; Oakland inactiva;
  salidas, rotación e integración idénticas; solo cambia `lugarActivo` de 4 vacantes de Oakland (no lo usa el sitio).
- "Personal estable": con Oakland cerrada, la persona del grupo registrada en "ABIQ OAKLAND MALL" sigue contando
  como Oakland en "Por tienda" hasta que RRHH le cambie la agencia.
- Diferencias encontradas, sin tocar: el directorio unificado pone Ipala en "Region 3" (la de Sergio Corado), pero el
  registro y el directorio de RRHH la tienen con Myra Santos (se dejó así). El directorio de RRHH escribe "MAYRA"; el
  sheet de RRHH dice siempre "Myra Santos" (correcto en el sitio).

## ✅ HECHO 2026-10-14, PUBLICADO 2026-11-11: "Personal estable: quiénes son" al final de Salidas (pestaña PERSONAL ESTABLE de Oscar)

- **Publicado el 2026-11-11 sin la lista "tiendas activas sin nadie del grupo"** (decisión de Oscar: "sin esa lista").
  Esa lista salía con tiendas de más porque a la pestaña le faltan personas (ver abajo). Ya no va en la página ni en
  `estabilidad.json`: el pipeline la imprime solo en el log ("Tiendas activas sin nadie del personal estable"). Si RRHH
  completa la pestaña y Oscar la quiere de vuelta, el bloque de la página está en el historial de git (commit del
  2026-11-11) y en el pipeline basta con quitar el `delete a.tiendasSinEstables`. Al 11-nov: 60 personas, 18 con 5 años
  o más, mediana 3 años, 57% mujeres; la pestaña sigue con 61 filas (las 3 personas que faltan no se han agregado).
- Oscar agregó al sheet la pestaña PERSONAL ESTABLE (61 filas: asesores y jefes de agencia con 2 años o más). El
  pipeline la detecta por encabezados (PUESTO, AGENCIA, ALTA, RANGO ESTABILIDAD) y publica en
  `estabilidad.json → personalEstable` solo conteos: antigüedad (desde la fecha de alta), puesto, género, edad,
  estado civil, supervisor, tienda y tiendas activas sin nadie del grupo. Privacidad: ver la cuarta excepción en CLAUDE.md.
- Resultado al 14-oct (sin Friotec): 60 personas, 17 con 5 años o más, antigüedad mediana 3 años, 57% mujeres, edad
  más común 28-32; 19 tiendas activas sin nadie del grupo. Abi Q (2 personas) muestra solo el total.
- Revisado contra la BASE DE DATOS GENERAL (por DPI, solo en local, sin publicar nada):
  - Las fechas de la pestaña están escritas día/mes: Google convirtió mal las que tienen día ≤ 12 y dejó como texto el
    resto. Leídas como día/mes, 59 de 60 coinciden con la BD. El pipeline lo detecta solo.
  - RANGO DE EDAD y RANGO ESTABILIDAD no cuadran con EDAD ni con los años reales (p. ej. "DE 1 A 2 AÑOS" agrupa a
    gente de 2 y 3 años; "18-22" incluye 24 y 25): no se usan.
  - **Pendiente con Oscar:** según la BD faltan 3 personas que cumplen el criterio (asesor ventas Abi Q Pradera
    Concepción, alta jul-2024; asesor ventas Monjas, ago-2024; jefe agencia "Zona 9" código A051, ene-2021); la
    cuarta que parecía faltar (jefe agencia Gualán) está en la pestaña con el DPI distinto en 1 dígito. Por eso
    Abi Q Pradera Concepción y Monjas Jalapa salen de más en "tiendas sin nadie del grupo". Además, 2 personas de tiendas Abi Q tienen marca AMERICANA en la pestaña.
  - Lista fila por fila entregada a Oscar para su asistente (14-oct): faltan 3 (BD filas 106 = Abi Q Pradera
    Concepción, 176 = Monjas, 238 = "Zona 9"); la BD fila 153 NO falta: es la fila 26 de la pestaña con el DPI distinto
    en 1 dígito; puesto distinto en filas 3, 22, 54, 60 y 62; marca de filas 2 y 3 (Abi Q Cayalá);
    alta de la fila 12 (16 vs 18-ago-2023). Las etiquetas de RANGO ESTABILIDAD están corridas un tramo (los grupos
    son 2-3, 4-5, 6-7 y 8-9 años) y RANGO DE EDAD está mal en 27 filas; ninguna de las dos la usa el sitio.
  - ~~Publicación pendiente~~ → resuelto el 2026-11-11: publicado sin "tiendas sin nadie del grupo" (ver arriba).

## ✅ HECHO 2026-10-14: el sitio se actualiza cada hora (vacantes abiertas de más, pregunta de Oscar)

- Síntoma (repetido varias veces): Vacantes mostraba 8 abiertas y el sheet menos. El cálculo está bien: el 14-oct
  el sheet y el sitio coinciden (6 en General, 4 en Comercial). La causa era el **retraso**: la Action "de las 6:00"
  corría de verdad entre las 9:20 y las 15:00 (GitHub retrasa los horarios en punto) y solo una vez al día, así que
  lo que RRHH cerraba en el sheet seguía "abierto" en el sitio hasta la tarde del día siguiente.
- Arreglo: cron `17 12-23,0-2 * * *` = cada hora de 6:17 a 20:17 de Guatemala. Repo público → minutos gratis.
- Si el sheet y el sitio no cuadran: ver la hora en el pie de página del sitio y compararla con la última edición del
  sheet; para forzar la actualización, "Run workflow" en la pestaña Actions.

## ✅ HECHO 2026-10-12: el tipo de tienda vuelve a la clasificación de antes (Oscar)

- La primera corrida con la pestaña TIENDAS como registro maestro cambió el tipo de 4 tiendas porque la pestaña los
  trae distintos: Santa Catarina Mita C → B, Abi Q Cayalá AA → A, Abi Q Pradera Concepción A → B, Abi Q Online A → C.
  Oscar decidió "dejar la clasificación de antes": el tipo de una tienda ya clasificada sale de config/tiendas.json
  (también para el costo, el mapa y el desglose por tipo del Resumen); el de la pestaña solo cuenta para tiendas sin
  tipo en el JSON o nuevas. Las diferencias quedan como aviso informativo en meta.json.

## ✅ HECHO 2026-10-12: el mapa (y todo el pipeline) lee la pestaña TIENDAS (pedido de Oscar)

- La pestaña TIENDAS del sheet de RRHH pasa a ser el registro maestro de tiendas: `unirRegistro` (lib/tiendas.mjs) la
  une con config/tiendas.json (coordenadas, nombre canónico y alias). Manda la pestaña en tiendas, marca, tipo, estado,
  supervisor, departamento y municipio. Con ese registro se reconocen las tiendas en vacantes y salidas (tipo para el
  costo), se publica `tiendas.json` para el mapa y se cuenta "Tiendas activas por marca" del Resumen.
- Emparejamiento probado con los nombres reales de la pestaña ("Tienda Jocotan", "Tienda Online" de A2K y de Abi Q,
  "Pradera CSV", "Cayala"…): 44 + 5 + 2 emparejan con config/tiendas.json. Con una pestaña igual al registro, salidas,
  vacantes, rotación, estabilidad y el mapa salen idénticos a antes. El nombre de la pestaña solo se agrega como alias en
  tiendas nuevas (si no, "Tienda Online" de Abi Q le robaría el alias ONLINE a la tienda en línea de Americana).
- Cambios que ahora se toman solos de la pestaña: tienda nueva (se ubica en el mapa por su municipio si otra tienda ya
  tiene coordenadas ahí; si no, sale en las listas pero sin punto), cierre, cambio de tipo (también cambia el costo),
  de supervisor o de ubicación. Avisos en meta.json para revisar cada caso. Para que las salidas y vacantes de una tienda
  nueva se reconozcan, su nombre en el sheet de RRHH debe coincidir con el de la pestaña o venir en una columna de
  nombres/alias ("Nombres con que aparece en el Sheet de RRHH").

## ✅ HECHO 2026-10-12: "Tiendas activas por marca" en el Resumen (pedido de Oscar)

- Oscar agregó al sheet de RRHH (el mismo que descarga el pipeline) una pestaña **TIENDAS** con la información de las
  tiendas. El pipeline la reconoce por sus encabezados (columna de tienda, de marca y de estado o tipo, sin fechas ni
  DPI; `columnasTiendas` en `scripts/lib/tiendas.mjs`) y cuenta tiendas activas y cerradas por marca y activas por
  tipo (`contarTiendas`). Se publica en `tiendas.json → conteo` (`fuente: 'sheet'`). Solo conteos.
- Resumen: sección "Tiendas activas por marca" debajo de "Equipo activo hoy": total de tiendas activas y una tarjeta
  por marca con su desglose por tipo (AA/A/B/C/por definir). Friotec no se muestra (oculta en todo el sitio). Con una
  marca elegida, solo esa marca y "de N tiendas en total". No depende del período.
- **Respaldo:** si la pestaña no aparece (o cambian sus encabezados), se cuenta desde config/tiendas.json
  (`fuente: 'registro'`; hoy 44 Americana + 5 Abi Q = 49 activas, 2 cerradas) y meta.json lo avisa.
- **Primera corrida real (2026-10-12, 18:32 UTC):** la pestaña "TIENDAS" se reconoce por sus encabezados. Las tiendas
  Americana vienen con marca **"A2K"** (Americana 2000): salieron como una marca "A2k" aparte hasta que se mapeó A2K →
  Americana en `MARCA_TIENDA` (lib/tiendas.mjs). Conteo: Americana (A2K) 44 · Abi Q 4 · Friotec 2 activas. Abi Q trae 4
  en la pestaña y 5 en config/tiendas.json: meta.json lo avisa. Oscar (2026-10-12): Abi Q en línea sí opera (hay una
  persona); probablemente está anotada solo como "tienda en línea". Para que cuente, la pestaña TIENDAS necesita su
  fila con Marca "Abi Q" y Estado "Activa". Las repetidas se detectan por marca + nombre, así una "Tienda en línea"
  de Americana y otra de Abi Q son dos tiendas. El mapa, los alias y el costo por tipo siguen con
  config/tiendas.json (pendiente: que el pipeline tome todo el registro de la pestaña y retirar el flujo manual).
- En el registro de Drive, "Santa Catarina Mita" tiene Estado "Activa" pero su observación dice "Cerrada"; si la
  pestaña TIENDAS trae lo mismo, cuenta como activa (manda la columna Estado).

## ✅ HECHO 2026-10-12: "Equipo activo hoy" en el Resumen (pedido de Oscar)

- **Qué muestra:** bajo "Lo esencial en 6 cifras", cuántos colaboradores activos hay (fecha de alta sin fecha de salida en
  la BASE DE DATOS GENERAL) y cuántos son **vendedores, jefes de tienda, supervisores y administrativo** (todos los demás
  puestos), con su % del equipo. Respeta el selector General / Comercial / marca (con Comercial o una marca dice además el
  total de la empresa; con General, cuántos son de Comercial y cuántos de las demás áreas). Es una foto de hoy: no cambia
  con el período. Un plegable "¿Qué puestos entran en cada grupo?" lista los puestos de cada grupo con su conteo.
- **Regla de clasificación** (`grupoPuesto` en `scripts/lib/estabilidad.mjs`, sobre el puesto normalizado sin "DE"):
  supervisor = SUPERVISOR en Comercial (o con tienda/agencia/región/zona/venta en el puesto; "supervisor de bodega" es
  administrativo); jefe de tienda = jefe/encargado/gerente/administrador de agencia, tienda o sala; vendedor = VENDEDOR o
  ASESOR (de ventas, o en Comercial; no de créditos/cobros); administrativo = todo lo demás. Activos sin puesto no entran
  en ningún grupo (el total los menciona) y van como aviso a meta.json.
- **Primera corrida real (2026-10-12, 17:30 UTC):** la BASE sí trae PUESTO (queda resuelto el pendiente del 2026-10-07).
  Toda la empresa, 268 activos: vendedores 104 (asesor ventas 101, asesor online 2, asesor ruta 1) · jefes de tienda 39
  (jefe agencia) · supervisores 5 · administrativo 120 (53 puestos; los más grandes: servicios varios 14, piloto 8,
  asistente garantías 8). Ninguno sin puesto. El log de la Action imprime "Equipo activo por puesto" en cada corrida.
- **Decisiones de Oscar (2026-10-12):** el **jefe rotativo** (1) es el comodín, de RRHH o de Comercial, que cubre la plaza
  que alguien dejó: se queda en administrativo (no es jefe fijo de una tienda) y el plegable lo explica (`NOTA_PUESTO` en
  resumen.js). **Servicios varios** (14) también se queda en administrativo. El supervisor de cobros es administrativo.
- El sheet trae erratas en algunos puestos ("AUXLIAR BODEGA" aparte de "AUXILIAR BODEGA", "GERENTE FINACIERO",
  "CONSULTOR TEGNOLOGICO"); el plegable las muestra tal cual. Si la BASE pierde la columna PUESTO (ni CARGO), el Resumen
  muestra solo el total y explica que falta el puesto.
- Probado con un libro sintético (`XLSX_LOCAL`): nombres, DPI y teléfonos falsos no llegan a `public/data/`; capturas en
  teléfono y escritorio sin desbordes. En "De dónde salen los datos" se corrigió la línea que decía que la base de datos
  general no se usa (se lee solo para contar desde 2026-09-09).

## ✅ HECHO 2026-10-07: "Los que sí se quedan" al final de Salidas (pedido de Oscar; el CEO quiere saber por qué se quedan)

- **Qué hay en el sheet y qué no:** la BASE DE DATOS GENERAL da antigüedad (fecha de alta), marca, departamento y, si
  las columnas existen, puesto, supervisor y agencia de cada activo. **Ninguna pestaña registra por qué alguien se
  queda**, así que eso no se puede mostrar hoy sin inventar; la sección lo dice y explica qué pestaña hace falta.
- **Pipeline:** `scripts/lib/estabilidad.mjs` (funciones puras, probadas con filas sintéticas) cuenta activos por
  rango de antigüedad (< 6 m, 6 m–1 a, 1–2 a, 2–5 a, 5–10 a, > 10 a), cuántos pasan de 5 y de 10 años, antigüedad
  mediana, y por departamento / puesto / supervisor / agencia (n y cuántos > 5 años), por alcance (total, comercial,
  americana, abiq; Friotec fuera). Publica `public/data/estabilidad.json`; pasa por la verificación anti-fugas.
  Además busca una pestaña de PERMANENCIA (`MOTIVO` + `PERMANENCIA` o `POR QUE SE QUEDA`) y, si existe, cuenta por
  motivo (`porQueSeQuedan`). Hoy no existe → aviso tipo info en meta.json.
- **Sitio (final de Salidas):** titular ("De cada 100 colaboradores, 19 llevan más de 5 años… antigüedad mediana
  1.9 años"), barras por rango con los de > 5 años en verde, nota con el contraste "en el período salieron N con
  más de 5 años"; "Dónde están los de más de 5 años" por departamento (General) o por puesto (Comercial/marca);
  por supervisor (equipos de 3+); y "Por qué se quedan": gráfica de motivos si el sheet la trae, si no, texto con
  lo que falta (entrevistas de permanencia → pestaña PERMANENCIA con columna MOTIVO DE PERMANENCIA).
- **Primera corrida real (2026-10-07, 19:50 UTC) falló** por un error de programación (`hoyISO` usado antes de
  declararse en el bloque del indicador calculado); el deploy abortó antes de publicar, el sitio no se afectó.
  Corregido y, para no repetirlo, el pipeline admite `XLSX_LOCAL=ruta.xlsx` (lee un libro local en vez de
  descargar; la Action nunca lo define) y hay un generador de libro sintético con las 7 pestañas en el scratch de
  la sesión: con él el pipeline corre completo en local y la verificación anti-fugas confirma que los nombres,
  DPI y sueldos falsos del libro no llegan a `public/data/`.
- **Pendiente de Oscar:** confirmar los nombres reales de las columnas PUESTO / SUPERVISOR / AGENCIA en la BASE DE
  DATOS GENERAL (si no se detectan, esas tarjetas simplemente no se muestran) y decidir si se hacen las entrevistas
  de permanencia.

## ✅ HECHO 2026-10-07: el "n=" de las gráficas de Vacantes, explicado (Oscar)

- Las barras "Días para cubrir una vacante" (por tipo de tienda y por puesto) ya no dicen "(n=12)" sino
  "· 12 vacantes cerradas", y cada tarjeta lleva un pie "Cómo leerla": la barra es la mediana de días (la mitad
  se cubrió en menos, la otra mitad en más; mediana y no promedio para que una vacante atascada no distorsione),
  y el número al lado es cuántas vacantes cerradas con fechas respaldan esa cifra (con pocas, menos confiable).
  **Qué es la mediana (Oscar: "para que no haya dudas sin importar quién lo lea"):** el pie la define como "el
  valor del medio" con ejemplo (8, 10, 15, 20 y 90 días → mediana 15, promedio 29) y el KPI "mediana para cerrar"
  lleva la misma definición corta; el KPI "promedio" dice que sube mucho si una vacante se atasca.
- La misma jerga se cambió en la fuente de calibración que muestra el Resumen (`diasCalibrados` en comun.js y la
  tarjeta NT en resumen.js): "mediana de 12 vacantes cerradas tipo A" en vez de "mediana tipo A (n=12)".
- Las tres gráficas de Vacantes se dibujan ahora al ancho real del contenedor (`anchoDe`), como las de Rotación:
  antes en el teléfono el texto quedaba ilegible.

## Retirado 2026-10-07: "Cómo se cubren" (interno vs. externo) y "Canales de atracción" en Vacantes (Oscar)

- Poca información aún: los campos se llenan en pocas vacantes y la lectura era parcial. Se quitaron las dos
  tarjetas y en su lugar la página deja una observación ("cuando haya más información se mostrará…") con cuántas
  vacantes del período indican cómo se cubrieron. Los agregados (`ocupadaPor`, `canales`) siguen en
  `vacantes.json` y en `agregarVacantes` (pipeline y comun.js); para retomarlos, restaurar las tarjetas desde el
  historial (commit anterior a este cambio en `pag-vacantes.js` y `vacantes.html`).

## ✅ HECHO 2026-10-07: "Avance del proceso" de las vacantes abiertas, con descripción y nota a mano (Oscar)

- Bajo cada estado de la columna "Avance del proceso" (tabla "Abiertas hoy" de Vacantes) va una línea que explica
  qué significa (`DESCRIPCION_PROCESO` en `public/js/vacantes-notas.js`).
- **Notas a mano por puesto** (`NOTAS_PUESTO` en el mismo archivo): contexto que el sheet no trae sobre por qué una
  plaza cuesta llenarse. Primera nota (Oscar, 2026-10-07): **gestores de cobros**, "el salario ofrecido es muy bajo
  para el mercado y no atrae candidatos". Se muestra en recuadro ámbar "Por qué cuesta llenarla" con fuente y fecha.
  Solo cargos, sin montos ni personas. Cuando deje de aplicar, quitarla del archivo.
- En el teléfono (< 640 px) la tabla de abiertas se muestra como tarjetas (una por vacante, campos apilados): antes
  la columna de avance quedaba fuera de pantalla al desplazarse de lado.

## ✅ HECHO 2026-10-07: gráficas de Rotación con más información (pedido de Oscar)

- **Legibles en el teléfono:** las gráficas SVG se dibujan al ancho real del contenedor (`anchoDe` en graficas.js)
  en vez de un viewBox fijo de 800 px que encogía los textos a ~5 px. Se redibujan al girar el teléfono.
  Las barras horizontales en pantalla angosta ponen la etiqueta encima de la barra. Otras páginas siguen
  usando el ancho por defecto (sin cambio).
- **Qué se añadió en cada bloque:** bloque plegable "¿Cómo se lee la rotación?"; KPIs con nota de cómo sale
  cada cifra (bajas ÷ plantilla promedio, dónde iba el año pasado, cómo empezó el mes, promedio de bajas/mes);
  en las líneas, referencia punteada del 60% anual, valor final de cada serie y nota con los años en el mismo
  mes y cierres de año (la proyección "cerraría cerca de X%" se quitó el mismo día a pedido de Oscar); Comercial vs. total con
  nota de brecha, peso de Comercial en plantilla y bajas, y rotación del resto de la empresa; bajas por mes
  ahora con las contrataciones al lado (columna verde clara), totales y saldo del período, y globo de detalle
  al tocar cada mes; bajas por departamento con % del total y globo con contrataciones y tamaño del equipo.
- **Segunda ronda (misma fecha, Oscar: "se entienden muy poco a primera vista"):** las dos gráficas de líneas
  llevan un **titular** en lenguaje llano con la conclusión ("De cada 100 personas, 48 se han ido en lo que va de
  2026… a esta altura de 2025 iban 49: rota más despacio"; "Las tiendas rotan más que el resto de la empresa:
  55% vs. 48%; fuera de tiendas va en 31%"), eje Y con pasos redondos (0–20–40–60–80%) y rótulo de qué mide,
  nombre + valor al final de cada línea ("2026 · 48%", "Tiendas · 55%"), alerta del 60% rotulada, meses sin
  dato unidos con trazo punteado (en el sheet real 2025 no tiene noviembre y quedaba un punto suelto), meses
  futuros en gris y el último mes en negrita. Las series se llaman "Tiendas" y "Toda la empresa" en vez de
  "Área comercial" / "Total empresa".
- **Tercera ronda (Oscar: "lleva el mismo titular a las columnas"):** titular también en "Bajas y contrataciones
  por mes" ("En los últimos 12 meses se fueron 285 personas de toda la empresa y entraron 304: el equipo creció
  en 19. Salen unas 24 personas al mes; el mes más alto fue…") y en "Bajas por departamento" ("82% de las bajas
  son de las tiendas (Comercial): 234 de 285…"). Con un mes elegido, las líneas del acumulado y de Comercial vs.
  total se cortan en ese mes para que la gráfica diga lo mismo que el titular y los KPI.
- **Cuarta ronda (Oscar: "no creo que haga sentido esta gráfica"):** la tabla "Rotación por marca" queda SOLO con
  Americana y Abi Q. Se quitaron las filas "Total empresa" y "Área comercial": mezclaban un corte por marca con uno
  por departamento y repetían, con otra cifra (indicador calculado), lo que los KPI ya muestran con el indicador
  oficial del sheet. Lleva titular ("Americana rota más que Abi Q: 41% vs. 35%…") y aviso cuando una marca tiene
  menos de 30 personas (cada salida mueve el % varios puntos). Pendiente si Oscar lo pide: matriz marca × área
  (tiendas vs. resto por marca), que requiere dos series más en el pipeline.
- `columnas()` admite `valor2`/`color2` (segunda columna) y `detalle`; `lineas()` admite `referencia`,
  `etiquetasFinales`, `nombresFinales`, `paso`, `tituloY` y `nombreCorto` por serie. Todo sigue siendo
  conteos agregados.

## ✅ PUBLICADO Y FUNCIONANDO (2026-08-31)

- **Dashboard en vivo:** https://oscarim79.github.io/dashboard-rrhh/
- **Repo público:** https://github.com/Oscarim79/dashboard-rrhh (cuenta `Oscarim79`; la
  "oscarimorales" de la spec no existe — Oscar confirmó usar la real)
- **Actualización automática:** GitHub Action cada hora de 6:17 a 20:17 de Guatemala (desde 2026-10-14) + botón
  "Run workflow" en la pestaña Actions. Secret `SHEET_ID` configurado.
- 5 páginas: Resumen CEO · Vacantes · **Salidas** (nueva, 2026-08-31) · Rotación · Simulador.
  Verificado en vivo (curl + navegador, móvil y escritorio) y JSON publicado revisado: cero datos personales.
- Página Salidas reemplaza al viejo tablero de Data Studio (que está roto — sus fuentes no conectan).
  Usa la pestaña SALIDAS del sheet SOLO en agregado: razón, sub-motivos (n≥3), antigüedad por rangos,
  agencia, área, marca, género. Sin supervisores ni filas individuales. Hallazgo clave: 58% de las
  salidas ocurre antes de los 6 meses; antigüedad mediana al salir 4.7 meses.
- Afinado con retroalimentación de Oscar (2026-08-31): título "DASHBOARD RRHH · CORPORACIÓN
  AMERICANA", menú lateral (fijo en escritorio, ☰ deslizable en móvil), tarjetas del Resumen
  separan "cada salida cuesta" del "acumulado anual (volumen × costo)", y la leyenda distingue
  finiquito (verde) de indemnización (naranja).
- Selector de período en Salidas (2026-09-01, pedido de Oscar): botones "Todo el registro ·
  2024 · 2025 · 2026" que redibujan KPIs y todas las gráficas con el año elegido. El pipeline
  ahora publica en `salidas.json → porAnio` el desglose completo de cada año (la regla de
  privacidad n≥3 → OTROS se aplica dentro de cada año). Verificado en vivo.
- Fórmulas visibles en el Simulador (2026-09-01, pedido de Oscar): bajo cada bloque de
  supuestos hay una cajita con la fórmula en palabras y los números actuales sustituidos
  (ventas perdidas, curva, jefe, coordinadora, sobrecarga, gastos, publicidad, salida y suma
  final); se recalculan en vivo al mover cualquier slider. Verificado en vivo. La fórmula de
  ventas perdidas además explica el origen del 15% de impacto (supuesto del modelo: un vendedor
  menos en un equipo de 5-7 = 14-20% de la fuerza de venta).

## ✅ HECHO 2026-09-09 (noche): indicador de rotación calculado por marca (ALTAS + BASE DE DATOS GENERAL)

- **Autorización de Oscar (2026-09-09):** el pipeline lee ALTAS y BASE DE DATOS GENERAL SOLO para contar.
  Con eso reproduce el indicador de rotación que el jefe de RRHH llenaba a mano y lo separa por marca:
  bajas por mes (SALIDAS), altas por mes (ALTAS), plantilla activa de hoy (BASE: fila con fecha de alta y sin
  fecha de salida) y plantilla de los meses anteriores reconstruida hacia atrás (inicio = fin − altas + bajas).
  Fórmula idéntica al manual: bajas acumuladas del año ÷ promedio(inicio, fin). Se publica en
  `rotacion.json → calculado` (series total/comercial/americana/abiq/friotec + comparación con el manual).
- **Validación (2026-09-09):** el calculado se separa del manual entre 0.7 y 3.3 puntos en 2026 (Comercial jul:
  manual 46.7% con 172 personas; calculado 43.4% con 181). Diferencias explicables por las bajas que el
  jefe no contó en ene-feb y por 4 personas de más en BASE. La página Rotación muestra la tabla "Indicador
  manual vs. calculado" para seguirlo; cuando cuadre de forma sostenida, la pestaña manual puede dejar de llenarse.
- **Resultado por marca (acumulado a agosto 2026):** Americana 46.2% (244 activos), Abi Q 62.9% (17 activos,
  11 bajas), Friotec 200% con 1 persona (plantilla demasiado pequeña; las fuentes no cuadran: ALTAS 4, SALIDAS 2,
  BASE 1). Los 20 del corporativo con marca "A2K, ABIQ" se cuentan en Americana.
- **Friotec fuera por ahora (Oscar, 2026-09-09, cierre):** no aparece en el desplegable de marca, ni en el mapa
  (sus 2 tiendas se ocultan), ni en la tabla de rotación por marca. Los datos siguen en los JSON (`porMarca.friotec`,
  `calculado.series.friotec`); para reactivarla: `MARCAS` y `MARCAS_OCULTAS` en comun.js y la lista de
  `pintarMarcas` en pag-rotacion.js.
- **Sitio:** Rotación tiene la tabla "Rotación por marca (calculada)" y, con una marca elegida, todo (KPIs y
  gráficas) usa la serie calculada de esa marca. El Resumen recupera el "% de la plantilla reemplazada" con
  marca usando esa plantilla.

## ✅ HECHO 2026-09-09 (tarde): registro de tiendas en Google Sheets y página Mapa

- **Registro de tiendas (maestro):** Google Sheet "Registro de tiendas — Corporación Americana" en el
  Drive de Oscar (https://docs.google.com/spreadsheets/d/1a6psVSdytSwfIwIrYA75SDTSIa38e_rPQR6pB-Y7HnU/edit).
  Une la clasificación AA/A/B/C (config/tiendas.json) con el archivo "AGENCIAS POR REGION.xlsx" de Oscar
  (supervisor por tienda: Alejandro Zelada, Diana Mendez, Luisa De Leon, Myra Santos, Sergio Corado) y la
  ubicación (departamento, municipio y centroide del municipio según el INE, censo 2018). Columnas:
  Tienda · Marca · Tipo · Estado · Supervisor · Departamento · Municipio · Lat · Lon · Nombres en el Sheet
  de RRHH · Observaciones. `config/tiendas.json` ahora lleva esos mismos campos por tienda y es lo que
  usa el sitio; `node scripts/exportar_tiendas.mjs` regenera el Excel (.data/registro-tiendas.xlsx) desde
  el JSON. **Por ahora el flujo es manual:** si Oscar cambia algo en el Sheet, hay que reflejarlo en
  config/tiendas.json (pendiente: que el pipeline lea el Sheet de tiendas directamente).
  Pendientes que Oscar debe confirmar en el Sheet: "Pradera 2 *" vs "Pradera Chiquimula" (parecen la misma
  tienda; hoy "Pradera 2" cuenta con Myra y "Pradera Chiquimula" sin supervisor); Santa Catarina Mita sin
  supervisor; Santa Cruz (tienda nueva, abre 3 de octubre, se asumió Santa Cruz Verapaz, tipo por definir);
  Catocha (cerrada) sin ubicación; Abi Q Pradera Concepción ubicada de forma aproximada.
  **Resuelto por Oscar en el Sheet (2026-09-09, noche) y aplicado a config/tiendas.json:** Pradera 2 = Pradera
  Chiquimula (región Myra; alias PRADERA 2 unificado, sus 4 salidas ya cuentan ahí); Catocha = Santa Catarina
  Mita (nombre popular; activa, tipo C, región Myra, alias CATOCHA, 8 salidas); Abi Q Online → Diana Mendez;
  Online → "Online Americana" (Luisa De Leon). Además alias SANTA ELENA para Santa Elena Petén (una vacante
  quedaba sin clasificar). Ya no hay tiendas activas sin supervisor. Quedan 53 tiendas. En el Sheet siguen dos
  observaciones viejas (en Pradera Chiquimula y Santa Catarina Mita) que Oscar puede borrar; el Sheet ya no
  trae columnas de latitud/longitud (las coordenadas viven en config/tiendas.json).
- **Página Mapa (public/mapa.html, js/pag-mapa.js):** Guatemala por departamentos coloreada por el
  supervisor con más tiendas en cada uno; un punto por tienda (tamaño = salidas en el período). Tocar un
  departamento, una tienda o un chip de supervisor abre su ficha en el panel (supervisor: salidas,
  renuncias, despidos, % antes de 6 meses, top 3 motivos y sus tiendas; tienda: salidas, tipo, marca,
  ubicación). Respeta el selector de período; siempre muestra el área Comercial. Contornos:
  `public/geo/mapa-gt.json` generado por `scripts/generar_mapa.mjs` desde el TopoJSON del Ministerio de
  Finanzas (minfin-bi/Mapas-TopoJSON-Guatemala; se descarga a .data/geo/). El pipeline publica
  `public/data/tiendas.json` (subconjunto público del registro) para el mapa. Enlace "Mapa" en el menú
  de todas las páginas.
- **Extras del mapa (Oscar dijo "hazlo" a las cinco ideas, misma tarde):**
  - *Semáforo:* botón "Color: Semáforo" pinta cada tienda verde/ámbar/rojo según sus salidas frente al
    promedio de las tiendas de su mismo tipo en el período (≤75% verde, ≥125% rojo).
  - *Línea de tiempo:* "▶ Reproducir mes a mes" recorre los meses con dato (0.9 s por mes) y un
    deslizador permite pararse en un mes; "Volver al período" regresa al selector.
  - *Comparación con pares:* la ficha del supervisor muestra, bajo cada cifra, la diferencia contra el
    promedio de los otros supervisores de región (salidas, % renuncias en neutro, % antes de 6 meses).
  - *Costo:* botón "Tamaño del punto: Costo estimado"; cada ficha muestra el costo = salidas × costo por
    salida de su tipo, con el mismo cálculo del Resumen (modelo del Simulador, días reales de vacante
    del período por tipo y mezcla renuncia/despido del período). Tienda sin tipo se asume B.
  - *Tarjetas por región en el Resumen:* sección "Por región · supervisor" bajo las 6 cifras: una tarjeta
    por supervisor con ≥3 salidas en el período (salidas, % antes de 6 meses, renuncias/despidos, motivo
    principal) que enlaza a `mapa.html#sup=Nombre` (el mapa abre con ese supervisor seleccionado).
    Colores compartidos en `COLOR_SUPERVISOR` (comun.js).
- **Mapa más grande y con motivos (Oscar, 2026-09-09, noche):**
  - En pantalla grande la página Mapa lleva el **menú arriba** (barra horizontal, clase `pagina-mapa` en el
    body) y ocupa hasta 1480 px de ancho; el mapa **arranca recortado a la zona con tiendas** y tiene
    **zoom** (+ / − / ⟲ vista inicial / GT todo el país, Ctrl+rueda, pellizco en el teléfono) y arrastre.
    Etiquetas y puntos se dibujan con tamaño constante en píxeles (`escalaPx`), así en el teléfono no
    salen diminutos.
  - **Por qué se ha ido la gente, por tienda y por departamento:** el pipeline publica `porAgencia` en cada
    desglose de salidas.json (n, renuncia, despido, tempranas y TODOS los motivos por agencia; se omite en
    los cortes acumulados de la comparativa para no engordar el JSON, que quedó en ~490 KB). Las fichas de
    tienda, departamento y supervisor muestran barras de motivos; se quitó el texto que decía que el detalle
    por tienda no se publicaba (decisión de Oscar: es justo lo que el CEO quiere ver).
- **Filtro por marca en el mapa (Oscar, 2026-09-09):** botones Todas · Abi Q · Americana · Friotec en los
  controles. Con una marca elegida, el mapa solo dibuja sus tiendas y TODAS las cifras (chips, tabla general,
  fichas de supervisor y departamento, semáforo, motivos, costo) se recalculan sumando `porAgencia` de esas
  tiendas (sin filtro, el supervisor usa la columna supervisor del registro). Razón de Oscar: Abi Q y Friotec
  son otros negocios y sus costos y motivos no deben mezclarse con Americana.
- **Filtro por marca en TODO el sitio (Oscar, 2026-09-09, noche):** el pipeline publica
  `salidas.json → porMarca.{americana,abiq,friotec}` (bloque completo por marca; el JSON quedó en ~810 KB) y
  la barra de período de todas las páginas lleva un desplegable "Marca: todas / Americana / Abi Q / Friotec"
  (se recuerda en localStorage `dashboard-rrhh:marca`, admite `?marca=`). Con una marca elegida:
  `salidasDe` devuelve el bloque de la marca y `vacantesDe` filtra las filas por empresa; el selector
  General/Comercial deja de aplicar (la nota de alcance lo dice) y las etiquetas dicen "marca X". Rotación
  no distingue marca (muestra el área completa y lo avisa); en el Resumen la cifra "% de la plantilla" se
  sustituye por el conteo (no hay plantilla por marca). La Propuesta no lleva el filtro (Comercial completo).
  Los botones de marca del Mapa quedan ligados al mismo filtro global.

## ✅ HECHO 2026-09-09: comparativa entre años y "por qué se van antes de 6 meses" (pedido del CEO)

Las dos cosas que el CEO pidió el 2026-09-08 ya están en la página **Salidas** (publicadas y verificadas en vivo):

1. **Comparativa entre años · mismo período** — sección al final de Salidas (hay un enlace bajo los KPIs
   que baja hasta ahí). Controles propios: "Comparar [año] con [año] de enero a [mes]". Por defecto
   compara el año anterior con el año en curso hasta el **último mes completo con dato** (hoy: enero a
   agosto de 2025 vs 2026; el CEO pidió ene–jul: se elige julio en el desplegable). Tablas lado a lado
   (año A · año B · Cambio, con el % que cada fila pesa en su tramo): lo esencial (bajas, renuncias,
   despidos, antes de 6 meses, % y antigüedad mediana), bajas por mes, antigüedad, razón, motivos,
   motivos de los que se van antes de 6 meses, agencia (top 12), área (solo en General), marca y género.
   Naranja = más salidas (o peor) en el segundo año; verde = menos (o mejor). Lleva la advertencia de
   confiabilidad cuando alguno de los años es 2025 o anterior.
   - Datos: el pipeline publica `salidas.json → acumuladoAnio[año][mes]` (desglose de enero a ese mes,
     para cada mes con dato, sin meses posteriores a la lectura). Se calcula en el pipeline y NO sumando
     meses en el navegador, para que la regla n≥3 → OTROS se aplique sobre el tramo completo.
     salidas.json pasó de 84 KB a 226 KB (comprimido por Pages es mucho menos); si estorbara, se
     puede recortar `agencia` de los cortes acumulados. `dimsAcumulado()` en comun.js lo lee.
2. **Los que se van antes de 6 meses, ¿por qué se van?** — tarjeta nueva en "Por qué se van" (respeta los
   selectores General/Comercial y de período). El pipeline cruza razón y sub-motivo con antigüedad
   menor a 6 meses (`tempranas` dentro de cada desglose: n, razon, subMotivo, subMotivoRenuncias, rango;
   regla n≥3 → OTROS; solo conteos). Últimos 12 meses Comercial: 87 de 137 salidas (64%) fueron de
   gente con menos de 6 meses; motivos principales salario (30) y clima laboral (20).
   Ojo: en 2025 (ene–ago) el cruce muestra 0 en "salario" y 0 en "clima laboral" — no es que no
   existieran, es que en la primera mitad de 2025 los motivos se capturaban distinto ("descuentos",
   "otros"); de ahí la advertencia de confiabilidad.

**Ajuste de Oscar (2026-09-09, tarde):** en el cruce "antes de 6 meses" se muestran TODOS los motivos,
sin agrupar en "Otros" (el CEO quiere ver el detalle); sigue siendo solo conteos. Además el pipeline
unifica sinónimos antes de contar, en todas las vistas (`SUB_ALIAS`): por salario → salario; mal
ambiente y mal trato → clima laboral; horarios extendidos → horarios; descuentos en salario →
descuentos. Antes la regla n≥3 partía esos sinónimos (p. ej. "mal trato" con 1 caso caía en Otros en
vez de sumar a clima laboral). Lo unificado se publica en `salidas.json → agrupacionesSubMotivo` y se
dice en el pie de cada gráfica de motivos. Después Oscar pidió lo mismo para la gráfica general
"Motivos de salida": desde 2026-09-09 NINGUNA vista de motivos agrupa en "Otros" (se quitó la regla
n≥3 del pipeline para sub-motivos; la razón renuncia/despido sí la conserva).

**Por supervisor (Oscar, 2026-09-09, pedido del CEO):** sección nueva "Por supervisor o jefe" en Salidas
(tabla: bajas, renuncias, despidos, antes de 6 meses por supervisor, con nombre; respeta los selectores)
y tabla equivalente en la comparativa. Se le advirtió a Oscar que son personas identificables en un sitio
público y se le ofreció publicarlo con contraseña o con códigos; eligió **abierto con nombres**. El
pipeline lee la columna SUPERVISOR O JEFE (18 supervisores) y publica solo conteos por supervisor. Ampliación (misma tarde): cada supervisor lleva sus 5 motivos más frecuentes (`motivos`) y el sitio muestra el top 3 bajo el nombre, en la tabla de Salidas y en la comparativa (un renglón por año).

**Revisión de motivos "en cero" (2026-09-09):** ninguna salida tiene sub-motivo vacío. Los ceros de 2025
en la comparativa son un cambio de criterio de captura: de enero a agosto de 2025 nadie usó "salario" ni
"clima laboral" (se usaba "descuentos", "bajo rendimiento", "mala actitud"…); desde septiembre de 2025
casi todo es salario/clima. Las 17 salidas con motivo vago ("voluntaria"/"no confirmado") están en
`.data/revision-motivos-2026-09-09.xlsx` (local, gitignoreado). **Hecho el mismo día:** Oscar las
clasificó (con Claude para Chrome escribió las 17 celdas de la columna P y corrigió J475 → 17/07/2026);
el pipeline las leyó (17/17) y el sitio se republicó con `gh workflow run actualizar.yml`. Ya no queda
ninguna salida con motivo "voluntaria"/"no confirmado". Motivos nuevos en el registro: HIGIENE PERSONAL y
DEUDAS. Aviso de Claude para Chrome: la validación de datos (lista) de la columna P está desactualizada
(marca en rojo valores que sí se usan, como HORARIOS o SALARIO); es cosmético, el valor sí queda guardado.

**Sin avisos de confiabilidad en el sitio (Oscar, 2026-09-09):** se quitaron la frase bajo la barra de
período ("los datos más finos y confiables son los de los últimos 12 meses…") y el "Ojo al comparar" de
la comparativa. El CEO ya conoce el tema y no debe aparecer cuando se presente a otros gerentes. La nota
bajo la barra ahora solo dice qué cubre "todo el registro". El hecho sigue documentado aquí y en CLAUDE.md.

**Globo de detalle por motivo (Oscar, 2026-09-09):** en las dos gráficas de motivos de Salidas, los motivos
subrayados muestran un globo al pasar el cursor (escritorio) o tocar la barra (teléfono) con qué casos
agrupa cada uno. Los textos viven en `public/js/propuesta-datos.js → detalleMotivos` (hoy: Clima laboral,
Salario, Horarios; agregar un motivo = una línea) y se les suma automáticamente lo que el pipeline
unificó del registro ("mal trato", "por salario"…). Mecánica: `barrasH` acepta `detalle` por fila
(graficas.js) y `activarDetalles()` en comun.js pinta el globo (`.globo` en el CSS).

Pendiente de Oscar: enseñárselo al CEO y, si prefiere que la comparativa arranque en julio en vez del
último mes completo, es un cambio de una línea en `pintarComparativa` (pag-salidas.js).

## (Cumplido) PENDIENTE PARA MAÑANA — pedido del CEO (anotado 2026-09-08, noche)

Oscar lo dejó como nota; se resolvió en la sesión del 2026-09-09 (ver arriba). Dos cosas:

1. **Comparativa enero–julio 2025 vs enero–julio 2026 de toda la data de salidas**, lado a
   lado (a la par). Toda la data = las mismas vistas de la página Salidas: total, razón
   (renuncia/despido), sub-motivos, antigüedad por rango, área, marca, agencia, género.
   - Lo que ya hay: `salidas.json → porMesDetalle` trae cada mes con todas esas dimensiones
     (razon, subMotivo, subMotivoRenuncias, genero, area, marca, agencia, rango, diasLab, n),
     así que se pueden sumar los meses ene–jul de cada año en el navegador, igual que se hace
     con los meses sueltos. Falta decidir si el selector de período gana una opción de
     "comparar dos rangos" o si es una sección nueva en Salidas.
   - Ojo con la regla n≥3 → OTROS: al sumar meses hay que aplicarla sobre el rango sumado, no
     mes por mes (si no, se pierden sub-motivos que sí llegan a 3 en el semestre).
   - Ojo con la confiabilidad: 2025 antes de mitad de año se capturaba con menos rigor (nota
     ya visible bajo la barra de período). La comparativa debe llevar esa advertencia.

2. **POR QUÉ se fueron las personas que salieron antes de los 6 meses.** Hoy el sitio muestra
   "razón" y "sub-motivo" por separado de "antigüedad": NO existe el cruce
   sub-motivo × antigüedad < 6 meses. Hay que agregarlo en `scripts/actualizar_datos.mjs`
   (conteo agregado: razón y sub-motivo solo de las filas con rango MENOS 1 MES, 1–2, 2–4 y
   4–6 MESES; regla n≥3 → OTROS; sin nombres ni supervisores) y publicarlo en `salidas.json`
   (por año y por mes, para que respete los selectores). Luego una tarjeta/gráfica en Salidas
   ("Los que se van antes de 6 meses se van por…") y, si aplica, en la comparativa del punto 1.

Ambas cosas van filtradas por el selector General/Comercial como todo lo demás.

## Simulador: salarios recalibrados, gastos fijos y antigüedad en meses (2026-09-08, tarde)

Pedido de Oscar en cuatro puntos, todo en `public/js/modelo.js` y `public/js/pag-simulador.js`:

- **Cobertura interna explicada.** El grupo ahora se llama "Cobertura interna: quién hace el
  trabajo del vendedor que falta" y lleva una nota: el jefe de tienda siempre tapa parte del
  hueco con parte de su jornada, y la coordinadora de RRHH es el **comodín** que RRHH manda a la
  tienda cuando se puede (fila "Apoyo Coordinadora RRHH" del Excel). Las etiquetas y las cajitas
  de fórmula de ambos lo dicen en palabras ("En cuántas vacantes se logra mandarla" en vez de
  "Probabilidad de ese apoyo").
- **Salarios.** El del vendedor se partió en dos: `salarioNuevo` Q4,500 (sus primeros meses,
  alimenta la curva) y `salarioVendedor` Q6,500 (promedio del que sale, base de la indemnización,
  ahora en el grupo "Costo de salida"). Jefe de tienda Q8,000 y coordinadora Q4,500 (Oscar
  escribió "4500 al igual que el de 4500 y el de un jefe promedio son 8"; se interpretó como
  vendedor nuevo / coordinadora / jefe y **Oscar lo confirmó** el mismo día). La curva se queda
  en **3 meses** (confirmado por Oscar).
- **Gastos de reclutamiento y contratación fijos.** Kit, polígrafo, viáticos, pauta, volanteo,
  radio, internet, contrataciones al mes y jefe de RRHH se muestran con su valor y la etiqueta
  "fijo", sin slider (`fijo: true` en CONTROLES). Restablecer no los toca porque nunca cambian.
- **Antigüedad en meses.** `aniosServicio` → `mesesServicio` (0 a 120, paso 1) con etiqueta
  "1 año y 3 meses"; la indemnización es salario × meses ÷ 12.
- Controles nuevos: renuncia A Q71,294 · B Q54,044 · despido A Q75,794 · B Q58,544. El validador
  sigue comprobando también los del Excel (Q72,262 …) pasando los salarios de entonces. El
  Resumen usa los mismos valores por defecto, así que sus cifras de costo bajaron ~Q970 por salida.
- Verificado en el navegador local: sin errores de consola, meses de servicio a 15 → "1 año y 3
  meses" y Q8,125 de indemnización, botones "datos reales", "mitad de días" y "restablecer" bien.
- Nota: apareció un `AGENTS.md` sin commitear en la raíz (copia casi idéntica de CLAUDE.md, no la
  creó esta sesión). Se dejó fuera del commit.

## Sesión del 2026-09-08: copies, propuesta 4 y revisión final de números

- **Datos:** Oscar corrigió en el Sheet varias marcas RENUNCIA/DESPIDO (15 filas de 2026 pasaron a
  despido) y la fórmula de días laborados. Regla confirmada: OBSERVACIONES es la razón oficial y el
  SUB MOTIVO es lo que la persona expresó; no se reclasifica nada (está en CLAUDE.md).
- **Copies por alcance:** el Resumen ya distingue Comercial ("puestos comerciales fuera de tienda:
  CEDI y regiones") de General ("oficinas, CEDI y regiones"), el alcance va primero en la tarjeta
  del costo, singular/plural correcto. Salidas: "Por área" y "Por marca" son tarjetas separadas; la
  de área se oculta en Comercial; áreas con tildes y grafías unificadas (CREDITOS Y COBROS).
  Simulador: la mezcla de "Usar datos reales" sale del registro de salidas.
- **Propuesta:** nueva propuesta 4 "métrica de cultura para el gerente comercial y los supervisores"
  (cifras vivas de clima/actitud) y una Conclusión al final que conecta cada motivo de salida con la
  propuesta que lo ataca; el cierre explica cómo se atacan los primeros seis meses y quiénes son los
  dueños. Anexos renumerados a 5 y 6.
- **Alternativa de Gerencia (tarde, 2026-09-08):** el jefe propuso que regrese a RRHH la colaboradora
  que ya fue asistente del área (seguimiento, entrevistas, viajes, SSO), que Comercial designe 2
  comodines y 1 capacitador por región, y que la inducción general se automatice con IA en una web
  controlada por esa asistente. Está en la Propuesta como bloque "Alternativa planteada por Gerencia"
  (tabla necesidad → propuesta RRHH → alternativa, por qué conviene, qué falta definir) después de
  la propuesta 4; `personasNuevasRRHHAlt: 1` en propuesta-datos.js alimenta el ratio. Sin nombres.
  Oscar aclaró: NO es la candidata de Garantías; es la persona que hoy es el comodín de RRHH (antes
  fue la asistente). Por eso el bloque se llama "Alternativa 2" y `personasNuevasRRHHAlt: 0` (RRHH
  no crece; queda en 1.1 por cada 100, debajo del mínimo 1.5, y la página lo dice).
- **Revisión final (cuadre):** los JSON cuadran entre sí y contra el sheet (474 salidas, 363
  comerciales); el costo del Resumen se reprodujo de forma independiente al quetzal (Comercial 12m
  Q10,095,505 · General 12m Q11,590,530). Indicador de rotación vs registro de salidas: coinciden
  mes a mes salvo pequeñas diferencias en ene–abr 2026 y **agosto 2026 sin bajas en el indicador**
  (el pipeline ahora lo avisa en meta.json). `.claude/launch.json` sirve `public/` en el puerto 4173
  para verificar en el navegador.

## El costo de rotación cuenta salidas con el registro de SALIDAS (2026-09-07, séptima ronda)

- Oscar detectó que General y Comercial daban casi lo mismo: el costo contaba salidas con el
  **control de vacantes** (171 renuncias/despidos en todo el registro) y no con el registro de
  **SALIDAS** (474 bajas). Decisión: **contar con SALIDAS** y seguir tomando los días de vacante
  del control de vacantes. El pipeline publica en cada desglose de salidas `porTipoTienda`
  ({AA,A,B,C,'sin tipo','no tienda'} × {renuncia,despido,otros}) y `sinTipoOrigen`.
- Resumen: costo, "plantilla reemplazada", mezcla renuncias/despidos, hallazgos y el supuesto de
  "sin tipo" usan ahora esas cifras; el Simulador proyecta con ellas. "De dónde salen los datos"
  explica el cambio. Todo el registro Comercial pasó de Q11.4M a **≈ Q26.6M** (339 salidas en
  tiendas clasificadas); últimos 12 meses ≈ Q9.9M.
- Para que el registro de SALIDAS resolviera bien las agencias se agregaron alias en
  `config/tiendas.json`: nueva noTienda **CEDI Capital** (CEDI, ATANASIO, ATANASIO TZUL), Oficina
  Central (CONTABILIDAD, COBROS, COBRADOR, AUDITORIA, GARANTIAS, ADMINISTRATIVO...) y ABIQ OAKLAND
  MALL → Oakland Mall. Quedan sin reconocer: EL CHAL (1) y ABIQ MIRAFLORES (1) — preguntar a Oscar.
- OJO: tras los ajustes de Oscar en el Sheet, 78 salidas de CEDI/oficinas tienen AREA LAB =
  COMERCIAL; en Comercial aparecen como "no tienda".
- **Oficinas, CEDI y regiones SÍ se costean** (pedido de Oscar, mismo día): mismo modelo con
  ventas = 0 (sin ventas perdidas; curva, jefatura/RRHH, contratación, finiquito/indemnización) y
  la mediana global de días. Tarjeta propia "Oficinas, CEDI y regiones · sin ventas perdidas"
  (≈ Q31k renuncia / Q35.5k despido). Todo el registro: Comercial ≈ Q29.1M · General ≈ Q30.3M;
  12 meses: Q10.9M · Q11.4M. La diferencia General–Comercial sigue siendo chica porque el Sheet
  marca 440 de 474 bajas como Comercial.

## Propuesta: selector de período en "Por qué se van" (2026-09-07, sexta ronda)

- La gráfica de motivos de la propuesta tiene su propia barra de período (Todo · 12 meses · año ·
  mes). Es local: no lee ni escribe la memoria global del tablero (`pintarSelectorPeriodo` acepta
  ahora `contenedor`, `guardar:false` e `inicial`). Arranca en "todo el registro".

## Motivos de salida ahora vienen del Sheet; propuesta 1 ajustada (2026-09-07, quinta ronda)

- Oscar cargó los motivos directamente en la pestaña SALIDAS (Comercial pasó a 422 salidas; razón
  capturada 474/474; sub-motivos SALARIO 120, CLIMA LABORAL 117, VOLUNTARIA 58, ...). Por eso el
  reparto manual de `propuesta-datos.js → desgloseVoluntaria.casos` quedó VACÍO (se conserva la
  estructura por si vuelve a hacer falta). `NOMBRE_SUB` en comun.js reconoce SALARIO, CLIMA LABORAL
  y DESCUENTOS; "mal trato" y "mal ambiente" se suman a clima laboral. Las 58 "voluntarias" se
  muestran en gris como "sin detalle".
- La propuesta usa TODAS las salidas comerciales (renuncias y despidos, `subMotivo`), no solo
  renuncias, y ya no muestra ningún aviso de cuadre.
- Propuesta 1: la asistente NO ayuda en entrevistas ni toca MP/MINTRAB (confiados al jefe); hace
  todo lo demás que hace el jefe y lo que podría hacer con más tiempo (planes de seguimiento,
  escalonamiento de salarios); coordina entrevistas con la gerencia cuando el jefe no está.
- Título "Anexos importantes" antes del punto 4 (SSO) y 5 (benchmark).

## Propuesta: recorte pedido por Oscar (2026-09-07, cuarta ronda)

- Fuera de la página: "se queda sin hacer", el bloque de seguimiento a nuevos (control de
  integración; el JSON se sigue generando), la tabla "qué tanto explica el registro", todos los
  costos (Q6,300 / Q6,500), la remuneración del capacitador (bono y variantes), el punto de
  compensación, "lo que se pide" de SSO, los compromisos a 90 días e inversión y retorno. Todo eso
  se discute con el CEO en la reunión, no en la página. `propuesta-datos.js → supuestos` queda sin
  uso por ahora (se conserva por si vuelve a hacer falta).
- Ajustes de texto: al jefe de RRHH lo que más tiempo le lleva son las entrevistas (repartidas
  entre jefe, asistente y gerente de RRHH); MP/MINTRAB ≈ un caso al mes (promedio 6 meses), casi
  dos días cada uno. 1.2 ya no dice "no existe un sistema": sí existe (documentos y sistema); el
  problema es que por urgencia los supervisores piden al jefe de agencia que mande al nuevo antes
  de terminar; se propone priorizar la capacitación con lo que ya hay.
- Sección 2: cada propuesta abre con "Hoy · carga actual" de la persona y luego "Propuesta".
  Quedan 1–3 + 4. SSO (sin petición) + 5. benchmark de industria.

## Propuesta: resumen del documento Word en la Sección 2 (2026-09-07, tercera ronda)

- **"Propuesta" es la última opción del menú izquierdo** en todas las páginas (pedido del CEO) y la
  página lleva el mismo menú del tablero. Se mantiene la versión del CEO (capacitadores con bono, no
  tiempo completo) y las cifras vivas del tablero, no las del documento.

- Fuente: `J:\Mi unidad\RRHH\COLABORADORES\PROPUESTA DE ESTRUCTURACION DEPARTAMENTO DE RRHH con escenarios.docx`
  (tiene nombres; en la página solo van cargos). La Sección 2 ahora es un súper resumen: las tres
  propuestas del CEO (1–3) + 4. compensación (piso Q4,500→Q3,000 en el mes 5 vs permanencia mediana
  viva; decisión ya tomada de garantía caso por caso a los 4 meses; plan de 30 días; descuentos con
  tope, Q0) + 5. SSO (0/43 cumplen, 41 sin VIH, Q202,595 una vez, lo ejecuta la asistente de campo)
  + 6. compromisos a 90 días + 7. benchmark de industria (1.1 → 1.9 por cada 100, calculado con la
  plantilla viva) + 8. inversión y retorno (tabla con SSO y salidas evitadas que pagan la inversión,
  con el costo por salida B–A calculado como en el Resumen).
- Sección 1: cada bloque de cargo lleva ahora "Se queda sin hacer" (del documento).
- Las cifras fijas del documento están en `propuesta-datos.js → documento` (personas de RRHH,
  tiendas, SSO, pisos, salario mínimo, rango de benchmark).

## Selector de período (CEO, 2026-09-07, segunda ronda)

- Barra "Período" en todas las páginas del tablero, global como el de General/Comercial (se
  recuerda en el navegador; admite `?periodo=todo|12m|a:2026|m:2026-08`). Opciones: Todo el
  registro · Últimos 12 meses (por defecto) · año en curso "a la fecha" · años anteriores · un mes
  concreto (desplegable). Los años y meses se arman con los datos que existen.
- Cómo se filtra: una vacante pertenece al período por su **fecha de solicitud** (las agregadas se
  recalculan en el navegador con `agregarVacantes` en comun.js, misma lógica que el pipeline); una
  salida por su fecha de baja (`salidas.json` trae `total`, `ult12m`, `porAnio` y ahora
  `porMesDetalle` con el desglose completo de cada mes, regla n≥3 dentro de cada mes); la rotación
  por el mes del indicador (KPI al último mes del período). "Abiertas hoy" y el costo de las plazas
  abiertas no dependen del período. El Simulador solo cambia su calibración.
- Consecuencia visible: en "últimos 12 meses" los días de cobertura ahora se calculan con las
  vacantes solicitadas en esos 12 meses (mediana 17, n=85 en Comercial), no con todas las cerradas
  del registro (16, n=132) como antes. En vistas de un mes, muchos motivos caen en "Otros" por la
  regla de privacidad.
- Ojo: el reparto de RRHH de las renuncias "voluntarias" solo aplica a Comercial · todo el registro.

## Cambios pedidos por el CEO tras la revisión (2026-09-07)

- **Selector General / Comercial** en todas las páginas del tablero (cabecera en móvil, menú en
  escritorio). Abre en Comercial; se recuerda en el navegador y admite `?depto=general`. Salidas
  (AREA LAB) y rotación (AREAS / DEPARTAMENTO) se filtran con la columna del sheet. Vacantes no trae
  departamento: se deduce del puesto (224 de 254 son comerciales) y el Resumen lo explica en "De
  dónde salen los datos". El pipeline publica `porDepartamento.comercial` en vacantes.json y
  salidas.json. El Simulador solo cambia su calibración.
- **Salidas: motivos por separado.** El CEO quiere salario y mejor oportunidad como motivos
  distintos, así que se deshizo la agrupación "mejor oportunidad · salario · beneficios" de la
  página Salidas; "voluntaria" se rotula como "renuncia sin detalle registrado".
- **Propuesta reescrita y sin contraseña** (`public/propuesta.html`, script de cifrado eliminado).
  Dos secciones: 1) el problema (carga del equipo de RRHH en tres bloques por cargo, sin sistema
  formal de capacitación, razones de salida) y 2) tres propuestas (asistente para el jefe de RRHH por
  traslado interno, segundo comodín, vendedor capacitador por región con bono Q500 + 3 variantes de
  garantía de comisión). `?solo=capacitador` muestra solo la propuesta 3 para el gerente comercial.
- **Razones de salida = registro + reparto de RRHH.** El sheet solo tiene motivo real en 47% de las
  renuncias (el resto dice "voluntaria"). Oscar cargó el reparto de las 110 "voluntarias" de Comercial
  (todo el registro) en `public/js/propuesta-datos.js` → `desgloseVoluntaria.casos`: Salario 45, Mejor
  oportunidad 22, Clima laboral 18, Descuentos en salario 9 (suman 94; Oscar confirmó que las 16
  restantes coinciden con casos ya registrados como mejor oportunidad 9 y mal trato 7, por eso
  `cubreTodas: true`). `aplicarDesglose` en comun.js suma los motivos repetidos ("mal trato" cuenta
  como clima laboral) y lo usan la página Salidas (solo en Comercial · todo el registro) y la
  propuesta (renuncias comerciales: `subMotivoRenuncias`, nuevo en salidas.json).
- **Control de integración** (nuevo, `integracion.json`): solo conteos de llamadas de seguimiento
  (1ª, 20, 40, 60 días) por año y departamento. OJO: el registro muestra que las llamadas SÍ se
  marcan en ~70% de los 194 ingresos comerciales; la propuesta lo dice tal cual y distingue la
  llamada (se hace) del acompañamiento en tienda (no se hace).
- **Supuestos editables pendientes de confirmar por Oscar** (en `propuesta-datos.js`): sueldo
  del comodín Q4,500, reemplazo en Garantías Q4,500, 5 regiones (pestaña DISTRIBUCIONCAP),
  comisión promedio Q2,000/mes, 10 días de capacitación, 50% de venta mientras capacita. Los
  nuevos por mes salen del indicador de rotación (altas COMERCIAL, 12 meses).

## Supuesto del Resumen: ahora dice de dónde vienen las salidas sin tipo (2026-09-03)

- Tras clasificar las 9 tiendas, el supuesto bajó de 21 a 14 salidas. Para que no haya que adivinar,
  la tarjeta del supuesto lista el origen: "Catocha (cerrada) ×N · <nombre> — nombre no reconocido en
  el archivo de tiendas ×N", calculado de `vacantes.filas` con el mismo criterio del pipeline.
- El pipeline separa en `salidas12mPorTipo['no tienda']` las salidas en oficinas/regiones (esTienda
  false): ya no caen en "sin tipo" ni se costean con el modelo de tienda; el Resumen las anota aparte.
- Catocha y Petapa eran tipo C (Oscar, 2026-09-03): ya se costean como dato aunque estén cerradas. Lo que
  queda en "sin tipo" solo puede ser: Zona 9 (cerrada, tipo null) o
  nombres del sheet que no coinciden con ningún alias (arreglo: agregar el alias en config/tiendas.json).

## Sección "Calidad de datos" retirada del sitio (2026-09-03)

- Pedido de Oscar: la lista de avisos de calidad en el Resumen "daña más de lo que ayuda" frente
  a Gerencia. Se quitó del `index.html` (y la referencia en `vacantes.html`). El pipeline sigue
  generando `meta.calidad` y lo imprime en el log de la Action — ahí se consultan los avisos.
- Además, ahora el Resumen trae la tarjeta "De dónde salen los datos" y el pie de todas las
  páginas lleva la línea de fuente (pedido de Oscar para la reunión con el CEO).

## Resumen: "Lo esencial en 6 cifras" (2026-09-03)

- Bloque nuevo al inicio del Resumen con las cifras que RRHH cita al presentar a Gerencia,
  para que el CEO vea en la tablet lo mismo que Oscar dice: % de la plantilla reemplazada en
  12 meses (salidas con vacante ÷ colaboradores al cierre, de `rotacion.json`), % de salidas
  antes de 6 meses y antigüedad mediana (todo el registro, de `salidas.json`), costo por
  salida B→A (modelo con días reales), costo de las plazas abiertas hoy (renuncia por tipo;
  sin tipo → B), días mediana/promedio y mezcla renuncias/despidos.
- **Todo se calcula en vivo de los JSON; nada escrito a mano**, cada tarjeta indica su
  período, y el bloque va en `try/catch` para que nunca rompa el resto de la página.
- Ojo de consistencia: los documentos de la propuesta citan Q55–72 mil por salida (valores de
  control de la especificación, ventas 275k/160k); el tablero, con las ventas por tipo
  acordadas (A 750k / B 400k) y días reales, muestra más (≈ Q63–91 mil con 16 días). Los
  documentos lo aclaran como "cálculo conservador".

## Antigüedad al salir: "más de un año" partido en tramos de años (2026-09-03)

- Oscar notó que la barra "Más de un año" (125 de 474) parecía la mayoría, cuando el 59% se va antes de
  6 meses: el sheet trae un solo rango que junta de 1 a 15+ años frente a tramos naranjas de 1-2 meses.
- El pipeline ahora parte ese rango con los días laborados: 1 a 2 años (365-729), 2 a 5 años (730-1824),
  más de 5 años (≥1825). Si la fila no tiene días válidos (o < 365) queda como "Más de un año (sin
  detalle de años)" y se cuenta en un aviso de calidad. Los rangos tempranos no cambian, así que el
  % antes de 6 meses del Resumen y de Salidas sigue igual.
- La nota bajo la gráfica avisa que los tramos no tienen el mismo ancho y da el % que se va antes de
  cumplir un año (calculado en vivo).

## Propuesta: bloque "Lo que pedimos frente a lo que ya se gasta" (2026-09-03)

- Pedido de Oscar: en un lugar estratégico, el total de inversión pedido contra lo que ya se gasta en
  rotación, sin contar posibles multas del IGSS por SSO. Va justo después de "La idea en 30 segundos".
- Cifras (todas ya estaban en la página): gasto = ~150 salidas × Q55–72 mil = Q8.3–10.8 millones/año
  (escenario conservador; el tablero muestra más). Inversión primer año = Q529,200 (3 prioridades con
  prestaciones) + Q202,595 (SSO, una vez) ≈ Q732 mil → la rotación cuesta 11–15 veces lo pedido
  (Q7–9 de cada Q100); del segundo año, 16–20 veces. Nota explícita: sin multas del IGSS ni
  capacitaciones repetidas.
- Artefacto privado republicado y `public/propuesta.html` regenerado con la misma clave.
- **Corrección (mismo día):** Oscar comparó con el tablero (Q6,436,480 · 84 salidas con vacante en tiendas
  clasificadas, 12 meses) y pidió usar esa cifra. El "~150 salidas/año" venía del n=151 de la calibración
  de días (todo el registro, no 12 meses); el conteo real de 12 meses es 95 (84 tiendas + 11 oficinas).
  El bloque ahora dice Q6.4 millones (≈ Q76,600 por salida, piso: sin oficinas ni salidas sin vacante),
  relación 8.8 veces el primer año y 12 veces después. **Pendiente:** la tesis ("más de 150 vacantes",
  "más de la mitad de la empresa"), el retorno ("8–10 de las ~150 salidas") y las filas "Por qué" de los
  puntos 3 y 4 siguen usando el 150 y hay que alinearlos al tablero (95 salidas, ~un tercio).

## Propuesta: "por qué" de cada meta en "Cinco problemas, cinco respuestas" (2026-09-03)

- Pedido de Oscar: que cada uno de los cinco puntos diga por qué la meta prometida es alcanzable, no
  solo cuál es. Se agregó una fila "Por qué" (etiqueta en ámbar, texto en gris) antes de cada "Meta":
  1) una persona cierra ~12–13 vacantes/mes con mediana 16 días → con dos entrevistando, cola + nuevas
  cabe en 60 días y el tiempo baja a la mitad; 2) con vacantes <10 días quedan 3–4 abiertas a la vez,
  cubribles por dos comodines; 3) 84% renuncias y mediana 4.7 meses = ventana del plan 30/60/90; la meta
  58%→25% es evitar ~50 de ~87 salidas tempranas; 4) Q529k ÷ Q55–72k = 7–10 salidas, 10% de ~87 = ~9;
  5) el diagnóstico de SSO ya está cotizado, faltan horas: 43 tiendas en 90 días = 3–4 por semana.
  Todo sale de cifras que ya están en la misma página; no se agregó ningún dato nuevo.
- Se republicó el artefacto privado "Fortalecimiento de RRHH" (misma URL) y se regeneró
  `public/propuesta.html` cifrado con la misma clave (verificado en navegador: abre con la clave,
  rechaza una incorrecta, muestra las 5 filas). El memo Word y la chuleta no se tocaron.

## Propuesta reestructurada: tres prioridades acordadas con Comercial (2026-09-03)

- Oscar acordó con el área Comercial el orden: 1) analista de RRHH para entrevistas, 2) un segundo
  comodín de tiendas (mismo perfil que la coordinadora, para que ambas cubran las plazas que quedan
  en el aire), 3) capacitadores de área — perfiles nuevos de tiempo completo que capacitan y después
  dan seguimiento y desarrollo a la gente de su área. Ya NO se propone que vendedores capaciten con bono.
- Costos base: Q4,500 + Q4,500 + 5×Q4,500 = Q31,500/mes (≈ Q44,100 con prestaciones ≈ Q529,000/año);
  opción por fases (prioridades 1 y 2) Q9,000/mes. Benchmark: 1.9 por cada 100 con 1+2; ~3.7 con las tres.
- Se regeneraron `public/propuesta.html` (cifrada), el memo Word, la propuesta docx de Oscar y la chuleta.
- Garantía (decisión tomada con Comercial, 2026-09-03): la garantía de Q4,500 se evalúa caso por caso a
  los 4 meses y se extiende solo a quien valga la pena. La página ya NO pide aprobar el piso permanente ni
  la "garantía que se gana" (se quitó la calculadora del escenario A y el piloto); la sección queda como
  información + la propuesta sin costo de descuentos con tope. Paquete total = solo las tres prioridades.

## Sección interna cifrada (2026-09-02) — SUPERADA el 2026-09-07: la propuesta ahora es abierta

- `public/propuesta.html` es la **propuesta interna para Gerencia** (fortalecimiento de RRHH y
  escenarios de compensación), publicada **cifrada** — AES-256-GCM con clave derivada por
  PBKDF2-SHA256 (600k iteraciones). Al repo y al sitio solo llega texto cifrado: sin la clave
  no hay nada legible, por eso puede vivir en el repo público sin violar la regla de privacidad.
- La página **no está enlazada** en el menú público a propósito; se accede por URL directa
  (`/propuesta.html`) y Oscar comparte la clave solo con quien corresponde.
- La fuente en claro vive fuera del repo (`.private/propuesta-fuente.html`, gitignoreado) y la
  clave en `CLAVE_PROPUESTA` (variable de entorno o `.env` local, como SHEET_ID). Regenerar o
  rotar la clave: `CLAVE_PROPUESTA="..." node scripts/cifrar_propuesta.mjs` y commitear el
  `public/propuesta.html` resultante. El contenido en claro también existe como artefacto privado
  de Claude y documentos Word en poder de Oscar.

## Decisiones firmes

- Modelo con **4 tipos de tienda** (AA/A/B/C, archivo de Oscar con marcas A2K/ABIQ/FRIOTEC).
  Ventas por tipo = puntos medios: AA Q1.2M · A Q750k · B Q400k · C Q200k (editables en Simulador).
- Canales de atracción sin Telo; "Internet" es gasto aparte y se queda (confirmado por Oscar).
- Modelo ampliado (Oscar, 2026-09-01): se suma el **jefe de RRHH** (Q8,000, 100% en reclutar,
  repartido entre las contrataciones del mes → Q800 por contratación) y la coordinadora baja a
  Q4,000. Controles del Excel: renuncia A Q72,262 · B Q55,012 · despido A Q76,762 · B Q59,512 —
  validados en cada deploy por `scripts/validar_modelo.mjs` con los salarios de entonces.
- Recalibración (Oscar, 2026-09-08): vendedor nuevo Q4,500 (curva) · vendedor que sale Q6,500
  (indemnización) · jefe de tienda Q8,000 · coordinadora Q4,500 · antigüedad en meses · gastos de
  reclutamiento fijos. Controles vigentes: renuncia A Q71,294 · B Q54,044 · despido A Q75,794 ·
  B Q58,544.
- Calibración con datos reales: **mediana 16 días / promedio 22** de vacante (n=151 cerradas con
  dato; 74 cerradas sin fechas ni días quedan fuera). Corregido 2026-08-31 tras el reclamo de Oscar:
  un bug convertía celdas vacías en 0 días. La mezcla real: 84% renuncias / 16% despidos.
- `SHEET_ID` solo en `.env` local (gitignoreado) y secret de Actions. Pipeline con verificación
  anti-fugas que aborta si detecta datos personales. Pestañas con nombres/DPI/sueldos ignoradas.
- Zona 9 marcada como tienda cerrada (ya no existe).
- Dotación típica de tienda (Oscar, 2026-09-01, **afinable más adelante**): máximo 3 vendedores +
  1 jefe de tienda + 1 asistente. Sustenta el 15% de impacto en ventas del simulador: un vendedor
  menos = 20–33% de la capacidad de venta, así que 15% asume que el equipo cubre buena parte.

## ✅ HECHO 2026-09-16: Abi Q vuelve a salidas, rotación y vacantes (sin costo); Friotec sigue fuera

- Oscar preguntó si se podía contar a Abi Q en salidas y rotación aunque no en el costo. Sí: el pipeline ahora
  tiene dos listas. `MARCAS_EXCLUIDAS` = solo Friotec (fuera de todo). `MARCAS_SIN_COSTO` = Abi Q: entra a las
  cifras principales de salidas (472 de 474 bajas; 48 son de Abi Q), a la rotación calculada total/comercial
  (total ago 2026: 46.6% con 265 activos; Americana 45.5%, Abi Q 62.9%) y al control de vacantes (25 filas).
- Costo: en `porTipoTienda` las salidas de Abi Q van bajo `'sin costo'` (no bajo AA/A/B/C), así el Resumen no las
  multiplica por el costo por salida y lo dice: "19 salidas de Abi Q no se costean todavía…" (últimos 12 m,
  Comercial). Con la marca Abi Q elegida, el costo aparece como "Sin costear" y no se muestra la tarjeta
  "cuesta cada salida". La tarjeta de plazas abiertas descuenta la vacante de Abi Q.
- Sitio: vuelve el desplegable de marca (Todas · Americana · Abi Q); el mapa muestra otra vez las 5 tiendas
  Abi Q (Diana Mendez reaparece) con salidas y motivos pero "sin costear" (Q0 en sumas de supervisor y
  departamento, con nota al pie); la tabla de rotación por marca lista Total · Comercial · Americana · Abi Q.
  Nota de alcance en todas las páginas: "Friotec queda fuera… Abi Q cuenta en salidas, rotación y vacantes,
  pero no en el costo (falta su modelo)".
- Al validar rotación: el indicador manual del sheet incluye Abi Q y Friotec; el calculado ahora incluye Abi Q
  (solo falta Friotec, 1 activo). Validador del modelo de costo: los 4 controles cuadran.
- **Tabla "Indicador manual vs. calculado" retirada del sitio (Oscar, 2026-09-16, más tarde):** el CEO no debe ver
  diferencias entre dos fuentes que resten confianza a los datos. Sigue en `rotacion.json → calculado.comparacion`
  para validar por dentro: leerla desde el JSON (o con node) cuando haga falta revisar si el calculado cuadra con
  lo que llena a mano el jefe de RRHH. Al 2026-09-16 (Comercial, Abi Q ya dentro del calculado): diferencias de
  −1 a −4 pts en 2025 y mar–jul 2026, +2 en ene–feb 2026; jul 2026 manual 46.7% vs calculado 42.5%.
- Sheet corregido por Oscar (2026-09-16): la celda de días transcurridos de la vacante 208 (San Benito, jefe de
  agencia) tenía un 61 pegado a mano en vez de la fórmula HOY()-solicitud; el tablero mostraba 85 (correcto,
  cuenta desde la solicitud). Ojo: si otras filas cerradas sin fecha de cierre tienen valores pegados, el pipeline
  los usa tal cual para días de cobertura.
- **Propuesta = una sola (Oscar, 2026-09-16, segunda ronda):** ya no hay "Alternativa 2" frente a cuatro
  propuestas. La Sección 2 se llama "La propuesta" y contiene solo el reparto discutido con Gerencia (chip
  "Discutida con Gerencia · pendiente de aprobación"): tabla Necesidad → Qué se hará, "Por qué conviene" y "Lo que
  queda por definir al aprobarla", seguido de "Detalle A" (capacitador comercial por región, sigue sirviendo
  `?solo=capacitador`) y "Detalle B" (métrica de cultura). Se retiraron las antiguas propuestas 1 (asistente para
  el jefe de RRHH, traslado desde Garantías) y 2 (segundo comodín de RRHH) y sus supuestos en propuesta-datos.js;
  `personasNuevasRRHH` = 0. La conclusión y la portada ("el problema y la propuesta") ya no numeran propuestas. El
  anexo 6 pasó a "Tamaño de RRHH frente al sector" y dice con honestidad que RRHH sigue por debajo del mínimo.
- **Primera semana en una tienda que NO es la suya (Oscar, 2026-09-16, tercera ronda; corregido la misma noche):**
  nuevo punto 1.3 del problema ("Capacitar al nuevo en su propia tienda: termina haciendo de todo, menos aprender a
  vender"): su jefe de agencia y su supervisor le piden tareas ajenas a su inducción (caso típico: lo mandan a
  volantear sin aviso, sin enseñarle y sin zapatos cómodos) y luego lo despiden por "no es pilas"; la página lo llama
  injusto con la persona y caro para la empresa. Razones de salida pasó a 1.4. El detalle A (capacitador) suma el
  bloque "La primera semana, en una tienda que no es la suya" (una semana en una tienda de la región distinta a la que
  va a ocupar, de preferencia la del capacitador; solo el capacitador dispone de su tiempo; las tareas de campo se
  enseñan y se avisan; nadie se evalúa por lo que no se le enseñó). La tabla de la propuesta, "Lo que queda por
  definir" y la conclusión lo recogen. OJO: la primera versión decía "lugar fijo fuera de la tienda"; Oscar lo corrigió:
  sigue siendo UNA tienda, pero no SU tienda.
- Pendiente detectado (no tocado): el pie de "De dónde salen los datos" del Resumen sigue diciendo que no se
  usan las pestañas de altas ni la base de datos general; desde el 2026-09-09 sí se leen (solo conteos).

## ✅ Cierre del 2026-09-09 (última hora): Abi Q y Friotec fuera de todas las cifras (SUPERADO el 2026-09-16 para Abi Q)

- Oscar: "no es justo que Abi Q afecte números sin tener las respuestas". `MARCAS_EXCLUIDAS` en el pipeline saca
  sus filas (y las de Friotec) de salidas, vacantes y de la rotación calculada total/comercial. Sus datos siguen
  publicándose aparte (porMarca, calculado.series) para reactivarlas cuando haya respuestas. El desplegable de
  marca desaparece del sitio (solo queda Americana) y el mapa oculta sus tiendas; Diana Mendez (solo Abi Q) deja de
  aparecer en supervisores. La nota de alcance de cada página dice que quedan fuera.
- Datos que dio Oscar: "A2K, ABIQ" = administrativos (corporativo); Oscar ya los renombró en la BASE DE DATOS GENERAL como ADMINISTRACION (27 activos) y el pipeline los cuenta en Americana. CEDI y Logística son lo mismo: Chiquimula
  bajo Dulce Vidal; zona 12 (Guatemala) bajo David Hernández y/o César Tejeda.
- Ojo al validar rotación: el indicador manual del sheet sí incluye Abi Q; el calculado ya no. La tabla lo avisa.

## Qué sigue (cierre del 2026-09-09, en orden de prioridad)

1. **Validar el indicador calculado** un par de meses contra el manual (tabla "Indicador manual vs.
   calculado" en Rotación). Preguntar al jefe de RRHH por las bajas de ene-feb 2026 que no contó (manual 8 y
   22; SALIDAS 12 y 26). Cuando cuadre, dejar de llenar la pestaña manual.
2. **Decidir qué hacer con los 20 del corporativo con marca "A2K, ABIQ"** (hoy cuentan en Americana).
3. **Modelo de costo propio para Abi Q** en el Simulador: faltan sus salarios (vendedor nuevo, vendedor que
   sale, jefe de tienda) y si su curva de aprendizaje es distinta. Desde el 2026-09-16 Abi Q NO se costea
   (sus salidas van bajo 'sin costo'); con el modelo, quitarla de `MARCAS_SIN_COSTO` (pipeline y comun.js).
4. **Friotec** queda fuera del sitio hasta que sus fuentes cuadren (ALTAS 4 · SALIDAS 2 · BASE 1 activo).
5. **Sheet "Registro de tiendas":** borrar las dos observaciones viejas (Pradera Chiquimula, Santa Catarina
   Mita); confirmar que Santa Catarina Mita ("Catocha") está activa; Santa Cruz abre el 3 de octubre (tipo por
   definir). Pendiente de largo plazo: que el pipeline lea ese Sheet en vez de config/tiendas.json.
6. **Textos de los globos de motivos** (propuesta-datos.js → detalleMotivos): solo hay Clima laboral, Salario y
   Horarios; Oscar puede dar frases para los demás motivos.
7. ~~AGENTS.md~~ borrado el 2026-09-09.

## Pendientes (no bloquean nada)

- (2026-09-08) Sheet: agosto 2026 en DATA INDICADOR ROTACION aún no tiene data (Oscar: la data va
  hasta julio); el pipeline deja fuera cualquier mes con altas/plantilla pero sin bajas y lo avisa
  en meta.json — entra solo cuando lo llenen. Tres salidas con días laborados negativos (abr 2026,
  feb 2024, ago 2024). `propuesta-datos.js` dice 43 tiendas (≈ las 44 Americana activas del archivo
  de tiendas; las 51 incluyen 5 Abi Q y 2 Friotec) y 5 regiones (no se muestran en la página).

1. **RESUELTO 2026-09-03** (clasificación de Oscar en config/tiendas.json: Cayalá → Abi Q AA; Pradera Concepción → Abi Q A; CLM = Concepción Las Minas A; Central = Quezaltepeque Central AA; Peque 2 = Quezaltepeque 2 A; "Pradera 2 *" A con asterisco porque no se sabe cuál Pradera; Abi Q Online A; Catocha y Petapa cerradas. Solo quedan sin tipo tiendas cerradas, así que el supuesto del Resumen solo cubre sus salidas históricas). Antes — **Tiendas sin tipo**: Catocha, Petapa, Pradera Concepción (Americana), Pradera 2, Central,
   Peque 2, CLM, Abi Q Online. Desde 2026-09-01 sus salidas SÍ se costean en el Resumen con un
   **supuesto editable** (default 80% tipo B, resto C — pedido de Oscar, rotulado como supuesto).
   Cuando Oscar las clasifique → editar `config/tiendas.json` y hacer push; el supuesto
   desaparece solo y el costo pasa a ser dato.
2. En el Excel de tiendas de Oscar hay una **fila tipo B sin nombre** — preguntarle cuál es.
3. El Excel del modelo de Oscar aún tiene la fila "Telo" en la hoja Despido y fórmulas de
   Tienda B mal referenciadas en su Resumen (suman columna B corrida una fila). No afecta al
   dashboard; es limpieza de su archivo.
4. **CONFIRMADO 2026-09-03** por Oscar (y además Cayalá y Pradera Concepción solo existen como Abi Q: el pipeline resuelve ambos nombres a la tienda Abi Q aunque la fila diga AMERICANA). Antes — Asumimos "Pradera CSV" (ABIQ) = la tienda Abi Q de Pradera Concepción — Oscar no lo ha corregido,
   así que se da por bueno.
5. En el sheet, la vacante 219 (Jefe agencia, Abiq Chiquimula) tiene empresa "AMERICANA" siendo
   tienda Abi Q — dedazo para que Oscar corrija en el sheet (el dashboard la muestra tal cual).
   Nota: Abi Q Chiquimula tiene DOS vacantes abiertas (Jefe agencia y Asesor ventas), no es error.

## Preguntas pendientes para Abi Q y Friotec (Oscar las pidió al cierre del 2026-09-09)

**Abi Q — costo por salida (Simulador):** salario del vendedor nuevo (primeros meses) y del vendedor promedio
que sale · salario del jefe de tienda · ¿hay comodín/coordinadora de RRHH que cubra sus tiendas? · meses de
curva de aprendizaje y productividad durante la curva · gastos de reclutamiento y contratación si difieren
(kit, polígrafo, viáticos, pauta) · % de impacto en ventas por vendedor faltante (Americana usa 15%).
**Abi Q — tiendas:** venta mensual típica de Cayalá, Oakland, Pradera Concepción, Chiquimula y Online (para
confirmar AA/A/B/C) · dotación típica por tienda (vendedores, jefe, asistente) · ¿Abi Q Online tiene personal
propio? · ¿Abi Q Chiquimula comparte personal con Chiquimula Centro?
**Abi Q — plantilla y registro:** ¿los 20 del corporativo con marca "A2K, ABIQ" van a Americana, se reparten
o quedan aparte? · ¿qué marca llevan oficinas, CEDI y logística en ALTAS/SALIDAS/BASE (hoy AMERICANA)? ·
¿la plantilla actual de Abi Q son de verdad 17 personas (BASE DE DATOS GENERAL)?
**Friotec:** ¿sigue operando y con cuánta gente en Chiquimula y Puerto Barrios? (BASE: 1 activo · ALTAS: 4 ·
SALIDAS: 2, no cuadran) · ¿su personal está con marca FRIOTEC o como AMERICANA en las pestañas? · ¿es parte
de Comercial y tiene supervisor propio (hoy Myra y Sergio)? · ¿se mide aparte o se suma a Americana? Si
aparte: ventas típicas y salarios.
**Ambas:** ¿el "total empresa" del CEO debe incluir las tres marcas? · criterio único para el personal
compartido, aplicado igual en ALTAS, SALIDAS y BASE.

## Cómo retomar

Abrir `D:\Proyectos\DASHBOARD RRHH` y preguntar "¿en qué nos quedamos?". Comandos útiles:
`npm run actualizar` (regenerar datos con el .env local), `node scripts/validar_modelo.mjs`
(controles del modelo), `node scripts/exportar_tiendas.mjs` (Excel del registro de tiendas),
`node scripts/generar_mapa.mjs` (contornos del mapa), `npx --yes serve -l 4173 public` (sitio local;
ojo: `serve` recorta la parte "?" de las URL, por eso los enlaces internos usan "#").
Para cambios: editar → commit → push (el push despliega solo; `gh workflow run actualizar.yml` publica
sin esperar a las 6:00). Último cierre: 2026-12-22 (página TCIs).
