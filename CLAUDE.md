# Dashboard RRHH

Dashboard web estático en español para el CEO (uso principal: teléfono). Unifica el modelo
de costo de rotación por tipo de tienda, el control de vacantes y la rotación mensual de RRHH.
Proyecto interno de Oscar (gestor de RRHH), no es para un cliente externo.

## Stack y despliegue

- Sitio estático → **GitHub Pages**: https://oscarim79.github.io/dashboard-rrhh/
  Repo público: https://github.com/Oscarim79/dashboard-rrhh (la cuenta "oscarimorales" que
  mencionaba la spec no existe; Oscar confirmó usar su cuenta real `Oscarim79`).
- Datos: Google Sheet compartido con enlace, descargado como xlsx por
  `scripts/actualizar_datos.mjs` → genera `public/data/vacantes.json` y `public/data/rotacion.json`.
- GitHub Action cada hora de 6:17 a 20:17 Guatemala (antes una vez al día; ver ESTADO 2026-10-14)
  + `workflow_dispatch`: descarga → sanitiza → build → Pages.
- **Vigilante del sheet (Oscar, 2026-12-21):** GitHub no cumple el "cada hora" (corría ~4 veces al día, con horas de
  retraso). `.github/workflows/vigilar-sheet.yml` arranca cada 2 h (6:07–18:07 GT; la corrida nueva reemplaza a la
  anterior) y `scripts/vigilar.mjs` revisa el sheet cada 15 min de 6:00 a 21:00: corre el pipeline, compara los JSON
  (sin "generado") con los publicados y, si cambió algo, dispara `actualizar.yml`. También llama al API "enable" de
  ambos workflows para que GitHub no apague los horarios tras 60 días sin commits. Prueba local:
  `SIN_PUBLICAR=1 DURACION_MIN=1 node scripts/vigilar.mjs`.
- **Meses mal escritos en el sheet (2026-12-21):** `mesDe` en el pipeline tolera errores de dedo ("NOVIEMBRFE"),
  abreviaturas, inglés y los acumulados "ENE-JUL" (= julio) de Comercial 2024; antes esas filas se perdían y el sitio no
  mostraba noviembre. El pipeline avisa (log, meta.json y advertencia en la corrida de GitHub) si una pestaña de
  rotación llega a un mes anterior al último mes cerrado de SALIDAS.
- Node 20, paquete `xlsx` (SheetJS) para leer el Excel.

## Comandos

- `npm run actualizar` — descarga el sheet y regenera los JSON (usa `.env` local).
- (El dev server / build se definirán al construir el dashboard.)

## REGLA INNEGOCIABLE: privacidad (el repo y el sitio son públicos)

1. El `SHEET_ID` vive SOLO en `.env` local (gitignoreado) y en el secret `SHEET_ID` de
   GitHub Actions. Jamás en código, README, commits ni logs.
