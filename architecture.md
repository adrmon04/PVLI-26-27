# Arquitectura del proyecto

Este documento describe todas las clases del juego, sus atributos principales y sus métodos. Los diagramas usan Mermaid: GitHub y VS Code los muestran directamente.

Notación de los diagramas:

- `<|--` herencia (la clase de la derecha hereda de la de la izquierda).
- `*--` composición: la clase crea y es dueña de la otra.
- `-->` uso o referencia a otra clase.
- `$` al final de un método indica que es estático.
- `<<module>>` marca un archivo que exporta funciones en lugar de una clase.

## Entrada

[index.html](index.html) carga Phaser y el módulo [src/Game.js](src/Game.js). `Game.js` no define clases: configura el juego (854 × 480, pixel art, físicas arcade) y registra las escenas en este orden: `LoadGame`, `MainMenu`, `MainGame`, `Victory`, `Credits`, `DefeatMenu`, `PauseMenu`, `PuzzleMenu`, `ShopScene` y `RewardsMenu`.

## Diagrama UML completo

Diagrama de clases UML de todo el juego: cada caja es una clase con sus atributos (arriba) y sus métodos (abajo). Las secciones siguientes explican cada parte.

**Ver con zoom:** abre [uml.html](uml.html) para ver este mismo diagrama a pantalla completa. Se acerca y aleja con la rueda del ratón o con los botones `+` y `−`, se mueve arrastrando, y `Ajustar` vuelve a mostrarlo entero. La página lee el diagrama de este archivo, así que solo hay que mantenerlo aquí. Tiene que abrirse desde un servidor (GitHub Pages o Live Server de VS Code), no con doble clic. En GitHub, el diagrama de abajo también tiene botones de zoom propios al pasar el ratón por encima.

