# Control de calidad · Manual UltiMaker S5 v1.0

Autoridad del Canal de Panamá · División de Ingeniería · Laboratorio de impresión 3D
Elaborado por: Kelly Reyes · Versión 1.0 · Fecha del manual: 2026-12-03 · Última revisión de este control: 2026-12-15.

Estados: **Verificado** = comprobado con una prueba concreta, descrita en la fila. **Parcial** = comprobado con limitaciones, que se indican. **Pendiente** = no se pudo comprobar o falta información del laboratorio.

## 1. Resumen

| Aspecto | Estado | Resultado |
|---|---|---|
| PDF completo (28 capítulos) | Verificado | 182 páginas tamaño carta, 181 marcadores (Partes › Capítulos › Apartados), 523 enlaces internos, 652 enlaces externos, índice con números de página |
| Manual interactivo | Verificado | 56 rutas sin errores de consola; funciones de la sección 4 probadas en Chrome sin interfaz |
| Contenido común PDF / web | Verificado | Ambos se generan desde las mismas fuentes (`Fuente_Editable`): 140 apartados, 35 procedimientos, 43 tablas numeradas y 133 figuras |
| Enlaces externos | Parcial | 232 de 239 direcciones únicas abren; 7 páginas de tiendas no admiten consultas automáticas (sección 5) |
| Contenido de otras impresoras | Verificado | Sin coincidencias (sección 6) |
| Fotografías del laboratorio | Pendiente | 18 espacios reservados (FP-01 a FP-18) |
| Código QR | Incorporado | Portada, contraportada y sección «Acerca del manual». Los códigos abren la URL de GitHub Pages |

## 2. Lista de comprobación del encargo

| Requisito | Estado | Observaciones |
|---|---|---|
| Portada: ULTIMAKER S5, subtítulo, ACP, División de Ingeniería, Laboratorio de impresión 3D, Kelly Reyes, v1.0, 2026-12-03 | Verificado | Revisada en el PDF y en la página de inicio de la web |
| Identidad visual común con el manual de referencia del laboratorio | Verificado | Misma estructura de portada, colores, tipografía y componentes; solo se usan los logotipos institucionales ya presentes en la referencia |
| PDF → manual web | Verificado en el PDF | Las dos tarjetas QR incluyen el enlace clicable «Abrir manual en línea» |
| 28 capítulos con fuentes oficiales primero | Verificado | Cada apartado cita su fuente; las recomendaciones propias van marcadas como «Laboratorio» |
| Diferencias R1 / R2 | Verificado | Apartados 1.4, 6.4 y 21.4 |
| Barra lateral, búsqueda, tarjetas, zoom, puntos sobre la imagen, procedimientos paso a paso | Verificado | Sección 4 |
| Asistente de diagnóstico | Verificado | 10 árboles; recorrido hasta la conclusión, «Atrás» y «Anotar en el registro» |
| Calendario: categorías, estados, localStorage, exportar e importar, aviso de que no se sincroniza | Verificado | Vista de lista y de mes; exportación CSV y JSON; importación JSON |
| Registro: altas, ediciones y bajas, búsqueda, filtros, CSV y JSON, impresión, localStorage | Verificado | Crear, editar y eliminar con confirmación; exportar e importar CSV y JSON probados de ida y vuelta |
| Defectos, accesorios, selector de materiales, biblioteca multimedia | Verificado | Rutas `#/defectos`, `#/accesorios`, `#/materiales`, `#/multimedia` |
| Calculadora de costo | Verificado | Potencia y tarifa introducidas por el usuario, sin valor por defecto; rotulada como estimación. Caso de prueba: 10 h × 200 W × 0,25 + 500 g × 60/kg = B/. 30.50 |
| Listas de comprobación: antes, durante y después de imprimir; preventivo; cambio de filamento; limpieza del alimentador; limpieza del print core | Verificado | Se guardan en el navegador; al completarse se pueden anotar en el registro |
| Modo claro y oscuro | Verificado | Se recuerda entre sesiones |
| Diseño adaptable | Verificado | Sin desbordamiento horizontal en 158 rutas a 360, 390 y 820 px de ancho |
| Botón PDF, rutas relativas, carga diferida de imágenes | Verificado | Abre `../01_Manual_PDF/Manual_Ultimaker_S5_V1.0.pdf`; el manual funciona sin servidor y sin internet (salvo vídeos y enlaces externos) |
| Lista de fotografías pendientes | Verificado | `Fotografias_Pendientes.md`, la página «Biblioteca multimedia» y espacios señalados en el PDF |
| Sin publicación en internet | Verificado | No se publicó nada; la publicación queda a cargo de la autora |

