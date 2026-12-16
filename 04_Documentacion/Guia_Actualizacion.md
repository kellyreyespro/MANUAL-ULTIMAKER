# Guía de actualización del manual UltiMaker S5

Manual de Operación, Mantenimiento Preventivo, Correctivo y Diagnóstico · v1.0 · Autoridad del Canal de Panamá · División de Ingeniería · Laboratorio de impresión 3D.

El PDF y el manual interactivo salen del **mismo contenido**. No edite a mano el PDF ni los archivos de `02_Prototipo_Navegable/data/`: se sobrescriben en cada generación. Edite las fuentes de `01_Manual_PDF/Fuente_Editable/` y vuelva a generar.

## 1. Requisitos (una sola vez)

| Programa | Uso | Versión con la que se generó la v1.0 |
|---|---|---|
| Node.js | `generar.js`: contenido, datos del manual interactivo, HTML de impresión y documentación | 26.4 (sirve cualquier versión reciente con soporte LTS) |
| Python 3 con **Pillow** y **PyMuPDF** | optimización de imágenes y armado final del PDF | Python 3.12, Pillow 12.3, PyMuPDF 1.27 |
| Google Chrome o Microsoft Edge | imprime el HTML a PDF sin abrir ventanas | Chrome 158 |

Instalación de las bibliotecas de Python: `py -m pip install pillow pymupdf`.

## 2. Regenerar el manual

En una terminal, dentro de `01_Manual_PDF/Fuente_Editable/`:

```
node generar.js
py -I generar_pdf.py
```

1. `node generar.js` actualiza `02_Prototipo_Navegable/data/`, las imágenes optimizadas de `02_Prototipo_Navegable/assets/images/`, `manual_s5_impresion.html`, `04_Documentacion/Fotografias_Pendientes.md` y `04_Documentacion/Referencias.md`. Muestra un resumen (capítulos, procedimientos, figuras, fotos pendientes) y los avisos.
2. `py -I generar_pdf.py` crea `01_Manual_PDF/Manual_Ultimaker_S5_V<versión>.pdf`: imprime dos veces para completar los números de página del índice, y añade los marcadores (Partes › Capítulos › Apartados) y los metadatos.
3. Revise `_informe_generacion.txt`. El aviso «Bloque repetido clonado en 16.2 (table)» es informativo: una misma tabla se muestra en dos apartados.
4. Abra `02_Prototipo_Navegable/index.html` y el PDF, y compruebe los apartados que cambió.

Archivos temporales que **no** se distribuyen: `_paginas.json`, `_imagenes.json`, `_informe_generacion.txt`.

## 3. Dónde se edita cada cosa

| Qué cambiar | Archivo en `Fuente_Editable/` |
|---|---|
| Título, versión, fecha, autora, dirección publicada (código QR) | `config.json` |
| Texto de los capítulos 1 a 7 | `contenido/cap_a.js` |
| Capítulos 8 a 14 | `contenido/cap_b.js` |
| Capítulos 15 a 21 | `contenido/cap_c.js` |
| Capítulos 22 a 28 | `contenido/cap_d.js` |
| Texto heredado del borrador anterior de este manual (lo reutilizan los capítulos) | `contenido/old_a.js`, `old_b.js`, `old_c.js` (los indexa `contenido/estructura.js`) |
| Componentes, puntos del visor, print cores y materiales | `contenido/datos_equipo.js` |
| Plan de mantenimiento, frecuencias y listas de comprobación | `contenido/datos_mant.js` |
| Códigos de error | `contenido/datos_errores.js` |
| Árboles del asistente de diagnóstico | `contenido/datos_diag.js` |
| Biblioteca de defectos y averías (mantenimiento correctivo) | `contenido/datos_fallos.js` |
| Accesorios y repuestos (número de pieza, precio, enlaces) | `contenido/datos_accesorios.json` |
| Vídeos | `contenido/datos_videos.json` |
| Glosario y referencias | `contenido/datos_ref.js` (direcciones compartidas en `contenido/refs.js`) |
| Inventario de imágenes, pies de foto y créditos | `contenido/fotos.js` |
| Diseño del PDF (portada, márgenes, estilos) | `plantilla_pdf.js`, `render.js`, `modulos_print.js` |
| Diseño y funciones del manual interactivo | `02_Prototipo_Navegable/css/styles.css` y `02_Prototipo_Navegable/js/` (estos sí se editan directamente) |

