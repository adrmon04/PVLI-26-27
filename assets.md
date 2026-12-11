# Referencias Assets

La carpeta **assets** contiene el favicon y las carpetas **audio**, **fonts**, **images** y **tiles**. Todas las carpetas y rutas van en minúsculas (`assets/...`), porque el servidor web donde se publica el juego distingue entre mayúsculas y minúsculas.

Todos los elementos dentro de assets están creados en base a una **estética informática sombría pixel-art**, pues muchos de ellos parten de elementos básicos de la informática como pop-ups, CPUs, etc.... Algunos de ellos incluso se inspiran en otras referencias, series incluidas.

Los recursos gráficos propios (incluidos la fuente, el favicon y los tilesets) se generaron con Claude a partir de prompts de texto. En el caso del jugador y el enemigo Pop-up, aparte de un prompt también se usaron imágenes sacadas de la serie *Cyberpunk Edgerunners* como referencia. Los mapas de las salas se crearon en Tiled usando esos tilesets.

## fonts

Contiene **la fuente del texto del proyecto** (`fuente.ttf`). Se hizo con la finalidad de tener una fuente que unificase el texto del proyecto y que reflejase una estética informática pixel-art.

## images

Contiene **todas las imágenes usadas en el juego**:

- **entities/player:** hojas de sprites del **jugador** mirando a la izquierda y a la derecha (al hacer flip el diseño del jugador se alteraba). El diseño se basa en los personajes D y Capri de *Cyberpunk Edgerunners*. Se usó Claude Opus 5.5 para crear ambas hojas.
- **entities/enemies:** hojas de sprites de los enemigos: **Pop-up** (`pop_up`, basado en *Cyberpunk Edgerunners*), **Bug** (`bug_b_tpose`), **Troyano** (`trojan_a`), **Spambot** (`spambot_a`, una hoja por dirección), **Profesor corrupto** (`profesor_a`, una hoja por dirección) y el jefe final **The Daemon Process** (`boss`). La carpeta del jefe tiene su cuerpo, los brazos que salen del suelo, las ondas de fuego (parte de delante y de detrás) y el rastro de la embestida.
- **effects:** hoja de sprites del efecto de aparición de las entidades.
- **hud:** elementos del HUD: batería de vida, icono de moneda, ranuras de arma, botones, icono de interacción, iconos de las mejoras recogidas y hojas de sprites de la subida de nivel de las armas. Generados con Claude Sonnet 5.5.
- **main_menu:** hojas de sprites del fondo y del título del menú principal, y previsualizaciones de sus animaciones.
- **load_game:** fondo de la escena de carga.
- **upgrades:** las cinco mejoras, sus versiones para el HUD y sus imágenes de previsualización.
- **puzzle:** terminal, panel y botones del puzle. **rewards_menu:** carta de recompensa.
- **shop:** máquina de café (`coffee_machine.png`, 6 fotogramas de animación y uno de máquina vacía), portales de entrada y salida y sprites del vendedor. `fountain.png` es la fuente del diseño original, que ya no se usa.
- **portal:** hoja de sprites de la grieta que lleva a la tienda, al siguiente nivel o a la victoria.
- **weapons:** sprites de las armas, diseñados con Claude Opus 5.5. **combat** tiene las hojas de cada arma equipada; **objects**, las armas en el suelo y en la tienda; **previews**, las animaciones de previsualización; y **proyectiles**, los proyectiles del USB de comandos, la Impresora portátil y el Router.
- El archivo **favicon.svg** está en la raíz de **assets** y se utiliza como icono de la pestaña del navegador. Su diseño representa una pantalla de terminal con un prompt y efectos de glitch en los colores característicos de la web del juego.

## tiles

Mapas exportados desde Tiled en formato JSON: 3 salas de inicio, 10 salas de combate, la sala de puzle, la tienda, la sala del jefe final y los dos puentes (horizontal y vertical). `Sala1.json` es el primer mapa de pruebas y ya no se usa. En **tiledsets** están las imágenes de los tilesets (suelo y paredes, trampas, puertas, decoración, pantallazo azul, zona de lag y mesa de la tienda), diseñadas con Claude Opus 5.5.

## Procedencia de efectos de sonido

La mayoría de los efectos de sonido utilizados proceden de packs gratuitos documentados en el PDF de efectos de sonido del proyecto. Los recursos identificables se detallan a continuación:

- **Kenney** - varios packs de efectos CC0 utilizados en la interfaz, movimiento, vida, armas, enemigos y mundo.
  - [Interface Sounds](https://kenney.nl/assets/interface-sounds)
  - [Digital Audio](https://kenney.nl/assets/digital-audio)
  - [Sci-Fi Sounds](https://kenney.nl/assets/sci-fi-sounds)
  - [Impact Sounds](https://kenney.nl/assets/impact-sounds)
  - [RPG Audio](https://kenney.nl/assets/rpg-audio)
- **SubspaceAudio (Juhani Junkala)** - efectos CC0 pertenecientes al pack `512 Sound Effects (8-bit style)`, utilizado para daños, derrotas, monedas, impactos de proyectiles y sonidos de enemigos.
  - [512 Sound Effects (8-bit style)](https://opengameart.org/content/512-sound-effects-8-bit-style)

Todos estos recursos se distribuyen bajo licencia **CC0**. En consecuencia, no es obligatoria la atribución, aunque se reconoce a los autores y fuentes citadas.

## Música

Las pistas musicales del juego (`mainMenuMusic`, `mainGameMusic`, `puzzleMusic` y `combatMusic`) fueron generadas con **Claude**.

Los recursos gráficos, la fuente y los tilesets son propios o generados con herramientas de IA según se describe anteriormente.