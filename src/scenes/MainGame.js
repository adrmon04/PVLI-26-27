//-------------------------------------Entidades-----------------------------------------
import Player from '../Entities/Player/Player.js';
import Enemy from '../Entities/Enemies/Enemy.js';
import Upgrade from '../Entities/Upgrades/Upgrade.js';
import UpgradePreview from '../Entities/Upgrades/UpgradePreview.js';

// ------------------------------------Nivel-----------------------------------------
import Level from '../World/Level.js';

// ------------------------------------Armas-----------------------------------------
import ShortRangeWeapon from '../Entities/Weapons/ShortRange/ShortRangeWeapon.js';
import LongRangeWeapon from '../Entities/Weapons/LongRange/LongRangeWeapon.js';
import Weapon from '../Entities/Weapons/Weapon.js';

// ------------------------------------UI-----------------------------------------
import HUD from '../UI/HUD.js';
import Popup from '../Entities/Enemies/Types/PopUP.js';
import Bug from '../Entities/Enemies/Types/Bug.js';
import Trojan from '../Entities/Enemies/Types/Trojan.js';
import Spambot from '../Entities/Enemies/Types/Spambot.js';
import CorruptedTeacher from '../Entities/Enemies/Types/CorruptedTeacher.js';
import CommandUSB from '../Entities/Weapons/LongRange/CommandUSB.js';
import PortablePrinter from '../Entities/Weapons/LongRange/PortablePrinter.js';
import Router from '../Entities/Weapons/LongRange/Router.js';
import MechanicalKeyboard from '../Entities/Weapons/ShortRange/MechanicalKeyboard.js';
import CPU from '../Entities/Weapons/ShortRange/CPU.js';
import HDMICable from '../Entities/Weapons/ShortRange/HDMICable.js';
import Puzzle from '../World/Puzzle.js';

// Recompensa base por enemigo y probabilidad de duplicarla cuando Suerte está activa.
const COINS_PER_ENEMY = 1;
const LUCKY_DOUBLE_COIN_CHANCE = 0.5;

/**
 * Escena principal.
 * @extends Phaser.Scene
 */
export default class MainGame extends Phaser.Scene {

    // Inicializa los datos de la instancia.
    constructor() {
        super({ key: 'MainGame' });
    }