2. Ningún dato personal puede llegar a `public/`, al bundle ni al repo: nombres de candidatos,
   `¿A QUIEN REEMPLAZA?`, jefes directos, solicitantes, entrevistadores, DPI, teléfonos, sueldos.
   **Tercera excepción (Oscar, 2026-09-09, para la rotación por marca):** las pestañas ALTAS y BASE DE
   DATOS GENERAL se leen SOLO para contar (altas por mes, marca y área; activos por marca y departamento);
   jamás se lee nombre, DPI, teléfono, sueldo ni otro dato individual. Con eso el pipeline calcula el
   indicador de rotación por marca (`rotacion.json → calculado`). **Ampliación (Oscar, 2026-10-07, "los que sí
   se quedan"):** de la BASE DE DATOS GENERAL también se cuenta la **antigüedad de los activos** (fecha de alta →
   hoy) por rango, departamento, puesto, supervisor y agencia (`public/data/estabilidad.json`,
   `scripts/lib/estabilidad.mjs`); siguen siendo solo conteos, ninguna fila individual. La sección "Los que sí se
   quedan" va al final de Salidas. **"Equipo activo hoy" en el Resumen (Oscar, 2026-10-12):** de los mismos activos se
   cuenta cuántos son vendedores, jefes de tienda, supervisores y "administrativo" (= todos los demás puestos), deducido
   del texto del puesto (`grupoPuesto` en `scripts/lib/estabilidad.mjs` → `porGrupoPuesto` por alcance); el log del
   pipeline lista qué puestos cayeron en cada grupo para revisarlo. Foto de hoy: no depende del período. Jefe rotativo
   (comodín que cubre plazas) y servicios varios cuentan en administrativo (Oscar, 2026-10-12). El "por qué se quedan" NO existe en el sheet: el pipeline lee una pestaña
   PERMANENCIA (columna MOTIVO DE PERMANENCIA) si algún día RRHH la crea; mientras, la página dice qué falta.
   Excepción acordada con
   Oscar (2026-08-31): la pestaña SALIDAS sí se lee, pero SOLO se publican conteos agregados
   (razón, sub-motivo, género, área, marca, agencia, rangos de antigüedad) — jamás filas
   individuales. **Cambio (Oscar, 2026-09-09, pedido del CEO):** el desglose de salidas **por supervisor
   o jefe, con nombre**, SÍ se publica (`porSupervisor` en cada desglose de salidas.json: bajas,
   renuncias, despidos y antes de 6 meses por supervisor). Oscar lo decidió sabiendo que el sitio es
   público y tras la advertencia de que son personas identificables; 'SUPERVISOR' salió de la lista
   anti-fugas. De los colaboradores que salieron sigue sin publicarse nada individual.
   **Cuarta excepción (Oscar, 2026-10-14): pestaña PERSONAL ESTABLE** (asesores y jefes de agencia con 2 años o
   más, armada a mano por RRHH). Trae nombre, DPI, NIT, afiliación, link del DPI, teléfono, nacimiento y dirección:
   NADA de eso se lee. Solo puesto, agencia, fecha de alta, género, edad, estado civil, marca, área y región
   (supervisor), y se publican solo conteos de UNA dimensión a la vez (nunca cruces tipo tienda × edad); un alcance
   con menos de 5 personas publica solo su total (`contarPersonalEstable` en `scripts/lib/estabilidad.mjs` →
   `estabilidad.json → personalEstable`; sección "Personal estable: quiénes son" al final de Salidas). Ojo: esa
   pestaña tiene las fechas escritas día/mes (el resto del sheet es mes/día) y sus columnas RANGO DE EDAD, TOTAL AÑOS
   LAB y RANGO ESTABILIDAD son valores fijos que no cuadran; el pipeline detecta el día/mes y cuenta la antigüedad
   desde la fecha de alta. **Publicada el 2026-11-11 sin la lista "tiendas activas sin nadie del grupo"** (Oscar: a la
   pestaña le faltan personas y la lista salía con tiendas de más); esa lista va solo al log del pipeline.
   Segunda excepción (Oscar, 2026-09-07): la pestaña CONTROL DE INTEGRACIÓN (llamadas de
   seguimiento a nuevos) se lee SOLO para contar, por año y departamento, cuántos tienen cada
   llamada marcada (`public/data/integracion.json`). Nombres y respuestas jamás se leen.
3. `scripts/actualizar_datos.mjs` corre una verificación final anti-fugas (encabezados prohibidos,
   patrones de DPI de 13 dígitos y teléfonos de 8 dígitos). Si detecta algo: aborta sin publicar.
4. Los xlsx descargados van a `.data/` (gitignoreado), nunca al repo.

## Registro de tiendas y mapa (2026-09-09)

- Hasta el 2026-10-12 el registro maestro era el Google Sheet "Registro de tiendas — Corporación Americana" (Drive
  de Oscar), espejado a mano en `config/tiendas.json` (tipo, marca, activa, alias, supervisor, departamento,
  municipio, lat/lon del centroide INE). **Desde el 2026-10-12 manda la pestaña TIENDAS del sheet de RRHH** (ver
  abajo); el JSON sigue aportando coordenadas y alias. `scripts/exportar_tiendas.mjs` genera el Excel desde el JSON.