## 3. PDF

| Prueba | Estado | Detalle |
|---|---|---|
| Generación completa | Verificado | `node generar.js` y `py -I generar_pdf.py` sin errores; único aviso informativo: tabla reutilizada en 16.2 |
| Índice | Verificado | Los 171 destinos de capítulos y apartados tienen número de página (dos pasadas hasta estabilizarse) |
| Revisión visual | Verificado | Portada, página de información, índice, guía rápida, capítulos, fichas de componentes, defectos, accesorios, referencias, créditos y contraportada |
| Correcciones de esta revisión | Verificado | Vistas frontal y posterior oficiales (figuras 3.1 y 3.2) recompuestas sobre fondo blanco: la extracción anterior había perdido la transparencia y salían con fondo negro |
| Metadatos | Verificado | Título, autora (Kelly Reyes) y asunto institucional |

## 4. Manual interactivo (Chrome 158 sin interfaz)

| Prueba | Estado | Detalle |
|---|---|---|
| Rutas | Verificado | 28 capítulos, índice, marcadores, «Acerca de», 12 herramientas, multimedia, diagnóstico y rutas con parámetros (`?p=`, `?q=`, `?d=`, `?a=`, `?v=`); ruta inexistente controlada |
| Errores de consola | Verificado | 0 en todas las pruebas |
| Imágenes | Verificado | Todas las imágenes de los 28 capítulos y de los módulos cargan (forzando la carga diferida) |
| Búsqueda | Verificado | 11 consultas (ER32, cambiar print core, filamento mordido, nivelación sin tilde, hilos, tobera, Material Station, lubricar, Bowden, PVA, etc.) con resultados pertinentes; al pulsar un resultado se navega |
| Procedimiento paso a paso | Verificado | Procedimiento 8.1 recorrido hasta «Procedimiento terminado» y anotado en el registro |
| Visor de componentes | Verificado | 10 puntos sobre la vista frontal; al pulsar uno se muestra la ficha del componente. La vista posterior usa el mismo código y no se probó por separado |
| Impresión de un capítulo | Verificado | Se imprimen todos los apartados, sin barra lateral ni botones; los apartados largos se dividen entre páginas sin dejar páginas en blanco |
| Ventanas emergentes | Verificado | Se cierran al cambiar de página |
| Otros navegadores (Edge, Firefox, Safari) | Pendiente | No probados. Edge usa el mismo motor que Chrome |
| Lector de pantalla | Pendiente | Hay etiquetas ARIA, foco visible y enlace «Saltar al contenido», pero no se hizo una auditoría formal de accesibilidad |

## 5. Enlaces externos

Verificación automática del 2026-12-15 con un agente genérico (sin datos personales): 239 direcciones únicas.

| Resultado | Cantidad | Detalle |
|---|---|---|
| Abren (código 2xx/3xx) | 232 | Incluye todos los artículos de support.ultimaker.com, la tienda oficial, los manuales PDF, Wikimedia Commons, GitHub y makerpoint.nl |
| Vídeos de YouTube | Verificado | Todos los vídeos enlazados responden con estado de reproducción «OK» |
| No verificables de forma automática | 7 | La tienda devuelve HTTP 429 (demasiadas solicitudes) a clientes automáticos. **Ábralos en un navegador antes de distribuir:** |