```mermaid
classDiagram
    direction TB

    class MainGame {
        +levelNumber
        +isBossLevel
        +savedPlayer
        +level
        +player
        +enemies
        +weapons
        +upgrades
        +puzzles
        +hud
        +upgradePreview
        +portal
        +bossBar
        +runStats
        +mainGameMusic
        +combatMusic
        +constructor()
        +init(data)
        +create()
        +update()
        +createEnemy(name, x, y)
        +spawnEnemy(name, x, y)
        +applyEnemyLevelScaling(enemy)
        +createWeapon(name, x, y)
        +createRandomWeapon(x, y)
        +connectWeapon(weapon)
        +connectWeaponWithEnemy(weapon, enemy)
        +handleWeaponProjectileHit(enemyBox, proyectile)
        +rewardEnemy()
        +getInteractuableTarget()
        +applyReward(upgrade)
        +onRoomCleared(room)
        +stopSoundsExcept(musicToKeep)
        +startCombatMusic()
        +stopCombatMusic()
        +resumeCombatMusic()
        +playBossEntrance()
        +onBossSpawned(boss)
        +spawnPortal(room)
        +findPortalPosition(room)
        +goToShop()
        +onShopPortal(data)
        +goToNextLevel()
        +getNextLevelText()
        +finishGame()
        +getRunSummary()
        +savePlayerState()
        +restorePlayerState(saved)
        +showLevelBanner()
        +Glitch(options)
    }

    class ShopScene {
        +previousScene
        +mainGame
        +player
        +offers
        +shopItems
        +floorWeapons
        +coffeeMachine
        +coffeeUsed
        +avatar
        +hud
        +solidAreas
        +constructor()
        +init(data)
        +create()
        +createShopAnimations()
        +createRoom()
        +addWallsToSolidAreas()
        +readShopObjects()
        +createTileLayer(name, tilesets, depth)
        +createVendorTable()
        +createPortals()
        +createOfferPads()
        +createCoffeeMachine()
        +createAvatar()
        +createInterface()
        +createCardOverlay()
        +hideOverlay()
        +Glitch(options)
        +update(time, delta)
        +updateAvatarDepth()
        +moveAvatar(delta)
        +isAvatarPositionBlocked(x, y)
        +playAvatarAnimation(key)
        +getNearbyTarget()
        +showTargetCard(target)
        +getFinalPrice(offer)
        +interactWith(target)
        +purchaseUpgrade(offer)
        +purchaseWeapon(offer)
        +getWeaponToReplace()
        +setHeldLook(weapon)
        +addFloorWeapon(weapon)
        +removeFloorWeapon(floorWeapon)
        +pickUpFloorWeapon(floorWeapon)
        +useCoffeeMachine()
        +showStatus(message)
    }

    class ShopCatalog {
        <<module>>
        +getItemName(id)
        +createShopOffers(player, worldWeapons, random)
        -shuffle(items, random)
        -findWeapons(weapons, id)
    }

    class Level {
        +scene
        +rooms
        +bridges
        +start
        +playerStart
        +weaponSpawns
        +bounds
        +entryPortal
        +preload(scene)$
        +constructor(scene, seed, isBoss)
        +createBossLevel(scene)
        +isBlockedBetween(fromX, fromY, toX, toY)
        +isCleared()
        +spawnFirstWaves(spawnEnemy)
        +addEntity(entity)
        +addProjectiles(group)
        +update(player, spawnEnemy)
    }

    class LevelGenerator {
        +rnd
        +matriz
        +cells
        +constructor(seed)
        +generate()
        +addRoom(row, col)
        +placeRooms()
        +placeBridges()
        +assignTypes()
    }

    class Room {
        +scene
        +tileMap
        +floor
        +walls
        +door
        +traps
        +trapObjects
        +blueScreens
        +bridges
        +bounds
        +waves
        +alive
        +sleeping
        +state
        +preload(scene, key, jsonPath)$
        +constructor(scene, key, x, y)
        +createTraps()
        +startBlueScreens()
        +addEnemy(enemy)
        +addEntity(entity)
        +addProjectiles(group)
        +addEnemyProjectiles(enemy)
        +tileRemove(rect)
        +readObjects(layerName)
        +readEnemies()
        +spawnWave(number, spawnEnemy)
        +spawnFirstWave(spawnEnemy)
        +spawnSecondWave(spawnEnemy)
        +playSpawnEffect(x, y, onAppear)
        +isPlayerInside(player)
        +update(player, spawnEnemy)
    }

    class Bridge {
        +scene
        +type
        +tileMap
        +floor
        +walls
        +door
        +bounds
        +isOpen
        +preload(scene)$
        +constructor(scene, type, x, y)
        +update(player)
        +playDoorAnimation(order, onFinish)
        +open()
        +close()
        +addEntity(entity)
        +addProjectiles(group)
    }

    class Portal {
        +onEnter
        +interactionRadius
        +isOpen
        +used
        +preload(scene)$
        +createAnimations(scene)$
        +constructor(scene, x, y, onEnter)
        +preUpdate(t, dt)
    }

    class Puzzle {
        +room
        +interactionRadius
        +puzzleState
        +constructor(scene, x, y, room)
        +preUpdate(t, dt)
        +launchPuzzle()
    }

    class Trap {
        +area
        +touched
        +constructor(scene, x, y, width, height)
        +create()
        +onOverlap()
    }

    class Player {
        +weapons
        +activeSlot
        +gold
        +shopDiscount
        +lucky
        +upgradeList
        +invulnerableUntil
        +lastDirection
        +keys
        +constructor(scene, x, y)
        +takeDamage(amount)
        +blink()
        +die()
        +get weapon()
        +onPointerDown(pointer)
        +switchWeapon()
        +holsterWeapon()
        +equipWeapon(weapon)
        +tierUpWeapon(weapon)
        +followWeapon()
        +preUpdate(t, dt)
        +showStats()
    }

    class Enemy {
        +player
        +nextAttackTime
        +constructor(health, damage, scene, x, y, speed, attackSpeed, imgKey, frame, player)
        +setFacingLeft(left)
        +canAttack(now)
        +takeDamage(amount)
        +die()
    }

    class Weapon {
        +imgKey
        +attackSpeed
        +damage
        +range
        +taken
        +tier
        +lastFireTime
        +interactionRadius
        +constructor(scene, x, y, imgKey, attackSpeed, damage, range, taken)
        +createFireAnimations(scene)$
        +preUpdate(t, dt)
        +canFire(t, player)
        +isAttacking()
        +setGripOrigin()
        +getPointerWorld()
        +aimAtPointer()
        +drop()
        +tierUp()
        +upgradeStats()
        +cancelAttack()
        +getDamage()
        +getAttackSpeed()
    }

    class Upgrade {
        +imgKey
        +interactionRadius
        +keys
        +constructor(scene, x, y, imgKey)
        +preUpdate(t, dt)
        +applyUpgrade()
        +applyToPlayer(player, upgradeId)$
        +playCollectedEffect(scene, x, y, upgradeId, depth)$
    }

    class UpgradePreview {
        +constructor(scene)
        +show(upgradeKey)
        +hide()
    }

    class HUD {
        +scene
        +BatteryBar
        +weaponSlot
        +weaponSlot1
        +weaponIcons
        +upgradeIcons
        +coinText
        +lastGold
        +interactIcon
        +constructor(scene)
        +update(player, target)
        +updateUpgradeIcons(player)
        +updateWeaponIcons(player)
        +setWeaponSlotFrame(slot, weapon, isSelected)
        +setWeapon(string)
        +showInteractIcon(target)
        +showItemPickup(position)
        +showWeaponTierUp(data)
        +showGoldReward(amount)
    }

    class BatteryBar {
        +scene
        +x
        +y
        +bars
        +lowBars
        +pct
        +lastHealth
        +glitching
        +constructor(scene, x, y, options)
        +barX(i)
        +update(player)
        +applyBars(flicker)
        +glitch()
        +endGlitch()
        +destroy()
    }

    class BossBar {
        +scene
        +boss
        +name
        +constructor(scene, boss, name)
        +update()
        +destroy()
    }

    class PhaserScene["Phaser.Scene"]
    class LoadGame {
        +constructor()
        +preload()
        +create()
    }

    class MainMenu {
        +menuReady
        +menuBackgroundMusic
        +background
        +title
        +startButton
        +creditsButton
        +constructor()
        +init(data)
        +create()
        +createAnimations()
        +createTimedAnimation(key, texture, row, columns, durations, repeat)
        +createMenuButtons(layoutScale)
        +playIntro()
        +playTitleIntro()
        +showMenuButtons()
    }

    class PauseMenu {
        +previousScene
        +pauseMusic
        +selected
        +buttons
        +closing
        +constructor()
        +init(data)
        +create()
        +createPanelBackground()
        +createHeader()
        +createButton(index, label, accent, action)
        +createText(x, y, content, style)
        +select(index)
        +refreshButtons()
        +activate(index)
        +resumeGame()
        +leaveTo(sceneKey)
        +playIntro()
        +glitchTitle()
        +refreshTextsWhenFontsLoad()
    }

    class PuzzleMenu {
        +question
        +answers
        +puzzleState
        +puzzleMusic
        +buttons
        +constructor()
        +init(data)
        +create()
    }

    class RewardsMenu {
        +xPositions
        +card_images
        +constructor()
        +create()
    }

    class DefeatMenu {
        +stats
        +combatMusic
        +leaving
        +constructor()
        +init(data)
        +create()
        +createHtml()
        +startNewGame()
        +goToMenu()
    }

    class Victory {
        +stats
        +music
        +keepMusic
        +leaving
        +constructor()
        +init(data)
        +create()
        +createHtml()
        +goToCredits()
        +goToMenu()
    }

    class Credits {
        +creditsMusic
        +fromVictory
        +scrollTween
        +leaving
        +constructor()
        +init(data)
        +create()
        +createHtml()
        +startScroll(root)
        +setFast(fast)
        +goToMenu()
    }

    class Sprite["Phaser.GameObjects.Sprite"]
    class Entity {
        +maxHealth
        +health
        +damage
        +speed
        +attackSpeed
        +isDead
        +speedModifier
        +slowUntil
        +hurtbox
        +movementBlocked
        +constructor(maxHealth, damage, scene, x, y, speed, attackSpeed, imgKey, frame)
        +createHurtbox(w, h, offsetY, offsetX)
        +followHurtbox()
        +getStateAnimation(state)
        +takeDamage(amount)
        +die()
        +preUpdate(t, dt)
        +blockMovement()
        +unblockMovement()
    }

    class Popup {
        +detectionRange
        +explosionRange
        +hidden
        +constructor(scene, x, y, player)
        +preUpdate(t, dt)
    }

    class Bug {
        +range
        +constructor(scene, x, y, player)
        +preUpdate(t, dt)
    }

    class Trojan {
        +hidden
        +appearing
        +range
        +detectionRange
        +constructor(scene, x, y, player)
        +preUpdate(t, dt)
    }

    class Spambot {
        +range
        +proyectiles
        +proyectileSpeed
        +nextShotTime
        +constructor(scene, x, y, player)
        +preUpdate(t, dt)
    }

    class CorruptedTeacher {
        +range
        +lastDirection
        +constructor(scene, x, y, player)
        +preUpdate(t, dt)
    }

    class Boss {
        +state
        +nextSpecialTime
        +chargeTarget
        +chargeEndTime
        +chargeHit
        +trail
        +preload(scene)$
        +createAnimations(scene)$
        +createAnimation(scene, key, texture, data)$
        +constructor(scene, x, y, player)
        +getStateAnimation(state)
        +get facing()
        +faceTo(x)
        +playerFeet()
        +preUpdate(t, dt)
        +updateWalk(now)
        +startSlam()
        +startHeartbeat()
        +startCharge()
        +onAnimationFrame(animation, frame)
        +onAnimationDone(animation)
        +spawnArms()
        +spawnRing()
        +beginRun()
        +updateCharge(now)
        +stopCharge()
    }

    class ShortRangeWeapon {
        +enemiesAffectedByHit
        +weaponImpact
        +constructor(scene, x, y, imgKey, attackSpeed, damage, range)
        +preUpdate(t, dt)
        +canFire(t, player)
        +playAttackSound()
        +playImpactSound()
        +cancelAttack()
        +Fire()
    }

    class LongRangeWeapon {
        +proyectiles
        +proyectileSpeed
        +penetration
        +burstSize
        +constructor(scene, x, y, imgKey, attackSpeed, damage, range, proyectileSpeed, penetration, burstSize)
        +preUpdate(t, dt)
        +getMuzzle()
        +isMuzzleInsideWall(muzzle)
        +Fire(targetX, targetY, remainingBullets)
        +scheduleNextBullet(targetX, targetY, remainingBullets, fireInterval)
    }

    class MechanicalKeyboard {
        +constructor(scene, x, y)
    }

    class CPU {
        +constructor(scene, x, y)
    }

    class HDMICable {
        +constructor(scene, x, y)
    }

    class CommandUSB {
        +constructor(scene, x, y)
    }

    class PortablePrinter {
        +constructor(scene, x, y)
        +Fire(targetX, targetY, remainingBullets)
    }

    class Router {
        +constructor(scene, x, y)
        +Fire(targetX, targetY)
    }

    class Zone["Phaser.GameObjects.Zone"]
    class CorruptedFloor {
        +damagePerSecond
        +lastOverlapTime
        +lastDamageTime
        +constructor(scene, x, y, width, height)
        +onOverlap(e)
    }

    class BlueScreen {
        +immobilizationDuration
        +isOn
        +constructor(scene, x, y, width, height)
        +onOverlap(e)
    }

    class LooseCables {
        +blocksMovement
        +damagePerSecond
        +lastOverlapTime
        +lastDamageTime
        +constructor(scene, x, y, width, height)
        +onOverlap(e)
    }

    class LagZone {
        +slowPercentage
        +constructor(scene, x, y, width, height)
        +onOverlap(e)
    }

    class MenuBackdrop {
        <<module>>
        +createMenuBackdrop(scene)
        +formatTime(ms)
        +connectButton(scene, button, sound, onClick)
    }

    MainGame *-- Level
    MainGame *-- Player
    MainGame *-- HUD
    MainGame *-- UpgradePreview
    MainGame *-- Portal
    MainGame *-- BossBar
    MainGame *-- Puzzle
    MainGame *-- Enemy : createEnemy()
    MainGame *-- Weapon : createWeapon()
    MainGame *-- Upgrade
    Puzzle --> Room
    HUD *-- BatteryBar
    Enemy --> Player : objetivo
    Player o-- Weapon : 2 ranuras
    ShopScene --> MainGame : usa su jugador
    ShopScene *-- HUD
    ShopScene --> ShopCatalog : createShopOffers()
    PhaserScene <|-- LoadGame
    PhaserScene <|-- MainMenu
    PhaserScene <|-- MainGame
    PhaserScene <|-- ShopScene
    PhaserScene <|-- PauseMenu
    PhaserScene <|-- PuzzleMenu
    PhaserScene <|-- RewardsMenu
    PhaserScene <|-- DefeatMenu
    PhaserScene <|-- Victory
    PhaserScene <|-- Credits
    Level *-- LevelGenerator : genera la disposición
    Level *-- "1..*" Room
    Level *-- "0..*" Bridge
    Room --> Bridge : puertas
    Room *-- "0..*" Trap
    Sprite <|-- Portal
    Sprite <|-- Puzzle
    Sprite <|-- Entity
    Entity <|-- Player
    Entity <|-- Enemy
    Enemy <|-- Popup
    Enemy <|-- Bug
    Enemy <|-- Trojan
    Enemy <|-- Spambot
    Enemy <|-- CorruptedTeacher
    Enemy <|-- Boss
    Enemy --> Player : persigue y ataca
    Sprite <|-- Weapon
    Weapon <|-- ShortRangeWeapon
    Weapon <|-- LongRangeWeapon
    ShortRangeWeapon <|-- MechanicalKeyboard
    ShortRangeWeapon <|-- CPU
    ShortRangeWeapon <|-- HDMICable
    LongRangeWeapon <|-- CommandUSB
    LongRangeWeapon <|-- PortablePrinter
    LongRangeWeapon <|-- Router
    Zone <|-- Trap
    Trap <|-- CorruptedFloor
    Trap <|-- BlueScreen
    Trap <|-- LooseCables
    Trap <|-- LagZone
    Sprite <|-- Upgrade
    Sprite <|-- UpgradePreview
    Upgrade --> Player : applyToPlayer()
    HUD --> Player : lee vida, oro y armas
    BossBar --> Boss
```