- `public/mapa.html`: mapa por departamentos (contornos en `public/geo/mapa-gt.json`, generados por
  `scripts/generar_mapa.mjs`) coloreado por supervisor, con un punto por tienda; el pipeline publica
  `public/data/tiendas.json` para alimentarlo. Colores por supervisor en `COLOR_SUPERVISOR` (comun.js).
  El mapa tiene semáforo por tienda, línea de tiempo mes a mes, comparación del supervisor con sus pares
  y costo estimado (mismo cálculo que el Resumen). El Resumen enlaza al mapa con `mapa.html#sup=Nombre`.
  Las fichas muestran motivos de salida por tienda/departamento (`porAgencia` en salidas.json; Oscar
  2026-09-09). En escritorio la página Mapa lleva el menú arriba (`body.pagina-mapa`).
- **Pestaña TIENDAS del sheet de RRHH (Oscar, 2026-10-12) = registro maestro de tiendas.** Oscar agregó al sheet una
  pestaña de tiendas (Tienda · Marca (A2K = Americana) · Tipo · Estado · Supervisor / región · Departamento ·
  Municipio…). El pipeline la detecta por encabezados al inicio (`columnasTiendas` en `scripts/lib/tiendas.mjs`) y
  `unirRegistro` la empareja con config/tiendas.json por nombre o alias dentro de la misma marca ("Tienda X" → X; en
  Abi Q también "ABIQ X"). **Manda la pestaña** en qué tiendas hay y en su marca, estado, supervisor y ubicación;
  config/tiendas.json queda para lo que la pestaña no trae: coordenadas, nombre canónico (con el que se cruzan las
  salidas por tienda) y alias. **El tipo AA/A/B/C NO sale de la pestaña** para tiendas ya clasificadas: manda la
  clasificación por ventas de config/tiendas.json (Oscar, 2026-10-12, "dejar la clasificación de antes"); el tipo de
  la pestaña solo se usa si la tienda no tiene tipo en el JSON (p. ej. Santa Cruz) o es nueva. Para reclasificar una
  tienda, cambiar `tipo` en config/tiendas.json. Ese registro unido alimenta el reconocimiento de tiendas en vacantes y salidas (y el tipo
  para el costo), el mapa (`tiendas.json`) y el conteo del Resumen (`tiendas.json → conteo`). Tiendas de config que no
  están en la pestaña quedan inactivas (no salen en el mapa; su historial sigue resolviendo). Avisos en meta.json:
  tienda nueva sin pareja (se ubica por su municipio si hay coordenadas), activa en config pero no en la pestaña,
  ubicación cambiada sin coordenadas, tipo distinto en la pestaña (se mantiene el del JSON). Sin la pestaña, todo sale de config/tiendas.json.
- **Coordenadas exactas y Abi Q Zona 10 (Oscar, 2026-11-11).** Las coordenadas de config/tiendas.json salen, donde
  había, del "Directorio Unificado Corporación Americana.xlsx" de Soporte Técnico (ubicación de Google Maps / Waze,
  validada a ≤ 6 km de la cabecera del municipio; las demás siguen en la cabecera INE). Ese archivo trae correos,
  teléfonos y nombres de encargados: no entra al pipeline ni al repo; se importó una vez a mano. El mapa reparte en un
  circulito las tiendas a menos de ~5 km entre sí (`JUNTAS` en pag-mapa.js). **Abi Q Zona 10 reemplaza a Oakland Mall**
  (cerró o se mudó): Oakland queda inactiva con sus alias para su historial. Ojo: hoy la pestaña TIENDAS solo trae
  #, Tienda, Tipo y Marca (sin Estado, supervisor ni ubicación, que salen de config/tiendas.json); una tienda que
  cierra se quita o se renombra en la pestaña.

## Modelo de costo — valores de control

Con los parámetros por defecto de la especificación, el simulador DEBE reproducir:
renuncia A = Q71,831 · renuncia B = Q54,581 · despido A = Q76,101 · despido B = Q58,851.
Si no cuadra, el bug está en la implementación, no en los controles.
El Excel de referencia es `J:\Mi unidad\RRHH\COLABORADORES\COSTO DE ROTACIÓN POR TIPO DE TIENDA - AJUSTADO 0825.xlsx`.

