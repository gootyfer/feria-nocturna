# Feria nocturna

## Objetivo

Crear un run & gun móvil en pixel art protagonizado por un fantasma travieso. La primera versión tendrá una fase de feria nocturna y un jefe. Una partida ganada debería durar unos dos o tres minutos una vez aprendidos los controles.

## Dirección elegida

Se consideraron dos mundos. La cocina encantada ofrecía un contraste vivo entre el fantasma y los utensilios, con mambo y un jefe batidora. Elegimos la feria nocturna, donde un organillo permite unir la música, los avisos visuales y los ataques del jefe. El tono propuesto es de comedia inquieta, con sustos de feria y animaciones expresivas.

## Arte

Referencias aprobadas: [feria y organillo](../../arte/feria-y-organillo.png) y [fantasma y disparo](../../arte/fantasma-y-disparo.png). Para el protagonista, usar la segunda lámina como referencia de silueta y poses.

- **Fantasma.** Silueta blanca con sombras menta, sombrero de copa negro, dos ojos oscuros y tres ondas en la base. El cuerpo se aplasta al agacharse y el sombrero se inclina con él.
- **Animación de disparo.** Dos poses. De reposo pasa directamente a extender la mano y lanzar una estrella de cuatro puntas color menta en el mismo fotograma. La estrella da un pequeño giro al volar.
- **Feria.** Casetas, guirnaldas y una noria al fondo. Azul tinta y violeta apagado para el paisaje, ámbar para las luces y coral luminoso para los ataques enemigos. Los ataques tendrán formas propias para poder distinguirlos también por su silueta.
- **Organillo.** Mueble de madera con fuelle, patas torcidas y tubos de latón. Los tubos que se encienden avisan de las notas altas. Cuando baja el fuelle y apoya las patas, anuncia el golpe contra el suelo.
- **Primera tanda de sprites.** Fantasma en reposo, movimiento, salto, agachado, disparo y daño. Una caseta reutilizable, un enemigo terrestre, el organillo y sus dos proyectiles. Probar un lienzo lógico de 320 × 180 con sprites ajustados a píxel entero. Mantener el suelo y los avisos de ataque visibles por encima de los pulgares.

## Música

Una melodía corta de clarinete dará identidad a la feria. Empezaría con una pista de recorrido suave y una variación para el duelo. El ritmo del combate dependerá de las animaciones y los avisos de cada ataque. La música puede acompañar el movimiento sin imponer cuándo saltar o disparar.

**Encargo de recorrido para ElevenLabs**

> Swing instrumental juguetón para un videojuego pixel art sobre un fantasma travieso en una feria cerrada de noche. Aproximadamente 122 BPM en 4/4. Clarinete al frente con un motivo corto y sincopado, piano de juguete, contrabajo pulsado y batería con escobillas. Sonido cálido, un punto misterioso y cómico. Empieza directamente con el pulso y termina una frase completa que vuelva al primer compás. Sin voz ni fundido.

**Encargo del jefe para ElevenLabs**

> Swing instrumental animado para un duelo contra un organillo con patas. Aproximadamente 138 BPM en 4/4. Clarinete con un motivo ascendente, respuestas de organillo, contrabajo marcado y batería ligera. Deja espacio entre los acentos para oír los avisos y los impactos del juego. Empieza directamente con el pulso y cierra con una frase que permita volver al principio. Sin voz ni fundido.

Si ambas tomas admiten el mismo motivo, usarlo en las dos. Revisar la unión de cada pista al repetirla y ajustar el corte si hace falta. Los efectos mínimos son disparo, impacto, aviso del jefe y daño al fantasma.

El prototipo activa el [audio de la feria](../../arte/musica.md) tras el primer gesto. El swing cambia al entrar en el duelo. Las estrellas, los impactos, los avisos del organillo y el daño tienen sus propios efectos. El botón de nota musical silencia la música y los efectos.

## Controles táctiles

| Entrada | Comportamiento |
| --- | --- |
| Joystick ← o → | Correr y mirar hacia ese lado. |
| Joystick ↓ | Agacharse en el sitio y seguir pudiendo disparar horizontalmente. Las diagonales inferiores también agachan. |
| Joystick ↑ | Apuntar en diagonal hacia arriba y hacia el lado al que mira el fantasma. La mano se levanta al apuntar. En el aire se puede cambiar la puntería. |
| Joystick ↖ o ↗ | Moverse lateralmente y apuntar en diagonal hacia arriba. |
| Botón Saltar | Un toque da un salto bajo. Mantener pulsado prolonga la subida dentro de un límite. |
| Botón Disparar | Disparo manual. Un toque dispara una vez. Mantener repite hasta soltar. En posición neutra dispara hacia el último lado al que miró el fantasma. |