## Escenas

Las escenas están en [src/scenes/](src/scenes) y todas heredan de `Phaser.Scene`.

- `LoadGame`: carga todos los recursos y muestra el progreso.
- `MainMenu`: inicia la partida o abre los créditos.
- `MainGame`: coordina el nivel, el jugador, el combate, el HUD, los portales y el paso de un nivel al siguiente. Guarda el estado del jugador (vida, oro, mejoras y armas) para restaurarlo en el nivel siguiente.
- `ShopScene`: tienda explorable entre niveles. Usa el jugador de `MainGame`, que queda en pausa debajo. Sus ofertas salen de `ShopCatalog`.
- `PauseMenu`, `PuzzleMenu` y `RewardsMenu`: escenas que se superponen a la partida.
- `DefeatMenu`: pantalla de derrota.
- `Victory`: resumen de la partida al derrotar al jefe.
- `Credits`: créditos del juego.

## Mundo

La lógica de niveles está en [src/World/](src/World):

- `LevelGenerator` crea la disposición aleatoria de salas sobre una matriz a partir de una semilla.
- `Level` convierte esa disposición en salas y puentes, eligiendo los mapas del catálogo de salas. En el nivel del jefe crea una única sala con `createBossLevel`.
- `Room` carga los mapas exportados desde Tiled y gestiona oleadas, puertas y trampas.
- `Bridge` une las salas adyacentes y abre o cierra su puerta.
- `Portal` es la grieta que lleva a la tienda, al siguiente nivel o a la victoria.
- `Puzzle` representa la terminal interactiva de la sala de puzle; al usarla abre `PuzzleMenu`.