**Detalles verificados contra el Excel (2026-08-31) — sin esto los controles NO cuadran:**
- Semanas por mes = **4.33** (no 4.3333): jefe A/B = Q7,205.54 · coordinadora = Q3,325.64.
- El 4º canal de atracción difiere por escenario: **Renuncia usa "Internet" Q5,000/mes → Q500**
  prorrateado; **Despido usa "Telo" Q2,700/mes → Q270**.
- El Excel además trae mezcla: 60% renuncias / 40% despidos (la real del sheet es ~84/16).

**Acuerdo final (Oscar, 2026-08-31):** sin Telo; canales = Pauta en Redes Q5,000/mes +
Volanteo Q5,000/bim + Radio Q2,000/bim + Internet Q5,000/mes (Internet es gasto aparte,
confirmado).

**Ampliación (Oscar, 2026-09-01):** se suma el **jefe de RRHH** (Q8,000, 100% de su tiempo
en reclutar, repartido entre las contrataciones del mes igual que la publicidad → Q800 por
contratación) y la coordinadora baja a **Q4,000**. Controles del Excel (ventas 275k/160k):
renuncia A Q72,262 · B Q55,012 · despido A Q76,762 · B Q59,512 —
`scripts/validar_modelo.mjs` los verifica en cada deploy pasando los salarios de entonces.

