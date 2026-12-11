# 404: Faculty Not Found

## Documento de diseño

**Equipo de desarrollo:**

- Arturo Ramos Romero
- Nicolás Florez Pacheco
- Adrián Montiel Martínez
- Pablo Polegre Martín

**Fecha de la última actualización:** 11/12/2026

![Combate en una sala](<imagenes GDD/capturas de juego/gameplay_combat.png>)

---

## 1 Descripción general

### 1.1 Concepto

Es un juego de acción y exploración de salas/mazmorras: se entra en una sala, se limpia de amenazas, y se avanza a la siguiente, cada vez más cerca del jefe final. La progresión no viene de una historia larga, sino de ir mejorando al personaje conforme se avanza.

### 1.2 Género

Roguelike dungeon crawler con vista desde arriba (top-down), centrado en el combate y la exploración sala por sala.

### 1.3 Setting

Nadie recuerda bien cuándo empezó. Un compilador que tardaba demasiado, una pantalla que parpadeó en rojo, y de pronto los pasillos ya no llevaban a donde debían. Quien se quedó esa noche en el laboratorio, terminando una entrega de última hora, cruzó sin querer al otro lado: una copia corrupta y demoníaca de la propia facultad, atrapada entre dimensiones, como el Mundo del Revés de Stranger Things pero lleno de bugs, virus y profesores poseídos.

La facultad sigue ahí, pero rota: las aulas sangran código, los proyectores escupen fuego y algo en la sala de servidores respira. Para volver a casa habrá que abrirse paso sala por sala, derrotando a los monstruos que habitan cada aula, hasta enfrentarse a lo que sea que gobierne ese lugar. Dicen que quien entra puede volver... si sobrevive a las prácticas.

### 1.4 Características principales

- 2D, vista top-down.
- Exploración por salas al estilo dungeon crawler.
- Combate cuerpo a cuerpo y a distancia.
- Progresión mediante objetos y mejoras.
- Obstáculos ambientales por sala.
- Ambientación de terror/humor en clave de facultad demoníaca.
- Tres niveles con mapas generados proceduralmente y una sala de jefe final.
- Seis armas, cinco mejoras, cinco tipos de enemigos comunes y cuatro obstáculos.
- Menús, HUD, tienda explorable, puzles y recursos gráficos y de audio integrados.

---

## 2 Gameplay

### 2.1 Objetivo del juego

El objetivo principal del jugador (objetivo a largo plazo del jugador) es escapar de la dimensión, lo cual se consigue derrotando al jefe final. Para llegar a él, es necesario que el jugador haya progresado antes a través de objetivos menores, agrupados en dos categorías: objetivos a medio y corto plazo.

- **Objetivos a medio plazo:**
  - Limpiar cada sala de enemigos y obstáculos para poder avanzar a la siguiente.
  - Conseguir objetos y mejoras que permitan fortalecer al personaje de cara a los desafíos siguientes.
- **Objetivos a corto plazo:**
  - Derrotar a los enemigos presentes en la sala actual.
  - Evitar o superar los obstáculos de la sala actual mientras se combate.
  - Responder la pregunta de la terminal de puzle; acertar recompensa al jugador con un arma.

La victoria del jugador depende de derrotar al jefe final. Si la vida llega a 0, aparece la pantalla de derrota con el resumen de la partida (nivel alcanzado, tiempo, enemigos derrotados, oro y armas), desde la que se puede empezar una partida nueva desde el primer nivel o regresar al menú.

### 2.2 Core loop

Una vez iniciada la partida, el jugador recorre tres niveles, visita la tienda entre ellos y se enfrenta al jefe final. Para avanzar debe despejar las salas de combate e interactuar con la terminal de puzle:

```mermaid
flowchart TD
    A["Empieza un nivel<br/>Sala inicial y armas"] --> B["Explora las salas conectadas"]
    B --> C{"Tipo de sala"}
    C --> D["Combate<br/>Una o dos oleadas"]
    C --> E["Puzle de conocimientos<br/>C++ / POO / SDL"]
    D --> F["Elige una de tres mejoras"]
    E --> G{"¿Respuesta correcta?"}
    G -- "Sí" --> H["Obtiene un arma aleatoria"]
    G -- "No" --> I["La sala queda despejada"]
    F --> J{"¿Quedan salas por despejar?"}
    H --> J
    I --> J
    J -- "Sí" --> B
    J -- "No" --> K["Portal a la tienda"]
    K --> L["Compra ofertas y usa la máquina de café<br/>una vez por visita"]
    L -- "Quedan niveles" --> A
    L -- "Tras el nivel 3" --> M["Sala del jefe final"]
    M --> N["Derrota al jefe<br/>Pantalla de victoria y créditos"]
    B -. "La vida llega a 0" .-> O["Pantalla de derrota<br/>Nueva partida o menú"]
```

---

## 3 Personaje jugador

**E** era un alumno diferente que un día de clase normal se quedó en la facultad para terminar un entregable. Hubo un gran temblor y todo se oscureció de manera repentina. De un momento a otro, ya no era un chico normal, sino una criatura mutante, y todo a su alrededor había cambiado: ya no estaba en una universidad, sino en el inframundo…

<p>
<img src="imagenes%20GDD/personaje%20y%20enemigos/personaje%20jugador.png" height="200" alt="Diseño del personaje jugador">
<img src="imagenes%20GDD/personaje%20y%20enemigos/sprite_player.png" height="128" alt="Sprite del jugador en el juego">
</p>

### 3.1 Métricas