Los bloques de contenido (párrafos, tablas, avisos, procedimientos, figuras, espacios para fotos) se escriben con las funciones de `contenido/lib.js`. Copie un bloque parecido que ya exista y modifíquelo.

## 4. Fotografías pendientes del laboratorio

1. Consulte `04_Documentacion/Fotografias_Pendientes.md`: código **FP-nn**, apartado, qué fotografiar y encuadre.
2. Guarde la foto en `03_Recursos_Visuales/Fotografias/Laboratorio/` con el nombre del código: `FP-07.jpg` (también `.jpeg` o `.png`).
3. Opcional: cree `FP-07.txt` en la misma carpeta con el pie de foto (una frase). Si no existe, se usa la descripción del espacio reservado.
4. Regenere (apartado 2). El espacio reservado se sustituye por la foto en el PDF y en el manual interactivo, y desaparece de la lista de pendientes.

Use solo fotos de la S5 del laboratorio. No deben verse personas identificables ni información interna.

## 5. Código QR del manual publicado

La dirección de GitHub Pages está en `01_Manual_PDF/Fuente_Editable/config.json`, en `url_publicada`. Si cambia la dirección, actualice ese valor y regenere el PDF y los datos del sitio según el apartado 2.

El QR y el enlace «Abrir manual en línea» aparecen en la portada y la contraportada del PDF y en «Acerca del manual» en la web. Después de publicar una actualización, pruebe el enlace del PDF y escanee el QR desde un teléfono.

## 6. Nueva versión del manual

1. En `config.json`, cambie `version` (por ejemplo `1.1`) y `fecha` (formato `AAAA-MM-DD`).
2. Regenere. El PDF se llama `Manual_Ultimaker_S5_V1.1.pdf`; los botones «PDF» del manual interactivo apuntan solos al nuevo nombre.
3. Mueva o borre el PDF de la versión anterior de `01_Manual_PDF/` para no distribuir dos versiones.
4. Anote los cambios en `Control_de_Calidad.md` y repita las comprobaciones del apartado 8.

## 7. Reglas de contenido

- Fuentes oficiales primero: manual de la S5, base de conocimiento de UltiMaker (support.ultimaker.com) y tienda oficial. Cite la fuente de cada dato técnico.
- No añada especificaciones, conexiones eléctricas, procedimientos, códigos de error, temperaturas, frecuencias de mantenimiento ni compatibilidades sin una fuente verificable. Las recomendaciones propias del laboratorio se marcan como tales (etiqueta «Laboratorio»).
- No use imágenes de otras impresoras para representar la S5. Use imágenes oficiales de UltiMaker, de licencia libre (con su crédito) o fotos propias del laboratorio.
- No genere imágenes que simulen fotos del equipo ni capturas de menús que no existan.
- Indique si una instrucción solo vale para la S5 R1 o para la R2 (apartados 1.4, 6.4 y 21.4).
- Use solo logotipos institucionales autorizados.

## 8. Comprobaciones antes de distribuir

- [ ] `node generar.js` sin avisos nuevos en `_informe_generacion.txt`.
- [ ] El PDF abre, el índice tiene números de página y los marcadores funcionan.
- [ ] El manual interactivo abre con doble clic en `index.html` (Chrome o Edge), sin errores en la consola (F12).
- [ ] Búsqueda, diagnóstico, calendario, registro, calculadora y listas funcionan en los apartados modificados.
- [ ] Enlaces nuevos verificados (abren y corresponden a la S5).
- [ ] Sin texto residual de otras impresoras (busque los nombres de otros modelos y marcas en `Fuente_Editable` y en el PDF).

## 9. Datos del calendario y del registro

El calendario, el registro, las listas marcadas, los marcadores y los datos de la calculadora se guardan en el **almacenamiento local del navegador** (localStorage) de cada equipo. No se sincronizan entre ordenadores ni entre navegadores. Si una versión nueva del manual se abre desde otra carpeta o en otro navegador, puede no mostrar los datos anteriores: **exporte antes de actualizar**. Para pasarlos a otro equipo o guardar una copia:

- Calendario y registro: **Exportar JSON** (o CSV) en cada herramienta, e **Importar** en el otro equipo.
- Todo junto: «Acerca del manual» → copia de seguridad (exportar o restaurar en JSON).

Borrar los datos de navegación del navegador elimina esta información si no se exportó antes.
