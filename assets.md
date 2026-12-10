# Referencias Assets

Por el momento, la carpeta **Assets** contiene el favicon y las carpetas **fonts**, **images** y **tiles**.
En el proyecto también está la carpeta **audio**, con la música y los efectos de sonido usados en el juego.

Todos los elementos dentro de assets están creados en base a una **estética informática sombría pixel-art**, pues muchos de ellos parten de elementos básicos de la informática como pop-ups, CPUs, etc.... Algunos de ellos incluso se inspiran en otras referencias, series incluidas.

Los recursos gráficos propios (incluidos la fuente, el favicon y los tilesets) se generaron con Claude a partiendo de prompts de texto. En el caso del jugador y el enemigo Pop-up, a parte de un prompt también se usaron imagenes sacadas de la serie *Cyberpunk Edgerunners* como referencia. El mapa **Sala1.json** se creó en Tiled usando esos tilesets.

Por un lado, la primera contiene **la fuente del texto del proyecto**, la cual se usa en la escena **Credits**. Esta se hizo con la finalidad de tener una fuenta que unificase el texto del proyecto y que reflejase una estética informática pixel-art.

Por otro lado, la segunda contiene **todas las imagenes usadas actualmente en el proyecto**:
- En la carpeta **credits** está la hoja de sprites de los botones de la escena del mismo nombre, la cual fue diseñada usando Claude Sonnet 5.5.   
- En la carpeta **entities** tenemos dos carpetas **enemies** y **player**. En la primera tenemos solo la hoja de sprites del enemigo **Pop-up**, el único enemigo del GDD presente ya en el juego, diseñada usando Claude Opus 5.5 basandose en la serie *Cyberpunk Edgerunners*. En la segunda tenemos la hoja de sprites para el **jugador** mirando hacia la izquierda y otra para este mirando hacia la derecha, esto debido a que al hacer flip el diseño del jugador se alteraba. El diseño del jugador se basa en el de los personajes de la serie *Cyberpunk Edgerunners* D y Capri. Se uso Claude Opus 5.5 para crear ambas hojas. Además, en **images/entities/enemies** están las hojas de sprites de **Bug**, **Troyano**, **Spambot** y **Profesor corrupto**. Los archivos de Bug y Troyano incluyen versiones ampliadas y archivos de configuración de sprites.
- En la carpeta **hud** tenemos varios **elementos de la hud del juego**. Estos se han generado usando Claude Sonnet 5.5. También se encuentran los iconos de mejoras recogidas y las hojas de sprites para mostrar la subida de nivel.
- En la carpeta **menu** tenemos la **hoja de sprites para los botones de la escena de MainMenu**. Estos se diseñaron usando Claude Sonnet 5.5. En **images/main_menu** también están las hojas de sprites del fondo y del título, y archivos de previsualización de sus animaciones.
- En **images/effects** está la hoja de sprites del efecto de aparición de entidades.
- En **images/upgrades** están las imágenes de las mejoras del juego, sus versiones para el HUD y las imágenes de previsualización.
- En **images/puzzle** se encuentran los recursos del terminal, su panel y sus botones. En **images/rewards_menu** está la tarjeta de recompensa.
- En **images/shop** están la fuente, los portales de entrada y salida, y los sprites del vendedor. En **images/portal** está la hoja de sprites de la grieta del portal.
- En **images/load_game** está la imagen de fondo de la escena de carga.
- En la carpeta **weapons** tenemos los sprites detrás de las armas del juego diseñados todos ellos con Claude Opus 5.5. Por un lado, tenemos la carpeta **combat** que contiene **las hojas de sprites para cada arma del juego equipada**, pese a que varias de ellas aun no se hayan implementado en su totalidad. Por otro lado, la carpeta **objects** contiene **la hoja de sprites para cada una de las armas del juego en el suelo**. La carpeta **previews** contiene **la preview para cada una de las animaciones representadas en las dos primeras carpetas**. Por último, la carpeta **proyectiles** contiene **las hojas de sprites para los proyectiles de las armas a distancia del juego** (CommandUSB, PortablePrinter y Router).
- El archivo **favicon.svg** está en la raíz de **assets** y se utiliza como icono de la pestaña del navegador. Su diseño representa una pantalla de terminal con un prompt y efectos de glitch en los colores característicos de la web del juego.
- Por último, en la carpeta **tiles** están los recursos para construir las salas del juego. El archivo **Sala1.json**, exportado desde Tiled, define el mapa de la primera sala. En la subcarpeta **tiledsets** están las **imágenes que utiliza ese mapa**, diseñadas con Claude Opus 5.5.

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