| Métrica | Medida | Valor inicial | Descripción |
|---|---|---|---|
| Vida | Puntos de Salud | 100 | Cantidad máxima de vida. Determina cuánto daño puede recibir el jugador antes de morir. |
| Daño | Daño/ataque | +0 | Daño extra que se suma al daño del arma. Empieza en 0 y sube con Overclock. |
| Velocidad de movimiento | Unidades/s | 300 | Velocidad a la que es capaz de moverse el jugador. |
| Velocidad de ataque | Multiplicador | ×1 | Multiplica la velocidad de ataque del arma. Sube con Turbo. |
| Invulnerabilidad | Milisegundos | 800 ms | Tras recibir daño, el jugador parpadea y no puede volver a recibir daño durante ese tiempo. |

### Controles

**Teclado/Ratón:**

| Tecla | Acción |
|---|---|
| W | Mover arriba |
| A | Mover izquierda |
| S | Mover abajo |
| D | Mover derecha |
| E | Interactuar (recoger armas y mejoras, activar terminales y usar portales) |
| W+A | Mover diagonal superior izquierda |
| W+D | Mover diagonal superior derecha |
| S+A | Mover diagonal inferior izquierda |
| S+D | Mover diagonal inferior derecha |
| Hover del ratón | Dirección de los ataques del jugador |
| Click izquierdo | Atacar (mantener pulsado para ataques continuos) / Seleccionar en menús |
| Click derecho | Cambiar de arma |
| Tab | Menú/Pausar |

## 4 Mecánicas

A continuación las mecánicas presentes en nuestro juego:

### Movimiento

El jugador se mueve con WASD en ocho direcciones. El movimiento diagonal se normaliza para mantener la misma velocidad y las colisiones con muros y puertas limitan el desplazamiento.

### Armas

Hay seis armas disponibles: Teclado mecánico, CPU, Cable HDMI, USB de comandos, Impresora portátil y Router Wi-Fi. Se empieza con un arma cuerpo a cuerpo y otra a distancia. El jugador puede equipar dos armas de cualquier tipo; solo la activa ataca. El clic izquierdo ataca apuntando hacia el ratón; mantenerlo pulsado repite el ataque. El clic derecho cambia de ranura. Las armas se consiguen en la sala inicial, al resolver correctamente el puzle o en la tienda. Comprar o recoger una copia de un arma equipada mejora su nivel hasta un máximo de 3 (cada nivel multiplica su daño por 1,25 y su velocidad de ataque por 1,2); si el arma ya está en nivel 3, la copia no se gasta. Recoger otra arma distinta cuando las dos ranuras están ocupadas sustituye la activa y deja la anterior en el suelo.

### Mejoras

Al despejar una sala de combate, el jugador elige una de tres mejoras distintas seleccionadas al azar. También puede comprar mejoras en la tienda o recogerlas si están en el suelo. Antivirus, Overclock y Turbo mejoran la vida, el daño y la velocidad de ataque; Licencia crackeada reduce los precios y Suerte puede duplicar las monedas obtenidas al derrotar enemigos.

### Vida

Antivirus aumenta la vida máxima en 20 puntos y restaura la vida al nuevo máximo. La máquina de café de la tienda restaura toda la vida una sola vez por visita. Si la vida llega a cero, aparece la pantalla de derrota, que muestra hasta dónde ha llegado el jugador y le deja empezar una partida nueva o volver al menú.

### Combate

En el combate con los enemigos, el jugador ataca con sus armas apuntando con el ratón y pulsando el clic izquierdo mientras se mueve tratando de esquivar los proyectiles/ataques de los enemigos. En función del arma del jugador este se deberá acercar para atacar cuerpo a cuerpo o alejarse y disparar a distancia. Los enemigos se comportan igual, acercándose al jugador para atacar si son enemigos cuerpo a cuerpo o manteniéndose a un rango determinado si son enemigos a distancia. Cada golpe cuerpo a cuerpo daña una sola vez a cada enemigo, y cada proyectil daña una sola vez a cada enemigo que atraviesa. Tras recibir daño, el jugador es invulnerable 0,8 segundos, así que varios golpes seguidos no lo matan de golpe.

### Tienda

La tienda es una sala explorable visitada tras despejar cada nivel. En cada visita aparecen tres ofertas aleatorias entre armas y mejoras; las armas pueden ofrecerse como nuevas, recuperables o como mejora de nivel. El jugador interactúa con las ofertas, la máquina de café y los portales con E, y puede cambiar de arma con el clic derecho. En la esquina superior izquierda hay una máquina de café que restaura toda la vida una vez por visita. Si compra un arma con las dos ranuras llenas, el arma activa se queda en el suelo de la tienda y se puede volver a coger. Los enemigos derrotados dan una moneda; con Suerte existe un 50 % de probabilidad de recibir dos. Licencia crackeada reduce los precios.

| Producto | Precio base |
|---|---|
| Arma de nivel 1 / 2 / 3 | 15 / 25 / 35 de oro |
| Antivirus, Turbo, Suerte | 20 de oro |
| Overclock | 22 de oro |
| Licencia crackeada | 25 de oro |

![Tienda con la máquina de café](<imagenes GDD/capturas de juego/shop.png>)

### Sistema de salas

Cada nivel es un mapa distinto formado por salas conectadas mediante puentes, que se genera de forma procedural al empezarlo:

- **Salas:** cada nivel contiene una sala de inicio y entre 5 y 7 salas adicionales. Se asigna una sala de puzle y las restantes son de combate; se eligen entre las salas disponibles del catálogo.
- **Puentes:** cada sala se une con todas sus salas adyacentes (arriba, abajo, izquierda y derecha), por lo que puede tener entre 1 y 4 puentes. Siempre se puede llegar a todas las salas del nivel.
- **Puertas:** los puentes de la sala inicial están abiertos. Al entrar en una sala de combate, sus accesos se cierran y vuelven a abrirse al despejarla.
- **Oleadas:** los enemigos se activan al entrar en la sala. Las salas pueden tener una o dos oleadas; se consideran despejadas cuando se derrotan todos sus enemigos.

