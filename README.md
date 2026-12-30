# Just Like Paradise · Capítulo 01

## Menús y partidas

Para jugar en Windows, extrae el ZIP completo y abre **JUGAR.html** en Chrome o Edge. Mantén la carpeta **public** junto al HTML para conservar el audio. También puedes abrir el proyecto en Visual Studio Code y usar los comandos de la sección Desarrollo.

Si descargaste el parche, extrae su contenido dentro del proyecto original, en la carpeta que ya contiene **JUGAR.html** y **package.json**. Conserva la estructura de subcarpetas y acepta el reemplazo. Si modificaste archivos por tu cuenta, guarda una copia antes de reemplazarlos. El parche v4 incluye los cambios de v3 y se puede aplicar también sobre la revisión b4b8751.

**Nuevo juego** comienza en el prólogo. Si ya existe una campaña, confirma antes de reemplazar el autoguardado. **Continuar** recupera el punto de control de la misión en curso. El menú de inicio muestra un paisaje animado de la misión guardada. Si todavía no hay partida, se ve la prisión de Hamlet.

En el inicio suena Section Plays (`public/musica/menu-inicio.mp3`). Al pausar, KianChopper (`public/musica/menu-pausa.mp3`) incluye el efecto de apertura una sola vez por pausa. Si el navegador bloquea el audio al cargar, pulsa una flecha o haz clic en el fondo para habilitarlo. Las dos pistas respetan **Música** y **Sonido general**.

- Pulsa **P** para pausar incluso durante una cinemática. Usa las flechas o WASD para moverte entre las columnas y **Enter** para elegir. **Esc** vuelve un nivel o reanuda si estás en la pantalla de pausa. También puedes usar el mouse o tocar los botones.
- En **Juego** puedes guardar el último punto de control en tres espacios manuales o cargar una partida. Estos espacios sobreviven al iniciar un juego nuevo. Se guardan en el navegador junto al autoguardado.
- A la derecha de la pausa puedes **Reintentar punto de control** o **Reiniciar misión**. Reiniciar requiere confirmación.
- **Configuración** agrupa pantalla completa, música, sonido general y la guía de controles. Desactivar la música conserva los efectos y el ambiente.
- **Menú de pruebas** permite elegir la misión y el tramo sin cambiar el autoguardado. El primer tramo de cada lista empieza al inicio de la misión.

## Interacciones

- En la zona común de Hamlet, acércate a la reclusa del crucigrama y pulsa **E**. Elige con **A/D** y confirma con **E**. Puedes seguir a Wilson sin resolverlo.
- En Equípate, pulsa **E** o toca **Contestar** cuando llame Donnie al volver a la moto.

## Radio al conducir

Con **R**, la rueda del mouse o las teclas **[** y **]** puedes alternar entre Dirty South Classics, Emotion, Flash FM, Gloriana Blues Radio y Honey. Pulsa **T** para apagar o encender la radio. También puedes seleccionar un logo mientras se ve el selector arriba al centro. La emisora queda guardada en el navegador. Las seis pistas provienen de la carpeta de música del proyecto.

La radio funciona al controlar una camioneta, un auto, la lancha o el hidroavión. Se desactiva en las motocicletas y cuando la misión tiene música propia, como en el regreso a casa con Drive. Respeta los controles de Música y Sonido general. Usa P para pausar el juego.

## 07 · Pipework

La llamada de Brian comienza al salir de Big Shots, sin pasar por el menú. Si ya terminaste **Unwanted Attention** en la versión 4.7, abre **Continuar** en el mismo navegador. Para jugar sin guardar, elige **Menú de pruebas → Pipework** y selecciona **La llamada de Brian** o cualquiera de los 21 tramos.

- Conduce hasta Key Lento con **WASD** o las flechas. En el número 17, acércate a Mandy y pulsa **E**. Entra por la puerta y síguela por el pasillo.
- Puedes dejar que Mandy termine de hablar o pulsar **E** cuando aparezca la opción de interrumpirla. **Esc** omite la escena y **P** pausa el juego.
- Recoge el desatascador del baño con **E** y llévalo a la cocina. Pulsa **E** varias veces para bombear y mantenla para girar la llave inglesa. Si sueltas el botón, la llave conserva su posición. También puedes usar el clic izquierdo o el botón táctil **Acción**.
- Al salir, el puro junto a la caja es opcional. Pulsa **E** para recogerlo o vuelve directamente a la camioneta. El mensaje de Brian confirma el pago del alquiler.