`LevelGenerator`, `Level`, `Room` y `Bridge` son clases propias que no heredan de Phaser. `Portal` y `Puzzle` heredan de `Phaser.GameObjects.Sprite`.

## Entidades

Las entidades están en [src/Entities/](src/Entities).

`Entity` hereda de `Phaser.GameObjects.Sprite` y proporciona vida, daño, velocidad, una hurtbox común y la ralentización de la Zona de lag. `Player` y `Enemy` heredan de ella. `Player` lleva dos ranuras de arma y es invulnerable un momento tras recibir daño.

Los enemigos concretos heredan de `Enemy`:

- Pop-up (`Popup`, en el archivo `PopUP.js`).
- Bug.
- Troyano (`Trojan`).
- Spambot.
- Profesor corrupto (`CorruptedTeacher`).
- Jefe final (`Boss`, *The Daemon Process*).

## Armas

Las armas heredan de `Weapon`, que extiende `Phaser.GameObjects.Sprite`. Se dividen en armas cuerpo a cuerpo (`ShortRangeWeapon`: Teclado mecánico, CPU y Cable HDMI) y armas a distancia (`LongRangeWeapon`: USB de comandos, Impresora portátil y Router). Las armas concretas solo fijan sus valores en el constructor; `PortablePrinter` y `Router` además cambian la forma de disparar (`Fire`).