Al despejar todas las salas, el jugador pasa a la tienda y después al siguiente nivel. Tras tres niveles se enfrenta al jefe final. Tanto la tienda como el jefe son escenarios aparte y no forman parte del mapa de salas.

#### Salas creadas

Todas las salas se diseñaron en Tiled. Las imágenes muestran cada mapa tal y como está en el juego, sin los enemigos ni los objetos, que se colocan al cargar la sala.

**Salas de inicio** (una al azar por nivel; en ellas están las armas iniciales):

| Aula | Laboratorio | Sala de estudio |
|---|---|---|
| <img src="imagenes%20GDD/salas/map_Sala_Inicio_01_Aula.png" width="250"> | <img src="imagenes%20GDD/salas/map_Sala_Inicio_02_Laboratorio.png" width="250"> | <img src="imagenes%20GDD/salas/map_Sala_Inicio_03_SalaEstudio.png" width="250"> |

**Salas de combate** (diez salas; cada una tiene sus oleadas y sus obstáculos):

| 01 · Aula del profesor | 02 · Campo minado (Pop-up) | 03 · Espiral (Bugs) |
|---|---|---|
| <img src="imagenes%20GDD/salas/map_Sala_01_Aula_Profesor.png" width="250"> | <img src="imagenes%20GDD/salas/map_Sala_02_CampoMinado_PopUp.png" width="250"> | <img src="imagenes%20GDD/salas/map_Sala_03_Espiral_Bugs.png" width="250"> |
| **04 · Racks (Spambot)** | **05 · Almacén (Troyano)** | **06 · Pasillos (Pop-up)** |
| <img src="imagenes%20GDD/salas/map_Sala_04_Racks_Spambot.png" width="250"> | <img src="imagenes%20GDD/salas/map_Sala_05_Almacen_Troyano.png" width="250"> | <img src="imagenes%20GDD/salas/map_Sala_06_Pasillos_PopUp.png" width="250"> |
| **07 · Anillo (Profesor)** | **08 · Servidores** | **09 · Laboratorio (Troyano)** |
| <img src="imagenes%20GDD/salas/map_Sala_07_Anillo_Profesor.png" width="250"> | <img src="imagenes%20GDD/salas/map_Sala_08_Servidores.png" width="250"> | <img src="imagenes%20GDD/salas/map_Sala_09_Laboratorio_Troyano.png" width="250"> |
| **10 · Sala de estudio** | | |
| <img src="imagenes%20GDD/salas/map_Sala_10_Estudio.png" width="250"> | | |

**Sala de puzle, tienda y sala del jefe:**

| Puzle (terminal) | Tienda | Jefe final (50 × 50 tiles) |
|---|---|---|
| <img src="imagenes%20GDD/salas/map_Sala_Puzle_01_Terminal.png" width="250"> | <img src="imagenes%20GDD/salas/map_Sala_Tienda.png" width="250"> | <img src="imagenes%20GDD/salas/map_Sala_Jefe_Final.png" width="250"> |

Los primeros bocetos de las salas, anteriores a los mapas definitivos, se conservan en `imagenes GDD/salas/` (*Sala clase*, *Sala lag*, *Sala cables*...).

---

## 5 Mundo del juego

### 5.1 Personajes

#### 5.1.1 Elementos comunes

Todos los enemigos tienen vida propia y pueden dañar al jugador mediante contacto, ataques o proyectiles, según su tipo. Al morir conceden una moneda (dos si se activa el efecto de Suerte). Sus ataques no dañan a otros enemigos.

**Parámetros y detalles (Enemigos)**

| Parámetro | Unidad de medida | Descripción |
|---|---|---|
| Vida | Puntos de Salud (HP) | Cantidad de daño que puede recibir el enemigo antes de ser derrotado. |
| Daño | Daño por Ataque (DPA) | Cantidad de daño que inflige el enemigo al impactar su ataque contra el jugador. |
| Velocidad | Unidades por Segundo (UPS) | Velocidad a la que se desplaza el enemigo por la sala. |
| Distancia de activación | Unidades (U) | Distancia a la que debe estar el jugador para que el enemigo pase de inactivo a activo. |
| Velocidad de ataque | Ataques por Segundo (APS) | Número de veces que ataca el enemigo por segundo. |
| Velocidad del proyectil | Unidades por Segundo (UPS) | Velocidad a la que se desplaza el proyectil disparado por el enemigo. |
| Alcance | Unidades (U) | Distancia relevante para el ataque del enemigo (radio de explosión, distancia de disparo o distancia de mantenimiento respecto al jugador, según el tipo). |

**Enemigos**