**Calibración de salarios (Oscar, 2026-09-08):** el salario del vendedor se separa en dos:
`salarioNuevo` **Q4,500** (lo que gana en sus primeros meses; alimenta la curva) y
`salarioVendedor` **Q6,500** (promedio del que sale; base de la indemnización). Jefe de tienda
**Q8,000**, coordinadora de RRHH **Q4,500**. La antigüedad del despedido va en **meses**
(`mesesServicio`, indemnización proporcional). Los gastos de reclutamiento y contratación
(kit, polígrafo, viáticos, pauta, volanteo, radio, internet, contrataciones/mes, jefe de RRHH)
son **fijos**: en el Simulador se muestran sin slider. Controles vigentes con los valores por
defecto: renuncia A Q71,294 · B Q54,044 · despido A Q75,794 · B Q58,544 (también en el validador).
**Gastos de reclutamiento desde el sheet (Oscar, 2026-12-21, "conéctalo al sheet"):** pauta, volanteo, radio,
internet, kit, polígrafo y viáticos de reclutamiento salen de las filas FIJO de la pestaña PRESUPUESTO RRHH (por
concepto: PAUTA / VOLANTE / RADIO / INTERNET / KIT / POLIGRAF / VIATICO solo en un rubro de RECLUT; nunca el rubro de
personal). `leerPresupuesto` publica el **gasto del mes** de cada uno en `meta.json → modeloCosto` (`pautaMes`,
`volanteoMes`… `viaticosMes`; se publica aunque el presupuesto no pase el anti-fugas) y `aplicarGastosDelSheet`
(modelo.js) lo convierte y aplica a `PARAMS_DEFECTO` al cargar (en `cargarDatos` de comun.js y en pag-mapa.js):
volanteo y radio ×2 (por bimestre); kit, polígrafo y viáticos ÷ `contratacionesMes` (10) = costo por contratado.
Lo que la pestaña no traiga se queda con el valor del código. El validador fija esos montos en los acordados para que
los controles no dependan del sheet. El log del pipeline dice qué valores usó. **Los salarios del jefe y la
coordinadora de RRHH NO se conectan** (expondría el sueldo de personas identificables; la planilla solo sale como total).
**Polígrafo para todos (Oscar, 2026-12-21):** todos los contratados pasan polígrafo (antes "el que lo requiera"); el
modelo ya lo cobraba en cada contratación, así que el costo no cambió; en la pestaña va como Q3,000 × contrataciones del mes.
**Contrataciones al mes = promedio real (Oscar, 2026-12-21, "toda la empresa"):** `contratacionesMes` ya no es un 10
fijo en el sitio: el pipeline publica en `meta.json → modeloCosto.contratacionesMes` el promedio de altas de los últimos
12 meses cerrados de la serie `total` del indicador calculado (pestaña ALTAS, toda la empresa sin Friotec; dic 2025–nov
2026 = 199 altas → 16.6). Es el divisor de la publicidad, el tiempo del jefe de RRHH y el gasto mensual de kit,
polígrafo y viáticos (por eso en la pestaña se escribe el gasto REAL del mes, no "× 10"). No usar el control de
VACANTES como divisor: registra ~la mitad de las altas. El 10 del código queda de respaldo y en el validador.
**Supuestos del presupuesto (Oscar, 2026-12-21: crecimiento de 20% con 10 tiendas nuevas, "que todo quede súper
claro"):** filas con TIPO **SUPUESTO** en la pestaña PRESUPUESTO RRHH (no son gasto; el número va en MONTO MENSUAL; no
salen como línea). `leerSupuesto` (presupuesto.mjs) reconoce por concepto: crecimiento (%), tiendas nuevas por marca,
contrataciones para abrir y de reposición (en el año) y **"Contrataciones al mes (presupuesto)"**. Si esa última existe,
es el divisor del modelo (`modeloCosto.contratacionesMes`, `contratacionesFuente: 'presupuesto'`) en vez del promedio
real (`contratacionesReal`), porque los montos son de presupuesto y deben dividirse entre las contrataciones
presupuestadas. Solo se publican números y marcas conocidas (meta.json corre el anti-fugas general: texto libre ahí
abortaría todo). `explicarReclutamiento(mc, {largo})` (modelo.js) arma UNA explicación para Resumen (nota bajo "Cuánto
cuesta UNA salida" y "De dónde salen los datos"), Mapa (nota de costo), Simulador (nota del grupo y etiqueta de
contrataciones) y Propuesta (tarjeta "Supuestos de este presupuesto" + "Q por contratado × N" en polígrafo/kit/viáticos).
Estimación de Oscar/Claude: 16.6 reales + (32 para abrir + 12 de reposición) ÷ 12 = 20.3 → 20 al mes; polígrafo
Q60,000, kit Q9,000, viáticos Q30,000 al mes. Plantilla con esas filas y notas: `scripts/generar_plantilla_presupuesto.mjs`.
La "coordinadora de RRHH" del modelo es el **comodín** que RRHH manda a la tienda a cubrir la
plaza (fila "Apoyo Coordinadora RRHH" del Excel); por eso está junto al jefe de tienda en
"Cobertura interna" y se multiplica por la fracción de vacantes en que sí va.
Ojo: el Excel de Oscar aún tiene la fila Telo en su hoja "Despido" (por eso su Resumen dice
Q76,101); el dashboard implementa el modelo acordado, no ese residuo.

## Selector General / Comercial (CEO, 2026-09-07)

- Todas las páginas del tablero llevan el selector (por defecto **Comercial**; se recuerda en
  localStorage y admite `?depto=general|comercial`). Salidas y rotación se filtran directo por la
  columna de área del sheet. **La pestaña de vacantes NO trae departamento**: el pipeline lo deduce
  del puesto (`REGLAS_DEPTO` en `scripts/actualizar_datos.mjs`; si aparece una columna
  DEPARTAMENTO, manda ella). El Simulador no cambia de modelo, solo de calibración.
- **Filtro por marca (global, Oscar 2026-09-09):** desplegable en la barra de período (`MARCAS` /
  `marcaActual()` en comun.js). `salidas.json → porMarca.{americana,abiq,friotec}` y `vacantesDe` filtra
  filas por empresa. Con marca elegida el selector General/Comercial no aplica. Rotación usa el
  **indicador calculado** (`rotacion.json → calculado.series.{total,comercial,americana,abiq,friotec}`:
  bajas de SALIDAS + altas de ALTAS + activos de BASE DE DATOS GENERAL, plantilla reconstruida hacia
  atrás, misma fórmula del manual: bajas acumuladas ÷ promedio(inicio, fin)); `comparacion` lo contrasta
  con el manual. La marca "A2K, ABIQ" (corporativo compartido) cuenta en Americana.
  **La tabla "Indicador manual vs. calculado" NO se muestra en el sitio (Oscar, 2026-09-16):** el CEO no debe
  ver diferencias entre fuentes que resten confianza a las cifras. `comparacion` sigue en el JSON solo para
  validar por dentro; no volver a pintarla ni mencionar en copy que el manual y el calculado difieren.