El autoguardado de la misión usa `paradise.pipework.v1`. Conserva la ropa y la pintura de la campaña y registra si recogiste el puro. Las pruebas no reemplazan el progreso.

## 06 · Unwanted Attention

Al terminar **Just a Scratch**, el juego pasa directamente al encuentro con Cal. Si ya habías terminado esa misión, elige **Continuar** en el mismo navegador. Para jugar cualquier tramo sin modificar los guardados, entra en **Menú de pruebas → Unwanted Attention**.

1. **Los Cayos y Hamlet.** Conduce con WASD o las flechas. Cruza el viaducto y sigue los carteles hasta el depósito policial.
2. **Depósito.** Usa E en la oficina, el gancho y el Phoenix. Si te detectan, elimina a los tres guardias para poder continuar. Apunta y dispara con el clic izquierdo, mantén el derecho para ralentizar el tiempo y recarga con R. Pulsa Q para alternar entre pistola y escopeta o usa 1 y 2 para elegirlas directamente. Se conserva la mejora de capacidad de Equípate. Los vehículos y las cajas sirven de cobertura.
3. **Encendido.** Usa A/D para la aguja izquierda y ←/→ para la derecha, o toca cada anillo. Deja ambas agujas en las zonas doradas hasta que se complete el círculo central.
4. **Fuga.** Ubícate en el carril del cartel verde antes del cruce. El Phoenix entra en la avenida lateral y la cámara gira 90°. Recuperas el volante al quedar alineado. El nivel de búsqueda comienza con dos de seis estrellas si mantuviste el sigilo y con cuatro si hubo un tiroteo. Cada giro correcto quita una estrella. Mira el retrovisor. Por cada desvío perdido, la policía se acerca y al tercero te arresta. El tercer choque destruye el auto.
5. **Pay ’n’ Spray.** Repara el Phoenix con E. Elige la pintura con A/D y confírmala con E. También puedes usar el mouse.
6. **Almacén y tienda.** Entra por el portón con W, corrige con A/D y retrocede con S. Tras guardar el Phoenix, camina a Big Shots. Pulsa E para entrar y otra vez frente al vestuario. Elige entre los dos conjuntos con las flechas y compra con E. Camina hasta la salida y pulsa E.

Pulsa E para avanzar un diálogo, Esc para saltar la cinemática o P para pausar. Si fallas, pulsa E para reintentar el tramo. En la campaña se guardan el color, la ropa y el dinero, incluido el pago único de $500 de Brian.

## Día de pesca · Los Cayos

Para probar escenas sin cambiar tu progreso, entra en **Menú de pruebas → Día de pesca**.

| Sección | Secuencia | Qué revisar |
| --- | --- | --- |
| Primera parte | Los Cayos y Los binoculares | Carga del hidroavión, pasajeros, lancha y observación del muelle |
| Primera parte | Paquetes en el agua | Recoge los tres paquetes que suelta el avión |
| Primera parte | Sunrise RV Park y Al muelle | Radar, impactos, recarga y salida con Donnie |
| Primera parte | El hidroavión y Despegue | Embarque y balizas de salida |
| Segunda parte | Tormenta y Regreso por aire | Vista frontal del piloto, lluvia y aproximación a la marina |
| Segunda parte | La marina y Despedida | Llegada, hangar, estacionamiento y conversación con Cal |
| Segunda parte | Llevar a Cal y Volver solo | Tráfico en ambos sentidos, manglares, zonas pobladas y puentes |
| Segunda parte | La llamada y A la mañana siguiente | Casa, teléfono, techo, mensaje y buzón |

### Controles del nivel

- **A y D** cambian de dirección. **W y S** controlan la velocidad en la camioneta y la lancha o la altura durante el vuelo. También funcionan las flechas.
- En moto, el primer choque es fatal. La camioneta permite seguir tras dos golpes y queda fuera de servicio con el tercero. En contramano, presta atención a la bocina y las luces altas.
- En combate, usa **WASD** para moverte, **Mayús** para correr, el mouse para apuntar, clic izquierdo para disparar y **R** para recargar. Cuando desaparezcan los enemigos, acércate a Donnie y pulsa **E**. Al llegar al muelle, espera a Donnie y usa **E** para subir.
- **E** avanza un plano, **Esc** omite la secuencia, **P** pausa, **M** silencia y **F** alterna la pantalla completa. Las llamadas de Día de pesca avanzan solas.
- El guardado de la misión usa la clave local paradise.pesca.v1. Conserva el navegador y la ubicación del proyecto para facilitar el acceso a los avances anteriores.

