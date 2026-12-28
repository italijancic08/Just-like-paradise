# Just Like Paradise · Prólogo · Vice City y Hamlet

La partida nueva comienza dos años antes de Hamlet, cuando se conocen Jason y Lucía. La apertura dura 5 min 17 s y enlaza con la presentación de la prisión y el prólogo jugable.

## Instalar el parche y jugar en Windows

Este parche es acumulativo respecto del ZIP base. Incluye los cambios de la apertura y la revisión de las cinemáticas del recuerdo. Se puede instalar sobre el proyecto base o sobre las versiones anteriores del parche, incluida la v4.

1. Descomprimí el parche **dentro de la carpeta donde ya está JUGAR.html**. Aceptá reemplazar los archivos con el mismo nombre. Conservá la estructura de carpetas.
2. Abrí **JUGAR.html** en Chrome o Edge. El juego funciona sin conexión. La carpeta `public` debe quedar junto al HTML.
3. Elegí **Iniciar prólogo**. Si ya tenés una partida, usá **Menú de pruebas → 00 Jason y Lucía** para ver la apertura sin afectar el guardado. **Continuar** retoma la escena guardada.

Si instalaste el parche anterior, podés borrar el archivo viejo `public/cine/encuentro.webm`. Esta versión funciona sin él.

## Cambios de la v5

La patrulla llega con dos agentes visibles. El policía habla con las manos libres. El montaje incluye la playa al amanecer, una piscina vista desde arriba, la terraza, la fila del club y una inmersión con linterna. El patio de Hamlet tiene su propio fondo, separado de la entrada principal. Los bancos, el sofá y la litera permanecen en el escenario al cambiar de postura.

Para revisar los cambios en el menú de pruebas, elegí 00 para la apertura, 01 para la celda o 05 para el café. En la apertura, la patrulla llega a los 24 segundos. La piscina aparece cerca de 4:20, el buceo en 4:55 y el patio en 5:14.

## Apertura en pixel art

La escena se dibuja en tiempo real con sprites, escenarios, cámaras y láminas de doble exposición. Los diálogos aparecen en español, sin doblaje. Las ilustraciones se muestran sin nombres de créditos. Al mover el mouse aparecen los controles.

| Pista | Entrada | Archivo |
| --- | --- | --- |
| Searching · Change | 00:04,35 | `public/musica/01-vice-city.mp3` |
| Starting From Zero · Justice con Michael McDonald | 02:00,00 | `public/musica/02-desde-cero.mp3` |

La música sube durante 3,2 segundos desde el primer plano. El archivo `public/musica/03-ambiente.mp3` contiene los efectos recreados sin diálogos. Se sincroniza con la apertura y responde a los mismos controles de pausa, silencio y avance.

Los dos MP3 musicales contienen cortes y fundidos de las canciones aportadas, ajustados al montaje. Conservan el canto original. Si una pista no está disponible, la apertura sigue con los diálogos escritos. El juego no necesita archivos de video.

## Controles

| Acción | Teclas |
| --- | --- |
| Moverse | WASD o flechas |
| Correr | Mantener Mayús al moverse |
| Interactuar, recoger o avanzar diálogo | E |
| Apuntar en la tienda | Mantener E o clic derecho cerca del mostrador |
| Soltarse | Pulsar E o espacio repetidamente durante al menos 4 segundos |
| Saltar, trepar y bajar | Espacio (cerca de una escalera, sube o desciende) |
| Adelantar o retroceder 10 segundos en la apertura | → o ← |
| Omitir cinemática | Esc cuando se indique |
| Pausar y reintentar el tramo | P |
| Silenciar o activar sonido | M |
| Pantalla completa | F |

En pantallas táctiles usa la orientación horizontal. Toca el cuadro de diálogo para avanzar. Los avisos de acciones usan las teclas de PC. El botón Acción equivale a E.

## Recorrido

- **Hamlet**. Ve a la izquierda si quieres hablar con la reclusa. A la derecha, llama a Wilson y síguelo. Acércate al puesto de control. Cuando autoricen el paso, sigue a Wilson hasta la puerta de orientación y pulsa E. Puedes omitir los planos de llegada, la cerradura, el control y la entrada a la oficina con Esc.
- **Entrevista**. Los diálogos con Stefanie avanzan solos. Puedes adelantarlos con E.
- **Café y avenida**. Tras la escena del café, sal del café con E, recorre la acera y entra en Payday Loan con E.
- **Payday Loan**. Acércate al empleado, llena el medidor de intimidación, suelta E, espera a que el cajero deje el dinero y vuelve a pulsarla delante de los billetes. Para soltarte, pulsa E o espacio unas tres veces por segundo hasta llenar la barra. Tienes 10 segundos por intento. Si se acaba el tiempo, solo se repite el forcejeo. Sal por la derecha.
- **Persecución**. Avanza a la derecha. Usa Espacio para trepar, pasar los obstáculos y bajar por la escalera de emergencia. En los tres huecos espera el aviso de salto y mantén la dirección hasta aterrizar. La barra roja indica la cercanía del agente. Si te alcanza o llegás a la avenida, el agente usa el táser y comienza la detención. El regreso a la oficina cierra el prototipo.

El progreso se guarda por escena en localStorage bajo la clave paradise.prologo.1. Las caídas te devuelven a un punto seguro de la misma persecución. Continuar recupera la escena de detención si ya te alcanzaron. La apertura se reanuda desde el principio de la escena. Mover el HTML, cambiar de navegador o bloquear el almacenamiento puede dejar el guardado fuera de alcance.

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
| src/vehiculos.ts | Puente, tráfico y puertas del auto |
| src/costa.ts | Lancha, muelle y vista aérea de la isla |
| src/verano.ts | Resort, playa, entrada del club y buceo |
| src/patio.ts | Cancha y pabellón interior de Hamlet |
| src/hamlet.ts | Llegada al bloque, diálogo en la celda, apertura de rejas y control de acceso |
| src/escenas.ts | Entrevista, café, robo, forcejeo y detención |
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

Cada hoja contiene ocho columnas de fotogramas de 96 × 96 píxeles. Cada animación ocupa cuatro filas en orden de frente, izquierda, espalda y derecha. p1_1 corresponde a Lucía en prisión. gray y escort contienen su sudadera y los pasos bajo custodia. El encuentro usa jc y lc, con seatJ y seatL para el ingreso en el coche. En el departamento se emplean jh, lh, soda, sofaJ y sofaL. Las hojas extra corresponden al reparto del montaje final. El estado opening da paso a intro, que presenta Hamlet. Mantén sincronizados los cortes, sonidos y la transición a cell.

Para ampliar el juego, añade el siguiente estado a Phase y conecta el final de return con esa escena. Actualiza también read, record y el menú de pruebas si quieres iniciar desde allí. El ZIP solo cubre el prólogo. La policía sigue una ruta guionizada.

## Materiales

Proyecto de fans no oficial. La referencia audiovisual sirvió para reconstruir los ángulos y el ritmo de la apertura. Las escenas posteriores a la apertura adaptan el guion aportado, con encuadres y diálogos adicionales. Los escenarios animados de Vice City, los interiores y la calle se dibujan por código. Los sprites y retratos proceden del atlas HTML del proyecto. Las licencias de Phaser y las tipografías están en licenses.