- **Selector de período** (también global): `todo` · `12m` (por defecto) · `a:AAAA` · `m:AAAA-MM`.
  Vacantes se filtran por fecha de solicitud y se re-agregan en el navegador (`agregarVacantes` en
  comun.js debe seguir espejando `agregarVacantes` del pipeline); salidas usan `porMesDetalle`
  para meses sueltos; rotación por mes del indicador.
- `public/propuesta.html` es de **acceso abierto** (sin contraseña, decisión del CEO) y está en el
  menú como última opción "Propuesta" (pedido del CEO, 2026-09-07). Solo cargos, nunca nombres. Las cifras a mano (razones de salida, sueldos, comisión)
  viven en `public/js/propuesta-datos.js`. `?solo=capacitador` muestra solo el bloque del capacitador.
  **Desde 2026-09-16 la propuesta es UNA sola** (la que se discutió con Gerencia, antes "Alternativa 2":
  sin plazas nuevas en RRHH; el comodín actual vuelve a asistente, Comercial pone 2 comodines y 1 capacitador
  por región, inducción automatizada, métrica de cultura), marcada "pendiente de aprobación". Las antiguas
  propuestas 1 y 2 se retiraron; el capacitador y la métrica de cultura son "Detalle A/B" de la misma.
  **El capacitador por región también recluta (Oscar, 2026-09-23):** busca y recoge CV en su región y los pasa a
  RRHH (que filtra, entrevista y contrata); la recolección de CV es hoy el mayor freno para llenar plazas. Está en la
  tabla de la propuesta, en el detalle A ("También recluta en su región") y en la conclusión.
  **Primera semana en una tienda que NO es la suya (Oscar, 2026-09-16):** punto 1.3 del problema (en su propia tienda,
  su jefe y su supervisor desvían al nuevo a otras tareas, p. ej. volantear sin aviso, y lo despiden por "no es pilas")
  y bloque propio en el detalle A. NO es un lugar fuera de la tienda (Oscar lo corrigió): sigue siendo una tienda real,
  pero distinta a la que va a ocupar. Es un reclamo de justicia con la persona además de costo; mantener ese tono.
  **Sugerencia: rango de salario por región (Oscar, 2026-09-24):** bloque aparte `#garantia-region` después del
  detalle B, rotulado "Sugerencia" (no es parte de lo discutido con Gerencia): al menos la garantía de entrada con
  mínimo y máximo distintos por región. Sin montos en la página (se definen con Gerencia). También figura como
  punto condicional ("si se acepta") en "Lo que queda por definir al aprobarla".

- **Una asistente más en RRHH (Oscar, 2026-12-21):** por las 10 tiendas nuevas, la propuesta ya NO es "sin plazas nuevas en
  RRHH": suma una asistente (`personasNuevasRRHH: 1` en propuesta-datos.js; su costo sale de las filas PROPUESTA del rubro
  Personal de RRHH y se publica como un solo total). La alerta roja va al inicio y en el punto 6. Si se quita del sheet,
  volver a 0 y revisar los textos de la página.
