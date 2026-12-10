# Arquitectura del proyecto

## Entrada y escenas

[index.html](index.html) carga Phaser y el módulo [src/Game.js](src/Game.js), que configura el juego (854 × 480, pixel art, físicas arcade) y registra sus escenas.

Las escenas están en [src/scenes/](src/scenes):

- `LoadGame`: carga todos los recursos y muestra el progreso.
- `MainMenu`: inicia la partida o abre los créditos.
- `MainGame`: coordina el nivel, el jugador, el combate, el HUD, los portales y el paso de un nivel al siguiente. Guarda el estado del jugador (vida, oro, mejoras y armas) para restaurarlo en el nivel siguiente.
- `ShopScene`: tienda explorable entre niveles. Usa el jugador de `MainGame`, que queda en pausa debajo. Sus ofertas salen de `ShopCatalog` (catálogo de armas y mejoras con sus precios).
- `PauseMenu`, `PuzzleMenu` y `RewardsMenu`: escenas que se superponen a la partida.
- `DefeatMenu`: pantalla de derrota.
- `Victory`: resumen de la partida al derrotar al jefe.
- `Credits`: créditos del juego.

Todas heredan de `Phaser.Scene`.

```mermaid
classDiagram
    direction LR

    class PhaserScene["Phaser.Scene"]
    class LoadGame
    class MainMenu
    class MainGame
    class PauseMenu
    class PuzzleMenu
    class ShopScene
    class RewardsMenu
    class DefeatMenu
    class Victory
    class Credits

    PhaserScene <|-- LoadGame
    PhaserScene <|-- MainMenu
    PhaserScene <|-- MainGame
    PhaserScene <|-- PauseMenu
    PhaserScene <|-- PuzzleMenu
    PhaserScene <|-- ShopScene
    PhaserScene <|-- RewardsMenu
    PhaserScene <|-- DefeatMenu
    PhaserScene <|-- Victory
    PhaserScene <|-- Credits
```

## Mundo

La lógica de niveles está en [src/World/](src/World):

- `LevelGenerator` crea la disposición aleatoria de salas sobre una matriz.
- `Level` convierte esa disposición en salas y puentes, eligiendo los mapas del catálogo de salas.
- `Room` carga los mapas exportados desde Tiled y gestiona oleadas, puertas y trampas.
- `Bridge` une las salas adyacentes.
- `Portal` es la grieta que lleva a la tienda, al siguiente nivel o a la victoria.
- `Puzzle` representa la terminal interactiva de la sala de puzle.

```mermaid
flowchart TD
    LevelGenerator -->|genera| Level
    Level -->|contiene| Room
    Level -->|contiene| Bridge
    Room -->|contiene| Trap
    Room -->|contiene| Puzzle
```

## Entidades

Las entidades están en [src/Entities/](src/Entities).

`Entity` hereda de `Phaser.GameObjects.Sprite` y proporciona vida, daño, velocidad, una hurtbox común y la ralentización de la Zona de lag. `Player` y `Enemy` heredan de ella. `Player` lleva dos ranuras de arma y es invulnerable un momento tras recibir daño.

Los enemigos concretos heredan de `Enemy`:

- Pop-up (`PopUP`).
- Bug.
- Troyano (`Trojan`).
- Spambot.
- Profesor corrupto (`CorruptedTeacher`).
- Jefe final (`Boss`, *The Daemon Process*).

Las armas heredan de `Weapon`, que extiende `Phaser.GameObjects.Sprite`. Se dividen en armas cuerpo a cuerpo (`ShortRangeWeapon`: Teclado mecánico, CPU y Cable HDMI) y armas a distancia (`LongRangeWeapon`: USB de comandos, Impresora portátil y Router).

Las trampas heredan de `Trap`, que extiende `Phaser.GameObjects.Zone`: `CorruptedFloor`, `BlueScreen`, `LooseCables` y `LagZone`. Las mejoras (`Upgrade`) son sprites que el jugador recoge, y `UpgradePreview` muestra su descripción al acercarse.

```mermaid
classDiagram
    direction LR

    class Sprite["Phaser.GameObjects.Sprite"]
    class Zone["Phaser.GameObjects.Zone"]
    class Entity
    class Player
    class Enemy
    class PopUP
    class Bug
    class Trojan
    class Spambot
    class CorruptedTeacher
    class Boss
    class Weapon
    class ShortRangeWeapon
    class LongRangeWeapon
    class Upgrade
    class Trap
    class CorruptedFloor
    class BlueScreen
    class LooseCables
    class LagZone

    Sprite <|-- Entity
    Entity <|-- Player
    Entity <|-- Enemy
    Enemy <|-- PopUP
    Enemy <|-- Bug
    Enemy <|-- Trojan
    Enemy <|-- Spambot
    Enemy <|-- CorruptedTeacher
    Enemy <|-- Boss

    Sprite <|-- Weapon
    Weapon <|-- ShortRangeWeapon
    Weapon <|-- LongRangeWeapon
    ShortRangeWeapon <|-- MechanicalKeyboard
    ShortRangeWeapon <|-- CPU
    ShortRangeWeapon <|-- HDMICable
    LongRangeWeapon <|-- CommandUSB
    LongRangeWeapon <|-- PortablePrinter
    LongRangeWeapon <|-- Router

    Sprite <|-- Upgrade

    Zone <|-- Trap
    Trap <|-- CorruptedFloor
    Trap <|-- BlueScreen
    Trap <|-- LooseCables
    Trap <|-- LagZone
```

## Interfaz y flujo

La interfaz está en [src/UI/](src/UI). `HUD` gestiona vida, oro, armas y mejoras; `BatteryBar` representa la vida, `BossBar` la vida del jefe y `MenuBackdrop` el fondo animado de las pantallas de victoria y créditos.

```mermaid
flowchart LR
    LoadGame --> MainMenu
    MainMenu --> MainGame
    MainMenu --> Credits
    MainGame --> Level
    Level --> Rooms["Salas y combate"]
    Rooms --> Portal
    Portal -->|niveles 1 a 3| ShopScene
    ShopScene -->|siguiente nivel o jefe| MainGame
    Portal -->|tras el jefe| Victory
    Victory --> Credits
    MainGame --> PauseMenu
    MainGame --> PuzzleMenu
    MainGame --> RewardsMenu
    MainGame --> DefeatMenu
```

Los recursos están organizados en [assets/](assets): audio, fuentes, imágenes y mapas de Tiled. Todas sus carpetas van en minúsculas, igual que las rutas del código, porque el servidor donde se publica el juego distingue mayúsculas. Su procedencia y decisión artística se documentan en [assets.md](assets.md).
