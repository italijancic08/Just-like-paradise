# Just Like Paradise · Prólogo 0.1

Prototipo jugable de la secuencia 01 del capítulo 1. Adaptación en pixel art a partir del guion, el documento maestro y el atlas de personajes aportados al proyecto.

## Jugar en Windows

1. Haz clic derecho sobre el ZIP y elige **Extraer todo**.
2. Abre la carpeta Prologo y haz doble clic en **JUGAR.html**. Puedes abrirlo con Chrome o Edge. Funciona sin conexión.
3. Pulsa Enter en **Iniciar prólogo**. La apertura dura unos 11 segundos. El sonido comienza tras interactuar con el menú.

Si el navegador restringe el acceso a archivos locales, usa el servidor de desarrollo descrito más abajo. Para probar una escena aislada elige **Menú de pruebas**. Ese modo protege la partida principal.

## Controles

| Acción | Teclas |
| --- | --- |
| Moverse | WASD o flechas |
| Correr | Mantener Mayús al moverse |
| Interactuar, recoger o avanzar diálogo | E |
| Apuntar en la tienda | Mantener E o clic derecho cerca del mostrador |
| Soltarse | Pulsar E o espacio cinco veces antes de que termine la cuenta |
| Saltar, trepar y bajar | Espacio (cerca de una escalera, sube o desciende) |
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
- **Persecución**. Avanza a la derecha, salta antes de los bordes amarillos y trepa por las escaleras con Espacio y baja por la escalera de emergencia con la misma tecla. Si la policía se acerca demasiado, la barra roja te avisa y el tramo vuelve al último punto seguro. El desenlace está fijado por el guion. El regreso a la oficina cierra el prototipo.

El progreso se guarda por escena en localStorage bajo la clave paradise.prologo.1. Las caídas te devuelven a un punto seguro de la misma persecución. Al cerrar y volver a abrir se retoma desde el inicio del tramo. Mover el HTML, cambiar de navegador o bloquear el almacenamiento puede dejar el guardado fuera de alcance.

## Desarrollo

Abre la carpeta Prologo en Visual Studio Code. Usa Node.js 22 y npm. Desde la terminal de esa carpeta ejecuta los siguientes comandos. La instalación inicial requiere conexión.

```sh
npm ci
npm run dev
```

Abre la dirección local que muestra Vite. Para comprobar los tipos y regenerar JUGAR.html usa `npm run build`. Para revisar la versión web compilada usa `npm run preview`. Los cambios directos en JUGAR.html se pierden al recompilar.

| Archivo | Qué editar |
| --- | --- |
| src/main.ts | Estados Phase, transiciones goto, controles, objetivos, cámara y guardado |
| src/ruta.ts | Geometría de la persecución y transiciones de altura |
| src/arte.ts | Escenarios, personajes, efectos de luz y dibujo a 640 × 360 |
| src/art/entrevista.json | Seis líneas de la entrevista del guion |
| src/art/sprites.json | Orden de animaciones por personaje y vestuario |
| src/art/*.png | Retratos, hojas de sprites y exterior de Hamlet |
| src/audio.ts | Ambiente y efectos sintetizados mediante Web Audio |
| index.html y src/style.css | Menús, controles táctiles y cuadros de diálogo |
| offline.mjs | Empaquetado de la versión autónoma tras compilar |

Cada hoja contiene ocho columnas de fotogramas de 96 × 96 píxeles. Cada animación ocupa cuatro filas en orden de frente, izquierda, espalda y derecha. p1_1 corresponde a Lucía en prisión y p1_2 al recuerdo. Para cambiar el ritmo de la apertura busca el estado intro en update y render. Mantén sincronizados los cortes, sonidos y la transición a cell.

Para ampliar el juego, añade el siguiente estado a Phase y conecta el final de return con esa escena. Actualiza también read, record y el menú de pruebas si quieres iniciar desde allí. El ZIP solo cubre el prólogo. La policía sigue una ruta guionizada.

## Materiales

Proyecto de fans no oficial. Las cinemáticas se reproducen en tiempo real. El exterior de Hamlet se generó para este prototipo. Los interiores y la calle se dibujan por código. Los sprites y retratos proceden de la adaptación HTML del proyecto. Hay líneas adicionales para enlazar las escenas. El audio incluye efectos y ambiente sin voces ni música. Las licencias de Phaser y las tipografías están en licenses.