El joystick y los botones aceptan toques simultáneos. Probar los botones de acción juntos para pasar de salto a disparo con un deslizamiento corto. Cada ataque obligatorio se puede resolver con una acción del pulgar derecho a la vez. Desvanecerse se incorporará en una ampliación.

## Primera fase

1. **Entrada.** Un fondo tranquilo y un desnivel bajo permiten practicar movimiento y salto. Un enemigo terrestre enseña el disparo frontal.
2. **Puestos.** Juguetes de cuerda patrullan el suelo y faroles encantados flotan por encima. Cada enemigo puede cambiar de ritmo al girar. Una serie de luces avisa de un proyectil alto que se puede esquivar agachándose. Cuatro dianas elevadas abren las verjas del recorrido al recibir disparos en diagonal desde sus escalones.
3. **Duelo.** El organillo elige entre una ráfaga alta de notas que se evita agachándose y una onda baja que se evita saltando. Puede empezar con cualquiera y repetir un ataque hasta dos veces seguidas. Los tubos se iluminan para avisar de las notas y el cuerpo se comprime antes de lanzar la onda. Después de cada ataque, el fuelle queda iluminado y expuesto el tiempo suficiente para dispararle en diagonal desde la marca dorada del suelo. El organillo tiene seis puntos de vida y admite hasta dos impactos por apertura.

Derrotar al organillo cierra la fase con una pantalla de victoria y el acceso al tren fantasma.

## Segundo nivel | Tren fantasma

La victoria sobre el organillo ofrece entrar al Tren fantasma. El nivel comienza con tres puntos de vida. El fantasma salta entre techos de distinta altura, esquiva travesaños que se anuncian con una señal ámbar y se encuentra con juguetes y faroles. Caer resta un punto y devuelve al último techo seguro. Agotar la vida devuelve al primer vagón al reintentar.

La locomotora encadena vapor alto y chispas bajas, e invierte el orden en la siguiente combinación. Después de cada secuencia se enciende un desvío, con un tiro frontal hacia la izquierda, uno diagonal desde la marca y otro frontal hacia la derecha. Los tres desvíos frenan la locomotora y dan acceso a la casa de los espejos.

## Tercer nivel | Casa de los espejos

Los marcos iluminados anuncian esquirlas altas o bajas entre los desniveles del salón. El espejo original se desplaza entre tres marcos. Su reflejo verde indica que se puede alcanzar con un disparo frontal. Los cuatro aciertos abren el paso a la noria.

## Cuarto nivel | Noria averiada

Cuatro góndolas móviles permiten cruzar huecos entre plataformas. Una caída cuesta un punto de vida y devuelve al último suelo firme. El relojero se mueve por el raíl y alterna una descarga alta con chispas rasantes. La góndola de la arena sube a la altura de su engranaje. Solo cuentan los disparos frontales lanzados desde el techo cuando el engranaje está iluminado. Cuatro aciertos completan el juego.

## Munición

Cada intento empieza con 14 estrellas. Disparar consume una, recoger una bolsa de palomitas repone hasta dos y la reserva máxima es de 24. Hay nueve bolsas en la feria y seis en cada uno de los otros tres niveles. Las cajas reutilizables junto a las dianas y en las cuatro arenas dan cuatro estrellas. Se activan al agotar la reserva y vuelven a estar disponibles tras una espera breve.

## Vida y reintentos

Cada intento empieza con tres puntos de vida. Cada golpe recibido quita un punto y da una breve invulnerabilidad para evitar perder varios por el mismo contacto. La vida restante se muestra en una esquina superior, por encima de los controles táctiles. La fase se juega con la vida del intento, sin curaciones durante el recorrido.

Al llegar a cero se detiene la acción, baja la música y el fantasma se eleva y se deshace en chispas con un sonido de derrota. La pantalla de reintento aparece tras 1,8 segundos. Cada reintento comienza en la entrada de la fase con tres puntos de vida.

## Desvanecerse

La máscara espectral desbloquea el poder al principio de la fase 5 y muestra el botón encima de Disparar. La primera prueba propone cruzar un telón en un pasillo sin enemigos, subir al escalón y abrir la verja con un disparo diagonal a la diana.