| Sprite | Nombre | Descripción/Comportamiento | Valores en el juego |
|---|---|---|---|
| <img src="imagenes%20GDD/personaje%20y%20enemigos/sprite_bug.png" height="80"> | Bug | Persigue al jugador en línea recta y le muerde por contacto. Es el enemigo más rápido. | 100 HP · 10 de daño · velocidad 150 · 1,5 ataques/s |
| <img src="imagenes%20GDD/personaje%20y%20enemigos/sprite_popup.png" height="80"> | Pop-up | Permanece oculto hasta que el jugador se acerca (300 u). Entonces aparece, le persigue y, al llegar a su lado, explota en área y muere. | 100 HP · 12,5 de daño · velocidad 150 · activación 300 · explosión 100 |
| <img src="imagenes%20GDD/personaje%20y%20enemigos/sprite_trojan.png" height="80"> | Troyano | Camuflado como un objeto del entorno hasta que el jugador entra en su distancia de activación. Al activarse, persigue al jugador mirando hacia él y ataca por contacto. | 100 HP · 11,25 de daño · velocidad 100 · activación 150 · 1,25 ataques/s |
| <img src="imagenes%20GDD/personaje%20y%20enemigos/sprite_spambot.png" height="80"> | Spambot | Se acerca hasta tener al jugador a su alcance, se para y le dispara proyectiles. | 100 HP · 10 de daño · velocidad 75 · alcance 200 · proyectil 150 · 1,5 ataques/s |
| <img src="imagenes%20GDD/personaje%20y%20enemigos/sprite_corrupted_teacher.png" height="80"> | Profesor corrupto (élite) | Enemigo de mayor tamaño. Es el más lento, pero tiene mucha más vida que el resto. | 300 HP · 12,5 de daño · velocidad 50 · 1 ataque/s |

En cada nivel normal después del primero, los enemigos ganan un 20 % de vida, un 10 % de daño, un 5 % de velocidad y un 10 % de velocidad de ataque por nivel.


**Jefe final: The Daemon Process**

El Profesor corrupto es solo un enemigo élite de las salas de combate; el jefe final es otro enemigo, el que se describe aquí.

| Nombre | Descripción/Comportamiento | Métricas |
|---|---|---|
| The Daemon Process (jefe final) | Esqueleto de cuatro patas envuelto en fuego verde corrupto, con cráneo de carnero y un corazón que late dentro de la caja torácica. Persigue al jugador y alterna tres ataques: golpe con brazos que emergen bajo el jugador, embestida en línea recta hacia su posición y ondas de fuego que se expanden desde el corazón. | 3500 HP; contacto (15), golpe (25), embestida (30), onda (20) |

<img src="imagenes%20GDD/personaje%20y%20enemigos/sprite_boss.png" height="260" alt="The Daemon Process">

- **Tamaño:** mide unas 4,5 veces lo que el jugador, para que se note que es el jefe.
- **Ataques:** cada 2,2 segundos elige uno al azar, sin importar a qué distancia esté el jugador: embestida (40 %), brazos (40 %) u ondas de fuego (20 %). Si el jugador está muy cerca, la embestida sigue de largo hasta recorrer al menos 200 u, así que también hay que esquivarla de cerca.
- **Sala:** es la única de 50 × 50 tiles. El jugador llega por un portal; primero aparece una oleada de 4 Bugs y 3 Spambots y, al derrotarla, aparece el jefe con 4 Bugs más. Mientras dura el combate se ve su barra de vida arriba.
- **Final:** al derrotarlo se abre una grieta que lleva a la pantalla de victoria.

| Golpe de brazos | Ondas de fuego |
|---|---|
| ![Brazos del jefe](<imagenes GDD/capturas de juego/boss_fight_arms.png>) | ![Ondas de fuego](<imagenes GDD/capturas de juego/boss_fight_rings.png>) |

### 5.2 Objetos

Existen dos categorías principales de objetos: armas y mejoras.

#### 5.2.1 Armas

El jugador puede conseguir dos tipos de armas, una de cuerpo a cuerpo y otra a distancia, ambas ambientadas en la temática informática del juego.

**Cuerpo a cuerpo:**

| Nombre | Descripción | Métricas |
|---|---|---|
| Teclado mecánico (Espada) | Arma equilibrada que inflige una cantidad moderada de daño físico con una velocidad de ataque media, en la dirección hacia la que apunta el jugador. Ofrece un balance estándar entre daño y cadencia. | 25 de daño · 0,75 ataques/s · alcance 50 |
| Torre/CPU en llamas (Maza) | Arma pesada que inflige una cantidad elevada de daño físico con una velocidad de ataque lenta, en la dirección hacia la que apunta el jugador. Compensa su lentitud con un área de impacto mayor, ideal para golpear a varios enemigos agrupados. | 33 de daño · 0,5 ataques/s · alcance 62,5 |
| Cable Ethernet/HDMI (Látigo) | Arma tipo látigo que inflige daño físico rápidamente a un alcance medio, en la dirección hacia la que apunta el jugador. Sacrifica daño por impacto a cambio de mayor frecuencia de golpe y alcance, permitiendo golpear sin necesidad de acercarse tanto como con el resto de armas cuerpo a cuerpo. | 20 de daño · 3 ataques/s · alcance 100 |

**A distancia:**

| Nombre | Descripción | Métricas |
|---|---|---|
| USB de comandos (pistola) | Arma ligera que dispara "comandos" de forma rápida pero con un daño reducido por impacto, en la dirección hacia la que apunta el jugador. Ideal para mantener presión constante a corta-media distancia. | 20 de daño · 2,1 ataques/s · alcance 150 · proyectil 300 · atraviesa 2 enemigos |
| Impresora portátil (fusil de asalto) | Arma que dispara ráfagas de hojas afiladas con un daño moderado por impacto y una cadencia de disparo intermedia, en la dirección hacia la que apunta el jugador. Ofrece un equilibrio entre daño y frecuencia de ataque. | 25 de daño · 2 ataques/s · ráfaga de 3 · alcance 150 · proyectil 200 |
| Router/antena Wi-Fi (escopeta) | Arma de disparo lento que lanza cinco "paquetes de datos" en abanico, separados unos 7°. Cerca del enemigo impactan casi todos; de lejos se abren y pueden alcanzar a varios enemigos a la vez. | 5 × 20 de daño · 0,5 ataques/s · alcance 175 · proyectil 200 |