- **Presupuesto de RRHH en Propuesta (Oscar, 2026-12-21).** Pestaña opcional PRESUPUESTO RRHH del sheet (TIPO
  FIJO / PROPUESTA / INVERSION, RUBRO, CONCEPTO, CARGO A, MONTO MENSUAL, MONTO ANUAL O UNICO, NOTA), leída por
  `scripts/lib/presupuesto.mjs` → `presupuesto.json` → sección "Presupuesto de RRHH" al final de la página (oculta si no
  hay montos). Antes la regla era "costos e inversión no van en la página"; Oscar pidió mostrar costos fijos y lo que
  suma la propuesta. **Privacidad:** las filas del rubro PERSONAL / PLANILLA / SALARIOS (equipo de RRHH, 3 personas
  identificables) se publican SOLO como un total por tipo y área; la columna NOTA no se publica; filas sin monto no se
  publican; si el anti-fugas encuentra algo en esa pestaña, solo se deja de publicar el presupuesto (no aborta el
  tablero). El total de RRHH cuenta solo CARGO A = RRHH; lo de Comercial/Finanzas se muestra aparte. Plantilla:
  `scripts/generar_plantilla_presupuesto.mjs`. La evaluación de costo/impacto de la propuesta es un documento privado
  (ver ESTADO.md), no va al sitio.

## TCIs de RRHH (Oscar, 2026-12-22)

- `public/tcis.html` + `js/pag-tcis.js`; metas, responsables, acciones y fórmula en `public/js/tcis-datos.js` (lo comparte el
  pipeline). Para otro trimestre: cambiar `TRIMESTRE` y `TCIS` ahí y regenerar la plantilla. Solo cargos, nunca nombres.
- `scripts/lib/tcis.mjs` → `tcis.json`: 3A sale de VACANTES y 1C/R1 de SALIDAS; el resto, de la pestaña **TCIs 2027** (se
  detecta por encabezados; se cruza por CODIGO y solo se leen los números de los tres meses). La pestaña PRUEBA TCIs trae
  metas personales de Oscar: no se lee ni se publica.
- Avance ideal = meses cerrados ÷ 3. Un mes cerrado sin anotar cuenta 0 en las medidas mensuales y dice "Falta anotar".
- **Nunca calificar a RRHH por las bajas de la empresa** (Oscar: "no somos quienes despiden o renuncian"): R1 es solo
  contexto. La única salida que sí es meta es la de personas nuevas antes de 90 días (1C, máximo 12 en el trimestre). Las metas de RRHH miden lo que RRHH sí hace. Una TCI con `sin.pausa` se muestra pero no entra en los promedios.
- Tiendas nuevas: en espera hasta que Gerencia dé fecha y lugar; no se ponen metas de contratación por ellas.

## Friotec fuera de todo; Abi Q dentro de salidas, rotación y vacantes pero SIN costo (Oscar, 2026-09-16)

- Dos listas en el pipeline. `MARCAS_EXCLUIDAS` (hoy solo **Friotec**): sus filas de SALIDAS y VACANTES no
  entran a las cifras principales (total, General/Comercial) ni a la rotación calculada total/comercial; se
  publican aparte en `salidas.json → porMarca` y `rotacion.json → calculado.series.friotec`. En el sitio el
  mapa oculta sus tiendas (`MARCAS_OCULTAS` en comun.js) y no está en el desplegable `MARCAS`.
- `MARCAS_SIN_COSTO` (hoy **Abi Q**, decisión de Oscar 2026-09-16, antes estaba excluida del todo): SÍ entra a
  salidas, rotación calculada (total/comercial) y control de vacantes, pero NO al costo porque no hay modelo
  propio (salarios y ventas de sus tiendas). Mecanismo: en `porTipoTienda` sus renuncias/despidos van bajo la
  clave **`'sin costo'`** en vez de su tipo AA/A/B/C, así el Resumen no las multiplica por ningún costo y
  muestra la nota "N salidas de Abi Q no se costean todavía"; la tarjeta de plazas abiertas descuenta sus
  vacantes; el mapa muestra sus tiendas con salidas y motivos pero "sin costear" (Q0 en las sumas). En el sitio
  la lista espejo es `MARCAS_SIN_COSTO` en comun.js. Cuando llegue el modelo de Abi Q: quitarla de ambas listas.
- Motivo de la exclusión original (2026-09-09): no hay respuestas sobre plantillas, costos y personal
  compartido (preguntas en ESTADO.md). El indicador manual del sheet incluye a ambas marcas.
- Datos de Oscar (2026-09-09): la marca "A2K, ABIQ" de la BASE DE DATOS GENERAL son los
  **administrativos** (corporativo); CEDI y Logística son lo mismo: uno en Chiquimula (Dulce Vidal) y
  otro en zona 12, Guatemala (David Hernández y/o César Tejeda).

