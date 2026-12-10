# Arquitectura del proyecto

## Entrada y escenas

[index.html](/C:/Users/papom/Documents/GitHub/PVLI-26-27/index.html) carga Phaser y el modulo [src/Game.js](/C:/Users/papom/Documents/GitHub/PVLI-26-27/src/Game.js), que configura el juego y registra sus escenas.

Las escenas principales estan en [src/scenes/](/C:/Users/papom/Documents/GitHub/PVLI-26-27/src/scenes):

- `LoadGame`: carga recursos.
- `MainMenu`: inicia la partida.
- `MainGame`: coordina el nivel, el jugador, el combate y el HUD.
- `PauseMenu`, `PuzzleMenu`, `ShopScene`, `RewardsMenu` y `DefeatMenu`: estados auxiliares.
- `Credits`: muestra los creditos.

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
    class Credits

    PhaserScene <|-- LoadGame
    PhaserScene <|-- MainMenu
    PhaserScene <|-- MainGame
    PhaserScene <|-- PauseMenu
    PhaserScene <|-- PuzzleMenu
    PhaserScene <|-- ShopScene
    PhaserScene <|-- RewardsMenu
    PhaserScene <|-- DefeatMenu
    PhaserScene <|-- Credits
```

## Mundo

La logica de niveles esta en [src/World/](/C:/Users/papom/Documents/GitHub/PVLI-26-27/src/World):

- `LevelGenerator` crea la disposicion aleatoria de salas.
- `Level` convierte esa disposicion en salas y puentes.
- `Room` carga los mapas exportados desde Tiled y gestiona oleadas, puertas y trampas.
- `Bridge` une las salas adyacentes.
- `Portal` controla las transiciones entre zonas.
- `Puzzle` representa los terminales interactivos.

```mermaid
flowchart TD
    LevelGenerator -->|genera| Level
    Level -->|contiene| Room
    Level -->|contiene| Bridge
    Room -->|contiene| Trap
    Room -->|contiene| Puzzle
```

## Entidades

Las entidades estan en [src/Entities/](/C:/Users/papom/Documents/GitHub/PVLI-26-27/src/Entities).

`Entity` hereda de `Phaser.GameObjects.Sprite` y proporciona vida, danio, velocidad y una hurtbox comun. `Player` y `Enemy` heredan de ella.

Los enemigos concretos heredan de `Enemy`:

- Pop-up.
- Bug.
- Troyano.
- Spam-bot.
- Profesor corrupto.
- Jefe final.

Las armas heredan de `Weapon`, que extiende `Phaser.GameObjects.Sprite`. Se dividen en armas cuerpo a cuerpo y armas de largo alcance.

```mermaid
classDiagram
    direction LR

    class Sprite["Phaser.GameObjects.Sprite"]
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
```

## Interfaz y flujo

La interfaz esta en [src/UI/](/C:/Users/papom/Documents/GitHub/PVLI-26-27/src/UI). `HUD` gestiona vida, oro, armas y mejoras; `BatteryBar` representa la vida y `BossBar` la vida del jefe.

```mermaid
flowchart LR
    LoadGame --> MainMenu
    MainMenu --> MainGame
    MainGame --> Level
    Level --> Rooms["Salas y combate"]
    Rooms --> Portal
    Portal --> ShopScene
    ShopScene --> MainGame
    MainGame --> PauseMenu
    MainGame --> PuzzleMenu
    MainGame --> RewardsMenu
    MainGame --> DefeatMenu
```

Los recursos estan organizados en [assets/](/C:/Users/papom/Documents/GitHub/PVLI-26-27/assets): audio, fuentes, imagenes y mapas Tiled. Su procedencia y decision artistica se documenta en [assets.md](/C:/Users/papom/Documents/GitHub/PVLI-26-27/assets.md).