Desvanecerse dura 1,2 s y tarda 2,2 s más en recargarse. Permite cruzar los telones violetas y esquivar el daño de enemigos y proyectiles. El disparo vuelve al recuperar la forma. Si el poder se agota dentro de un telón, el fantasma vuelve al último lado libre. El desbloqueo se conserva al reintentar la fase.

El Titiritero encadena tijeras altas y una onda baja. El lado desde el que ataca determina el orden. Tras el tercer acierto aparecen un juguete a ras de suelo y un enemigo volador. El jefe intercala un corte vertical entre los ataques laterales. Una marca señala de antemano el punto por el que llegará el corte, desde el techo o desde el suelo. Tras cada tanda expone sus hilos, donde admite un impacto frontal. Cambia de lado entre tandas y cae al sexto acierto.

## Las tres últimas atracciones

En la **Galería de tiro**, dos dianas de paso abren sus verjas. En el duelo, un telón divide la pista y la Diana Mayor va exponiendo seguros y pestillos que se desmontan con disparos diagonales o frontales desde el lado indicado. La caseta se abre tras siete aciertos.

El **Invernadero de los sustos** combina fosos con raíces que brotan después de marcar el suelo. Reina Zarza alterna los dos extremos y el tallo central. El escalón permite disparar en diagonal a su corazón. El duelo se completa con ocho aciertos.

La **Torre de los fuegos** combina saltos, telones y bengalas. Al caer, una bengala lanza dos ondas rasantes en sentidos opuestos. El Rey de los Cohetes obliga a cruzar los flancos para apagar las mechas antes de alcanzar el núcleo desde el escalón central. El noveno acierto abre el carrusel.

El fantasma conserva Desvanecerse durante las tres fases y sus reintentos. Los fosos cuestan un punto de vida y devuelven al último suelo firme. Al perder la última vida, el fantasma se eleva con cejas caídas y una lágrima.

## Dash y gran final

La espuela del **Carrusel de las tormentas** desbloquea el dash. Su botón aparece encima de Saltar y el de Desvanecerse se sitúa encima de Disparar. En teclado se activa con V. El impulso horizontal dura 192 ms, recorre aproximadamente 64 px del escenario a velocidad constante y suspende la caída durante ese instante. Admite un uso por salto y sigue sujeto a las colisiones.

La red del primer foso permite practicar la secuencia Saltar → Dash sin perder vida. Más adelante, una montura móvil permite cruzar un hueco ancho en dos saltos. El Caballo de Latón alterna el lado de su carga. Hay que hacer un dash aéreo, aterrizar en la montura iluminada y acertar a las riendas de frente. Después del segundo impacto aparece una montura con el farol apagado.

La **Carpa de Medianoche** conserva las dos habilidades y combina telones, fosos y una plataforma retráctil. La Maestra de Pista indica con focos qué tramo del suelo va a ceder. En el primer acto se dispara en diagonal desde el palco izquierdo tras un dash. En el segundo hay que cruzar el telón desvanecido y alcanzar el palco derecho para romper el segundo contrapeso. En el último, tres golpes despliegan los palcos en orden. El tercero habilita el dash al palco final y el disparo diagonal al medallón. Una apertura perdida repite el acto y conserva los contrapesos ya rotos. La victoria cierra la campaña tras diez atracciones.

## Alcance y prueba

La primera entrega incluye un recorrido, un jefe, dos tipos de enemigo, dos pistas musicales y una dificultad. Fases adicionales, nuevos jefes y el poder de desvanecerse quedan para entregas posteriores. El prototipo se ejecuta en el navegador con Phaser. Los tiempos, la sensibilidad del joystick y el tamaño de los botones se ajustarán con pruebas en dispositivos reales.

La prueba de diseño consiste en completar la fase en un móvil en horizontal usando dos pulgares, moverse mientras se pulsa un botón de acción, disparar de frente y en diagonal ascendente, reconocer los dos avisos del jefe y poder ganar sin necesitar pulsar salto y disparo simultáneamente. Se comprobará que tres golpes separados agoten la vida y que reintentar desde una derrota ante el jefe devuelva al fantasma a la entrada con la vida completa. También se comprobará que las pistas puedan repetirse con una unión limpia y que los avisos se vean y distingan con la música activada y con el sonido silenciado.