- https://shop3duniverse.com/products/maintenance-kit-for-ultimaker-s5
- https://ultimate3dprintingstore.com/products/ultimaker-bowden-tube-pack-l850-s-series
- https://ultimate3dprintingstore.com/products/ultimaker-bowden-fastener-20-pack
- https://ultimate3dprintingstore.com/products/ultimaker-feeder-left-assembly-s3-s5-s7
- https://ultimate3dprintingstore.com/products/ultimaker-feeder-right-assembly-s3-s5-s7
- https://ultimate3dprintingstore.com/products/ultimaker-front-fan-bracket-capactive-s3-s5
- https://ultimate3dprintingstore.com/products/ultimaker-lift-switch-pack-um3-s-series-f-series

## 6. Contenido de otras impresoras

Búsqueda, sin distinguir mayúsculas, de: Bambu, H2S, Modix, BLTouch, Duet, IDEX, ZC0, ZC1, Big-Meter, Klipper, Prusa, Creality y AMS, en todos los archivos de texto del proyecto (HTML, JS, CSS, JSON, MD, TXT, PY) y en el texto del PDF: **0 coincidencias**. No se incluyeron procedimientos de Modix, Duet, IDEX Auto Dual, BLTouch ni pines ZC0/ZC1.

## 7. Imágenes y derechos

| Origen | Uso | Observación |
|---|---|---|
| Manual oficial de la S5 en español (2018) y web oficial de UltiMaker | Figuras y fichas | © UltiMaker, con crédito en cada figura. Se usan como material de formación interna. **Antes de una publicación abierta en internet, confirme con el área legal que ese uso está autorizado** |
| Wikimedia Commons | 4 fotos de una S5 real, recortadas y rotuladas | CC0, dominio público (U.S. Air Force) y CC BY-SA 3.0 DE (Olaf Kosinsky). La foto CC BY-SA debe distribuirse con su crédito y bajo la misma licencia. Detalle en `03_Recursos_Visuales/Fotografias/Licencia_libre/CREDITOS.txt` |
| Capturas de UltiMaker Cura 5.1.0 | Capítulo 12 | Capturas propias del programa (LGPLv3) |
| Esquemas | Varios capítulos | Elaboración propia, identificados como esquema. No simulan fotos ni menús |
| Fotos de otras impresoras | — | No se usan |

## 8. Pendiente o sin verificar

1. **18 fotografías del laboratorio** (FP-01 a FP-18): ver `Fotografias_Pendientes.md`. Al guardarlas en `03_Recursos_Visuales/Fotografias/Laboratorio/` y regenerar, sustituyen solas a los espacios reservados.
2. **Catálogo de accesorios** (32 artículos): números de pieza y precios tomados de la tienda oficial o de distribuidores el 2026-12-03. Los precios y la disponibilidad cambian; 2 artículos no tienen precio publicado, 2 tienen disponibilidad contradictoria en la tienda y el «sliding block pack» tiene una nota pendiente de confirmar. Confirme con el proveedor antes de comprar.
3. **7 enlaces de tiendas** no verificables de forma automática (sección 5).
4. **Calendario y registro**: se guardan solo en el navegador de cada equipo; no se sincronizan. Use exportar e importar.
5. **Otros navegadores y accesibilidad**: sin probar (sección 4).
6. **Equipo del laboratorio**: número de serie, versión (R1 o R2), versión de firmware y accesorios instalados no se conocen; la ficha del equipo del registro queda para completar en el laboratorio.

## 9. Historial

| Fecha | Versión | Cambio |
|---|---|---|
| 2026-12-03 | 1.0 | Primera edición: PDF y manual interactivo |
| 2026-12-15 | 1.0 | Revisión de calidad: fondo de las figuras 3.1 y 3.2, ajuste de columnas en móvil, impresión desde la web, sustitución automática de fotos del laboratorio, enlace al PDF según la versión |