## Trampas y mejoras

Las trampas heredan de `Trap`, que extiende `Phaser.GameObjects.Zone`: `CorruptedFloor`, `BlueScreen`, `LooseCables` y `LagZone`. Cada una redefine `onOverlap`, que se llama cuando una entidad pisa la zona.

Las mejoras (`Upgrade`) son sprites que el jugador recoge; `applyToPlayer` aplica su efecto y también lo usa la tienda. `UpgradePreview` muestra la descripción de una mejora al acercarse.

## Interfaz

La interfaz está en [src/UI/](src/UI). Son clases propias que dibujan con objetos de Phaser, sin heredar de ellos.

- `HUD` gestiona vida, oro, armas y mejoras. Crea una `BatteryBar`.
- `BatteryBar` representa la vida como una batería y hace un efecto glitch al recibir daño.
- `BossBar` muestra la vida del jefe.
- `MenuBackdrop` es un módulo con funciones de apoyo para las pantallas de victoria, derrota y créditos.

## Flujo de escenas

```mermaid
flowchart LR
    LoadGame --> MainMenu
    MainMenu -->|Jugar| MainGame
    MainMenu -->|Créditos| Credits
    Credits --> MainMenu
    MainGame -->|portal, niveles 1 a 3| ShopScene
    ShopScene -->|siguiente nivel o jefe| MainGame
    MainGame -->|jefe derrotado| Victory
    Victory --> Credits
    Victory --> MainMenu
    MainGame -->|vida a 0| DefeatMenu
    DefeatMenu -->|nueva partida| MainGame
    DefeatMenu --> MainMenu
    MainGame -.->|Esc| PauseMenu
    ShopScene -.->|Esc| PauseMenu
    PauseMenu -->|salir| MainMenu
    MainGame -.->|terminal de puzle| PuzzleMenu
    MainGame -.->|sala superada| RewardsMenu
```

Las flechas discontinuas son escenas que se superponen a la partida (`scene.launch`); las continuas cambian de escena (`scene.start`).

## Recursos

Los recursos están organizados en [assets/](assets): audio, fuentes, imágenes y mapas de Tiled. Todas sus carpetas van en minúsculas, igual que las rutas del código, porque el servidor donde se publica el juego distingue mayúsculas. Su procedencia y decisión artística se documentan en [assets.md](assets.md).