## Qué registro cuenta qué (decisión de Oscar, 2026-09-07)

- **Salidas que se costean, mezcla renuncias/despidos, antigüedad:** registro de SALIDAS
  (`salidas.json → porTipoTienda`, `razon`, `rango`). Es el registro completo.
- **Oficinas, CEDI y regiones ('no tienda'):** se costean con el modelo con ventas = 0 (sin ventas
  perdidas), tarjeta "NT" en el Resumen.
- **Renuncia vs despido:** manda la columna OBSERVACIONES de SALIDAS (razón oficial). El SUB MOTIVO es
  lo que la persona expresó en la entrevista de salida o al jefe de RRHH, y puede no "cuadrar" con la
  razón oficial (p. ej. RENUNCIA con sub-motivo "mala actitud", o DESPIDO con "salario"). Oscar lo
  confirmó (2026-09-08): NO es error de captura ni hay que reclasificar. La mezcla real cambia por
  período (2024 ≈ 64/36, 2026 ≈ 82/18, últimos 12m Comercial ≈ 90/10).
- **Confiabilidad por fecha (Oscar, 2026-09-08):** el sheet se terminó de estructurar a mediados de 2025;
  antes la captura era menos rigurosa. Los últimos 12 meses son el corte más confiable (por eso es el
  período por defecto). **Desde 2026-09-09 el sitio NO lo dice** (Oscar lo quitó: el CEO ya lo sabe y no
  debe verse ante otros gerentes); es contexto interno, no copy.
- **"Bajas vs. plazas cerradas por mes" (Resumen, Oscar 2026-12-21):** bajas = SALIDAS por mes de baja; plazas
  cerradas = VACANTES CERRADA por mes de cierre (fecha de cierre o, si falta, solicitud + días transcurridos); fila de
  días = mediana de días para cerrar de las plazas cerradas ese mes. `pintarBajasVsCierres` (resumen.js) +
  `columnasPareadas` (graficas.js). Es la única vista que pone lado a lado ambos registros, a pedido de Oscar.
- **Días de vacante y plazas abiertas:** control de VACANTES. NO usarlo para contar salidas:
  solo registra las plazas que se abrieron (171 vs 474 bajas en todo el registro).
- **Comparativa entre años y "antes de 6 meses, por qué" (CEO, 2026-09-08 → hecho 2026-09-09):** cada
  desglose de `salidas.json` trae `tempranas` (razón/sub-motivo/rango de las salidas con menos de
  6 meses, n≥3 → OTROS) y el bloque `acumuladoAnio[año][mes]` = desglose de enero a ese mes. Los cortes
  acumulados se calculan en el pipeline (no sumando meses en el navegador) para que la regla n≥3 se
  aplique sobre el tramo completo. La comparativa vive al final de Salidas con controles propios.
  **Decisión de Oscar (2026-09-09):** los sub-motivos se publican TODOS por separado, en todas las
  vistas (se quitó la regla "menos de 3 casos → OTROS" que regía desde 2026-08-31) porque el CEO quiere
  ver el detalle; siguen siendo conteos sin nombres. Además el pipeline unifica sinónimos antes de contar
  (`SUB_ALIAS`: por salario → salario; mal ambiente/mal trato → clima laboral; horarios extendidos →
  horarios; descuentos en salario → descuentos) y publica lo unificado en `agrupacionesSubMotivo`.

## Reglas de trabajo

- No inventar datos: los campos vacíos/inconsistentes se excluyen y se reportan como avisos en
  `meta.json` y en el log del pipeline — nunca se rellenan. Por decisión de Oscar (2026-09-03)
  esos avisos NO se muestran en el sitio (se quitó la sección "Calidad de datos" del Resumen).
- Detección de pestañas del sheet por encabezados, nunca por nombre ni posición.
- Formato es-GT para quetzales (Q71,831), tabular-nums para cifras.
- Colores: tinta #17251F, verde #0B7A55 (renuncia/positivo), ámbar #B5741A (despido).