    // Preload - método de las escenas donde se pueden cargar los recursos que necesitaremos
    preload() {
        // Cargamos el nivel y todas sus salas
        Level.preload(this);

        // Cargamos la hoja de sprites del jugador
        this.load.spritesheet("player_right", "assets/images/entities/player/player_right.png", {
            frameWidth: 192,
            frameHeight: 192
        });

        this.load.spritesheet("player_left", "assets/images/entities/player/player_left.png", {
            frameWidth: 192,
            frameHeight: 192
        });

        // Hojas de sprites de las armas equipadas (imágenes escaladas x4)
        this.load.spritesheet("MechanicalKeyboard", "assets/images/weapons/combat/mechanicalKeyboard.png", {
            frameWidth: 640,
            frameHeight: 640
        });

        this.load.spritesheet("CPU", "assets/images/weapons/combat/cPU.png", {
            frameWidth: 640,
            frameHeight: 640
        });

        this.load.spritesheet("HDMICable", "assets/images/weapons/combat/hDMICable.png", {
            frameWidth: 640,
            frameHeight: 256
        });

        this.load.spritesheet("CommandUSB", "assets/images/weapons/combat/commandUSB.png", {
            frameWidth: 384,
            frameHeight: 384
        });

        this.load.spritesheet("PortablePrinter", "assets/images/weapons/combat/portablePrinter.png", {
            frameWidth: 384,
            frameHeight: 384
        });

        this.load.spritesheet("Router", "assets/images/weapons/combat/router.png", {
            frameWidth: 384,
            frameHeight: 384
        });

        // Armas que aparecen en el suelo (4 columnas x 6 filas, una fila por arma)
        this.load.spritesheet("FloorWeapons", "assets/images/weapons/objects/floorWeapons.png", {
            frameWidth: 384,
            frameHeight: 256
        });

        // Hojas de sprites de los proyectiles (frames 0-3: proyectil en vuelo, 5-9: impacto)
        this.load.spritesheet("CommandUSBProyectile", "assets/images/weapons/proyectiles/commandUSB_proyectile.png", {
            frameWidth: 128,
            frameHeight: 128
        });
        this.load.spritesheet("PortablePrinterProyectile", "assets/images/weapons/proyectiles/portablePrinter_proyectile.png", {
            frameWidth: 128,
            frameHeight: 128
        });
        this.load.spritesheet("RouterProyectile", "assets/images/weapons/proyectiles/router_proyectile.png", {
            frameWidth: 128,
            frameHeight: 128
        });

        // assets del HUD
        // Cargarmos la barra de vida
        this.load.image('hudPila', 'assets/images/hud/iconoPila.png');
        this.load.spritesheet('hudPilaBarra', 'assets/images/hud/iconoPilaBarra.png', {
            frameWidth: 7,
            frameHeight: 20
        });

        // Cargarmos la moneda
        this.load.spritesheet('hudCoin', 'assets/images/hud/iconoMoneda.png', {
            frameWidth: 16,
            frameHeight: 16
        });

        // Cargarmos los slots de armas
        this.load.spritesheet('hudWeaponSlot', 'assets/images/hud/iconoArma.png', {
            frameWidth: 64,
            frameHeight: 64
        });

        // Cargamos el boton de interacción
        this.load.spritesheet('InteractionButton', 'assets/images/hud/botonInteractuarSheet.png', {
            frameWidth: 24,
            frameHeight: 28
        });

        // Cargamos la hoja de sprites del enemigo Pop-up
        this.load.spritesheet('pop-up', 'assets/images/entities/enemies/pop_up/pop-upSpritesheet.png', {
            frameWidth: 1448,
            frameHeight: 788
        });

        this.load.spritesheet('bug', 'assets/images/entities/enemies/bug_b_tpose/bug_b_tpose_spritesheet.png', {
            frameWidth: 193,
            frameHeight: 167
        });

        this.load.spritesheet('trojan', 'assets/images/entities/enemies/trojan_a/trojan_a_spritesheet.png', {
            frameWidth: 186,
            frameHeight: 172
        });

        // Hojas de sprites del enemigo Spambot
        this.load.spritesheet('spambot_right', 'assets/images/entities/enemies/spambot_a/spambot_a_right_spritesheet.png', {
            frameWidth: 144,
            frameHeight: 130
        });
        this.load.spritesheet('spambot_left', 'assets/images/entities/enemies/spambot_a/spambot_a_left_spritesheet.png', {
            frameWidth: 144,
            frameHeight: 130
        });

        // Hoja de sprites del profesor corrupto
        this.load.spritesheet('corruptedTeacher_right', 'assets/images/entities/enemies/profesor_a/professor_a_right_spritesheet.png', {
            frameWidth: 285,
            frameHeight: 324
        });
        this.load.spritesheet('corruptedTeacher_left', 'assets/images/entities/enemies/profesor_a/professor_a_left_spritesheet.png', {
            frameWidth: 285,
            frameHeight: 324
        });

        // Hojas de sprites de las mejoras (8 frames de 80x100, pixel art a 2 px por píxel)
        ['Antivirus', 'Overclock', 'Turbo', 'Luck', 'CrackedLicense'].forEach(key => {
            this.load.spritesheet(key, `assets/images/upgrades/${key}.png`, {
                frameWidth: 80,
                frameHeight: 100
            });
        });

        ['Antivirus', 'Overclock', 'Turbo', 'Luck', 'CrackedLicense'].forEach(key => {
            this.load.image(`${key}_preview`, `Assets/images/upgrades/${key}_preview.png`);
        });

        ['Antivirus', 'Overclock', 'Turbo', 'Luck', 'CrackedLicense'].forEach(key => {
            this.load.image(`${key}_hud`, `Assets/images/upgrades/${key}_hud.png`);
        });

        ['Antivirus_collected', 'Overclock_collected', 'Turbo_collected', 'Luck_collected', 'CrackedLicense_collected']
            .forEach(key => {
                this.load.spritesheet(key, `Assets/images/HUD/${key}.png`, {
                    frameWidth: 48,
                    frameHeight: 48
                });
            });

        // Efecto de aparición de los enemigos de la oleada 2 (12 frames de 96x96)
        this.load.spritesheet('spawn_effect', 'Assets/images/effects/spawn_effect.png', {
            frameWidth: 96,
            frameHeight: 96
        });

        // Sprites para el puzle
        this.load.spritesheet('puzzleEntity', 'assets/images/HUD/puzzleEntity.png', {
            frameWidth: 64,
            frameHeight: 64
        });

        this.load.image('puzzlePanel', 'Assets/images/puzzle/puzzlePanel.png');

        this.load.spritesheet('puzzleButtons', 'Assets/images/puzzle/puzzleButtons.png', {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet('tier_up_inactive', 'assets/images/HUD/tierup_inactiva_spritesheet.png', {
            frameWidth: 64,
            frameHeight: 64
        });

        this.load.spritesheet('tier_up_active', 'assets/images/HUD/tierup_activa_spritesheet.png', {
            frameWidth: 64,
            frameHeight: 64
        });

        // SpriteSheet para la interfaz de recompensa
        this.load.spritesheet('rewardCard', 'assets/images/rewards_menu/rewardCard.png', {
            frameWidth: 136,
            frameHeight: 224
        });
    }

    // Create - método de las escenas que se llama una vez la escena está instanciada
    create() {
        // Creamos el nivel a partir de una semilla. Con ?seed=1234 en la URL se repite siempre el mismo nivel
        const params = new URLSearchParams(window.location.search);
        let seed = params.get('seed');
        if (seed === null) {
            seed = Date.now();
        }
        console.log('Semilla del nivel:', seed);
        this.level = new Level(this, seed);

        // Capturamos el evento que se genera al completar una sala y mostramos la interfaz
        this.events.on('roomCleared', () => {
            this.scene.launch('RewardsMenu');
            this.scene.pause(this);
        });

        const pauseOnTab = (event) => {
            if (event.code !== 'Tab' || this.scene.isPaused('MainGame')) return;

            event.preventDefault();
            this.sound.pauseAll();
            this.scene.launch('PauseMenu');
            this.scene.pause();
        };
        window.addEventListener('keydown', pauseOnTab, true);
        this.events.once('shutdown', () => {
            window.removeEventListener('keydown', pauseOnTab, true);
        });

        // Creamos el jugador en el PlayerSpawn de la sala de inicio y lo conectamos con todo el nivel
        this.player = new Player(this, this.level.playerStart.x, this.level.playerStart.y);

        // Agregacion de entidades(esto se hara en el futuro con una funcion en level)
        this.level.addEntity(this.player);

        // Creamos enemigos
        this.enemies = [];

        this.puzzles = this.level.rooms
            .filter(room => room.type === 'puzzle')
            .flatMap(room => room.readObjects('Puzzle')
                .filter(object => object.type === 'PuzzleTrigger')
                .map(object => new Puzzle(
                    this,
                    object.x + object.width / 2,
                    object.y + object.height / 2,
                    room
                ))
            );

        this.puzzles.forEach(puzzle => {
            this.physics.add.collider(this.player, puzzle);
        });

        // RoundPixels = true para que la cámara no dibuje en posiciones decimales
        this.cameras.main.startFollow(this.player, true);

        // La cámara no se sale del nivel
        const levelBounds = this.level.bounds;
        this.cameras.main.setBounds(levelBounds.x, levelBounds.y, levelBounds.width, levelBounds.height);

        //Creamos el HUD
        this.hud = new HUD(this);
        this.upgradePreview = new UpgradePreview(this);

        // Armas iniciales: una de cada tipo, en los WeaponSpawn de la sala de inicio
        this.weapons = [];
        for (const spawn of this.level.weaponSpawns) {
            if (spawn.tipo === 'distancia') {
                this.weapons.push(new CommandUSB(this, spawn.x, spawn.y));
            }
            else {
                this.weapons.push(new MechanicalKeyboard(this, spawn.x, spawn.y));
                this.weapons.push(new MechanicalKeyboard(this, spawn.x + 20, spawn.y));
            }
        }

        // Las balas de las armas de distancia se destruyen al chocar con muros y puertas
        for (const weapon of this.weapons) {
            if (weapon instanceof LongRangeWeapon) {
                this.level.addProjectiles(weapon.proyectiles);
            }
        }

        this.upgrades = [
            new Upgrade(this, this.player.x, this.player.y - 50, 'Antivirus'),
            new Upgrade(this, this.player.x + 50, this.player.y - 50, 'Overclock'),
            new Upgrade(this, this.player.x + 100, this.player.y - 50, 'Turbo'),
            new Upgrade(this, this.player.x - 50, this.player.y - 50, 'Luck'),
            new Upgrade(this, this.player.x - 100, this.player.y - 50, 'CrackedLicense')
        ];

        // Las mejoras quedan sobre la sala, pero por debajo del jugador.
        this.player.setDepth(3);
        this.weapons.forEach(weapon => weapon.setDepth(4));
        this.upgrades.forEach(upgrade => upgrade.setDepth(2.5));

        // El daño entre enemigos, jugador y armas se conecta en spawnEnemy, al crear cada enemigo

        // ------------------------------------ANIMACIONES JUGADOR-----------------------------------------
        // Creamos la animación de idle del jugador
        this.anims.create({
            key: "player_idle_right",
            frames: this.anims.generateFrameNumbers("player_right", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "player_idle_left",
            frames: this.anims.generateFrameNumbers("player_left", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        // Creamos la animación de movimiento del jugador
        this.anims.create({
            key: "player_mov_right",
            frames: this.anims.generateFrameNumbers("player_right", { start: 8, end: 13 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "player_mov_left",
            frames: this.anims.generateFrameNumbers("player_left", { start: 8, end: 13 }),
            frameRate: 6,
            repeat: -1
        });

        // ------------------------------------ANIMACIONES ENEMIGOS-----------------------------------------
        this.anims.create({
            key: 'pop-up_hidden',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 0, end: 3 }),
            frameRate: 5,
            repeat: -1
        });

        this.anims.create({
            key: 'pop-up_appear',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 10, end: 17 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'pop-up_idle',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 20, end: 27 }),
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'pop-up_mov',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 30, end: 37 }),
            frameRate: 11,
            repeat: -1
        });

        this.anims.create({
            key: 'pop-up_attack',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 40, end: 47 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'pop-up_explode',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 50, end: 59 }),
            frameRate: 12,
            repeat: 0
        });

        this.anims.create({
            key: 'pop-up_death',
            frames: this.anims.generateFrameNumbers('pop-up', { start: 60, end: 67 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'bug_idle',
            frames: this.anims.generateFrameNumbers('bug', { start: 0, end: 7 }),
            frameRate: 13,
            repeat: -1
        });

        this.anims.create({
            key: 'bug_walk',
            frames: this.anims.generateFrameNumbers('bug', { start: 14, end: 21 }),
            frameRate: 13,
            repeat: -1
        });

        this.anims.create({
            key: 'bug_attack',
            frames: this.anims.generateFrameNumbers('bug', { start: 28, end: 35 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'bug_hurt',
            frames: this.anims.generateFrameNumbers('bug', { start: 42, end: 44 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'bug_death',
            frames: this.anims.generateFrameNumbers('bug', { start: 56, end: 69 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'trojan_hidden',
            frames: this.anims.generateFrameNumbers('trojan', { start: 0, end: 3 }),
            frameRate: 13,
            repeat: -1
        });

        this.anims.create({
            key: 'trojan_appear',
            frames: this.anims.generateFrameNumbers('trojan', { start: 8, end: 14 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'trojan_idle',
            frames: this.anims.generateFrameNumbers('trojan', { start: 16, end: 19 }),
            frameRate: 13,
            repeat: -1
        });

        this.anims.create({
            key: 'trojan_walk',
            frames: this.anims.generateFrameNumbers('trojan', { start: 24, end: 31 }),
            frameRate: 13,
            repeat: -1
        });

        this.anims.create({
            key: 'trojan_attack',
            frames: this.anims.generateFrameNumbers('trojan', { start: 32, end: 38 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'trojan_hurt',
            frames: this.anims.generateFrameNumbers('trojan', { start: 40, end: 42 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'trojan_death',
            frames: this.anims.generateFrameNumbers('trojan', { start: 48, end: 55 }),
            frameRate: 13,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_idle_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 0, end: 5 }),
            frameRate: 9,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_idle_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 0, end: 5 }),
            frameRate: 9,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_mov_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 8, end: 13 }),
            frameRate: 11,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_mov_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 8, end: 13 }),
            frameRate: 11,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_attack_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 16, end: 23 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_attack_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 16, end: 23 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_hurt_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 24, end: 26 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_hurt_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 24, end: 26 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_death_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 32, end: 39 }),
            frameRate: 8.5,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_death_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 32, end: 39 }),
            frameRate: 8.5,
            repeat: 0
        });

        this.anims.create({
            key: 'spambot_proyectile_0_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 40, end: 42 }),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_proyectile_0_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 40, end: 42 }),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_proyectile_1_left',
            frames: this.anims.generateFrameNumbers('spambot_left', { start: 48, end: 50 }),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'spambot_proyectile_1_right',
            frames: this.anims.generateFrameNumbers('spambot_right', { start: 48, end: 50 }),
            frameRate: 14,
            repeat: -1
        });

        this.anims.create({
            key: 'corruptedTeacher_mov_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 8, end: 15 }),
            frameRate: 7,
            repeat: -1
        });

        this.anims.create({
            key: 'corruptedTeacher_mov_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 8, end: 15 }),
            frameRate: 7,
            repeat: -1
        });

        this.anims.create({
            key: 'corruptedTeacher_attack_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 16, end: 23 }),
            frameRate: 7,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_attack_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 16, end: 23 }),
            frameRate: 7,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_hurt_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 24, end: 26 }),
            frameRate: 9,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_hurt_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 24, end: 26 }),
            frameRate: 9,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_death_left',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_left', { start: 32, end: 39 }),
            frameRate: 7,
            repeat: 0
        });

        this.anims.create({
            key: 'corruptedTeacher_death_right',
            frames: this.anims.generateFrameNumbers('corruptedTeacher_right', { start: 32, end: 39 }),
            frameRate: 7,
            repeat: 0
        });

        // ------------------------------------ANIMACIONES ARMAS-----------------------------------------
        // Creamos las animaciones de ataque de las armas (frames y duraciones de sus .tsx)
        Weapon.createFireAnimations(this);

        //Creamos animaciones de idle de las armas que aparecen en el suelo
        this.anims.create({
            key: "MechanicalKeyboard_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: 'MechanicalKeyboard_impact',
            frames: this.anims.generateFrameNames('MechanicalKeyboard', { start: 12, end: 17 }),
            frameRate: 12,
            repeat: 0
        });

        this.anims.create({
            key: "CPU_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 4, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: 'CPU_impact',
            frames: this.anims.generateFrameNames('CPU', { start: 12, end: 17 }),
            frameRate: 12,
            repeat: 0
        });

        this.anims.create({
            key: "HDMICable_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 8, end: 11 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: 'HDMICable_impact',
            frames: this.anims.generateFrameNames('HDMICable', { start: 12, end: 17 }),
            frameRate: 12,
            repeat: 0
        });

        this.anims.create({
            key: "CommandUSB_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 12, end: 15 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "PortablePrinter_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 16, end: 19 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Router_idle",
            frames: this.anims.generateFrameNames("FloorWeapons", { start: 20, end: 23 }),
            frameRate: 6,
            repeat: -1
        });

        // Creamos animaciones de los proyectiles de las armas
        this.anims.create({
            key: "CommandUSB_proyectile",
            frames: this.anims.generateFrameNames("CommandUSBProyectile", { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "PortablePrinter_proyectile",
            frames: this.anims.generateFrameNames("PortablePrinterProyectile", { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Router_proyectile",
            frames: this.anims.generateFrameNames("RouterProyectile", { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        // ------------------------------------ANIMACIONES PUZZLES-----------------------------------------
        this.anims.create({
            key: "puzzle_entity_on",
            frames: this.anims.generateFrameNumbers("puzzleEntity", { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "puzzle_entity_off",
            frames: this.anims.generateFrameNumbers("puzzleEntity", { start: 4, end: 11 }),
            frameRate: 12,
            repeat: 0
        });

        // ------------------------------------ANIMACIONES TIER-UPS-----------------------------------------
        this.anims.create({
            key: "tier_up_active",
            frames: this.anims.generateFrameNumbers("tier_up_active", { start: 0, end: 11 }),
            frameRate: 7,
            repeat: 0
        });

        this.anims.create({
            key: "tier_up_inactive",
            frames: this.anims.generateFrameNumbers("tier_up_inactive", { start: 0, end: 11 }),
            frameRate: 7,
            repeat: 0
        });

        // ------------------------------------ANIMACIONES MEJORAS-----------------------------------------
        this.anims.create({
            key: "Antivirus_idle",
            frames: this.anims.generateFrameNames("Antivirus", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Overclock_idle",
            frames: this.anims.generateFrameNames("Overclock", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Luck_idle",
            frames: this.anims.generateFrameNames("Luck", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "CrackedLicense_idle",
            frames: this.anims.generateFrameNames("CrackedLicense", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Turbo_idle",
            frames: this.anims.generateFrameNames("Turbo", { start: 0, end: 7 }),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: "Antivirus_collected",
            frames: this.anims.generateFrameNumbers("Antivirus_collected", { start: 0, end: 15 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: "Overclock_collected",
            frames: this.anims.generateFrameNumbers("Overclock_collected", { start: 0, end: 15 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: "Luck_collected",
            frames: this.anims.generateFrameNumbers("Luck_collected", { start: 0, end: 15 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: "CrackedLicense_collected",
            frames: this.anims.generateFrameNumbers("CrackedLicense_collected", { start: 0, end: 15 }),
            frameRate: 10,
            repeat: 0
        });

        this.anims.create({
            key: "Turbo_collected",
            frames: this.anims.generateFrameNumbers("Turbo_collected", { start: 0, end: 15 }),
            frameRate: 10,
            repeat: 0
        });

        // ------------------------------------ANIMACIÓN APARICIÓN ENEMIGOS-----------------------------------------
        this.anims.create({
            key: 'spawn_effect',
            frames: this.anims.generateFrameNumbers('spawn_effect', { start: 0, end: 11 }),
            frameRate: 14,      // 12 fotogramas a 14 por segundo: algo menos de 1 segundo
            repeat: 0           // Una sola vez
        });

        // Primera oleada de cada sala, congelada hasta que entre el jugador.
        // Va al final porque los enemigos usan las animaciones creadas justo arriba
        this.level.spawnFirstWaves((name, x, y) => this.spawnEnemy(name, x, y));

        // Atajo temporal para probar la tienda sin depender del flujo de niveles.
        if (params.get('debugShop') === '1') {
            const openShopForTesting = (event) => {
                if (event.code !== 'F2' || this.scene.isPaused('MainGame')) return;

                event.preventDefault();
                // Mantiene MainGame activa pero pausada para que la tienda use su jugador e inventario.
                this.scene.launch('ShopScene', { previousScene: 'MainGame' });
                this.scene.pause();
            };
            window.addEventListener('keydown', openShopForTesting, true);
            this.events.once('shutdown', () => {
                window.removeEventListener('keydown', openShopForTesting, true);
            });
        }
    }


    // Actualiza la escena en cada frame.
    update() {
        // Si el jugador ha muerto ya está destruido (sin body): se cambia de escena
        // y no se actualiza nada más, porque las salas usarían su body
        if (this.player && this.player.isDead) {
            this.scene.start('DefeatMenu');
            return;
        }

        if (this.hud && this.player) {
            const target = this.getInteractuableTarget();
            if (target instanceof Upgrade) this.upgradePreview.show(target.imgKey);
            else this.upgradePreview.hide();
            this.hud.update(this.player, target);
        }

        // Las salas lanzan sus oleadas y abren o cierran sus puentes
        this.level.update(this.player, (name, x, y) => this.spawnEnemy(name, x, y));
    }

    // Crea un enemigo a partir del nombre que tiene en Tiled (propiedad enemy de los EnemySpawn).
    // Cada enemigo tiene sus valores (vida, daño, velocidad...) como constantes en su propia clase
    createEnemy(name, x, y) {
        switch (name) {
            case 'Popup':
                return new Popup(this, x, y, this.player);
            case 'Bug':
                return new Bug(this, x, y, this.player);
            case 'Trojan':
                return new Trojan(this, x, y, this.player);
            case 'Spambot':
                return new Spambot(this, x, y, this.player);
            case 'CorruptedTeacher':
                return new CorruptedTeacher(this, x, y, this.player);
        }
        console.error('Enemigo desconocido en Tiled:', name);
        return null;
    }

    /**
     * Construye un arma a partir del ID del catálogo de tienda.
     * Los proyectiles de armas a distancia se registran con el nivel para que respeten sus muros.
     */
    createWeapon(name, x, y) {
        let weapon;
        switch (name) {
            case 'MechanicalKeyboard':
                weapon = new MechanicalKeyboard(this, x, y);
                break;
            case 'CPU':
                weapon = new CPU(this, x, y);
                break;
            case 'HDMICable':
                weapon = new HDMICable(this, x, y);
                break;
            case 'CommandUSB':
                weapon = new CommandUSB(this, x, y);
                break;
            case 'PortablePrinter':
                weapon = new PortablePrinter(this, x, y);
                break;
            case 'Router':
                weapon = new Router(this, x, y);
                break;
            default:
                console.error('Arma desconocida en la tienda:', name);
                return null;
        }

        if (weapon instanceof LongRangeWeapon) {
            this.level.addProjectiles(weapon.proyectiles);
        }
        return weapon;
    }

    // Crea un enemigo y lo conecta con el jugador y las armas. La llama Room al lanzar una oleada.
    // Devuelve el enemigo para que la sala lo cuente y lo haga chocar con sus muros
    spawnEnemy(name, x, y) {
        const enemy = this.createEnemy(name, x, y);
        enemy.setDepth(3);
        this.enemies.push(enemy);
        // La recompensa se concede solo cuando el enemigo anuncia su primera muerte.
        enemy.once('death', () => this.rewardEnemy());

        // El daño se comprueba con las hurtboxes (cubren el dibujo), no con los body (que van en los pies).
        // Owner es la entidad a la que pertenece cada hurtbox

        // 1) Daño del enemigo al jugador al tocarlo
        this.physics.add.overlap(enemy.hurtbox, this.player.hurtbox, (enemyBox, playerBox) => {
            if (enemyBox.owner.active && enemyBox.owner.canAttack()) {
                playerBox.owner.takeDamage(enemyBox.owner.damage);
            }
        });

        // 2) Proyectiles del enemigo, si dispara
        if (enemy.proyectiles) {
            const projectileOverlap = this.physics.add.overlap(this.player.hurtbox, enemy.proyectiles, (playerBox, proyectile) => {
                playerBox.owner.takeDamage(enemy.damage);
                proyectile.destroy();
            });
            enemy.once('destroy', () => projectileOverlap.destroy());
        }

        // 3) Daño de cada arma al enemigo
        for (const weapon of this.weapons) {
            if (weapon instanceof ShortRangeWeapon) {
                // Corto alcance: el arma golpea una vez a cada enemigo por ataque
                this.physics.add.overlap(enemy.hurtbox, weapon, (enemyBox, hitWeapon) => {
                    if (!hitWeapon.enemiesAffectedByHit.has(enemyBox.owner)) {
                        hitWeapon.enemiesAffectedByHit.add(enemyBox.owner);
                        enemyBox.owner.takeDamage(hitWeapon.damage);
                    }
                });
            }
            else {
                // Distancia: overlap (y no collider) para que el proyectil no empuje a la hurtbox
                this.physics.add.overlap(enemy.hurtbox, weapon.proyectiles, (enemyBox, proyectile) => {
                    enemyBox.owner.takeDamage(proyectile.getData('damage'));
                    if (proyectile.enemiesPenetrated <= 0) proyectile.destroy();
                    else proyectile.enemiesPenetrated--;
                });
            }
        }

        return enemy;
    }

    // Da una moneda base; Suerte tiene una probabilidad del 50 % de duplicar esa recompensa.
    rewardEnemy() {
        const coinsEarned = this.player.lucky && Math.random() < LUCKY_DOUBLE_COIN_CHANCE
            ? COINS_PER_ENEMY * 2
            : COINS_PER_ENEMY;
        this.player.gold += coinsEarned;
        this.hud.showGoldReward(coinsEarned);
    }

    getInteractuableTarget() {
        if (!this.player) return null;

        const candidates = [
            ...this.weapons.filter(weapon => weapon.active && !weapon.taken),
            ...this.upgrades.filter(upgrade => upgrade.active),
            ...this.puzzles.filter(puzzle => puzzle.active && !puzzle.puzzleState.used)
        ];

        let closest = null;
        let closestDistance = Infinity;

        for (const item of candidates) {
            const distance = Phaser.Math.Distance.Between(
                this.player.x, this.player.y,
                item.x, item.y
            );

            if (distance <= item.interactionRadius && distance < closestDistance) {
                closest = item;
                closestDistance = distance;
            }
        }
        return closest;
    }

    /**
     * Crea un arma al azar en el punto especficado
     * Se usa para crear un arma al completar un puzzle con exito
     * @param {number} x - Coordenada x para la creación del arma
     * @param {number} y - Coordenada y para la creación del arma
     */
    createRandomWeapon(x, y) {
        const number = Phaser.Math.Between(1, 6);
        let weapon;
        switch (number) {
            case 1:
                weapon = new CommandUSB(this, x, y);
                break;
            case 2:
                weapon = new PortablePrinter(this, x, y);
                break;
            case 3:
                weapon = new Router(this, x, y);
                break;
            case 4:
                weapon = new MechanicalKeyboard(this, x, y);
                break;
            case 5:
                weapon = new CPU(this, x, y);
                break;
            default:
                weapon = new HDMICable(this, x, y);
                break;
        }
        this.weapons.push(weapon);
        weapon.setDepth(4);
        
        // Activamos las colisiones con los enemigos como hacemos en el método spawnEnemy
        for (const enemy of this.enemies) {
            if (weapon instanceof ShortRangeWeapon) {
                this.physics.add.overlap(enemy.hurtbox, weapon, (enemyBox, hitWeapon) => {
                    if (!hitWeapon.enemiesAffectedByHit.has(enemyBox.owner)) {
                        hitWeapon.enemiesAffectedByHit.add(enemyBox.owner);
                        enemyBox.owner.takeDamage(hitWeapon.damage);
                    }
                });
            }
            else {
                this.level.addProjectiles(weapon.proyectiles);
                this.physics.add.overlap(enemy.hurtbox, weapon.proyectiles, (enemyBox, proyectile) => {
                    enemyBox.owner.takeDamage(proyectile.getData('damage'));
                    if (proyectile.enemiesPenetrated <= 0) proyectile.destroy();
                    else proyectile.enemiesPenetrated--;
                });
            }
        }
    }

    /**
     * Método que aplica la mejora seleccionada por el jugador sobre este
     * @param {string} upgrade - Mejora que se va a aplicar 
     */
    applyReward(upgrade) {
        Upgrade.applyToPlayer(this.player, upgrade);
        Upgrade.playCollectedEffect(this, this.player.x, this.player.y, upgrade, this.player.depth + 1);
    }

    Glitch(options = {}) {
        const {
            x = 0,
            y = 0,
            colors = [0xff2d95, 0x00e5ff, 0x5dff3a],
            bandCount = 4,
            duration = 100,
            interval = 35,
            overlayAlpha = 0.1,
            bandAlpha = 0.35,
            depth = 900
        } = options;

        const width = options.width === undefined ? this.scale.width : options.width;
        const height = options.height === undefined ? this.scale.height : options.height;

        if (this.glitchEvent) {
            this.glitchEvent.remove(false);
            this.glitchEvent = null;
        }

        if (this.glitchObjects) {
            this.glitchObjects.forEach((object) => object.destroy());
        }

        const overlay = this.add.rectangle(x, y, width, height, colors[0], overlayAlpha)
            .setOrigin(0)
            .setScrollFactor(0)
            .setDepth(depth);

        const bands = Array.from({ length: bandCount }, (_, index) =>
            this.add.rectangle(x, y, 1, 1, colors[index % colors.length], bandAlpha)
                .setOrigin(0)
                .setScrollFactor(0)
                .setDepth(depth + 1)
        );

        this.glitchObjects = [overlay, ...bands];

        const totalSteps = Math.max(1, Math.ceil(duration / interval));
        let step = 0;

        this.glitchEvent = this.time.addEvent({
            delay: interval,
            repeat: totalSteps - 1,
            callback: () => {
                step++;
                overlay.setAlpha(step % 2 === 0 ? overlayAlpha * 0.3 : overlayAlpha);

                bands.forEach((band) => {
                    const bandWidth = Phaser.Math.Between(
                        Math.max(1, Math.ceil(width * 0.25)),
                        Math.max(1, Math.floor(width))
                    );
                    const bandHeight = Math.min(height, Phaser.Math.Between(2, 12));
                    const color = colors[Phaser.Math.Between(0, colors.length - 1)];

                    band
                        .setFillStyle(color, bandAlpha)
                        .setPosition(
                            x + Phaser.Math.Between(0, Math.max(0, width - bandWidth)),
                            y + Phaser.Math.Between(0, Math.max(0, height - bandHeight))
                        )
                        .setSize(bandWidth, bandHeight);
                });

                if (step >= totalSteps) {
                    this.glitchEvent = null;
                    this.glitchObjects.forEach((object) => object.destroy());
                    this.glitchObjects = [];
                }
            }
        });
    }
}