El daño final de un arma es su daño más el daño extra del jugador (Overclock). Su velocidad de ataque se multiplica por la del jugador (Turbo).

**Armas en el suelo y equipadas:**

![Armas en el suelo](<assets/images/weapons/previews/preview_armas_suelo.gif>)
![Armas cuerpo a cuerpo](<assets/images/weapons/previews/preview_cuerpo_a_cuerpo.gif>)
![Armas a distancia](<assets/images/weapons/previews/preview_distancia.gif>)

#### 5.2.2 Mejoras

Objetos que el jugador puede conseguir al derrotar a todos los enemigos de una sala de combate, o comprar en la tienda mediante una cierta cantidad de oro. Aumentan las estadísticas del jugador o le otorga alguna ventaja adicional. Salvo que se indique lo contrario, todas las mejoras son acumulables: pueden obtenerse varias veces a lo largo de la partida, sumando su efecto cada vez.

**Parámetros y detalles (Mejoras)**

| Parámetro | Unidad de medida | Descripción |
|---|---|---|
| Aumento de Vida máxima | Puntos de Salud (HP) | Cantidad que incrementa la vida máxima del jugador por cada mejora obtenida. |
| Aumento de Daño | Daño por Ataque (DPA) | Cantidad que incrementa el daño base del jugador por cada mejora obtenida. |
| Aumento de Velocidad de ataque | Ataques por Segundo (APS) | Cantidad que incrementa la velocidad de ataque del jugador por cada mejora obtenida. |
| Reducción de precio | Porcentaje (%) | Porcentaje que reduce el precio de los objetos disponibles en la tienda. |
| Probabilidad de duplicar las monedas | Porcentaje (%) | Probabilidad de recibir dos monedas en vez de una al derrotar un enemigo con Suerte. |

**Tabla de mejoras**

| Nombre | Descripción | Métricas |
|---|---|---|
| Antivirus | Aumenta la vida máxima en 20 puntos y restaura la vida al nuevo máximo. | +20 HP |
| Overclock | Aumenta el daño base del jugador. | +2 de daño |
| Turbo | Incrementa la velocidad de ataque. | Multiplica por 1,04 |
| Licencia crackeada | Reduce el precio de armas y mejoras; las adquisiciones acumulan el descuento hasta el límite establecido. | +5 % por mejora, máximo 50 % |
| Suerte (no acumulable) | Al derrotar enemigos, ofrece un 50 % de probabilidad de recibir dos monedas en vez de una. Si ya se tiene, no vuelve a salir ni en la tienda ni al elegir recompensa. | Probabilidad de duplicar monedas: 50 % |


![Elección de mejora al despejar una sala](<imagenes GDD/capturas de juego/rewards_menu.png>)

### 5.3 Obstáculos

Los obstáculos son elementos del entorno de cada sala que condicionan el movimiento o infligen algún efecto negativo al jugador, sin llegar a ser enemigos.

**Tabla de obstáculos**

| Nombre | Descripción/Comportamiento | Métricas |
|---|---|---|
| Suelo corrupto | Zona del suelo que hace daño nada más pisarla y luego cada segundo mientras el jugador sigue encima. | 4 de daño por segundo |
| Pantallazo azul (BSOD) | Pantalla del suelo que se enciende y se apaga. Si el jugador la pisa encendida, se queda inmovilizado un momento. | 1 s de inmovilización |
| Cables sueltos | Obstáculo estático que no bloquea el paso: el jugador puede pasar por encima, pero recibe daño continuo mientras permanece sobre él (con un efecto de glitch en pantalla). | 5 de daño por segundo |
| Zona de lag | Zona que ralentiza al jugador mientras está dentro; al salir recupera su velocidad. | Velocidad al 40 % |

![Obstáculos](<imagenes GDD/obstáculos y armas/preview_traps.gif>)

#### 5.3.1 Parámetros y detalles (Obstáculos)

| Parámetro | Unidad de medida | Descripción |
|---|---|---|
| Daño | Daño por Segundo (DPS) | Cantidad de daño que inflige el obstáculo al jugador por cada segundo que permanece dentro de su área de efecto. |
| Duración de inmovilización | Segundos (s) | Tiempo durante el cual el jugador no puede moverse tras activar el obstáculo. |
| Porcentaje de ralentización | Porcentaje (%) | Porcentaje en el que se reduce la velocidad de movimiento del jugador mientras permanece dentro del área de efecto. |
| Área de efecto | Unidades cuadradas (U²) | Superficie de la sala que ocupa el obstáculo y dentro de la cual afecta al jugador. |

### 5.4 Niveles

El juego se estructura en niveles formados por salas conectadas entre sí mediante puentes, con una dificultad creciente de un nivel al siguiente. Las salas representan distintas áreas de la facultad (aulas, laboratorios, sala de estudio, sala de servidores...), pero cada nivel mezcla salas de todo el catálogo: no hay un nivel por zona temática.

El juego tiene tres niveles normales y, después, una sala independiente para el jefe. Cada nivel contiene una sala de inicio y entre cinco y siete salas adicionales: exactamente una de puzle y el resto de combate. Al despejar todas las salas, aparece el portal a la tienda; tras la tienda del tercer nivel, se accede al jefe final.

El mapa de cada nivel se genera en tres pasos sobre una matriz, partiendo de la sala de inicio en el centro:

1. Se crea una matriz de 17 × 17 celdas, que representa una cuadrícula lógica de 9 × 9 ubicaciones posibles para salas.
2. Se colocan las salas una a una, cada una junto a una sala ya colocada, elegida al azar.
3. Se coloca un puente entre cada par de salas adyacentes.

Todas las salas normales miden 25 × 25 tiles de 32 × 32 píxeles. La sala del jefe ocupa 50 × 50 tiles. La dificultad de los enemigos escala en los niveles normales posteriores.

---

## 6 Interfaz

### 6.1 Cámara

La cámara sigue al jugador y queda limitada a los límites del nivel. Al cambiar de nivel, se crea el mapa siguiente y se restaura el estado conservado del jugador; no hay una transición de cámara entre mapas.

### 6.2 HUD

El HUD se mantiene mínimo y pegado a las esquinas, dejando el centro de la pantalla libre para el combate. Toda la información se apoya en iconografía informática coherente con la ambientación, evitando texto siempre que sea posible.

**Elementos fijos:**

| Elemento | Ubicación | Comportamiento |
|---|---|---|
| Vida | Esquina superior izquierda | Batería con diez segmentos que refleja la proporción de vida restante y cambia de color cuando queda poca vida. |
| Oro | Esquina inferior derecha | Contador con icono de moneda, actualizado al obtener o gastar oro. |
| Armas equipadas | Esquina inferior izquierda | Dos ranuras con el arma y su nivel; la activa se distingue visualmente. |
| Mejoras obtenidas | Lateral derecho | Iconos de las mejoras recogidas o compradas. |
| Barra de vida del jefe | Franja superior centrada | Visible únicamente durante el enfrentamiento final, junto al nombre del jefe. |

**Indicador contextual de interacción:** al acercarse a un arma, mejora, terminal o portal, aparece sobre el objeto un icono animado que indica que puede interactuarse con E. El aviso desaparece al alejarse.

**Retroalimentación visual (sin ocupar HUD fijo):**

- Efecto de glitch en la batería al recibir daño y avisos visuales cuando la vida está baja.
- Efectos de impacto y animaciones para ataques, aparición y muerte de entidades.
- Efectos legibles para los ataques del jefe, incluidos los brazos y las ondas de fuego.

### 6.3 Menús

Las escenas mantienen una estética informática de pixel art, con efectos de glitch, tipografía del proyecto y sonidos de interfaz.

**Menús y pantallas implementados:**

- **Menú principal:** permite iniciar una partida o acceder a los créditos.
- **Pausa (Tab):** superpone el menú sobre la partida o la tienda y ofrece continuar, reiniciar desde el primer nivel o volver al menú principal.
- **Derrota:** aparece al morir. Usa el mismo panel que la victoria, en rojo, con el nivel alcanzado, el tiempo, los enemigos derrotados, el oro y las armas. Permite empezar una partida nueva (Enter) o volver al menú principal (Esc).
- **Victoria:** al derrotar al jefe, la grieta lleva a una pantalla de victoria con el tiempo de partida, los enemigos derrotados, el oro, las mejoras y las armas con su nivel. Desde ella se pasa a los créditos o al menú principal.
- **Créditos:** los créditos suben solos (manteniendo Espacio van más rápido) y se puede volver al menú en cualquier momento.
- **Tienda:** es una sala explorable. El jugador se mueve con WASD, cambia de arma con el clic derecho e interactúa con E para consultar y adquirir cualquiera de las tres ofertas, recoger las armas que haya soltado, usar una vez la máquina de café para curarse o entrar en el portal de salida.
- **Puzle:** se muestra como una escena superpuesta que pausa la partida. Presenta una pregunta y tres respuestas seleccionables con ratón. La respuesta se indica visualmente; al cerrar el panel, la terminal se desactiva y abre las conexiones de la sala. Si la respuesta es correcta, aparece un arma aleatoria. Hay 20 preguntas distintas.

| Menú principal | Pausa |
|---|---|
| ![Menú principal](<imagenes GDD/capturas de juego/main_menu.png>) | ![Pausa](<imagenes GDD/capturas de juego/pause_menu.png>) |
| **Terminal de puzle** | **Pregunta del puzle** |
| ![Sala de puzle](<imagenes GDD/capturas de juego/puzzle_room.png>) | ![Pregunta](<imagenes GDD/capturas de juego/puzzle_menu.png>) |
| **Victoria** | **Derrota** |
| ![Victoria](<imagenes GDD/capturas de juego/victory.png>) | ![Derrota](<imagenes GDD/capturas de juego/defeat_menu.png>) |
| **Créditos** | |
| ![Créditos](<imagenes GDD/capturas de juego/credits.png>) | |

---

## 7 Experiencia de Juego

El jugador comienza en una sala inicial con un arma cuerpo a cuerpo y otra a distancia. Explora el mapa generado y, al entrar en una sala de combate, se cierran los accesos mientras afronta una o dos oleadas entre obstáculos. Al despejarla elige una de tres mejoras y puede continuar por las conexiones abiertas. En la sala de puzle responde una pregunta de conocimientos de programación; acertar genera un arma, y tanto si acierta como si falla la terminal queda usada y se abren los puentes.

Al despejar todas las salas, aparece un portal que lleva a la tienda. Allí el jugador puede comprar una de tres ofertas, recuperar toda su vida una vez y salir hacia el siguiente nivel. El progreso (vida, oro, armas y mejoras) se conserva entre los tres niveles. Después de la tercera tienda, el portal lleva a la sala de The Daemon Process. El jefe combina el golpe de brazos, la embestida y los anillos de fuego; al derrotarlo, el jugador ve el resumen de su partida en la pantalla de victoria y después los créditos. Si muere durante la partida, la pantalla de derrota le enseña el nivel al que ha llegado y lo que llevaba, y puede empezar una partida nueva o regresar al menú.

