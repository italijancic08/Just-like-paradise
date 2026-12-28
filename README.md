# Just Like Paradise · Prólogo · Vice City y Hamlet

La partida nueva comienza dos años antes de Hamlet, cuando se conocen Jason y Lucía. La apertura dura 5 min 17 s y enlaza con la presentación de la prisión y el prólogo jugable.

## Instalar el parche y jugar en Windows

1. Descomprimí el parche **dentro de la carpeta donde ya está JUGAR.html**. Aceptá reemplazar los archivos con el mismo nombre. Conservá la estructura de carpetas.
2. Abrí **JUGAR.html** en Chrome o Edge. El juego funciona sin conexión. La carpeta `public` debe quedar junto al HTML.
3. Elegí **Iniciar prólogo**. Si ya tenés una partida, usá **Menú de pruebas → 00 Jason y Lucía** para ver la apertura sin afectar el guardado. **Continuar** retoma la escena guardada.

Si instalaste el parche anterior, podés borrar el archivo viejo `public/cine/encuentro.webm`. Esta versión funciona sin él.

## Apertura en pixel art

La escena se dibuja en tiempo real con sprites, escenarios, cámaras y láminas de doble exposición. Los diálogos aparecen en español, sin doblaje. Las ilustraciones se muestran sin nombres de créditos. Al mover el mouse aparecen los controles.

| Pista | Entrada | Archivo |
| --- | --- | --- |
| Searching · Change | 00:12,65 | `public/musica/01-vice-city.mp3` |
| Starting From Zero · Justice con Michael McDonald | 02:00,00 | `public/musica/02-desde-cero.mp3` |

Los dos MP3 contienen cortes y fundidos de las canciones aportadas, ajustados al montaje. Conservan el canto original. Si una pista no está disponible, la apertura sigue con los diálogos escritos. El juego no necesita archivos de video.

## Controles

| Acción | Teclas |
| --- | --- |
| Moverse | WASD o flechas |
| Correr | Mantener Mayús al moverse |
| Interactuar, recoger o avanzar diálogo | E |
| Apuntar en la tienda | Mantener E o clic derecho cerca del mostrador |
| Soltarse | Pulsar E o espacio cinco veces antes de que termine la cuenta |
| Saltar, trepar y bajar | Espacio (cerca de una escalera, sube o desciende) |
| Adelantar o retroceder 10 segundos en la apertura | → o ← |
| Omitir cinemática | Esc cuando se indique |
| Pausar y reintentar el tramo | P |
| Silenciar o activar sonido | M |
| Pantalla completa | F |

En pantallas táctiles usa la orientación horizontal. Toca el cuadro de diálogo para avanzar. Los avisos de acciones usan las teclas de PC. El botón Acción equivale a E.

## Recorrido

- **Hamlet**. Ve a la izquierda si quieres hablar con la reclusa. A la derecha, llama a Wilson y síguelo. Espera a que avise al control y entra a la oficina.
- **Entrevista**. Los diálogos con Stefanie avanzan solos. Puedes adelantarlos con E.
- **Café y avenida**. Sal del café con E, recorre la acera y entra en Payday Loan con E.
- **Payday Loan**. Acércate al empleado, llena el medidor de intimidación, suelta E y vuelve a pulsarla delante de los billetes. Supera el forcejeo y sal por la derecha.
- **Persecución**. Avanza a la derecha. Usa Espacio para trepar, pasar los obstáculos y bajar por la escalera de emergencia. En los tres huecos espera el aviso de salto y mantén la dirección hasta aterrizar. Si la policía se acerca demasiado, la barra roja te avisa y el tramo vuelve al último punto seguro. El desenlace está fijado por el guion. El regreso a la oficina cierra el prototipo.

El progreso se guarda por escena en localStorage bajo la clave paradise.prologo.1. Las caídas te devuelven a un punto seguro de la misma persecución. Al cerrar y volver a abrir, Continuar recupera el último punto seguro de la persecución. La apertura se reanuda desde el principio de la escena. Mover el HTML, cambiar de navegador o bloquear el almacenamiento puede dejar el guardado fuera de alcance.

## Desarrollo

Abre la carpeta del proyecto en Visual Studio Code. Usa Node.js 22 y npm. Desde la terminal de esa carpeta ejecuta los siguientes comandos. La instalación inicial requiere conexión.

```sh
npm ci
npm run dev
```

Abre la dirección local que muestra Vite. Para comprobar los tipos y regenerar JUGAR.html usa `npm run build`. Para revisar la versión web compilada usa `npm run preview`. Los cambios directos en JUGAR.html se pierden al recompilar.

| Archivo | Qué editar |
| --- | --- |
| src/apertura.ts | Reproductor, tiempos de entrada de las canciones y composición de los planos |
| src/planos.ts | Encuadres y coreografía del encuentro, el auto y el departamento |
| src/laminas.ts | Siluetas, paletas, paisajes interiores y tiempos de las láminas |
| src/montaje.ts | Escenas musicales de Leonida |
| src/subtitulos.ts | Diálogos, hablantes y tiempos en segundos |
| src/main.ts | Estados Phase, transiciones goto, controles, objetivos, cámara y guardado |
| src/ruta.ts | Geometría de la persecución y transiciones de altura |
| src/arte.ts | Escenarios, personajes, efectos de luz y dibujo a 640 × 360 |
| src/art/entrevista.json | Seis líneas de la entrevista del guion |
| src/art/sprites.json | Orden de animaciones por personaje y vestuario |
| src/art/*.png | Retratos, hojas de sprites y exterior de Hamlet |
| src/audio.ts | Ambiente y efectos sintetizados mediante Web Audio |
| index.html y src/style.css | Menús, controles táctiles y cuadros de diálogo |
| offline.mjs | Empaquetado de la versión autónoma tras compilar |

Cada hoja contiene ocho columnas de fotogramas de 96 × 96 píxeles. Cada animación ocupa cuatro filas en orden de frente, izquierda, espalda y derecha. p1_1 corresponde a Lucía en prisión y p1_2 al recuerdo. El encuentro usa jc y lc. Las escenas del departamento usan jh y lh. Las hojas extra corresponden al reparto del montaje final. El estado opening da paso a intro, que presenta Hamlet. Mantén sincronizados los cortes, sonidos y la transición a cell.

Para ampliar el juego, añade el siguiente estado a Phase y conecta el final de return con esa escena. Actualiza también read, record y el menú de pruebas si quieres iniciar desde allí. El ZIP solo cubre el prólogo. La policía sigue una ruta guionizada.

## Materiales

Proyecto de fans no oficial. La referencia audiovisual sirvió para reconstruir los ángulos y el ritmo de la apertura. Los escenarios animados de Vice City, los interiores y la calle se dibujan por código. Los sprites y retratos proceden del atlas HTML del proyecto. Las licencias de Phaser y las tipografías están en licenses.
