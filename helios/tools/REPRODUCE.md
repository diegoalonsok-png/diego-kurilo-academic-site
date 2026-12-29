# HELIOS · Reproducción de los cálculos

Edición 2026-12-15.1. Ejecutar desde la raíz del repositorio con Node.js 22 o posterior.

```sh
node helios/tests/regression.cjs
node --test helios/tests/validation.cjs
```

Las pruebas funcionan sin red. Verifican las huellas de las entradas, los identificadores, las fechas, las unidades, la selección estelar y los valores publicados. Los umbrales de redondeo del programa sirven para detectar cambios en el cálculo. No son estimaciones de precisión observacional.

## Vectores del sistema solar

Los directorios [jpl-reference](../data/jpl-reference) y [jpl-epochs](../data/jpl-epochs) contienen la consulta, la fecha de adquisición y la respuesta de Horizons por astro. La huella de cada respuesta se calcula sobre los bytes UTF-8 del campo `raw`, antes de interpretar el JSON. Cada tabla utiliza el centro 500@399, ICRF, vectores geométricos, AU-D y días julianos TDB. La serie diaria abarca ocho días consecutivos. La serie por décadas tiene diez fechas discretas. Los dos muestreos son deterministas.

Para regenerar los manifiestos a partir de las respuestas guardadas, en una copia de trabajo limpia:

```sh
node helios/tools/build-jpl-reference.cjs --offline
node helios/tools/build-jpl-reference.cjs --decades --offline
```

El motor usa TT en lugar de TDB al evaluar cada posición. La [implementación](../science-core.js) calcula la separación mediante el arcotangente de dos argumentos y expresa la diferencia radial como distancia HELIOS menos distancia de Horizons. Las cabeceras originales identifican las efemérides empleadas para el objetivo y el centro. Una consulta nueva puede devolver otra revisión.

## Movimiento propio

La [consulta ADQL](../data/gaia-bright.manifest.json) limita la selección a 10.000 filas. Los 7.657 registros cotejados disponen de velocidad radial, ambas componentes de movimiento propio y paralaje con relación señal/ruido de al menos cinco. La comparación se hace entre direcciones baricéntricas ICRS en J2050.0. No es una predicción de la incertidumbre observacional.

Para regenerar la referencia en una copia de trabajo se necesitan Python 3 y la biblioteca compartida de [ERFA 2.0.1](https://github.com/liberfa/erfa/tree/9915ba38c9365f8b0738269b8c2ac1fdd5f8dee3). El programa usa la interfaz C de ERFA y ejecuta primero el caso de control de eraStarpm. El segundo argumento es la ruta de la biblioteca compilada.

```sh
python3 helios/tools/build-erfa-reference.py /ruta/a/liberfa.so
```

El archivo generado identifica cada fuente por su entero decimal completo. Al importar un CSV en una planilla, definir `source_id` como texto. Una compilación distinta puede modificar las últimas cifras y producir otra huella. Para comparar implementaciones, conservar el archivo original y medir las diferencias numéricas antes de cambiar cualquier referencia. La [tabla](../data/erfa-2050.csv) está redondeada a trece decimales de grado.

## Eclipse y cronología antigua

[El cálculo](../historical-check.js) obtiene el máximo global del eclipse solar 03379 de NASA (28 de mayo de 585 a. C. juliano) con los archivos compactos de JPL DE441: el instante en que el eje de la sombra pasa más cerca del centro de la Tierra (γ mínimo), con Sol y Luna geocéntricos corregidos por tiempo de luz y aberración anual de primer orden. Resultado: 19:29:57 TT, γ = 0,3198, frente a 19:28:50 TD y γ = 0,3201 en el catálogo de NASA (+67 s). El mismo procedimiento reproduce el eclipse del 8 de abril de 2024 (NASA 09561) con +0,4 s. La comparación usa tiempo dinámico y evita interpretar la fecha del motor como UTC histórico. Como ilustración se conserva la búsqueda de Astronomy Engine, que parte del 1 de mayo del año astronómico −584 en el gregoriano proléptico y da las 18:43:55 TT del 22 de mayo gregoriano, 44 min 55 s antes que NASA. Una coincidencia de día no demuestra la identidad del episodio descrito en Heródoto I.74.

[Referencias en BibTeX](../helios-references.bib) · [Laboratorio](https://helios-sky.org/science.html?lang=es)