---

## 8 Dinámicas

La jugabilidad se verá definida por las armas y mejoras que el jugador consiga a lo largo de la partida (superando combates, resolviendo puzzles o comprándolas en la tienda) y de la estrategia que adopte en base a esto último.

### 8.1 Jugabilidad deseada

Se busca que el jugador se enfrente a los enemigos propuestos aprovechando las armas con las que cuenta, así como los obstáculos presentes en el entorno, que explore las diferentes mejoras y estrategias posibles para encontrar aquella que él considere la más eficaz o cómoda. Todos los aspectos que influyen en el estilo de juego son los siguientes:

### 8.2 Tipos de enemigos

Los diferentes tipos de enemigos influyen bastante en la jugabilidad, obligando a desarrollar determinadas estrategias. La existencia de enemigos cuerpo a cuerpo y a distancia busca impedir que el jugador se decante por un estilo de juego basado completamente en el daño físico o en el daño a distancia, obligándole a no descuidar ambos apartados.

Un caso más concreto es el de los enemigos Pop-up y Troyano que, con sus respectivas mecánicas, buscan evitar que el jugador se confíe, y así lograr que se encuentre alerta en todo momento en las salas de combate. Otro caso a destacar es el del Profesor corrupto, que penaliza al jugador por tener un estilo agresivo, basado en el combate brusco sin estrategia, obligándole a desarrollar una o, al menos, a ser más prudente.

El enemigo que resulta más desafiante es el jefe final, cuya finalidad es obstaculizar de forma extrema el intento del jugador por llevar a cabo su estrategia previa. Busca llevarle al límite, obligarle a improvisar y a adaptarse a sus ataques. Así, el jugador deberá modificar su estrategia varias veces a lo largo del enfrentamiento, aprovechando sus armas y mejoras, para así llevarse la victoria.

Con todo esto se busca que el jugador se decante por un estilo de combate concreto sin dejar ciertas debilidades sin cubrir.

### 8.3 Mejoras y armas

La obtención de las mejoras y las armas también influye en la jugabilidad. Al ser un aspecto basado en la aleatoriedad, la estrategia que adopta el jugador puede variar de manera repentina, pues este no controla las opciones entre las que podrá elegir y, por ende, no siempre podrá escoger la que más le convenga. Con esto, evitamos que el jugador tenga un estilo monótono, favoreciendo la improvisación y la evaluación de la situación.

La tienda ayuda a darle un mayor control al jugador sobre aquellas mejoras y armas que consigue, sin embargo, no elimina la aleatoriedad, por lo que el jugador tendrá que ser prudente igualmente a la hora de escoger.

El límite impuesto a las armas que puede llevar el jugador también destaca en este apartado, pues le obliga a pensar aún más las decisiones con respecto a las armas, aportando al objetivo de incentivar el análisis de la situación por parte del jugador.

### 8.4 Vida

La vida perdida no se regenera durante el combate. Antivirus restaura la vida al nuevo máximo, y la máquina de café de la tienda cura por completo una vez por visita. Esta limitación incentiva a evitar enemigos y obstáculos, que además de daño pueden inmovilizar o ralentizar al jugador.

### 8.5 Estrategias detectadas

En base a todo lo propuesto antes, el jugador puede tener tres estilos de juego diferentes:

- Uno basado principalmente en el uso de armas cuerpo a cuerpo, con un estilo de juego relativamente agresivo, manteniéndose siempre alerta. El jugador buscaría tener mejoras de aumento de daño, de vida y de velocidad de ataque, o incluso aquellas centradas en la tienda para así tener un mayor control sobre su partida y quizás sobre la obtención de armas. Le dará mayor importancia a la vida que en otros estilos para así poder recibir golpes en caso de fracasar en sus intentos de atacar a otros enemigos.
- Uno basado principalmente en el uso de armas a distancia, con un estilo de juego prudente, manteniendo las distancias. El jugador buscaría mejoras muy similares a las del anterior estilo por los mismos motivos, sin embargo, le daría menor importancia a la vida, pues al mantener distancias las probabilidades de salir herido serían menores.
- Uno mixto, con armas de ambos tipos. En el que el jugador combinaría ambos estilos, escogiendo las mejoras según se decantara y cubriendo las debilidades de ambos estilos por separado.

Todos estos estilos requieren un estado de alerta constante en los combates y analizar todos los elementos de la sala.

---

## 9 Estética y contenido

La dirección artística definida para el proyecto se ha llevado a los recursos gráficos y de interfaz incluidos en la versión final.

### 9.1 Dirección artística

Pixel art 2D con perspectiva cenital y salas construidas sobre tilesets. El tono combina terror y humor: una facultad reconocible (aulas, laboratorios, puestos de estudio y servidores) degradada y contaminada por lo digital.

La suciedad y lo orgánico-repulsivo se toman de *The Binding of Isaac*, mientras que de *Hades* se toma la legibilidad: por muy cargada que esté la sala, el jugador, los enemigos y los proyectiles deben distinguirse de un vistazo. Esto se traduce en fondos de contraste bajo y desaturado frente a personajes y proyectiles de contraste alto.

La paleta aplicada combina fondos oscuros con acentos de verde fósforo, cian, magenta y rojo de error.

La lectura de amenazas se apoya en el contraste entre el escenario y los personajes, proyectiles y efectos. Los colores no siguen una regla única por tipo de efecto: por ejemplo, el fuego verde del jefe también es peligroso.

### 9.2 Contenido gráfico

