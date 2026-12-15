# ULTIMAKER S5 — Manual de Operación, Mantenimiento Preventivo, Correctivo y Diagnóstico

Autoridad del Canal de Panamá · División de Ingeniería · Laboratorio de impresión 3D
Elaborado por: Kelly Reyes · Versión 1.0 · 2026-12-03 · Español

Manual de la impresora 3D UltiMaker S5 en dos formatos con el mismo contenido: un **PDF** para imprimir y un **manual interactivo** en HTML que funciona sin servidor ni conexión a internet.

## Cómo abrirlo

- [Manual interactivo en línea](https://kellyreyespro.github.io/MANUAL-ULTIMAKER/)
- [PDF en línea](https://kellyreyespro.github.io/MANUAL-ULTIMAKER/01_Manual_PDF/Manual_Ultimaker_S5_V1.0.pdf)

- **PDF:** `01_Manual_PDF/Manual_Ultimaker_S5_V1.0.pdf` (182 páginas, tamaño carta, con índice y marcadores).
- **Manual interactivo:** doble clic en `02_Prototipo_Navegable/index.html` (o `Manual-S5.html`, que es igual). Use Chrome o Edge. Solo los vídeos y los enlaces externos necesitan internet.

Mantenga juntas las carpetas `01_Manual_PDF` y `02_Prototipo_Navegable`: el botón «PDF» del manual interactivo abre el PDF por ruta relativa.

## Contenido

28 capítulos en 8 partes: fundamentos (incluidas las diferencias entre S5 R1 y R2), puesta en marcha, sistema de extrusión, Cura e impresión, mantenimiento preventivo y correctivo, calidad y diagnóstico, accesorios y registros, y recursos (vídeos, glosario y referencias). Las fuentes son, en primer lugar, el manual oficial de la S5 y la base de conocimiento de UltiMaker. Las recomendaciones propias del laboratorio van marcadas como tales.

Herramientas del manual interactivo:

- búsqueda en todo el manual (Ctrl + K);
- visor de componentes con puntos sobre la imagen;
- procedimientos paso a paso;
- asistente de diagnóstico;
- códigos de error;
- biblioteca de defectos y averías;
- selector de materiales;
- accesorios y repuestos;
- calendario y registro de mantenimiento (exportar e importar en CSV y JSON);
- listas de comprobación;
- calculadora de costo (estimación);
- biblioteca multimedia;
- modo claro y oscuro.

> **Datos guardados en el navegador.** El calendario, el registro, las listas y los marcadores se guardan en el navegador de cada equipo (localStorage). **No se sincronizan** entre ordenadores ni entre navegadores. Use «Exportar» e «Importar» para copiarlos, y exporte antes de borrar los datos de navegación o de cambiar de versión.

## Estructura

```
Ultimaker_S5_Manual/
├── 01_Manual_PDF/
│   ├── Manual_Ultimaker_S5_V1.0.pdf
│   └── Fuente_Editable/          fuentes del contenido y generadores (PDF y datos de la web)
│       ├── config.json           título, versión, fecha, autora, dirección para el QR
│       ├── contenido/            capítulos y datos (mantenimiento, errores, defectos, accesorios…)
│       ├── generar.js            genera datos web, imágenes, HTML de impresión y documentación
│       └── generar_pdf.py        genera el PDF con índice, marcadores y metadatos
├── 02_Prototipo_Navegable/
│   ├── index.html · Manual-S5.html
│   ├── css/styles.css
│   ├── js/                       app.js, modules.js, search.js, diagnostic.js, maintenance.js, calculator.js, icons.js
│   ├── data/                     contenido generado (no editar a mano)
│   └── assets/                   iconos, logotipos institucionales e imágenes optimizadas
├── 03_Recursos_Visuales/
│   ├── Fotografias/              oficiales de UltiMaker, de licencia libre (con CREDITOS.txt) y Laboratorio/ (fotos propias)
│   ├── Capturas_Cura/            capturas de UltiMaker Cura 5.1.0
│   └── Diagramas/                esquemas de elaboración propia
├── 04_Documentacion/
│   ├── Referencias.md            117 fuentes por categoría
│   ├── Fotografias_Pendientes.md 18 fotos del laboratorio por tomar
│   ├── Guia_Actualizacion.md     cómo editar, regenerar, añadir fotos, activar el QR y cambiar de versión
│   └── Control_de_Calidad.md     pruebas realizadas, resultados y pendientes
└── README.md
```

## Actualizar

Edite las fuentes de `01_Manual_PDF/Fuente_Editable/` y regenere, dentro de esa carpeta, con `node generar.js` y luego `py -I generar_pdf.py`. Requiere Node.js, Python 3 con Pillow y PyMuPDF, y Chrome o Edge. Los detalles están en `04_Documentacion/Guia_Actualizacion.md`.

## Estado

- **Fotografías del laboratorio:** 18 espacios reservados (FP-01 a FP-18). Guarde cada foto como `03_Recursos_Visuales/Fotografias/Laboratorio/FP-nn.jpg` y regenere: el espacio se sustituye solo.
- **Código QR:** en la portada y la contraportada del PDF. Ambos códigos abren la edición web.
- **Imágenes oficiales:** © UltiMaker, con crédito en cada figura, para formación interna. Confirme la autorización antes de una publicación abierta.
- **Accesorios:** precios y disponibilidad consultados el 2026-12-03. Confirme con el proveedor antes de comprar.

El detalle de lo verificado y lo pendiente está en `04_Documentacion/Control_de_Calidad.md`.