### Archivos del nivel

| Ruta | Función |
| --- | --- |
| src/pesca/mision.ts y guion.ts | Secuencias, puntos de control, diálogos y transiciones |
| src/pesca/cine.ts, avion.ts y casa.ts | Planos, cabina, porche y techo |
| src/pesca/telefono.ts | Identificación, cronómetro y avisos |
| src/pesca/recorrido.ts, cayos.ts y gps.ts | Conducción, paisajes, tráfico y minimapa compartido |
| src/pesca/campamento.ts | Enemigos, rescate, colisiones, daños y marcas persistentes |
| src/pesca/taller.ts y reparto.ts | Vehículos, elementos gráficos y personajes |
| src/pesca/sonido.ts y src/audio.ts | Entornos, eventos y síntesis con Web Audio |
| src/art/duval.png, donAir.png, calBoat.png y luCall.png | Animaciones adaptadas del catálogo de personajes aportado |

## Prólogo

Para jugar desde el comienzo elige **Nuevo juego**. La partida nueva empieza dos años antes de Hamlet, cuando Jason y Lucía se conocen. La apertura enlaza con la presentación de la prisión y el prólogo jugable.

## Apertura en pixel art

La escena se dibuja en tiempo real con sprites, escenarios, cámaras y láminas de doble exposición. Los diálogos aparecen en español, sin doblaje. Las ilustraciones se muestran sin nombres de créditos. Al mover el mouse aparecen los controles.

| Pista | Entrada | Archivo |
| --- | --- | --- |
| Searching · Change | 00:04,35 | `public/musica/01-vice-city.mp3` |
| Starting From Zero · Justice con Michael McDonald | 02:00,00 | `public/musica/02-desde-cero.mp3` |

La música sube durante 3,2 segundos desde el primer plano. El archivo `public/musica/03-ambiente.mp3` contiene los efectos recreados sin diálogos. Se sincroniza con la apertura y responde a los mismos controles de pausa, silencio y avance.

Los dos MP3 musicales contienen cortes y fundidos de las canciones aportadas, ajustados al montaje. Conservan el canto original. Si una pista no está disponible, la apertura sigue con los diálogos escritos. El juego no necesita archivos de video.

## Controles del prólogo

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

## Recorrido del prólogo

- **Hamlet**. Ve a la izquierda si quieres hablar con la reclusa. A la derecha, llama a Wilson y síguelo. Acércate al puesto de control. Cuando autoricen el paso, sigue a Wilson hasta la puerta de orientación y pulsa E. Puedes omitir los planos de llegada, la cerradura, el control y la entrada a la oficina con Esc.
- **Entrevista**. Los diálogos con Stefanie avanzan solos. Puedes adelantarlos con E.
- **Café y avenida**. Tras la escena del café, sal del café con E, recorre la acera y entra en Payday Loan con E.
- **Payday Loan**. Acércate al empleado, llena el medidor de intimidación, suelta E, espera a que el cajero deje el dinero y vuelve a pulsarla delante de los billetes. Para soltarte, pulsa E o espacio unas tres veces por segundo hasta llenar la barra. Tienes 10 segundos. Si te sueltas, huye por la derecha. Si se acaba el tiempo, te detienen dentro del local.
- **Persecución**. Avanza a la derecha. Usa Espacio para trepar, pasar los obstáculos y bajar por la escalera de emergencia. En los tres huecos espera el aviso de salto y mantén la dirección hasta aterrizar. La barra roja indica la cercanía del agente. Si te alcanza o llegás a la avenida, el agente usa el táser y comienza la detención. Tras la entrevista, Día de pesca comienza automáticamente desde el primer plano.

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

## Materiales

Proyecto de fans no oficial. La referencia audiovisual sirvió para reconstruir los ángulos y el ritmo de la apertura. Las escenas posteriores a la apertura adaptan el guion aportado, con encuadres y diálogos adicionales. Los escenarios animados de Vice City, los interiores y la calle se dibujan por código. Los sprites y retratos proceden del atlas HTML del proyecto. Las licencias de Phaser y las tipografías están en licenses.