La versión final incluye sprites y animaciones para el jugador, los cinco enemigos comunes y The Daemon Process, además de los efectos de sus ataques. Incluye seis armas equipadas y sus objetos recogibles, las cinco mejoras, obstáculos, efectos de aparición, tilesets y mapas de salas, y recursos para el HUD, los menús, la tienda, los portales y los puzles. El detalle de recursos y su organización está recogido en [assets.md](assets.md).

### 9.3 Música

Banda sonora electrónica de sintetizadores que acompaña el menú, la exploración, el combate y los puzles. La implementación incluye:

- **Menú principal:** `mainMenuMusic`.
- **Exploración y tienda:** `mainGameMusic`.
- **Combate:** `combatMusic`, que sustituye a la música de exploración durante las oleadas.
- **Puzles:** `puzzleMusic`.

No hay temas independientes para el jefe, la victoria o la derrota.

### 9.4 Efectos de sonido

El proyecto incluye efectos de sonido para las interacciones principales:

1. **Jugador:** pasos, daño recibido, muerte, recogida de objetos y monedas, y confirmación sonora al interactuar.
2. **Armas cuerpo a cuerpo:** teclas de teclado mecánico al golpear, impacto pesado y chisporroteo de fuego en la Torre/CPU, chasquido de látigo del Cable Ethernet/HDMI.
3. **Armas a distancia:** pitido de transmisión del Router/antena Wi-Fi, alimentación de papel de la Impresora portátil, tono de confirmación del USB de comandos.
4. **Enemigos:** zumbido errático del Bug, campanilla de notificación del Pop-up antes de explotar, sonido de activación del Troyano al ser descubierto, ruido de módem del Spam-bot, gruñido distorsionado del Profesor corrupto.
5. **Obstáculos:** chisporroteo del Suelo corrupto, tono de error del Pantallazo azul, ralentización grave en la Zona de lag.
6. **Interfaz:** clics de navegación, confirmación y cancelación con sonoridad de terminal; sonido de apertura de puertas al limpiar la sala.

---

## 10 Estado de la implementación

Comparación entre lo que se planteó en el diseño y lo que tiene la versión actual del juego.

### 10.1 Implementado

- Tres niveles generados de forma procedural (entre 5 y 7 salas, con una de puzle) y la sala del jefe final.
- 16 mapas de sala hechos en Tiled: 3 salas de inicio, 10 de combate, 1 de puzle, la tienda y la sala del jefe, unidos por puentes horizontales y verticales.
- El jugador con movimiento en ocho direcciones, dos ranuras de arma, cambio de arma con clic derecho e invulnerabilidad tras recibir daño.
- Las seis armas (tres cuerpo a cuerpo y tres a distancia), con niveles del 1 al 3.
- Las cinco mejoras y el menú para elegir una de tres al despejar una sala.
- Los cinco enemigos comunes, con oleadas por sala y dificultad que sube en cada nivel.
- El jefe final, The Daemon Process, con tres ataques, barra de vida y entrada por portal.
- Los cuatro obstáculos.
- La sala de puzle con 20 preguntas de C++, POO y SDL; si se acierta, aparece un arma.
- La tienda explorable: tres ofertas por visita, máquina de café para curarse, cambio de armas y armas soltadas en el suelo.
- Menú principal, pausa, derrota y victoria (las dos con el resumen de la partida en un panel de terminal) y créditos.
- HUD con batería de vida, oro, armas, mejoras y barra del jefe.
- Música para el menú, la exploración, el combate y los puzles, y efectos de sonido para casi todas las acciones.

### 10.2 Cambios respecto al diseño original

- **Fuente → máquina de café:** la curación de la tienda pasó de ser una fuente a una máquina de café, más acorde con la facultad.
- **Bug:** en el diseño se movía de forma errática; en el juego persigue al jugador en línea recta, porque así se lee mejor qué hace.
- **Spambot:** en vez de mantener la distancia retrocediendo, se acerca hasta tener al jugador a su alcance y se para a disparar.
- **Router:** dispara cinco proyectiles de 20 de daño en abanico, en lugar de proyectiles de daño completo, para que no sea mucho más fuerte que las demás armas de cerca.
- **Final del juego:** se añadió una pantalla de victoria con el resumen de la partida antes de los créditos.
- **Pantalla de derrota:** al principio era un texto «GAME OVER» con dos botones; ahora usa el mismo panel que la victoria, en rojo, con el resumen de la partida y atajos de teclado (Enter y Esc).

### 10.3 No implementado

- **Niveles por zonas temáticas:** cada nivel mezcla salas de todo el catálogo; no hay un nivel de aulas, otro de laboratorios, etc. La biblioteca no llegó a hacerse.
- **Distancia de activación en todos los enemigos:** solo la usan el Troyano y el Pop-up; el resto se activa al entrar en la sala.
- **Música propia** para el jefe, la victoria o la derrota.
- **Más salas de puzle:** solo hay un mapa de puzle; lo que cambia es la pregunta.

---

## 11 Referencias

- ***The Binding of Isaac* (2011)** – Inspiración principal para el gameplay y referencia principal de composición de sala, sprites sucios y legibilidad del combate.
- ***Hades* (2020)** – Referencia de telegrafía de ataques, retroalimentación de impacto y música dinámica por capas.
- ***Enter the Gungeon* (2016)** – Pixel art detallado con lectura clara de proyectiles en pantallas muy cargadas.
- ***Dead Cells* (2018)** – Uso funcional del color y de la iluminación para separar amenaza, fondo y personaje.
- ***Undertale* (2015)** – Estética de interfaz de terminal y diálogos con tipografía monoespaciada, útil como referencia para los menús y el humor informático.
